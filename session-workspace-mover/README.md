# 对话移动工作区（session-workspace-mover）

在 CC GUI 侧栏的对话右键菜单增加 **「移动到工作区…」**：选一个目标工作区，把整条对话（原生会话文件 + 宿主索引）一起搬过去；侧栏立即按新工作区归类，打开后可以正常查看历史并继续对话。

目前完整支持 **Claude Code** 与 **DeepSeek Harness (dsh)** 两个引擎；其他引擎会明确提示暂不支持，不做任何修改。

## 安装

1. 打开 CC GUI → 侧边栏「插件」→「从本地目录安装」。
2. 选择本仓库里的 `session-workspace-mover/` 子目录（里面直接有 `manifest.json`）。
3. 修改代码后再次「从本地目录安装」同一目录即可热重载；卸载在插件页操作。

## 使用

1. 在侧栏某条对话上右键 → **「移动到工作区…」**。
2. 弹层顶部显示这条对话的引擎与标题、当前工作区；下面列出其他已登记的工作区（可按名称 / 路径搜索，worktree 会标出分支）。
3. 点击目标工作区 → 等待「移动中…」完成。成功后弹层显示「已移动到「xxx」」，并自动刷新侧栏、切到新工作区下的这条对话。
   - 如果这条对话原本在旧工作区开着标签页，插件会在移动时让宿主关掉旧标签页（避免「无法唯一确认会话来源」报错），再在新工作区下打开它。
   - 若旧版本移动过、旧标签页仍在，请手动关闭旧标签页后再点新位置（或重装本插件后再移动一次）。

> 建议在**对话空闲（未在生成回复）时**移动；移动过程中不要同时在 CLI 里继续这段对话。旧标签页里尚未发送的草稿会随旧标签页一起被清理。

## 完整的「移动」做了什么

| 引擎 | 原生会话文件 | 宿主索引（`~/.ccgui-next/app.db`） | 引擎自身元数据 |
|---|---|---|---|
| **Claude Code** | `~/.claude/projects/<encoded-cwd>/<sessionId>.jsonl` 写到目标工作区的 encoded 目录（同名会话目录 `<sessionId>/` 一并搬过去）；改写 JSONL 行内的 `cwd` | `sessions.workspace_path` / `file_path` / 文件大小与 mtime；`accepted_internal_frames`、`plan_reviews`、`session_workspaces` 的 `workspace_path` | — |
| **DeepSeek Harness (dsh)** | `~/.dsh/sessions/<cwd-slug>/<sessionId>/` 整个会话目录搬到目标 slug 目录；只重写 zstd 多帧日志**第一帧**（单行 header）的 `cwd`，其余帧原样保留 | 同上 | 尽力同步 `~/.dsh/storages/workspace.json` 里的会话归属（没有目标工作区记录时新建）；更新 `session_projcache/sessions/<sessionId>.json` 的 `identity.cwd` |

目录编码与宿主 / 引擎保持一致：

- Claude：`[A-Za-z0-9-]` 之外按码点逐个替换为 `-`（与宿主 `claude_encode_project_path` 一致）。
- DSH：与 `@deepseek-ai/dsh-session-persistence-jsonl` 的 `projectKey` 一致（`/ \ :` 连续折叠为 `-`，其它非 `[A-Za-z0-9._-]` 的 UTF-16 码元写成 `~XXXX`，首尾包 `--`，最长 251）。
- `~/.claude` 可用 `CLAUDE_CONFIG_DIR` 覆盖，`~/.dsh` 可用 `DSH_HOME` 覆盖；`~/.ccgui-next/app.db` 与宿主默认目录一致。

### 安全与回滚

- 所有改动先在内存里准备好；文件写入失败、索引事务失败都会回滚（恢复原会话文件 / 目录与数据库行）。
- 为关闭旧工作区的过期标签页，移动时会临时在 `session_archives` 写一条带 `__swmTmp` 标记的快照并立刻删除；若中途崩溃，插件下次启动会自动清理该标记并刷新列表，不会把正常归档的对话误删。
- 不修改会话正文，只改 `cwd` 元数据字段；Dsh 日志其余 zstd 帧逐字节保留。
- 不联网、不上传任何会话数据。
- 已归档的对话会被拒绝移动（先在侧栏取消归档）。

## 注意 / 已知限制

- 需要本机 Node.js **≥ 22.5**（使用内置 `node:sqlite` 读写宿主数据库；DSH 的 zstd 处理需要 Node ≥ 22.15）。Node 版本不够时插件会给出明确报错，不会改坏数据。
- 移动 DSH 会话后，CC GUI 侧栏与续聊立即生效；但 DSH 宿主进程（`dsh web`）自己缓存的 workspace 归属要**重启 CC GUI / DSH 宿主**后才刷新（`workspace.json` 已同步写入，重启后生效）。
- 只支持**已登记的工作区**作为目标；要移到新目录，请先在侧栏添加工作区。
- 其他引擎（Codex / Pi / OMP / Kimi / Grok / Qoder / OpenCode / CodeBuddy / MiniMax / Antigravity）暂不支持，移动时会提示。
- 如果这条对话正在旧工作区的标签页里打开，移动后请使用新工作区下的对话继续；旧标签页不会自动关闭。
- 移动 Claude 会话时，同名会话目录（子代理记录等）会整体搬走，但不会改写该目录内部文件的 `cwd` 字段。

## 权限

| 权限 | 用途 |
|---|---|
| `ui:session-menu` | 在侧栏对话右键菜单加「移动到工作区…」 |
| `ui:overlay` | 弹出工作区选择 / 进度 / 结果弹层 |
| `host:workspace` | 读取侧栏已登记的工作区列表（`ctx.workspaces.list`） |
| `host:session` | 移动后刷新侧栏会话目录（`ctx.sessions.refresh`）并打开新工作区下的会话（`ctx.sessions.selectSession`） |
| `exec:node` | 用 `node -e` 运行内置脚本：只读/事务更新 `~/.ccgui-next/app.db`，读写 `~/.claude`、`~/.dsh` 下对应会话文件 |

## 文件

- `manifest.json`：插件清单
- `main.js`：单文件 ESM，无 import / JSX；弹层组件用 `ctx.react.createElement` 构建，node 工作脚本内联后经 `plugin_exec_run` 执行
- `styles.css`：宿主按安装审查后自动挂载，只使用宿主语义 token，自动适配深浅色

## 排障

- **提示找不到 node / node 退出码非 0**：确认终端里 `node -v` ≥ 22.5（最好 ≥ 22.15）。
- **提示未在宿主会话索引中找到**：等侧栏同步/扫描完成后再试。
- **目标工作区已存在同名会话文件/目录**：目标工作区里已有同 id 的记录，插件不会覆盖，请先处理冲突。
- **DSH 会话移动后 DSH 自己的界面归属没变**：重启 CC GUI / DSH 宿主刷新。
