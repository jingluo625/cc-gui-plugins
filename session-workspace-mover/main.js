/**
 * 对话移动工作区 · CC GUI Tier-1 插件（单文件 ESM，无 import / JSX）
 *
 * 在侧栏对话右键菜单增加「移动到工作区…」：选择目标工作区后，把对话的
 * 原生会话文件与宿主 SQLite 索引一起迁移过去，侧栏立刻出现在新工作区下，
 * 打开即可查看历史并继续对话。
 *
 * 支持的引擎（需要「完整迁移」）：
 *   - Claude Code：~/.claude/projects/<encoded-cwd>/<sessionId>.jsonl
 *     （连同同名会话目录，若有）搬到目标工作区的 encoded 目录，并改写
 *     JSONL 行内的 cwd；~/.claude 可用 CLAUDE_CONFIG_DIR 覆盖。
 *   - DeepSeek Harness (dsh)：~/.dsh/sessions/<cwd-slug>/<sessionId>/
 *     整个会话目录搬到目标 slug 目录，改写 zstd 日志第一帧（单行 header）
 *     的 cwd，其余帧原样保留；并尽力同步 DSH 的 workspace.json 会话归属与
 *     session_projcache 缓存。~/.dsh 可用 DSH_HOME 覆盖。
 *   其他引擎会给出明确的不支持提示，不做任何修改。
 *
 * 宿主索引（~/.ccgui-next/app.db）：sessions.workspace_path / file_path
 * 以及 accepted_internal_frames、plan_reviews、session_workspaces 的
 * workspace_path。修改通过 node:sqlite（Node.js >= 22.5，exec:node）完成，
 * 完成后调用 ctx.sessions.refresh() 刷新侧栏。
 *
 * 安全：所有改动先在内存里准备好，文件写入失败 / 索引事务失败都会回滚；
 * 不改写会话内容（除 cwd 元数据字段），不联网，不上传。
 */

const INSPECT_TIMEOUT_MS = 15_000;
const MOVE_TIMEOUT_MS = 60_000;

const ENGINE_LABEL = {
  claude: "Claude Code",
  dsh: "DeepSeek Harness",
  codex: "Codex",
  pi: "Pi",
  omp: "OMP",
  kimi: "Kimi",
  minimax: "MiniMax",
  grok: "Grok",
  qoder: "Qoder",
  "qoder-cn": "Qoder CN",
  opencode: "OpenCode",
  codebuddy: "CodeBuddy",
  agy: "Antigravity",
};
const SUPPORTED_ENGINES = { claude: true, dsh: true };

function errMsg(e) {
  if (!e) return "未知错误";
  if (typeof e === "string") return e;
  return String(e.message || e);
}

/* ------------------------------------------------------------------ */
/* node 工作脚本（整体序列化后用 node -e 执行，所有依赖内联）            */
/* ------------------------------------------------------------------ */

/**
 * 在 Node 子进程里执行一条命令，返回纯 JSON 对象（不直接写 stdout）。
 * 必须完全自包含：函数体会被 toString() 后送进 `node -e`，不能引用
 * 模块作用域的任何变量。
 */
export function runWorkerCommand(p) {
  var fs = require("fs");
  var path = require("path");
  var os = require("os");
  var zlib = require("zlib");
  var crypto = require("crypto");
  // 同样内联一份：序列化进 node -e 后不能引用模块作用域。
  var ENGINE_LABEL = {
    claude: "Claude Code",
    dsh: "DeepSeek Harness",
    codex: "Codex",
    pi: "Pi",
    omp: "OMP",
    kimi: "Kimi",
    minimax: "MiniMax",
    grok: "Grok",
    qoder: "Qoder",
    "qoder-cn": "Qoder CN",
    opencode: "OpenCode",
    codebuddy: "CodeBuddy",
    agy: "Antigravity",
  };
  var SUPPORTED_ENGINES = { claude: true, dsh: true };
  // 临时归档标记：用于让宿主 refreshSessions 丢弃仍指向旧工作区的过期标签页，
  // 正常归档快照不会带这个键。移动完成后会立刻删除。
  var TEMP_ARCHIVE_MARK = '"__swmTmp":true';

  function fail(message) {
    return { ok: false, error: String(message || "未知错误") };
  }
  function errMsg(e) {
    return String((e && e.message) || e);
  }
  function backslash() {
    return String.fromCharCode(92);
  }
  function expandHome(raw) {
    if (!raw) return raw;
    if (raw === "~") return os.homedir();
    if (raw.slice(0, 2) === "~/" || raw.slice(0, 2) === "~" + backslash()) {
      return path.join(os.homedir(), raw.slice(2));
    }
    return raw;
  }
  function homeOf(envKey, dirName) {
    var v = envKey && process.env[envKey];
    if (v && String(v).trim()) return expandHome(String(v).trim());
    return path.join(os.homedir(), dirName);
  }
  function appDbPath() {
    return path.join(os.homedir(), ".ccgui-next", "app.db");
  }
  function openDb(readOnly) {
    var sqlite;
    try {
      sqlite = require("node:sqlite");
    } catch (e) {
      throw new Error(
        "当前 Node.js " + process.version + " 不支持 node:sqlite（需要 Node.js >= 22.5）"
      );
    }
    var db = readOnly
      ? new sqlite.DatabaseSync(appDbPath(), { readOnly: true })
      : new sqlite.DatabaseSync(appDbPath());
    db.exec("PRAGMA busy_timeout = 5000;");
    return db;
  }
  function within(root, target) {
    var rel = path.relative(root, target);
    if (!rel || rel === "..") return false;
    if (rel.indexOf(".." + path.sep) === 0) return false;
    if (path.isAbsolute(rel)) return false;
    return true;
  }
  function writeFileAtomic(file, data, mode) {
    var tmp =
      file +
      ".swm-" +
      process.pid +
      "-" +
      Date.now() +
      "-" +
      Math.floor(Math.random() * 1e6) +
      ".tmp";
    var opts = {};
    if (typeof mode === "number") opts.mode = mode;
    fs.writeFileSync(tmp, data, opts);
    try {
      fs.renameSync(tmp, file);
    } catch (e) {
      try {
        fs.unlinkSync(tmp);
      } catch (_) {}
      throw e;
    }
  }

  /* ---------- 路径编码（与宿主 / 引擎一致） ---------- */

  // Claude Code：非 ASCII 字母数字与 '-' 一律替换成 '-'（按 Unicode 码点）。
  function claudeEncode(cwd) {
    var out = "";
    for (var i = 0; i < cwd.length; ) {
      var cp = cwd.codePointAt(i);
      var ch = String.fromCodePoint(cp);
      i += ch.length;
      if (
        (cp >= 48 && cp <= 57) ||
        (cp >= 65 && cp <= 90) ||
        (cp >= 97 && cp <= 122) ||
        cp === 45
      ) {
        out += ch;
      } else {
        out += "-";
      }
    }
    return out;
  }

  // DSH 的 projectKey：见 @deepseek-ai/dsh-session-persistence-jsonl format.ts。
  function dshProjectKey(cwd) {
    if (!cwd.length) throw new Error("无法编码空路径");
    var readable = "";
    var separatorRun = false;
    var bs = backslash();
    for (var i = 0; i < cwd.length; i++) {
      var code = cwd.charCodeAt(i);
      var ch = String.fromCharCode(code);
      if (ch === "/" || ch === bs || ch === ":") {
        if (!separatorRun) readable += "-";
        separatorRun = true;
      } else if (ch !== "~" && /^[A-Za-z0-9._-]$/.test(ch)) {
        readable += ch;
        separatorRun = false;
      } else {
        readable += "~" + code.toString(16).toUpperCase().padStart(4, "0");
        separatorRun = false;
      }
    }
    var slug = readable.replace(/^-+/, "") || "root";
    return "--" + slug.slice(0, 251) + "--";
  }

  /* ---------- Zstandard 首帧边界（DSH 日志是多帧容器） ---------- */

  function zstdFirstFrameEnd(buffer) {
    var ZSTD_MAGIC = 0xfd2fb528;
    if (buffer.length < 5) throw new Error("Zstandard 会话日志过短");
    if (buffer.readUInt32LE(0) !== ZSTD_MAGIC) {
      throw new Error("不是有效的 Zstandard 帧（magic 不匹配）");
    }
    var offset = 4;
    var descriptor = buffer.readUInt8(offset);
    offset += 1;
    if ((descriptor & 0x18) !== 0) {
      throw new Error("Zstandard 帧头保留位非零");
    }
    var contentSizeFlag = descriptor >>> 6;
    var singleSegment = (descriptor & 0x20) !== 0;
    var checksum = (descriptor & 0x04) !== 0;
    var dictionaryFlag = descriptor & 0x03;
    var dictionaryBytes = dictionaryFlag === 3 ? 4 : dictionaryFlag;
    var contentSizeBytes =
      contentSizeFlag === 0 ? (singleSegment ? 1 : 0) : 1 << contentSizeFlag;
    var remainingHeaderBytes =
      (singleSegment ? 0 : 1) + dictionaryBytes + contentSizeBytes;
    if (buffer.length - offset < remainingHeaderBytes) {
      throw new Error("Zstandard 帧头不完整");
    }
    offset += remainingHeaderBytes;
    for (;;) {
      if (buffer.length - offset < 3) {
        throw new Error("Zstandard block 头不完整");
      }
      var blockHeader = buffer.readUIntLE(offset, 3);
      offset += 3;
      var lastBlock = (blockHeader & 1) !== 0;
      var blockType = (blockHeader >>> 1) & 0x03;
      var blockSize = blockHeader >>> 3;
      if (blockType === 3) throw new Error("Zstandard block 类型非法");
      var payloadBytes = blockType === 1 ? 1 : blockSize;
      if (buffer.length - offset < payloadBytes) {
        throw new Error("Zstandard block 不完整");
      }
      offset += payloadBytes;
      if (lastBlock) break;
    }
    if (checksum) {
      if (buffer.length - offset < 4) {
        throw new Error("Zstandard checksum 不完整");
      }
      offset += 4;
    }
    return offset;
  }

  /* ---------- Claude JSONL 的 cwd 重写 ---------- */

  function rewriteJsonlCwd(text, oldCwd, newCwd) {
    var pieces = text.split(String.fromCharCode(10));
    var changed = 0;
    for (var i = 0; i < pieces.length; i++) {
      var line = pieces[i];
      if (!line.trim()) continue;
      var obj;
      try {
        obj = JSON.parse(line);
      } catch (_) {
        continue;
      }
      if (
        obj &&
        typeof obj === "object" &&
        !Array.isArray(obj) &&
        obj.cwd === oldCwd
      ) {
        obj.cwd = newCwd;
        pieces[i] = JSON.stringify(obj);
        changed++;
      }
    }
    return { text: pieces.join(String.fromCharCode(10)), changed: changed };
  }

  /* ---------- 宿主 SQLite 索引 ---------- */

  function readSession(db, engine, sessionId) {
    return (
      db
        .prepare(
          "SELECT engine, session_id, workspace_path, file_path, title, custom_title, " +
            "preview, file_size, file_mtime_ms, created_at, updated_at, message_count, pinned " +
            "FROM sessions WHERE engine = ? AND session_id = ?"
        )
        .get(engine, sessionId) || null
    );
  }

  function isArchived(db, engine, sessionId) {
    return !!db
      .prepare(
        "SELECT 1 AS x FROM session_archives WHERE engine = ? AND session_id = ? AND snapshot_json NOT LIKE ?"
      )
      .get(engine, sessionId, "%" + TEMP_ARCHIVE_MARK + "%");
  }

  /**
   * 让宿主刷新会话目录时把旧工作区的过期标签页摘掉：
   * 临时写一条带标记的归档行（workspace_path/快照里的 workspacePath 用旧的），
   * 宿主 refreshSessions 会据此关闭旧标签页并清掉旧 key 的缓存。
   * 随后由 clearTempArchive 删除，再刷新一次即可按新工作区重新显示。
   */
  function prepareTempArchive(db, row) {
    var snapshot = JSON.stringify({
      engine: row.engine,
      sessionId: row.session_id,
      workspacePath: row.workspace_path,
      filePath: row.file_path,
      fileSize: Number(row.file_size) || 0,
      fileMtimeMs: Number(row.file_mtime_ms) || 0,
      title: row.title || "",
      preview: row.preview || "",
      createdAt: row.created_at == null ? null : Number(row.created_at),
      updatedAt: row.updated_at == null ? null : Number(row.updated_at),
      messageCount: Number(row.message_count) || 0,
      pinned: !!row.pinned,
      customTitle: row.custom_title == null ? null : String(row.custom_title),
      __swmTmp: true,
    });
    db.prepare(
      "DELETE FROM session_archives WHERE engine = ? AND session_id = ? AND snapshot_json LIKE ?"
    ).run(row.engine, row.session_id, "%" + TEMP_ARCHIVE_MARK + "%");
    var r = db
      .prepare(
        "INSERT INTO session_archives(engine, session_id, workspace_path, snapshot_json, archived_at) " +
          "VALUES(?, ?, ?, ?, ?)"
      )
      .run(
        row.engine,
        row.session_id,
        row.workspace_path,
        snapshot,
        Date.now()
      );
    return Number(r.changes) === 1;
  }

  function clearTempArchive(db, engine, sessionId) {
    if (engine && sessionId) {
      var r = db
        .prepare(
          "DELETE FROM session_archives WHERE engine = ? AND session_id = ? AND snapshot_json LIKE ?"
        )
        .run(engine, sessionId, "%" + TEMP_ARCHIVE_MARK + "%");
      return Number(r.changes) || 0;
    }
    var all = db
      .prepare("DELETE FROM session_archives WHERE snapshot_json LIKE ?")
      .run("%" + TEMP_ARCHIVE_MARK + "%");
    return Number(all.changes) || 0;
  }

  function isRegisteredWorkspace(db, targetPath) {
    return !!db
      .prepare("SELECT 1 AS x FROM workspaces WHERE path = ?")
      .get(targetPath);
  }

  function setIndex(db, engine, sessionId, workspacePath, filePath) {
    var st = fs.statSync(filePath);
    db.exec("BEGIN IMMEDIATE");
    try {
      var r = db
        .prepare(
          "UPDATE sessions SET workspace_path = ?, file_path = ?, file_size = ?, file_mtime_ms = ? " +
            "WHERE engine = ? AND session_id = ?"
        )
        .run(
          workspacePath,
          filePath,
          st.size,
          Math.floor(st.mtimeMs),
          engine,
          sessionId
        );
      if (Number(r.changes) !== 1) {
        throw new Error("更新会话索引失败（找不到原记录）");
      }
      db.prepare(
        "UPDATE accepted_internal_frames SET workspace_path = ? WHERE engine = ? AND session_id = ?"
      ).run(workspacePath, engine, sessionId);
      db.prepare(
        "UPDATE plan_reviews SET workspace_path = ? WHERE engine = ? AND session_id = ?"
      ).run(workspacePath, engine, sessionId);
      db.prepare(
        "UPDATE session_workspaces SET workspace_path = ? WHERE engine = ? AND session_id = ?"
      ).run(workspacePath, engine, sessionId);
      db.exec("COMMIT");
    } catch (e) {
      try {
        db.exec("ROLLBACK");
      } catch (_) {}
      throw e;
    }
  }

  /* ---------- Claude Code ---------- */

  function moveClaude(db, row, target) {
    var oldPath = row.file_path;
    if (!oldPath) throw new Error("会话索引缺少文件路径");
    if (!fs.existsSync(oldPath)) {
      throw new Error("找不到 Claude 会话文件：" + oldPath);
    }
    var root = path.join(homeOf("CLAUDE_CONFIG_DIR", ".claude"), "projects");
    if (!within(root, oldPath)) {
      throw new Error("会话文件不在 Claude projects 目录中：" + oldPath);
    }
    var newDir = path.join(root, claudeEncode(target));
    var newPath = path.join(newDir, path.basename(oldPath));
    if (path.resolve(newPath) === path.resolve(oldPath)) {
      throw new Error("会话已在目标工作区的目录中");
    }
    if (fs.existsSync(newPath)) {
      throw new Error("目标工作区已存在同名会话文件：" + newPath);
    }

    var isJsonl = /\.jsonl$/i.test(oldPath);
    var oldStem = isJsonl ? oldPath.slice(0, -6) : "";
    var hasCompanion =
      isJsonl &&
      fs.existsSync(oldStem) &&
      fs.statSync(oldStem).isDirectory();
    var newStem = isJsonl ? path.join(newDir, path.basename(oldStem)) : "";
    if (hasCompanion && fs.existsSync(newStem)) {
      throw new Error("目标工作区已存在同名会话目录：" + newStem);
    }

    var oldStat = fs.statSync(oldPath);
    var mode = oldStat.mode & 0o777;
    var output = null;
    if (isJsonl) {
      var raw = fs.readFileSync(oldPath, "utf8");
      output = rewriteJsonlCwd(raw, row.workspace_path, target).text;
    } else {
      output = fs.readFileSync(oldPath);
    }

    var createdFile = false;
    var movedCompanion = false;
    var dbUpdated = false;
    fs.mkdirSync(newDir, { recursive: true });
    try {
      fs.writeFileSync(newPath, output, { flag: "wx", mode: mode });
      createdFile = true;
      if (hasCompanion) {
        fs.renameSync(oldStem, newStem);
        movedCompanion = true;
      }
      setIndex(db, "claude", row.session_id, target, newPath);
      dbUpdated = true;
      try {
        fs.unlinkSync(oldPath);
      } catch (unlinkErr) {
        throw new Error("删除旧会话文件失败：" + errMsg(unlinkErr));
      }
    } catch (e) {
      if (dbUpdated) {
        try {
          setIndex(db, "claude", row.session_id, row.workspace_path, oldPath);
        } catch (_) {}
      }
      if (movedCompanion) {
        try {
          fs.renameSync(newStem, oldStem);
        } catch (_) {}
      }
      if (createdFile) {
        try {
          fs.unlinkSync(newPath);
        } catch (_) {}
      }
      throw e;
    }
    return [];
  }

  /* ---------- DeepSeek Harness (dsh) ---------- */

  function updateDshWorkspaceStore(dshHome, sessionId, target) {
    var file = path.join(dshHome, "storages", "workspace.json");
    if (!fs.existsSync(file)) return;
    var st = fs.statSync(file);
    var doc = JSON.parse(fs.readFileSync(file, "utf8"));
    var workspaces = doc && doc.tables && doc.tables.workspaces;
    if (!workspaces || typeof workspaces !== "object") return;
    if (!doc.global || typeof doc.global !== "object") doc.global = {};
    var now = new Date().toISOString();
    var targetId = null;
    var ids = Object.keys(workspaces);
    for (var i = 0; i < ids.length; i++) {
      var rec = workspaces[ids[i]];
      if (!rec || typeof rec !== "object") continue;
      if (Array.isArray(rec.sessionIds) && rec.sessionIds.indexOf(sessionId) >= 0) {
        rec.sessionIds = rec.sessionIds.filter(function (id) {
          return id !== sessionId;
        });
        rec.updatedAt = now;
      }
      if (rec.path === target) targetId = ids[i];
    }
    if (!targetId) {
      targetId = crypto.randomUUID();
      workspaces[targetId] = {
        path: target,
        title: path.basename(target) || target,
        sessionIds: [sessionId],
        createdAt: now,
        updatedAt: now,
      };
      if (!Array.isArray(doc.global.workspaceIds)) doc.global.workspaceIds = [];
      if (doc.global.workspaceIds.indexOf(targetId) < 0) {
        doc.global.workspaceIds.unshift(targetId);
      }
    } else {
      var dest = workspaces[targetId];
      if (!Array.isArray(dest.sessionIds)) dest.sessionIds = [];
      if (dest.sessionIds.indexOf(sessionId) < 0) {
        dest.sessionIds.unshift(sessionId);
      }
      dest.updatedAt = now;
    }
    writeFileAtomic(file, JSON.stringify(doc, null, 2), st.mode & 0o777);
  }

  function updateDshProjCache(dshHome, sessionId, target) {
    if (!/^[A-Za-z0-9._-]+$/.test(sessionId)) return;
    var file = path.join(
      dshHome,
      "storages",
      "session_projcache",
      "sessions",
      sessionId + ".json"
    );
    if (!fs.existsSync(file)) return;
    var st = fs.statSync(file);
    var doc = JSON.parse(fs.readFileSync(file, "utf8"));
    var identity = doc && doc.record && doc.record.identity;
    if (!identity || typeof identity !== "object") return;
    if (typeof identity.cwd !== "string") return;
    identity.cwd = target;
    writeFileAtomic(file, JSON.stringify(doc), st.mode & 0o777);
  }

  function moveDsh(db, row, target) {
    var oldPath = row.file_path;
    if (!oldPath) throw new Error("会话索引缺少文件路径");
    if (!fs.existsSync(oldPath)) {
      throw new Error("找不到 DSH 会话日志：" + oldPath);
    }
    var dshHome = homeOf("DSH_HOME", ".dsh");
    var root = path.join(dshHome, "sessions");
    var oldDir = path.dirname(oldPath);
    if (!within(root, oldDir)) {
      throw new Error("会话目录不在 DSH sessions 目录中：" + oldDir);
    }
    var oldSlugDir = path.dirname(oldDir);
    if (path.dirname(oldSlugDir) !== root) {
      throw new Error("无法识别的 DSH 会话目录结构：" + oldDir);
    }
    var newSlugDir = path.join(root, dshProjectKey(target));
    var newDir = path.join(newSlugDir, path.basename(oldDir));
    if (fs.existsSync(newDir)) {
      throw new Error("目标工作区已存在同名 DSH 会话目录：" + newDir);
    }

    var oldStat = fs.statSync(oldPath);
    var mode = oldStat.mode & 0o777;
    var raw = fs.readFileSync(oldPath);
    var updatedLog;
    var magic = raw.length >= 4 ? raw.readUInt32LE(0) : 0;
    if (magic === 0xfd2fb528) {
      var firstEnd = zstdFirstFrameEnd(raw);
      var headerPlain = zlib.zstdDecompressSync(raw.subarray(0, firstEnd));
      var headerText = headerPlain.toString("utf8");
      if (
        !headerText.endsWith("\n") ||
        headerText.slice(0, -1).indexOf("\n") >= 0
      ) {
        throw new Error(
          "DSH 会话日志首帧不是单行 header（不是预期的 DSH 日志格式）"
        );
      }
      var header = JSON.parse(headerText.slice(0, -1));
      if (!header || header.type !== "session") {
        throw new Error("DSH 会话日志首行不是 session header");
      }
      if (String(header.id) !== row.session_id) {
        throw new Error("DSH 会话日志身份与宿主索引不一致");
      }
      header.cwd = target;
      var headerLine = Buffer.from(JSON.stringify(header) + "\n", "utf8");
      var params = {};
      params[zlib.constants.ZSTD_c_checksumFlag] = 1;
      var frame = zlib.zstdCompressSync(headerLine, { params: params });
      updatedLog = Buffer.concat([frame, raw.subarray(firstEnd)]);
    } else {
      var text = raw.toString("utf8");
      var nl = text.indexOf("\n");
      var firstLine = nl >= 0 ? text.slice(0, nl) : text;
      var rest = nl >= 0 ? text.slice(nl) : "";
      var plainHeader = JSON.parse(firstLine);
      if (!plainHeader || plainHeader.type !== "session") {
        throw new Error("DSH 会话日志首行不是 session header");
      }
      if (String(plainHeader.id) !== row.session_id) {
        throw new Error("DSH 会话日志身份与宿主索引不一致");
      }
      plainHeader.cwd = target;
      updatedLog = Buffer.from(JSON.stringify(plainHeader) + rest, "utf8");
    }

    var tmpPath = path.join(
      oldDir,
      ".swm-" +
        process.pid +
        "-" +
        Date.now() +
        "-" +
        Math.floor(Math.random() * 1e6) +
        ".tmp"
    );
    var wroteLog = false;
    var movedDir = false;
    var dbUpdated = false;
    try {
      fs.writeFileSync(tmpPath, updatedLog, { mode: mode });
      fs.renameSync(tmpPath, oldPath);
      wroteLog = true;
      fs.mkdirSync(newSlugDir, { recursive: true });
      fs.renameSync(oldDir, newDir);
      movedDir = true;
      var newPath = path.join(newDir, path.basename(oldPath));
      setIndex(db, "dsh", row.session_id, target, newPath);
      dbUpdated = true;
    } catch (e) {
      if (dbUpdated) {
        try {
          setIndex(
            db,
            "dsh",
            row.session_id,
            row.workspace_path,
            path.join(oldDir, path.basename(oldPath))
          );
        } catch (_) {}
      }
      if (movedDir) {
        try {
          fs.renameSync(newDir, oldDir);
        } catch (_) {}
      }
      if (wroteLog) {
        try {
          fs.writeFileSync(oldPath, raw, { mode: mode });
        } catch (_) {}
      }
      try {
        fs.unlinkSync(tmpPath);
      } catch (_) {}
      throw e;
    }

    var warnings = [];
    try {
      updateDshWorkspaceStore(dshHome, row.session_id, target);
    } catch (e) {
      warnings.push("DSH workspace.json 更新失败：" + errMsg(e));
    }
    try {
      updateDshProjCache(dshHome, row.session_id, target);
    } catch (e) {
      warnings.push("DSH 会话投影缓存更新失败：" + errMsg(e));
    }
    return warnings;
  }

  /* ---------- 命令入口 ---------- */

  function cmdInspect(p) {
    var engine = String(p.engine || "");
    var sessionId = String(p.sessionId || "");
    if (!engine || !sessionId) return fail("缺少会话标识");
    var db = openDb(true);
    try {
      var row = readSession(db, engine, sessionId);
      if (!row) return { ok: true, session: null };
      return {
        ok: true,
        session: {
          engine: row.engine,
          sessionId: row.session_id,
          workspacePath: row.workspace_path || "",
          filePath: row.file_path || "",
          title:
            (row.custom_title && String(row.custom_title).trim()) ||
            row.title ||
            "",
          fileExists: !!row.file_path && fs.existsSync(row.file_path),
        },
      };
    } finally {
      try {
        db.close();
      } catch (_) {}
    }
  }

  function cmdMove(p) {
    var engine = String(p.engine || "");
    var sessionId = String(p.sessionId || "");
    var target = String(p.targetPath || "").trim();
    if (!engine || !sessionId) return fail("缺少会话标识");
    if (!target) return fail("目标工作区路径为空");
    if (!SUPPORTED_ENGINES[engine]) {
      var label = ENGINE_LABEL[engine] || engine;
      return fail(
        "暂不支持移动 " + label + " 的对话（目前支持 Claude Code 与 DeepSeek Harness）"
      );
    }
    var db = openDb(false);
    try {
      var row = readSession(db, engine, sessionId);
      if (!row) {
        return fail("未在宿主会话索引中找到这条对话（可能尚未扫描完成）");
      }
      if (row.workspace_path === target) {
        return fail("这条对话已经在目标工作区中");
      }
      if (!isRegisteredWorkspace(db, target)) {
        return fail("目标不是已登记的工作区");
      }
      var targetStat;
      try {
        targetStat = fs.statSync(target);
      } catch (_) {
        return fail("目标工作区目录不存在：" + target);
      }
      if (!targetStat.isDirectory()) {
        return fail("目标工作区不是目录：" + target);
      }
      if (isArchived(db, engine, sessionId)) {
        return fail("已归档的对话不能移动，请先取消归档");
      }
      var warnings =
        engine === "claude"
          ? moveClaude(db, row, target)
          : moveDsh(db, row, target);
      if (!warnings) warnings = [];
      var archivePrepared = false;
      try {
        archivePrepared = prepareTempArchive(db, row);
      } catch (e) {
        warnings.push("清理旧标签页的准备失败：" + errMsg(e));
      }
      return {
        ok: true,
        engine: engine,
        sessionId: sessionId,
        fromWorkspace: row.workspace_path,
        toWorkspace: target,
        archivePrepared: archivePrepared,
        warnings: warnings,
      };
    } finally {
      try {
        db.close();
      } catch (_) {}
    }
  }

  function cmdCleanupArchive(p) {
    var db = openDb(false);
    try {
      var removed = clearTempArchive(
        db,
        String(p.engine || ""),
        String(p.sessionId || "")
      );
      return { ok: true, removed: removed };
    } finally {
      try {
        db.close();
      } catch (_) {}
    }
  }

  try {
    var cmd = String((p && p.cmd) || "");
    if (cmd === "inspect") return cmdInspect(p || {});
    if (cmd === "move") return cmdMove(p || {});
    if (cmd === "cleanup-archive") return cmdCleanupArchive(p || {});
    return fail("未知命令：" + cmd);
  } catch (e) {
    return fail(errMsg(e));
  }
}

/** 写进 `node -e` 的执行壳：调用 runWorkerCommand 并把结果 JSON 打到 stdout。 */
export function nodeWorkerMain(arg) {
  var result;
  try {
    result = runWorkerCommand(arg);
  } catch (e) {
    result = { ok: false, error: String((e && e.message) || e) };
  }
  try {
    process.stdout.write(JSON.stringify(result));
  } catch (_) {}
}

/* ------------------------------------------------------------------ */
/* 插件主体                                                              */
/* ------------------------------------------------------------------ */

export default function activate(ctx) {
  const { createElement: h, useState, useEffect } = ctx.react;

  let disposed = false;

  async function runWorker(payload, timeoutMs) {
    const script = [
      "const runWorkerCommand = " + runWorkerCommand.toString() + ";",
      "const nodeWorkerMain = " + nodeWorkerMain.toString() + ";",
      "nodeWorkerMain(" + JSON.stringify(payload) + ");",
    ].join("\n");
    let res;
    try {
      res = await ctx.bridge.invoke("plugin_exec_run", {
        bin: "node",
        args: ["-e", script],
        timeoutMs,
      });
    } catch (e) {
      throw new Error("无法运行 node：" + errMsg(e));
    }
    const code = res && typeof res.code === "number" ? res.code : -1;
    const stdout = res && typeof res.stdout === "string" ? res.stdout : "";
    const stderr = res && typeof res.stderr === "string" ? res.stderr : "";
    if (code !== 0) {
      throw new Error(
        "node 退出码 " + code + (stderr ? "：" + stderr.trim().slice(0, 200) : "")
      );
    }
    let parsed = null;
    try {
      parsed = JSON.parse(stdout.trim());
    } catch (_) {
      const m = stdout.match(/\{[\s\S]*\}/);
      if (m) {
        try {
          parsed = JSON.parse(m[0]);
        } catch (_) {}
      }
    }
    if (!parsed) throw new Error("node 脚本无输出");
    if (parsed.ok !== true) throw new Error(parsed.error || "未知错误");
    return parsed;
  }

  /* ---------- 弹层状态（外部 store，供菜单回调驱动 overlay 组件） ---------- */

  const store = {
    state: null,
    seq: 0,
    listeners: new Set(),
  };
  function setState(next) {
    store.state = next;
    store.listeners.forEach((fn) => {
      try {
        fn();
      } catch (_) {}
    });
  }
  function closeDialog() {
    store.seq++;
    setState(null);
  }

  function openDialog(target) {
    const seq = ++store.seq;
    setState({ phase: "loading", target: target, workspaces: [], session: null, error: null });
    (async () => {
      try {
        const wsPromise =
          ctx.workspaces && typeof ctx.workspaces.list === "function"
            ? ctx.workspaces.list().catch(() => [])
            : Promise.resolve([]);
        const results = await Promise.all([
          runWorker(
            { cmd: "inspect", engine: target.engine, sessionId: target.sessionId },
            INSPECT_TIMEOUT_MS
          ),
          wsPromise,
        ]);
        if (seq !== store.seq || disposed) return;
        const info = results[0];
        const wsList = Array.isArray(results[1]) ? results[1] : [];
        if (!info.session) {
          throw new Error("未在宿主会话索引中找到这条对话（可能尚未扫描完成）");
        }
        setState({
          phase: "picking",
          target: target,
          session: info.session,
          workspaces: wsList.map((w) => ({
            id: String(w.id || w.path || ""),
            path: String(w.path || ""),
            name: String(w.name || w.path || ""),
            kind: w.kind || "",
            worktree: w.worktree || null,
          })),
          error: null,
        });
      } catch (e) {
        if (seq !== store.seq || disposed) return;
        setState({
          phase: "error",
          target: target,
          workspaces: [],
          session: null,
          error: errMsg(e),
        });
      }
    })();
  }

  function chooseWorkspace(ws) {
    const d = store.state;
    if (!d || d.phase !== "picking" || !ws || !ws.path) return;
    if (ws.path === d.session.workspacePath) return;
    const seq = store.seq;
    setState(Object.assign({}, d, { phase: "moving", busyPath: ws.path, error: null }));
    (async () => {
      try {
        const result = await runWorker(
          {
            cmd: "move",
            engine: d.target.engine,
            sessionId: d.target.sessionId,
            targetPath: ws.path,
          },
          MOVE_TIMEOUT_MS
        );
        const warnings = Array.isArray(result.warnings)
          ? result.warnings.slice()
          : [];
        let canSelect = false;
        try {
          // 第一次刷新：若带有临时归档标记，宿主会借此关掉仍指向旧工作区的
          // 过期标签页（否则随后 selectSession 会报「无法唯一确认会话来源」）。
          await ctx.sessions.refresh();
          if (result.archivePrepared) {
            let cleared = false;
            try {
              const c = await runWorker(
                {
                  cmd: "cleanup-archive",
                  engine: d.target.engine,
                  sessionId: d.target.sessionId,
                },
                INSPECT_TIMEOUT_MS
              );
              cleared = true;
              if (!c.removed) {
                // 没有可清理的行也继续；宿主侧标签页已被第一次刷新处理。
              }
            } catch (e) {
              warnings.push("清理临时归档标记失败：" + errMsg(e));
            }
            if (cleared) {
              try {
                await ctx.sessions.refresh();
                canSelect = true;
              } catch (e) {
                warnings.push("刷新会话列表失败：" + errMsg(e));
              }
            }
          } else {
            canSelect = true;
          }
        } catch (e) {
          warnings.push("刷新会话列表失败：" + errMsg(e));
        }
        if (canSelect) {
          try {
            await ctx.sessions.selectSession(
              d.target.engine,
              d.target.sessionId,
              ws.path
            );
          } catch (_) {}
        }
        if (seq !== store.seq || disposed) return;
        setState(
          Object.assign({}, d, {
            phase: "done",
            busyPath: null,
            error: null,
            doneWorkspace: ws,
            warnings: warnings,
          })
        );
      } catch (e) {
        if (seq !== store.seq || disposed) return;
        setState(
          Object.assign({}, d, {
            phase: "picking",
            busyPath: null,
            error: errMsg(e),
          })
        );
      }
    })();
  }

  /* ---------- 弹层组件 ---------- */

  function MoverOverlay() {
    const [, forceRender] = useState(0);
    const [query, setQuery] = useState("");

    useEffect(() => {
      const fn = () => forceRender((n) => n + 1);
      store.listeners.add(fn);
      return () => {
        store.listeners.delete(fn);
      };
    }, []);

    const d = store.state;
    const phase = d ? d.phase : null;

    useEffect(() => {
      if (!d) return undefined;
      const onKey = (ev) => {
        if (ev.key === "Escape" && store.state && store.state.phase !== "moving") {
          ev.stopPropagation();
          ev.preventDefault();
          closeDialog();
        }
      };
      window.addEventListener("keydown", onKey, true);
      return () => window.removeEventListener("keydown", onKey, true);
    }, [!!d]);

    useEffect(() => {
      setQuery("");
    }, [d ? d.target.engine + "/" + d.target.sessionId : ""]);

    if (!d) return null;

    const engineLabel = ENGINE_LABEL[d.target.engine] || d.target.engine;
    const supported = !!SUPPORTED_ENGINES[d.target.engine];
    const session = d.session;
    const currentPath = session ? session.workspacePath : "";
    const busy = d.phase === "moving";
    const close = () => {
      if (!busy) closeDialog();
    };

    const otherWorkspaces = (d.workspaces || []).filter(
      (w) => w.path && w.path !== currentPath
    );
    const q = query.trim().toLowerCase();
    const filtered = q
      ? otherWorkspaces.filter(
          (w) =>
            w.name.toLowerCase().indexOf(q) >= 0 ||
            w.path.toLowerCase().indexOf(q) >= 0
        )
      : otherWorkspaces;

    let body;
    if (d.phase === "loading") {
      body = h(
        "div",
        { className: "swm-state" },
        h("span", { className: "swm-spinner", "aria-hidden": "true" }),
        h("span", null, "正在读取对话与工作区…")
      );
    } else if (d.phase === "error") {
      body = h(
        "div",
        { className: "swm-state swm-state-col" },
        h("div", { className: "swm-error", role: "alert" }, d.error || "加载失败"),
        h(
          "div",
          { className: "swm-actions" },
          h(
            "button",
            {
              type: "button",
              className: "swm-btn",
              onClick: () => openDialog(d.target),
            },
            "重试"
          ),
          h(
            "button",
            { type: "button", className: "swm-btn", onClick: closeDialog },
            "关闭"
          )
        )
      );
    } else if (d.phase === "done") {
      const ws = d.doneWorkspace;
      body = h(
        "div",
        { className: "swm-state swm-state-col" },
        h(
          "div",
          { className: "swm-success", role: "status" },
          h("strong", null, "已移动到「" + (ws ? ws.name : "") + "」"),
          h("div", { className: "swm-success-path" }, ws ? ws.path : "")
        ),
        d.warnings && d.warnings.length
          ? h(
              "ul",
              { className: "swm-warnings" },
              d.warnings.map((w, i) => h("li", { key: String(i) }, w))
            )
          : null,
        h(
          "div",
          { className: "swm-actions" },
          h(
            "button",
            {
              type: "button",
              className: "swm-btn swm-btn-primary",
              onClick: closeDialog,
            },
            "完成"
          )
        )
      );
    } else if (!supported) {
      body = h(
        "div",
        { className: "swm-state swm-state-col" },
        h(
          "div",
          { className: "swm-notice" },
          "暂不支持移动 " + engineLabel + " 的对话。目前支持 Claude Code 与 DeepSeek Harness。"
        ),
        h(
          "div",
          { className: "swm-actions" },
          h(
            "button",
            { type: "button", className: "swm-btn", onClick: closeDialog },
            "关闭"
          )
        )
      );
    } else if (!otherWorkspaces.length) {
      body = h(
        "div",
        { className: "swm-state swm-state-col" },
        h(
          "div",
          { className: "swm-notice" },
          "没有其他已登记的工作区，请先在侧栏添加工作区。"
        ),
        h(
          "div",
          { className: "swm-actions" },
          h(
            "button",
            { type: "button", className: "swm-btn", onClick: closeDialog },
            "关闭"
          )
        )
      );
    } else {
      body = h(
        "div",
        { className: "swm-body" },
        h("input", {
          type: "search",
          className: "swm-search",
          placeholder: "搜索工作区…",
          value: query,
          disabled: busy,
          "aria-label": "搜索工作区",
          onChange: (ev) => setQuery(ev.target.value),
        }),
        d.error
          ? h("div", { className: "swm-error", role: "alert" }, d.error)
          : null,
        h(
          "div",
          { className: "swm-list", role: "listbox", "aria-label": "目标工作区" },
          filtered.length
            ? filtered.map((w) => {
                const isBusy = busy && d.busyPath === w.path;
                const sub =
                  w.kind === "worktree" && w.worktree && w.worktree.branch
                    ? "worktree · " + w.worktree.branch + " · " + w.path
                    : w.path;
                return h(
                  "button",
                  {
                    key: w.id || w.path,
                    type: "button",
                    className: "swm-item" + (isBusy ? " is-busy" : ""),
                    disabled: busy,
                    title: w.path,
                    onClick: () => chooseWorkspace(w),
                  },
                  h(
                    "span",
                    { className: "swm-item-name" },
                    isBusy
                      ? h("span", { className: "swm-spinner", "aria-hidden": "true" })
                      : null,
                    h("span", { className: "swm-item-title" }, w.name || w.path),
                    isBusy ? h("span", { className: "swm-item-busy" }, "移动中…") : null
                  ),
                  h("span", { className: "swm-item-path" }, sub)
                );
              })
            : h("div", { className: "swm-empty" }, "没有匹配的工作区")
        ),
        h(
          "div",
          { className: "swm-hint" },
          "将同步迁移会话文件并更新宿主索引；建议先停止这条对话的生成。"
        )
      );
    }

    return h(
      "div",
      {
        className: "swm-root swm-overlay",
        onMouseDown: (ev) => {
          if (ev.target === ev.currentTarget) close();
        },
      },
      h(
        "div",
        {
          className: "swm-panel",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "移动对话到其他工作区",
        },
        h(
          "div",
          { className: "swm-head" },
          h(
            "div",
            { className: "swm-head-text" },
            h("div", { className: "swm-title" }, "移动到工作区"),
            session
              ? h(
                  "div",
                  { className: "swm-sub" },
                  h("span", { className: "swm-badge" }, engineLabel),
                  h(
                    "span",
                    { className: "swm-sub-title", title: session.title || "" },
                    session.title || "未命名对话"
                  )
                )
              : h("div", { className: "swm-sub" }, h("span", { className: "swm-badge" }, engineLabel))
          ),
          h(
            "button",
            {
              type: "button",
              className: "swm-close",
              "aria-label": "关闭",
              disabled: busy,
              onClick: close,
            },
            "×"
          )
        ),
        session && session.workspacePath
          ? h(
              "div",
              { className: "swm-current", title: session.workspacePath },
              h("span", { className: "swm-current-label" }, "当前工作区"),
              h("span", { className: "swm-current-path" }, session.workspacePath)
            )
          : null,
        body
      )
    );
  }

  /* ---------- 注册菜单与弹层 ---------- */

  const disposers = [];
  disposers.push(
    ctx.ui.registerSessionMenuItem({
      key: "move-to-workspace",
      label: () => "移动到工作区…",
      run: (target) => {
        if (target && target.engine && target.sessionId) openDialog(target);
      },
    })
  );
  disposers.push(
    ctx.ui.registerOverlay({
      key: "mover-dialog",
      order: 40,
      component: MoverOverlay,
    })
  );

  // 自愈：若上次移动在写入临时归档标记后异常退出（应用崩溃等），
  // 启动后清理残留标记并刷新，避免对话一直显示为已归档。
  const tempArchiveCleanupTimer = setTimeout(() => {
    if (disposed) return;
    (async () => {
      try {
        const r = await runWorker({ cmd: "cleanup-archive" }, INSPECT_TIMEOUT_MS);
        if (!disposed && r && r.removed > 0) {
          try {
            await ctx.sessions.refresh();
          } catch (_) {}
        }
      } catch (_) {}
    })();
  }, 1200);

  return () => {
    disposed = true;
    clearTimeout(tempArchiveCleanupTimer);
    store.seq++;
    store.listeners.clear();
    for (let i = disposers.length - 1; i >= 0; i--) {
      try {
        const d = disposers[i];
        if (typeof d === "function") d();
      } catch (_) {}
    }
  };
}
