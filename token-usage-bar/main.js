/**
 * Token 用量底栏 · CC GUI Tier-1 插件（单文件 ESM，无 import / JSX，macOS / Windows 通用）
 *
 * 底栏（zone: "start"）常驻芯片：5h 余 N% · 本周 余 N% · 本月 余 N%（剩余额度）。
 * 点击弹出详情：今日 / 本周 token 用量、近 7 天逐日用量、全部限额卡片与重置时间。
 *
 * 数据来源：
 *   - ctx.usage  ：宿主从本机各 CLI 会话日志算出的 token 统计（usage.read）
 *   - ctx.limits ：Claude / Codex 官方订阅限额（limits.read）
 *   - CC Switch ：当 Claude Code 经 CC Switch 代理走 OpenCode Go 时，读 CC Switch 的
 *                  当前路由与提供方凭据，调用 OpenCode Go 官方用量接口取
 *                  5 小时（rolling）/ 每周（weekly）/ 每月（monthly）三个额度窗口。
 *                  读库双后端：macOS / Linux 首选 sqlite3 + printenv（exec:sqlite3、exec:printenv），
 *                  Windows 首选 node -e + node:sqlite（exec:node，需要 Node ≥ 22.5），另一后端作回退。
 *                  出网仅 network:opencode.ai。
 *                  凭据只用于该请求的 Authorization 头，不落盘、不展示、不写日志。
 *   - ctx.events ：usage://updated / usage://done，轮次结束或用量变化时尽快刷新（events）
 *
 * 口径：
 *   - 总 tokens = input + output + cacheRead + cacheWrite（reasoning 已含在 output 内）
 *   - 今日 = 本地自然日；本周 = 本周一至今（本地时区）
 *   - 限额百分比：剩余 = 100 − 已用（宿主 usedPercent / OpenCode Go 端点 percent）；
 *     进度条细刻度是窗口已流逝时间占比
 */

const POLL_USAGE_MS = 60_000;
const POLL_LIMITS_MS = 5 * 60_000;
const WAKE_MS = 120_000;
const CHANGE_DEBOUNCE_MS = 300;
const DONE_DEBOUNCE_MS = 2000;
const POKE_MIN_MS = 60_000;
const LIMITS_FRESH_MS = 5 * 60_000;
const DAY_MS = 86_400_000;
const CONSENT_PREFIX = "CredentialConsentRequired";
const OPENCODE_USAGE_URL = "https://opencode.ai/inference/go/v1/usage";
/** 详情里隐藏的供应商 key 列表（ctx.storage 持久化；空数组 = 全部显示）。 */
const HIDDEN_PROVIDERS_KEY = "hiddenProviders:v1";
/** 液态玻璃程度：standard（标准）| clear（清透）；ctx.storage 持久化。 */
const GLASS_LEVEL_KEY = "glassLevel:v1";
/** 液态玻璃开关：true 玻璃主题 | false 经典纯色；ctx.storage 持久化。 */
const GLASS_ENABLED_KEY = "glassEnabled:v1";
/** 液态玻璃自定义颜色：{ mode: "gradient"|"solid", solid, from, to }；ctx.storage 持久化。 */
const GLASS_COLOR_KEY = "glassColor:v1";
/** 液态玻璃是否同步：true（默认）底栏与详情共用一套设置；false 各自独立。 */
const GLASS_SYNC_KEY = "glassSync:v1";
/** 同步关闭时底栏 / 详情的独立液态玻璃配置：{ enabled, level, color }。 */
const GLASS_BAR_KEY = "glassBar:v1";
const GLASS_POP_KEY = "glassPop:v1";
const DEFAULT_GLASS_COLOR = { mode: "gradient", solid: "#6cb8ff", from: "#6cb8ff", to: "#ff86d9" };
/** 常用渐变预设：设置页「常用渐变」一键套用到起始色 / 结束色（from → to）。 */
const GLASS_GRADIENT_PRESETS = [
  { id: "blue-pink", label: "蓝粉", from: "#6cb8ff", to: "#ff86d9" },
  { id: "aurora", label: "极光", from: "#43e97b", to: "#38f9d7" },
  { id: "ocean", label: "海洋", from: "#4facfe", to: "#00f2fe" },
  { id: "dusk", label: "紫霞", from: "#667eea", to: "#764ba2" },
  { id: "lavender", label: "薰衣草", from: "#a18cd1", to: "#fbc2eb" },
  { id: "sakura", label: "樱花", from: "#ff9a9e", to: "#fad0c4" },
  { id: "sunset", label: "日落", from: "#fa709a", to: "#fee140" },
  { id: "warm", label: "暖阳", from: "#f6d365", to: "#fda085" },
  { id: "mint", label: "薄荷", from: "#84fab0", to: "#8fd3f4" },
  { id: "neon", label: "霓虹", from: "#f093fb", to: "#f5576c" },
];
/** 插件仓库地址：设置页展示，便于更新（git pull 后重新从本地目录安装）。 */
const GITHUB_REPO_URL = "https://github.com/jingluo625/cc-gui-plugins";
const HEX_COLOR_RE = /^#[0-9a-f]{6}$/i;
/** 近 7 天列表排序：asc（正序，早→晚）| desc（逆序，晚→早）；ctx.storage 持久化。 */
const DAYS_ORDER_KEY = "daysOrder:v1";
/** 详情弹层模块的顺序与隐藏列表；ctx.storage 持久化。 */
const DETAIL_MODULES_KEY = "detailModules:v1";
const DETAIL_MODULE_DEFS = [
  { id: "today", label: "今日用量", hint: "总 token、估算费用与输入 / 输出 / 缓存读写拆分" },
  { id: "limits", label: "限额", hint: "供应商选择与 OpenCode Go / Claude / Codex 限额卡片" },
  { id: "days", label: "近 7 天", hint: "最近 7 天逐日用量、费用与柱状条" },
];
const DETAIL_MODULE_IDS = DETAIL_MODULE_DEFS.map((m) => m.id);

function defaultDetailModules() {
  return { order: DETAIL_MODULE_IDS.slice(), hidden: [] };
}

function normalizeDetailModules(value) {
  const src = value && typeof value === "object" ? value : {};
  const order = [];
  if (Array.isArray(src.order)) {
    for (const id of src.order) {
      if (DETAIL_MODULE_IDS.includes(id) && !order.includes(id)) order.push(id);
    }
  }
  for (const id of DETAIL_MODULE_IDS) if (!order.includes(id)) order.push(id);
  const hidden = [];
  if (Array.isArray(src.hidden)) {
    for (const id of src.hidden) {
      if (DETAIL_MODULE_IDS.includes(id) && !hidden.includes(id)) hidden.push(id);
    }
  }
  return { order, hidden };
}

/** 底栏芯片各段的顺序与隐藏列表；ctx.storage 持久化。 */
const BAR_SEGMENTS_KEY = "barSegments:v1";
const BAR_SEGMENT_DEFS = [
  { id: "today", label: "今日用量", hint: "今日消耗的 token 总量（悬停可见 tokens 与请求数）" },
  { id: "session", label: "5 小时限额", hint: "5 小时窗口剩余百分比（5h 余 N%）" },
  { id: "weekly", label: "本周限额", hint: "每周窗口剩余百分比（本周 余 N%）" },
  { id: "monthly", label: "本月限额", hint: "每月窗口剩余百分比（本月 余 N%）" },
];
const BAR_SEGMENT_IDS = BAR_SEGMENT_DEFS.map((d) => d.id);

function defaultBarSegments() {
  return { order: BAR_SEGMENT_IDS.slice(), hidden: [] };
}

function normalizeBarSegments(value) {
  const src = value && typeof value === "object" ? value : {};
  const order = [];
  if (Array.isArray(src.order)) {
    for (const id of src.order) {
      if (BAR_SEGMENT_IDS.includes(id) && !order.includes(id)) order.push(id);
    }
  }
  for (const id of BAR_SEGMENT_IDS) if (!order.includes(id)) order.push(id);
  const hidden = [];
  if (Array.isArray(src.hidden)) {
    for (const id of src.hidden) {
      if (BAR_SEGMENT_IDS.includes(id) && !hidden.includes(id)) hidden.push(id);
    }
  }
  return { order, hidden };
}

function normalizeGlassLevel(value) {
  return value === "clear" ? "clear" : "standard";
}

function normalizeDaysOrder(value) {
  return value === "asc" ? "asc" : "desc";
}

function normalizeHexColor(value, fallback) {
  const v = typeof value === "string" ? value.trim().toLowerCase() : "";
  return HEX_COLOR_RE.test(v) ? v : fallback;
}

/* ---- 高级取色器用的 HSV / HEX 互转（参考 DawnUI colour-wheel） ---- */
function hexToRgb(hex) {
  const h = normalizeHexColor(hex, "#000000");
  return {
    r: parseInt(h.slice(1, 3), 16),
    g: parseInt(h.slice(3, 5), 16),
    b: parseInt(h.slice(5, 7), 16),
  };
}

function rgbToHex(r, g, b) {
  const to = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return "#" + to(r) + to(g) + to(b);
}

function rgbToHsv(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max ? (d / max) * 100 : 0, v: max * 100 };
}

function hsvToHex(h, s, v) {
  const hh = ((h % 360) + 360) % 360;
  const ss = Math.max(0, Math.min(100, s)) / 100;
  const vv = Math.max(0, Math.min(100, v)) / 100;
  const c = vv * ss;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = vv - c;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hh < 60) [r, g, b] = [c, x, 0];
  else if (hh < 120) [r, g, b] = [x, c, 0];
  else if (hh < 180) [r, g, b] = [0, c, x];
  else if (hh < 240) [r, g, b] = [0, x, c];
  else if (hh < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

function normalizeGlassColor(value) {
  const src = value && typeof value === "object" ? value : {};
  return {
    mode: src.mode === "solid" ? "solid" : "gradient",
    solid: normalizeHexColor(src.solid, DEFAULT_GLASS_COLOR.solid),
    from: normalizeHexColor(src.from, DEFAULT_GLASS_COLOR.from),
    to: normalizeHexColor(src.to, DEFAULT_GLASS_COLOR.to),
  };
}

/** 当前渐变颜色命中了哪个常用预设（未命中 = 自定义）。 */
function findGlassGradientPreset(color) {
  const c = normalizeGlassColor(color);
  return GLASS_GRADIENT_PRESETS.find((p) => p.from === c.from && p.to === c.to) || null;
}

/** 颜色模式 → 两个 tint 变量：纯色时 a=b；渐变时 a=起始色、b=结束色。 */
function glassTintPair(color) {
  const c = normalizeGlassColor(color);
  return c.mode === "solid" ? { a: c.solid, b: c.solid } : { a: c.from, b: c.to };
}

function defaultGlassConfig() {
  return { enabled: true, level: "standard", color: normalizeGlassColor(DEFAULT_GLASS_COLOR) };
}

/** 规范化一份独立液态玻璃配置；缺失字段回退到 fallback（再回退默认值）。 */
function normalizeGlassConfig(value, fallback) {
  const src = value && typeof value === "object" ? value : {};
  const base = fallback && typeof fallback === "object" ? fallback : null;
  const rawColor = src.color != null ? src.color : base ? base.color : null;
  return {
    enabled:
      typeof src.enabled === "boolean"
        ? src.enabled
        : base && typeof base.enabled === "boolean"
          ? base.enabled
          : true,
    level:
      src.level === "clear" || src.level === "standard"
        ? src.level
        : base
          ? normalizeGlassLevel(base.level)
          : "standard",
    color: normalizeGlassColor(rawColor == null ? DEFAULT_GLASS_COLOR : rawColor),
  };
}

/**
 * 取某个目标（"bar" 底栏 | "pop" 详情 | "shared" 共用）当前生效的液态玻璃配置。
 * 同步开启时三者一致；同步关闭时 bar / pop 各用独立配置（缺失回退到共用值）。
 */
function glassConfigFor(state, target) {
  const shared = {
    enabled: state.glassEnabled !== false,
    level: normalizeGlassLevel(state.glassLevel),
    color: normalizeGlassColor(state.glassColor),
  };
  if (state.glassSync !== false || target === "shared") return shared;
  return normalizeGlassConfig(target === "pop" ? state.glassPop : state.glassBar, shared);
}

/**
 * 跨平台读取 CC Switch 当前 Claude 提供方（Windows 没有 printenv / sqlite3 时走这里）：
 * 用 Node.js 内置 node:sqlite（Node ≥ 22.5）只读打开 ~/.cc-switch/cc-switch.db，并读
 * live-state.json 的 proxy_route。stdout 只输出一个 JSON；stderr 的实验特性告警忽略。
 */
const NODE_CCSWITCH_READER = `
(function () {
  function out(obj) { try { process.stdout.write(JSON.stringify(obj)); } catch (_) {} }
  try {
    var fs = require('fs');
    var path = require('path');
    var os = require('os');
    var sqlite;
    try {
      sqlite = require('node:sqlite');
    } catch (e) {
      out({ ok: false, kind: 'no-node-sqlite', node: process.version, error: String((e && e.message) || e) });
      return;
    }
    var dir = path.join(os.homedir(), '.cc-switch');
    var dbPath = path.join(dir, 'cc-switch.db');
    if (!fs.existsSync(dbPath)) {
      out({ ok: false, kind: 'no-db', error: dbPath });
      return;
    }
    var route = null;
    try {
      var live = JSON.parse(fs.readFileSync(path.join(dir, 'live-state.json'), 'utf8'));
      var c = live && live.apps && live.apps.claude;
      if (c && c.mode === 'proxy' && typeof c.proxy_route === 'string' && c.proxy_route) route = c.proxy_route;
    } catch (_) {}
    var cols = 'id, app_type, name, settings_config, meta, is_current';
    var db = new sqlite.DatabaseSync(dbPath, { readOnly: true });
    var row = null;
    try {
      db.exec('PRAGMA busy_timeout = 3000;');
      if (route) row = db.prepare('SELECT ' + cols + " FROM providers WHERE app_type = 'claude' AND id = ? LIMIT 1").get(route) || null;
      if (!row) row = db.prepare('SELECT ' + cols + " FROM providers WHERE app_type = 'claude' AND is_current = 1 LIMIT 1").get() || null;
    } finally {
      try { db.close(); } catch (_) {}
    }
    out({ ok: true, route: route, row: row, node: process.version });
  } catch (e) {
    out({ ok: false, kind: 'error', error: String((e && e.message) || e) });
  }
})();
`;
const PROVIDERS = ["claude", "codex"];
const PROVIDER_LABEL = { claude: "Claude", codex: "Codex" };
const STATUS_TEXT = {
  signedOut: "未登录",
  expired: "登录已过期",
  rateLimited: "请求受限",
  offline: "离线",
  error: "获取失败",
};
const WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

/* ------------------------------------------------------------------ */
/* 日期与格式化（纯函数）                                                */
/* ------------------------------------------------------------------ */

const pad2 = (n) => String(n).padStart(2, "0");

function dayKey(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** 以本地中午为锚点，避开夏令时切换日的 23/25 小时问题。 */
function parseDay(key) {
  const parts = String(key).split("-").map(Number);
  return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0, 0);
}

function addDays(key, delta) {
  const d = parseDay(key);
  d.setDate(d.getDate() + delta);
  return dayKey(d);
}

/** 本周一（周一为一周起点）。 */
function mondayOf(key) {
  const d = parseDay(key);
  return addDays(key, -((d.getDay() + 6) % 7));
}

function dayDiff(fromKey, toKey) {
  return Math.round((parseDay(toKey).getTime() - parseDay(fromKey).getTime()) / DAY_MS);
}

function trim1(x) {
  return String(Math.round(x * 10) / 10);
}

function fmtTokens(n) {
  if (n == null || !Number.isFinite(n)) return "—";
  const a = Math.abs(n);
  if (a >= 1e9) return `${trim1(n / 1e9)}B`;
  if (a >= 1e6) return `${trim1(n / 1e6)}M`;
  if (a >= 1e3) return `${trim1(n / 1e3)}K`;
  return String(Math.round(n));
}

function fmtUsd(n) {
  if (n == null || !Number.isFinite(n)) return "—";
  if (n > 0 && n < 0.01) return "<$0.01";
  if (n >= 1000) return `$${Math.round(n).toLocaleString("en-US")}`;
  return `$${n.toFixed(2)}`;
}

function fmtPct(n) {
  if (n == null || !Number.isFinite(n)) return "—";
  return `${Math.round(Math.max(0, n))}%`;
}

/** 紧凑时长："3d 4h" / "2h 10m" / "45m"。 */
function fmtShortDur(ms) {
  const m = Math.max(0, Math.round(ms / 60_000));
  if (m >= 1440) {
    const d = Math.floor(m / 1440);
    const h = Math.floor((m % 1440) / 60);
    return h ? `${d}d ${h}h` : `${d}d`;
  }
  if (m >= 60) {
    const h = Math.floor(m / 60);
    const r = m % 60;
    return r ? `${h}h ${r}m` : `${h}h`;
  }
  return `${m}m`;
}

/** 口语时长："3 天 4 小时" / "2 小时 10 分" / "45 分钟"。 */
function fmtLongDur(ms) {
  const m = Math.max(1, Math.round(ms / 60_000));
  if (m >= 1440) {
    const d = Math.floor(m / 1440);
    const h = Math.floor((m % 1440) / 60);
    return h ? `${d} 天 ${h} 小时` : `${d} 天`;
  }
  if (m >= 60) {
    const h = Math.floor(m / 60);
    const r = m % 60;
    return r ? `${h} 小时 ${r} 分` : `${h} 小时`;
  }
  return `${m} 分钟`;
}

function fmtClock(ts) {
  const d = new Date(ts);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/** "今天 17:00" / "明天 09:00" / "12月6日 周日 09:00"。 */
function fmtResetAt(ts, now) {
  if (ts == null || !Number.isFinite(ts)) return "";
  const nowKey = dayKey(new Date(now));
  const tsKey = dayKey(new Date(ts));
  const diff = dayDiff(nowKey, tsKey);
  const hm = fmtClock(ts);
  if (diff === 0) return `今天 ${hm}`;
  if (diff === 1) return `明天 ${hm}`;
  const d = new Date(ts);
  return `${d.getMonth() + 1}月${d.getDate()}日 ${WEEKDAYS[d.getDay()]} ${hm}`;
}

function fmtDay(key, today) {
  if (key === today) return "今天";
  if (key === addDays(today, -1)) return "昨天";
  const d = parseDay(key);
  return `${d.getMonth() + 1}月${d.getDate()}日 ${WEEKDAYS[d.getDay()]}`;
}

function fmtDayLong(key) {
  const d = parseDay(key);
  return `${d.getMonth() + 1}月${d.getDate()}日 ${WEEKDAYS[d.getDay()]}`;
}

function fmtAgo(ms) {
  if (ms == null || !Number.isFinite(ms)) return "";
  if (ms < 30_000) return "刚刚";
  if (ms < 3_600_000) return `${Math.max(1, Math.round(ms / 60_000))} 分钟前`;
  if (ms < 86_400_000) return `${Math.round(ms / 3_600_000)} 小时前`;
  return `${Math.round(ms / 86_400_000)} 天前`;
}

function errorMessage(error) {
  if (error == null) return "未知错误";
  if (typeof error === "string") return error;
  if (typeof error.message === "string" && error.message) return error.message;
  try {
    return String(error);
  } catch {
    return "未知错误";
  }
}

/* ------------------------------------------------------------------ */
/* 用量聚合                                                              */
/* ------------------------------------------------------------------ */

/** 总 tokens = input + output + cacheRead + cacheWrite；reasoning 已在 output 内。 */
function tokensOf(row) {
  return (
    (Number(row.input) || 0) +
    (Number(row.output) || 0) +
    (Number(row.cacheRead) || 0) +
    (Number(row.cacheWrite) || 0)
  );
}

function sumRows(rows) {
  let tokens = 0;
  let input = 0;
  let output = 0;
  let cacheRead = 0;
  let cacheWrite = 0;
  let cost = 0;
  let requests = 0;
  let hasCost = false;
  const unknownModels = new Set();
  for (const r of rows) {
    if (!r) continue;
    tokens += tokensOf(r);
    input += Number(r.input) || 0;
    output += Number(r.output) || 0;
    cacheRead += Number(r.cacheRead) || 0;
    cacheWrite += Number(r.cacheWrite) || 0;
    requests += Number(r.requests) || 0;
    if (r.cost == null) {
      const t = tokensOf(r);
      if (t > 0 && r.model) unknownModels.add(r.model);
    } else {
      cost += Number(r.cost) || 0;
      hasCost = true;
    }
  }
  return { tokens, input, output, cacheRead, cacheWrite, cost, requests, hasCost, unknownModels: [...unknownModels].sort() };
}

/** 由日桶 rows 推导今日、本周（周一至今）与近 7 天逐日汇总。 */
function deriveUsage(rows, today) {
  const weekStart = mondayOf(today);
  const todayRows = [];
  const weekRows = [];
  const byDay = new Map();
  for (const r of rows) {
    if (!r) continue;
    const day = String(r.bucket || "").slice(0, 10);
    if (!byDay.has(day)) byDay.set(day, []);
    byDay.get(day).push(r);
    if (day === today) todayRows.push(r);
    if (day >= weekStart && day <= today) weekRows.push(r);
  }
  const days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const key = addDays(today, -i);
    const sum = sumRows(byDay.get(key) || []);
    days.push({ key, tokens: sum.tokens, cost: sum.cost, hasCost: sum.hasCost, requests: sum.requests });
  }
  return {
    todaySum: sumRows(todayRows),
    weekSum: sumRows(weekRows),
    weekStart,
    days,
  };
}

/* ------------------------------------------------------------------ */
/* 限额整理                                                              */
/* ------------------------------------------------------------------ */

function levelOf(pct) {
  if (!Number.isFinite(pct)) return null;
  if (pct >= 90) return "danger";
  if (pct >= 70) return "warn";
  return null;
}

function clampPercent(n) {
  const value = Number(n);
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

/** 剩余百分比：接口给的是已用百分比（0–100），剩余 = 100 − 已用。 */
function remainingPercent(w) {
  return clampPercent(100 - (Number(w && w.usedPercent) || 0));
}

function providerLabel(p) {
  if (!p) return "";
  if (p.displayName) return p.displayName;
  return PROVIDER_LABEL[p.id] || p.id || "未知";
}

function providerStatusText(p) {
  return STATUS_TEXT[p.status] || p.status || "";
}

function isStaleProvider(p) {
  return p.status === "rateLimited" || p.status === "offline";
}

function loginHint(id) {
  if (id === "codex") return "在终端运行 codex login 登录后再试。";
  if (id === "claude") return "请重新登录 Claude Code（claude）后再试。";
  return "在终端登录对应 CLI 后再试。";
}

/** 状态栏与弹层主卡片优先展示 Claude，其次 Codex，再次任意有窗口的提供方。 */
function pickPrimary(providers) {
  const usable = (providers || []).filter((p) => p && Array.isArray(p.windows) && p.windows.length > 0);
  return usable.find((p) => p.id === "claude") || usable.find((p) => p.id === "codex") || usable[0] || null;
}

/* ------------------------------------------------------------------ */
/* CC Switch（OpenCode Go）配额解析                                       */
/* ------------------------------------------------------------------ */

function parseJsonObject(text) {
  if (text && typeof text === "object") return text;
  try {
    const value = JSON.parse(String(text || "{}"));
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

function sqlString(value) {
  return String(value).replace(/'/g, "''");
}

/** Windows（WebView2 的 UA 含 Windows NT / platform 为 Win32）优先走 Node 内置 sqlite。 */
function isWindowsPlatform() {
  try {
    if (typeof navigator === "undefined" || !navigator) return false;
    const platform = String(navigator.platform || "");
    const ua = String(navigator.userAgent || "");
    // 不能用 /win/i：macOS 的 "darwin" 也会命中。
    return /^win/i.test(platform) || /Windows NT/i.test(ua);
  } catch {
    return false;
  }
}

function parseIsoMs(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : null;
}

/** CC Switch 的 Claude 提供方是否是 OpenCode Go（meta.usage_script 或 base_url 命中）。 */
function isOpenCodeGoProvider(row) {
  if (!row) return false;
  const meta = parseJsonObject(row.meta);
  const script = meta.usage_script && typeof meta.usage_script === "object" ? meta.usage_script : null;
  if (script && script.codingPlanProvider === "opencode_go") return true;
  const cfg = parseJsonObject(row.settings_config);
  const env = cfg.env && typeof cfg.env === "object" ? cfg.env : {};
  const base = String(env.ANTHROPIC_BASE_URL || env.OPENAI_BASE_URL || "");
  if (!base) return false;
  try {
    const url = new URL(base);
    return /(^|\.)opencode\.ai$/i.test(url.hostname) && /^\/(?:zen|inference)\/go(?:\/|$)/.test(url.pathname);
  } catch {
    return false;
  }
}

/** 只取当前提供方的推理 Key（OpenCode Go 端点只认 Authorization: Bearer）。 */
function opencodeKeyFromProvider(row) {
  const cfg = parseJsonObject(row && row.settings_config);
  const env = cfg.env && typeof cfg.env === "object" ? cfg.env : {};
  const auth = cfg.auth && typeof cfg.auth === "object" ? cfg.auth : {};
  const candidates = [env.ANTHROPIC_API_KEY, env.ANTHROPIC_AUTH_TOKEN, env.OPENAI_API_KEY, auth.OPENAI_API_KEY, auth.api_key];
  for (const value of candidates) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

/**
 * OpenCode Go 用量端点响应（CC Switch services/coding_plan.rs 同款解析）：
 *   {"usage":{"rolling"|"weekly"|"monthly":{"status":"ok"|"rate-limited","percent":0-100,"resetsAt":ISO8601}}}
 * 三个窗口分别对应 5 小时 / 每周 / 每月额度；percent 为 0 时上游 resetsAt 是占位值，丢弃。
 */
function parseOpenCodeUsage(body) {
  const usage = body && typeof body === "object" ? body.usage : null;
  if (!usage || typeof usage !== "object") return [];
  const specs = [
    { key: "rolling", id: "five_hour", kind: "session", windowSeconds: 5 * 3600 },
    { key: "weekly", id: "weekly", kind: "weekly", windowSeconds: 7 * 86400 },
    { key: "monthly", id: "monthly", kind: "other", windowSeconds: 30 * 86400 },
  ];
  const windows = [];
  for (const spec of specs) {
    const item = usage[spec.key];
    if (!item || typeof item !== "object") continue;
    const raw = item.percent;
    const pct = typeof raw === "number" ? raw : typeof raw === "string" && raw.trim() !== "" ? Number(raw) : NaN;
    if (!Number.isFinite(pct)) continue;
    const used = Math.max(0, Math.min(100, pct));
    const resetsAt = used > 0 ? parseIsoMs(item.resetsAt) : null;
    windows.push({
      id: spec.id,
      kind: spec.kind,
      label: null,
      usedPercent: used,
      windowSeconds: spec.windowSeconds,
      resetsAt,
    });
  }
  return windows;
}

/**
 * 从提供方窗口里挑出三个主窗口：
 *   session  → 5 小时（five_hour / session）
 *   weekly   → 每周（seven_day / weekly，优先非模型级）
 *   monthly  → 其他长窗口（kind:"other"，如 Codex Free 的 other:2592000 月限额）
 */
function pickMainWindows(provider) {
  const ws = provider && Array.isArray(provider.windows) ? provider.windows : [];
  const session = ws.find((w) => w && (w.id === "five_hour" || w.id === "session" || w.kind === "session")) || null;
  let weekly = ws.find((w) => w && w.id === "seven_day") || ws.find((w) => w && w.id === "weekly") || null;
  if (!weekly) {
    weekly = ws.find((w) => w && w.kind === "weekly" && !w.label && !String(w.id).startsWith("seven_day_") && !String(w.id).startsWith("scoped:")) || null;
  }
  if (!weekly) weekly = ws.find((w) => w && w.kind === "weekly") || null;
  const used = new Set([session, weekly].filter(Boolean));
  const monthly = ws.find((w) => w && !used.has(w) && (w.kind === "other" || String(w.id).startsWith("other:"))) || null;
  return { session, weekly, monthly };
}

function windowRank(w) {
  if (!w) return 9;
  if (w.id === "five_hour" || w.id === "session" || w.kind === "session") return 0;
  if (w.id === "seven_day" || w.id === "weekly") return 1;
  if (w.kind === "weekly") return 2;
  return 3;
}

function titleCase(s) {
  return String(s).replace(/(^|[\s_-])([a-z])/g, (_, p, c) => `${p === "_" ? " " : p}${c.toUpperCase()}`);
}

/** 按窗口时长给出通用名称："月限额"（28–31 天）/ "日限额" / "N 天限额" / "N 小时限额"。 */
function windowSpanLabel(seconds) {
  const secs = Number(seconds);
  if (!Number.isFinite(secs) || secs <= 0) return null;
  const hours = secs / 3600;
  if (hours >= 24 * 28 && hours <= 24 * 31) return "月限额";
  if (Math.abs(hours - 24) < 1) return "日限额";
  if (hours >= 24) return `${Math.max(1, Math.round(hours / 24))} 天限额`;
  return `${Math.max(1, Math.round(hours))} 小时限额`;
}

function windowLabel(w) {
  if (!w) return "";
  const id = String(w.id || "");
  if (id === "five_hour" || id === "session" || w.kind === "session") return "5 小时限额";
  if (id === "seven_day" || id === "weekly") return "每周限额";
  if (id.startsWith("seven_day_")) return `${w.label || titleCase(id.slice("seven_day_".length))} 每周`;
  if (id.startsWith("scoped:")) return `${w.label || id.slice("scoped:".length)} 每周`;
  if (w.kind === "weekly") return w.label ? `${w.label} 每周` : "每周限额";
  if (w.label) return w.label;
  const bySeconds = windowSpanLabel(w.windowSeconds);
  if (bySeconds) return bySeconds;
  // 宿主对未知时长会写成 other:<seconds> 或 other:<slot>；秒数还在 id 里时也能还原。
  if (id.startsWith("other:")) {
    const fromId = windowSpanLabel(Number(id.slice("other:".length)));
    if (fromId) return fromId;
  }
  return id || "限额";
}

/** 底栏用的短标签："5h" / "周限额" / "月限额" / 其他窗口的窗口名。 */
function chipWindowLabel(w) {
  const label = windowLabel(w);
  if (label === "5 小时限额") return "5h";
  if (label === "每周限额") return "周限额";
  return label || "限额";
}

/** 进度条刻度：窗口已经流逝的时间占比（0–100）；无法计算时为 null。 */
function elapsedPercent(w, now) {
  const seconds = Number(w && w.windowSeconds);
  if (!seconds || seconds <= 0 || w.resetsAt == null) return null;
  const share = 1 - (w.resetsAt - now) / (seconds * 1000);
  return Math.max(0, Math.min(100, share * 100));
}

function resetText(w, now) {
  if (w.resetsAt == null) return "重置时间未知";
  const left = w.resetsAt - now;
  if (left <= 0) return "即将重置";
  return `重置于 ${fmtResetAt(w.resetsAt, now)} · ${fmtLongDur(left)}后`;
}

/** 悬浮提示里的一句话描述："剩余 77%（已用 23%），今天 17:00 重置（2h 10m 后）"。 */
function describeWindow(w, now) {
  const used = Number(w && w.usedPercent) || 0;
  const parts = [`剩余 ${fmtPct(remainingPercent(w))}（已用 ${fmtPct(used)}）`];
  if (w.resetsAt != null) {
    const left = w.resetsAt - now;
    parts.push(left > 0 ? `${fmtResetAt(w.resetsAt, now)} 重置（${fmtShortDur(left)} 后）` : "即将重置");
  }
  return parts.join("，");
}

/* ------------------------------------------------------------------ */
/* 数据服务：activate 期间创建，组件只订阅快照                            */
/* ------------------------------------------------------------------ */

function createMonitor(ctx) {
  const now = () => Date.now();
  const isHidden = () => typeof document !== "undefined" && document.visibilityState === "hidden";

  let state = {
    today: dayKey(new Date(now())),
    usage: { phase: "loading", rows: [], firstDay: null, scannedAt: null, scanning: false, error: null },
    limits: { phase: "idle", providers: [], error: null, consentBlocked: false, fetching: false, refreshedAt: null },
    ccswitch: { phase: "idle", quota: null, error: null, note: null, fetching: false, refreshedAt: null },
    excludedProviders: [],
    glassLevel: "standard",
    glassEnabled: true,
    glassColor: normalizeGlassColor(DEFAULT_GLASS_COLOR),
    glassSync: true,
    glassBar: defaultGlassConfig(),
    glassPop: defaultGlassConfig(),
    daysOrder: "desc",
    detailModules: defaultDetailModules(),
    barSegments: defaultBarSegments(),
    refreshing: false,
  };
  const listeners = new Set();
  const disposers = [];
  let disposed = false;
  let started = false;

  let usageSeq = 0;
  let usageRefreshInFlight = null;
  let limitsSeq = 0;
  let limitsInFlight = null;
  let consentBlocked = false;
  let lastLimitsRefreshAt = 0;
  let ccswitchSeq = 0;
  let ccswitchInFlight = null;
  let lastCcSwitchAt = 0;
  let homeDir = null;
  let selectionTouched = false;
  let glassTouched = false;
  let glassEnabledTouched = false;
  let glassColorTouched = false;
  let glassSyncTouched = false;
  let glassBarTouched = false;
  let glassPopTouched = false;
  let daysOrderTouched = false;
  let detailModulesTouched = false;
  let barSegmentsTouched = false;

  let changeTimer = null;
  let doneTimer = null;
  let pokeTimer = null;
  let ccPokeTimer = null;
  let usagePoll = null;
  let limitsPoll = null;
  let wakePoll = null;

  function emit() {
    for (const cb of [...listeners]) {
      try {
        cb();
      } catch {
        /* 单个订阅者失败不影响其它订阅者 */
      }
    }
  }

  function setState(patch) {
    if (disposed) return;
    state = { ...state, ...patch };
    emit();
  }

  /* ---------- 用量 ---------- */

  async function loadUsage() {
    if (disposed) return;
    const seq = ++usageSeq;
    const today = dayKey(new Date(now()));
    const from = addDays(today, -6);
    try {
      const res = await ctx.usage.query({ from, to: today, bucket: "day" });
      if (disposed || seq !== usageSeq) return;
      const rows = res && Array.isArray(res.rows) ? res.rows : [];
      setState({
        today,
        usage: {
          phase: "ready",
          rows,
          firstDay: res && res.firstDay ? res.firstDay : null,
          scannedAt: res && Number.isFinite(res.scannedAt) ? res.scannedAt : null,
          scanning: !!(res && res.scanning),
          error: null,
        },
      });
    } catch (error) {
      if (disposed || seq !== usageSeq) return;
      const prev = state.usage;
      setState({
        today,
        usage: {
          ...prev,
          phase: prev.rows.length ? "ready" : "error",
          error: errorMessage(error),
        },
      });
    }
  }

  function refreshUsage() {
    if (disposed) return Promise.resolve();
    if (usageRefreshInFlight) return usageRefreshInFlight;
    const run = (async () => {
      try {
        await ctx.usage.refresh();
      } finally {
        await loadUsage();
      }
    })();
    usageRefreshInFlight = run.finally(() => {
      usageRefreshInFlight = null;
    });
    return usageRefreshInFlight;
  }

  function retryUsage() {
    return refreshUsage().catch(() => {});
  }

  /** 宿主在约 10 分钟无 usage 调用后停掉后台日志扫描；prices() 最轻，用来续命。 */
  async function wake() {
    if (disposed || isHidden()) return;
    try {
      await ctx.usage.prices();
    } catch {
      /* 续命失败不报错；loadUsage/refresh 会呈现真实错误 */
    }
  }

  function scheduleUsageLoad(delay) {
    if (changeTimer) clearTimeout(changeTimer);
    changeTimer = setTimeout(() => {
      changeTimer = null;
      void loadUsage();
    }, delay);
  }

  /* ---------- 限额 ---------- */

  async function fetchLimits(refresh, manual) {
    if (disposed) return;
    if (!manual && consentBlocked) return;
    if (limitsInFlight) return limitsInFlight;
    const seq = ++limitsSeq;
    if (refresh) lastLimitsRefreshAt = now();
    setState({
      limits: {
        ...state.limits,
        fetching: true,
        phase: state.limits.providers.length ? "ready" : "loading",
        error: null,
      },
    });
    const pending = (async () => {
      try {
        const res = await ctx.limits.get({ providers: PROVIDERS.slice(), refresh: !!refresh });
        if (disposed || seq !== limitsSeq) return;
        const providers = res && Array.isArray(res.providers) ? res.providers : [];
        consentBlocked = false;
        setState({
          limits: {
            phase: "ready",
            providers,
            error: null,
            consentBlocked: false,
            fetching: false,
            refreshedAt: refresh ? now() : state.limits.refreshedAt,
          },
        });
      } catch (error) {
        if (disposed || seq !== limitsSeq) return;
        const msg = errorMessage(error);
        const blocked = msg.indexOf(CONSENT_PREFIX) === 0;
        consentBlocked = blocked;
        setState({
          limits: {
            ...state.limits,
            phase: state.limits.providers.length || blocked ? "ready" : "error",
            fetching: false,
            error: msg,
            consentBlocked: blocked,
          },
        });
        throw error;
      }
    })();
    const run = pending.finally(() => {
      if (limitsInFlight === run) limitsInFlight = null;
    });
    limitsInFlight = run;
    return run;
  }

  async function initLimits() {
    if (disposed || state.limits.phase !== "idle") return;
    try {
      await fetchLimits(false, false);
    } catch {
      return;
    }
    if (disposed || consentBlocked) return;
    const newest = state.limits.providers.reduce((m, p) => Math.max(m, Number(p && p.fetchedAt) || 0), 0);
    if (now() - newest > LIMITS_FRESH_MS) {
      fetchLimits(true, false).catch(() => {});
    }
  }

  /** 轮次有进展时刷新限额，但至少间隔一分钟，避免一个长轮次打成一串厂商请求。 */
  function pokeLimits() {
    if (disposed || consentBlocked) return;
    const wait = POKE_MIN_MS - (now() - lastLimitsRefreshAt);
    if (wait <= 0) {
      if (!isHidden()) fetchLimits(true, false).catch(() => {});
      return;
    }
    if (pokeTimer) return;
    pokeTimer = setTimeout(() => {
      pokeTimer = null;
      if (!isHidden()) fetchLimits(true, false).catch(() => {});
    }, wait);
  }

  /* ---------- CC Switch（OpenCode Go）配额 ---------- */

  async function runExec(bin, args, timeoutMs) {
    const res = await ctx.bridge.invoke("plugin_exec_run", { bin, args, timeoutMs: timeoutMs || 10_000 });
    return {
      code: res && typeof res.code === "number" ? res.code : null,
      stdout: res && typeof res.stdout === "string" ? res.stdout : "",
      stderr: res && typeof res.stderr === "string" ? res.stderr : "",
    };
  }

  async function getHomeDir() {
    if (homeDir) return homeDir;
    const res = await runExec("printenv", ["HOME"], 5000);
    const first = String(res.stdout || "").trim().split(/\r?\n/)[0] || "";
    if (res.code !== 0 || first.charAt(0) !== "/") {
      throw new Error("无法确定用户主目录（printenv HOME 失败）");
    }
    homeDir = first;
    return homeDir;
  }

  /** 读 ~/.cc-switch/live-state.json：Claude 正在走代理时返回其 proxy_route（提供方 id）。 */
  async function readLiveRoute(home) {
    try {
      const path = `${home}/.cc-switch/live-state.json`;
      const res = await runExec("sqlite3", [":memory:", `SELECT readfile('${sqlString(path)}')`], 5000);
      if (res.code !== 0) return null;
      const text = String(res.stdout || "").trim();
      if (!text) return null;
      const parsed = JSON.parse(text);
      const claude = parsed && parsed.apps && parsed.apps.claude;
      if (claude && claude.mode === "proxy" && typeof claude.proxy_route === "string" && claude.proxy_route) {
        return claude.proxy_route;
      }
      return null;
    } catch {
      return null;
    }
  }

  /** 只读当前生效的 Claude 提供方一行（route 为空时退回 providers.is_current=1）。 */
  async function readActiveClaudeProvider(home, route) {
    const dbPath = `${home}/.cc-switch/cc-switch.db`;
    const where = route ? `id = '${sqlString(route)}'` : "is_current = 1";
    const sql = `SELECT id, app_type, name, settings_config, meta, is_current FROM providers WHERE app_type = 'claude' AND ${where} LIMIT 1`;
    const res = await runExec("sqlite3", ["-readonly", "-json", dbPath, sql], 10_000);
    if (res.code !== 0) {
      const detail = String(res.stderr || "").trim();
      if (/unable to open database file/i.test(detail)) {
        throw new Error("未找到 CC Switch 数据库（~/.cc-switch/cc-switch.db）");
      }
      throw new Error(`读取 CC Switch 数据库失败${detail ? `：${detail}` : ""}`);
    }
    const text = String(res.stdout || "").trim();
    if (!text) return null;
    let rows;
    try {
      rows = JSON.parse(text);
    } catch {
      throw new Error("CC Switch 数据库输出无法解析");
    }
    return Array.isArray(rows) && rows.length ? rows[0] : null;
  }

  /** Node 后端（跨平台，Windows 首选）：node -e 读 CC Switch，stdout 是单个 JSON。 */
  async function readCcSwitchViaNode() {
    const res = await runExec("node", ["-e", NODE_CCSWITCH_READER], 10_000);
    const text = String(res.stdout || "").trim();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
    }
    if (!data) {
      const lines = String(res.stderr || "").trim().split(/\r?\n/).filter(Boolean);
      const detail = lines.length ? lines[lines.length - 1] : "";
      throw new Error(`无法运行 Node 读取 CC Switch${detail ? `：${detail}` : ""}`);
    }
    if (!data.ok) {
      if (data.kind === "no-node-sqlite") {
        throw new Error(`当前 Node.js ${data.node || ""} 不支持 node:sqlite（需要 Node ≥ 22.5）`);
      }
      if (data.kind === "no-db") throw new Error("未找到 CC Switch 数据库（~/.cc-switch/cc-switch.db）");
      throw new Error(`Node 读取 CC Switch 失败：${data.error || "未知错误"}`);
    }
    return data.row || null;
  }

  /** sqlite3 CLI 后端（macOS / Linux 首选）：printenv HOME + sqlite3 readfile/只读查询。 */
  async function readCcSwitchViaSqlite() {
    const home = await getHomeDir();
    const route = await readLiveRoute(home);
    let row = await readActiveClaudeProvider(home, route);
    if (!row && route) row = await readActiveClaudeProvider(home, null);
    return row;
  }

  /** 按平台选首选后端，失败时尝试另一个；都失败时抛出首选后端的错误（更有指导性）。 */
  async function readActiveCcSwitchProvider() {
    const order = isWindowsPlatform() ? ["node", "sqlite"] : ["sqlite", "node"];
    const errors = [];
    for (const backend of order) {
      try {
        const row = backend === "node" ? await readCcSwitchViaNode() : await readCcSwitchViaSqlite();
        return row;
      } catch (error) {
        errors.push(errorMessage(error));
      }
    }
    throw new Error(errors[0] || "无法读取 CC Switch 配置");
  }

  async function fetchOpenCodeQuota(key) {
    let res;
    try {
      res = await ctx.bridge.invoke("plugin_http_request", {
        method: "GET",
        url: OPENCODE_USAGE_URL,
        headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
      });
    } catch (error) {
      throw new Error(`请求 OpenCode Go 用量接口失败：${errorMessage(error)}`);
    }
    const status = Number(res && res.status) || 0;
    const bodyText = res && typeof res.body === "string" ? res.body : "";
    if (status === 401) throw new Error("OpenCode Go 凭据无效或已过期（HTTP 401）");
    if (status === 403) throw new Error("API Key 有效，但账号没有 OpenCode Go 订阅（HTTP 403）");
    if (status < 200 || status >= 300) throw new Error(`OpenCode Go 用量接口返回 HTTP ${status || "?"}`);
    let body;
    try {
      body = JSON.parse(bodyText);
    } catch {
      throw new Error("OpenCode Go 用量接口返回了无法解析的内容");
    }
    const windows = parseOpenCodeUsage(body);
    if (!windows.length) throw new Error("OpenCode Go 用量接口返回格式无法识别");
    return windows;
  }

  async function fetchCcSwitch() {
    if (disposed) return;
    if (ccswitchInFlight) return ccswitchInFlight;
    const seq = ++ccswitchSeq;
    lastCcSwitchAt = now();
    setState({
      ccswitch: {
        ...state.ccswitch,
        fetching: true,
        phase: state.ccswitch.quota ? "ready" : "loading",
        error: null,
      },
    });
    const pending = (async () => {
      try {
        const row = await readActiveCcSwitchProvider();
        if (disposed || seq !== ccswitchSeq) return;
        if (!row) {
          setState({
            ccswitch: {
              phase: "ready",
              quota: null,
              error: null,
              note: "CC Switch 中找不到当前启用的 Claude 提供方",
              fetching: false,
              refreshedAt: null,
            },
          });
          return;
        }
        const name = row.name || "当前提供方";
        if (!isOpenCodeGoProvider(row)) {
          setState({
            ccswitch: {
              phase: "ready",
              quota: null,
              error: null,
              note: `CC Switch 当前提供方「${name}」没有可用的配额接口（目前支持 OpenCode Go）`,
              fetching: false,
              refreshedAt: null,
            },
          });
          return;
        }
        const key = opencodeKeyFromProvider(row);
        if (!key) throw new Error(`CC Switch 的「${name}」提供方缺少 API Key`);
        const windows = await fetchOpenCodeQuota(key);
        if (disposed || seq !== ccswitchSeq) return;
        setState({
          ccswitch: {
            phase: "ready",
            quota: {
              id: `ccswitch:${row.id}`,
              displayName: name,
              source: "ccswitch",
              badge: "CC Switch",
              status: "ok",
              plan: null,
              windows,
              extra: null,
              fetchedAt: now(),
              error: null,
              host: "opencode.ai",
              providerId: row.id,
            },
            error: null,
            note: null,
            fetching: false,
            refreshedAt: now(),
          },
        });
      } catch (error) {
        if (disposed || seq !== ccswitchSeq) return;
        const msg = errorMessage(error);
        setState({
          ccswitch: {
            ...state.ccswitch,
            phase: state.ccswitch.quota ? "ready" : "error",
            fetching: false,
            error: msg,
            note: null,
          },
        });
        throw error;
      }
    })();
    const run = pending.finally(() => {
      if (ccswitchInFlight === run) ccswitchInFlight = null;
    });
    ccswitchInFlight = run;
    return run;
  }

  /** 与限额共用同一条节流：轮次有进展时最多每分钟查一次 CC Switch 配额。 */
  function pokeCcSwitch() {
    if (disposed) return;
    const wait = POKE_MIN_MS - (now() - lastCcSwitchAt);
    if (wait <= 0) {
      if (!isHidden()) fetchCcSwitch().catch(() => {});
      return;
    }
    if (ccPokeTimer) return;
    ccPokeTimer = setTimeout(() => {
      ccPokeTimer = null;
      if (!disposed && !isHidden()) fetchCcSwitch().catch(() => {});
    }, wait);
  }

  /* ---------- 手动刷新 ---------- */

  async function refreshAll() {
    if (disposed || state.refreshing) return;
    setState({ refreshing: true });
    const results = await Promise.allSettled([refreshUsage(), fetchLimits(true, true), fetchCcSwitch()]);
    if (disposed) return;
    setState({ refreshing: false });
    const failed = results.find((r) => r && r.status === "rejected");
    if (failed) throw failed.reason;
  }

  function retryLimits() {
    return fetchLimits(true, true).catch(() => {});
  }

  /** 切换详情里某个供应商（"ccswitch" / "claude" / "codex"）的显示状态并持久化。 */
  function toggleProvider(key) {
    if (disposed || typeof key !== "string" || !key) return;
    selectionTouched = true;
    const cur = Array.isArray(state.excludedProviders) ? state.excludedProviders : [];
    const next = cur.includes(key) ? cur.filter((k) => k !== key) : cur.concat([key]);
    setState({ excludedProviders: next });
    try {
      const pending = ctx.storage.set(HIDDEN_PROVIDERS_KEY, next);
      if (pending && typeof pending.catch === "function") pending.catch(() => {});
    } catch {
      /* 持久化失败时选择仍在本次会话生效 */
    }
  }

  function persistStorage(key, value) {
    try {
      const pending = ctx.storage.set(key, value);
      if (pending && typeof pending.catch === "function") pending.catch(() => {});
    } catch {
      /* 持久化失败时设置仍在本次会话生效 */
    }
  }

  /** 把调用方给的 scope 归一为当前生效目标：同步开启时始终走共用设置。 */
  function glassScopeOf(scope) {
    if (state.glassSync !== false) return "shared";
    if (scope === "bar" || scope === "pop") return scope;
    return "shared";
  }

  /** 开关液态玻璃（true 开启 | false 经典纯色）并持久化；scope: shared | bar | pop。 */
  function setGlassEnabled(enabled, scope) {
    if (disposed) return;
    const next = enabled !== false;
    const target = glassScopeOf(scope);
    if (target === "shared") {
      glassEnabledTouched = true;
      if (state.glassEnabled === next) return;
      setState({ glassEnabled: next });
      persistStorage(GLASS_ENABLED_KEY, next);
      return;
    }
    if (target === "pop") glassPopTouched = true;
    else glassBarTouched = true;
    const cur = glassConfigFor(state, target);
    if (cur.enabled === next) return;
    const value = { ...cur, enabled: next };
    setState(target === "pop" ? { glassPop: value } : { glassBar: value });
    persistStorage(target === "pop" ? GLASS_POP_KEY : GLASS_BAR_KEY, value);
  }

  /** 更新液态玻璃自定义颜色（可只传需要改的字段：mode / solid / from / to）并持久化。 */
  function setGlassColor(patch, scope) {
    if (disposed) return;
    const target = glassScopeOf(scope);
    const p = patch && typeof patch === "object" ? patch : {};
    const sameColor = (a, b) =>
      a.mode === b.mode && a.solid === b.solid && a.from === b.from && a.to === b.to;
    if (target === "shared") {
      glassColorTouched = true;
      const cur = normalizeGlassColor(state.glassColor);
      const next = normalizeGlassColor({ ...cur, ...p });
      if (sameColor(next, cur)) return;
      setState({ glassColor: next });
      persistStorage(GLASS_COLOR_KEY, next);
      return;
    }
    if (target === "pop") glassPopTouched = true;
    else glassBarTouched = true;
    const cur = glassConfigFor(state, target);
    const nextColor = normalizeGlassColor({ ...cur.color, ...p });
    if (sameColor(nextColor, cur.color)) return;
    const value = { ...cur, color: nextColor };
    setState(target === "pop" ? { glassPop: value } : { glassBar: value });
    persistStorage(target === "pop" ? GLASS_POP_KEY : GLASS_BAR_KEY, value);
  }

  /** 切换液态玻璃程度（"clear" 清透 | "standard" 标准）并持久化。 */
  function setGlassLevel(level, scope) {
    if (disposed) return;
    const next = normalizeGlassLevel(level);
    const target = glassScopeOf(scope);
    if (target === "shared") {
      glassTouched = true;
      if (state.glassLevel === next) return;
      setState({ glassLevel: next });
      persistStorage(GLASS_LEVEL_KEY, next);
      return;
    }
    if (target === "pop") glassPopTouched = true;
    else glassBarTouched = true;
    const cur = glassConfigFor(state, target);
    if (cur.level === next) return;
    const value = { ...cur, level: next };
    setState(target === "pop" ? { glassPop: value } : { glassBar: value });
    persistStorage(target === "pop" ? GLASS_POP_KEY : GLASS_BAR_KEY, value);
  }

  /** 切换底栏 / 详情是否同步：
   *  开启时把 sourceScope 的当前配置同步写入两边（共用键）；
   *  关闭时两边先继承当前共用配置，之后各自独立保存。 */
  function setGlassSync(enabled, sourceScope) {
    if (disposed) return;
    const on = enabled !== false;
    glassSyncTouched = true;
    if (state.glassSync === on) return;
    if (on) {
      const src = glassConfigFor(state, sourceScope === "pop" ? "pop" : "bar");
      const color = normalizeGlassColor(src.color);
      const level = normalizeGlassLevel(src.level);
      glassTouched = true;
      glassEnabledTouched = true;
      glassColorTouched = true;
      setState({ glassSync: true, glassEnabled: src.enabled, glassLevel: level, glassColor: color });
      persistStorage(GLASS_ENABLED_KEY, src.enabled);
      persistStorage(GLASS_LEVEL_KEY, level);
      persistStorage(GLASS_COLOR_KEY, color);
    } else {
      const shared = glassConfigFor(state, "shared");
      const bar = { ...shared, color: { ...shared.color } };
      const pop = { ...shared, color: { ...shared.color } };
      glassBarTouched = true;
      glassPopTouched = true;
      setState({ glassSync: false, glassBar: bar, glassPop: pop });
      persistStorage(GLASS_BAR_KEY, bar);
      persistStorage(GLASS_POP_KEY, pop);
    }
    persistStorage(GLASS_SYNC_KEY, on);
  }

  /** 切换近 7 天列表排序（"asc" 正序 | "desc" 逆序）并持久化。 */
  function setDaysOrder(order) {
    if (disposed) return;
    const next = normalizeDaysOrder(order);
    daysOrderTouched = true;
    if (state.daysOrder === next) return;
    setState({ daysOrder: next });
    try {
      const pending = ctx.storage.set(DAYS_ORDER_KEY, next);
      if (pending && typeof pending.catch === "function") pending.catch(() => {});
    } catch {
      /* 持久化失败时排序仍在本次会话生效 */
    }
  }

  /** 更新详情模块的顺序 / 隐藏列表并持久化。 */
  function setDetailModules(value) {
    if (disposed) return;
    detailModulesTouched = true;
    const next = normalizeDetailModules(value);
    const cur = normalizeDetailModules(state.detailModules);
    const same =
      cur.order.join() === next.order.join() &&
      cur.hidden.slice().sort().join() === next.hidden.slice().sort().join();
    if (same) return;
    setState({ detailModules: next });
    persistStorage(DETAIL_MODULES_KEY, next);
  }

  function toggleDetailModule(id) {
    if (!DETAIL_MODULE_IDS.includes(id)) return;
    const cur = normalizeDetailModules(state.detailModules);
    const hidden = cur.hidden.includes(id) ? cur.hidden.filter((x) => x !== id) : cur.hidden.concat([id]);
    setDetailModules({ ...cur, hidden });
  }

  function moveDetailModule(id, direction) {
    const cur = normalizeDetailModules(state.detailModules);
    const i = cur.order.indexOf(id);
    if (i < 0) return;
    const j = i + (direction === "up" ? -1 : 1);
    if (j < 0 || j >= cur.order.length) return;
    const order = cur.order.slice();
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
    setDetailModules({ ...cur, order });
  }

  function resetDetailModules() {
    setDetailModules(defaultDetailModules());
  }

  /** 更新底栏芯片各段的顺序 / 隐藏列表并持久化。 */
  function setBarSegments(value) {
    if (disposed) return;
    barSegmentsTouched = true;
    const next = normalizeBarSegments(value);
    const cur = normalizeBarSegments(state.barSegments);
    const same =
      cur.order.join() === next.order.join() &&
      cur.hidden.slice().sort().join() === next.hidden.slice().sort().join();
    if (same) return;
    setState({ barSegments: next });
    persistStorage(BAR_SEGMENTS_KEY, next);
  }

  function toggleBarSegment(id) {
    if (!BAR_SEGMENT_IDS.includes(id)) return;
    const cur = normalizeBarSegments(state.barSegments);
    const hidden = cur.hidden.includes(id) ? cur.hidden.filter((x) => x !== id) : cur.hidden.concat([id]);
    setBarSegments({ ...cur, hidden });
  }

  function moveBarSegment(id, direction) {
    const cur = normalizeBarSegments(state.barSegments);
    const i = cur.order.indexOf(id);
    if (i < 0) return;
    const j = i + (direction === "up" ? -1 : 1);
    if (j < 0 || j >= cur.order.length) return;
    const order = cur.order.slice();
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
    setBarSegments({ ...cur, order });
  }

  function resetBarSegments() {
    setBarSegments(defaultBarSegments());
  }

  function onPopoverOpen() {
    if (disposed) return;
    void loadUsage();
    if (now() - lastCcSwitchAt >= POKE_MIN_MS) fetchCcSwitch().catch(() => {});
    if (consentBlocked) return;
    const stale = now() - lastLimitsRefreshAt >= POKE_MIN_MS;
    fetchLimits(stale, false).catch(() => {});
  }

  /* ---------- 生命周期 ---------- */

  function onVisible() {
    if (disposed || isHidden()) return;
    void loadUsage();
    void wake();
    if (now() - lastCcSwitchAt >= POKE_MIN_MS) fetchCcSwitch().catch(() => {});
    if (consentBlocked) return;
    const stale = now() - lastLimitsRefreshAt >= LIMITS_FRESH_MS;
    fetchLimits(stale, false).catch(() => {});
  }

  function start() {
    if (started || disposed) return;
    started = true;

    // 订阅在 activate 内同步注册（宿主权限门禁与清理都按注册顺序处理）。
    disposers.push(
      ctx.usage.onChange(() => {
        if (disposed) return;
        scheduleUsageLoad(CHANGE_DEBOUNCE_MS);
      }),
    );
    disposers.push(
      ctx.usage.onScanProgress((p) => {
        if (disposed) return;
        if (p && p.finished) scheduleUsageLoad(CHANGE_DEBOUNCE_MS);
      }),
    );
    disposers.push(
      ctx.events.on("usage://updated", () => {
        if (disposed) return;
        pokeLimits();
        pokeCcSwitch();
      }),
    );
    disposers.push(
      ctx.events.on("usage://done", () => {
        if (disposed) return;
        pokeLimits();
        pokeCcSwitch();
        if (doneTimer) clearTimeout(doneTimer);
        doneTimer = setTimeout(() => {
          doneTimer = null;
          if (!disposed) refreshUsage().catch(() => {});
        }, DONE_DEBOUNCE_MS);
      }),
    );

    usagePoll = setInterval(() => {
      if (!isHidden()) void loadUsage();
    }, POLL_USAGE_MS);
    limitsPoll = setInterval(() => {
      if (isHidden()) return;
      fetchLimits(true, false).catch(() => {});
      fetchCcSwitch().catch(() => {});
    }, POLL_LIMITS_MS);
    wakePoll = setInterval(() => {
      void wake();
    }, WAKE_MS);

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", onVisible);
    }

    // 读取上次在详情里勾选的供应商（隐藏列表）；加载完成前用户已点过则尊重新选择。
    try {
      Promise.resolve(ctx.storage.get(HIDDEN_PROVIDERS_KEY))
        .then((saved) => {
          if (disposed || selectionTouched || !Array.isArray(saved)) return;
          const clean = saved.filter((k) => typeof k === "string" && k);
          if (clean.length === 0) return;
          setState({ excludedProviders: clean });
        })
        .catch(() => {});
    } catch {
      /* 读不到历史选择时按全部显示处理 */
    }

    // 读取上次选择的液态玻璃程度（默认标准）。
    try {
      Promise.resolve(ctx.storage.get(GLASS_LEVEL_KEY))
        .then((saved) => {
          if (disposed || glassTouched) return;
          if (saved === "clear" || saved === "standard") setState({ glassLevel: saved });
        })
        .catch(() => {});
    } catch {
      /* 读不到历史主题时按标准玻璃处理 */
    }

    // 读取上次的液态玻璃开关（默认开启）。
    try {
      Promise.resolve(ctx.storage.get(GLASS_ENABLED_KEY))
        .then((saved) => {
          if (disposed || glassEnabledTouched || typeof saved !== "boolean") return;
          setState({ glassEnabled: saved });
        })
        .catch(() => {});
    } catch {
      /* 读不到历史开关时默认开启玻璃 */
    }

    // 读取上次保存的液态玻璃自定义颜色（默认蓝→粉渐变）。
    try {
      Promise.resolve(ctx.storage.get(GLASS_COLOR_KEY))
        .then((saved) => {
          if (disposed || glassColorTouched || !saved || typeof saved !== "object") return;
          setState({ glassColor: normalizeGlassColor(saved) });
        })
        .catch(() => {});
    } catch {
      /* 读不到历史颜色时按默认蓝粉渐变处理 */
    }

    // 读取底栏 / 详情是否同步液态玻璃设置（默认同步）。
    try {
      Promise.resolve(ctx.storage.get(GLASS_SYNC_KEY))
        .then((saved) => {
          if (disposed || glassSyncTouched || typeof saved !== "boolean") return;
          setState({ glassSync: saved });
        })
        .catch(() => {});
    } catch {
      /* 读不到历史同步设置时按同步处理 */
    }

    // 读取同步关闭时底栏独立的液态玻璃配置。
    try {
      Promise.resolve(ctx.storage.get(GLASS_BAR_KEY))
        .then((saved) => {
          if (disposed || glassBarTouched || !saved || typeof saved !== "object") return;
          setState({ glassBar: normalizeGlassConfig(saved) });
        })
        .catch(() => {});
    } catch {
      /* 读不到底栏独立配置时回退共用设置 */
    }

    // 读取同步关闭时详情独立的液态玻璃配置。
    try {
      Promise.resolve(ctx.storage.get(GLASS_POP_KEY))
        .then((saved) => {
          if (disposed || glassPopTouched || !saved || typeof saved !== "object") return;
          setState({ glassPop: normalizeGlassConfig(saved) });
        })
        .catch(() => {});
    } catch {
      /* 读不到详情独立配置时回退共用设置 */
    }

    // 读取详情模块的顺序与隐藏列表（默认：今日用量 / 限额 / 近 7 天，全部显示）。
    try {
      Promise.resolve(ctx.storage.get(DETAIL_MODULES_KEY))
        .then((saved) => {
          if (disposed || detailModulesTouched || !saved) return;
          setState({ detailModules: normalizeDetailModules(saved) });
        })
        .catch(() => {});
    } catch {
      /* 读不到历史模块设置时使用默认顺序并全部显示 */
    }

    // 读取底栏各段的顺序与隐藏列表（默认：今日用量 / 5h / 本周 / 本月，全部显示）。
    try {
      Promise.resolve(ctx.storage.get(BAR_SEGMENTS_KEY))
        .then((saved) => {
          if (disposed || barSegmentsTouched || !saved) return;
          setState({ barSegments: normalizeBarSegments(saved) });
        })
        .catch(() => {});
    } catch {
      /* 读不到历史底栏设置时使用默认顺序并全部显示 */
    }

    // 读取上次选择的近 7 天排序（默认逆序）。
    try {
      Promise.resolve(ctx.storage.get(DAYS_ORDER_KEY))
        .then((saved) => {
          if (disposed || daysOrderTouched) return;
          if (saved === "asc" || saved === "desc") setState({ daysOrder: saved });
        })
        .catch(() => {});
    } catch {
      /* 读不到历史排序时按正序处理 */
    }

    void loadUsage();
    void wake();
    void initLimits();
    void fetchCcSwitch().catch(() => {});
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    usageSeq += 1;
    limitsSeq += 1;
    ccswitchSeq += 1;
    for (const t of [changeTimer, doneTimer, pokeTimer, ccPokeTimer]) if (t) clearTimeout(t);
    for (const t of [usagePoll, limitsPoll, wakePoll]) if (t) clearInterval(t);
    changeTimer = doneTimer = pokeTimer = ccPokeTimer = null;
    usagePoll = limitsPoll = wakePoll = null;
    if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onVisible);
    for (const d of disposers.splice(0).reverse()) {
      try {
        if (typeof d === "function") d();
      } catch {
        /* 清理阶段吞掉单个 disposer 的错误 */
      }
    }
    listeners.clear();
  }

  return {
    getState: () => state,
    subscribe(cb) {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    start,
    dispose,
    refreshAll,
    retryUsage,
    retryLimits,
    toggleProvider,
    setGlassEnabled,
    setGlassLevel,
    setGlassColor,
    setGlassSync,
    setDaysOrder,
    setDetailModules,
    toggleDetailModule,
    moveDetailModule,
    resetDetailModules,
    setBarSegments,
    toggleBarSegment,
    moveBarSegment,
    resetBarSegments,
    onPopoverOpen,
  };
}

/* ------------------------------------------------------------------ */
/* 动效工具（参考 anime.js 的 easing / stagger 思路，无外部依赖）            */
/* ------------------------------------------------------------------ */

const MOTION_EASE = {
  outExpo: "cubic-bezier(0.16, 1, 0.3, 1)",
  outBack: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  outQuart: "cubic-bezier(0.25, 1, 0.5, 1)",
};

function prefersReducedMotion() {
  try {
    return (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  } catch {
    return false;
  }
}

/** WAAPI 薄封装：不支持 animate 或用户偏好减少动态时静默跳过，不影响组件行为。 */
function motionAnimate(node, keyframes, options) {
  if (!node || typeof node.animate !== "function" || prefersReducedMotion()) return null;
  const opts = Object.assign({ duration: 320, easing: MOTION_EASE.outExpo, fill: "none" }, options || {});
  try {
    const anim = node.animate(keyframes, opts);
    if (anim && anim.finished && typeof anim.finished.catch === "function") anim.finished.catch(() => {});
    return anim;
  } catch {
    return null;
  }
}

/** 复制摘要的降级实现（老 WebView / 无 clipboard API 时）。 */
function fallbackCopyText(text, done) {
  try {
    if (typeof document === "undefined" || typeof document.execCommand !== "function") return;
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    if (ok && typeof done === "function") done();
  } catch {
    /* 忽略：复制失败不弹错 */
  }
}

/* ------------------------------------------------------------------ */
/* 组件（全部通过 ctx.react.createElement 构建，无 JSX）                    */
/* ------------------------------------------------------------------ */

function makeComponents(ctx, monitor) {
  const { createElement: h, useState, useEffect, useRef } = ctx.react;
  const useIsoLayoutEffect = ctx.react.useLayoutEffect || ctx.react.useEffect;

  function GaugeIcon(props) {
    const size = (props && props.size) || 14;
    return h(
      "svg",
      {
        className: (props && props.className) || undefined,
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 2,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": "true",
      },
      h("path", { key: "needle", d: "m12 14 4-4" }),
      h("path", { key: "arc", d: "M3.34 19a10 10 0 1 1 17.32 0" }),
    );
  }

  /* 里程表式数值：数字字符变化时只让变化的数位从下方滚入（参考 DawnUI unit-toggle），
     文本节点仍是原样字符，不影响复制/读屏/测试断言。 */
  function RollingText(props) {
    const text = String(props.text == null ? "" : props.text);
    const tag = props.as || "span";
    let digitIndex = 0;
    const parts = Array.from(text).map((ch, i) => {
      if (ch >= "0" && ch <= "9") {
        const idx = digitIndex++;
        return h(
          "span",
          {
            key: `${i}-${ch}`,
            className: "tub-roll-d",
            style: { "--tub-roll-i": idx },
          },
          ch,
        );
      }
      return ch;
    });
    return h(
      tag,
      { className: (props.className ? props.className + " " : "") + "tub-roll", title: props.title },
      parts,
    );
  }

  function EyeIcon(props) {
    const off = !!(props && props.off);
    return h(
      "svg",
      {
        className: (props && props.className) || undefined,
        width: (props && props.size) || 15,
        height: (props && props.size) || 15,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 2,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": "true",
      },
      h("path", { d: "M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" }),
      h("circle", { cx: 12, cy: 12, r: 2.8 }),
      off ? h("path", { d: "M4 4l16 16" }) : null,
    );
  }

  function CopyIcon(props) {
    const done = !!(props && props.done);
    return h(
      "svg",
      {
        className: (props && props.className) || undefined,
        width: (props && props.size) || 15,
        height: (props && props.size) || 15,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 2,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": "true",
      },
      done
        ? h("path", { d: "M5 12.5l4.2 4.2L19 7", pathLength: 1 })
        : [
            h("rect", { key: "back", x: 8, y: 8, width: 11, height: 11, rx: 2.4, className: "tub-copy-back" }),
            h("rect", { key: "front", x: 5, y: 5, width: 11, height: 11, rx: 2.4, className: "tub-copy-front" }),
          ],
    );
  }

  function Bar(props) {
    const pct = Math.max(0, Math.min(100, Number(props.pct) || 0));
    const tick = props.tick == null ? null : Math.max(0, Math.min(100, Number(props.tick)));
    const level = props.level !== undefined ? props.level : levelOf(Number(props.pct));
    return h(
      "div",
      { className: "tub-bar" + (level ? ` is-${level}` : ""), "aria-hidden": "true" },
      h("div", { className: "tub-bar-fill", style: { width: `${pct}%` } }),
      tick == null ? null : h("span", { className: "tub-bar-tick", style: { left: `${tick}%` } }),
    );
  }

  /* 迷你环形仪表：外圈剩余比例 + 细刻度表示窗口已流逝时间（参考 DawnUI rings / tide-progress）。 */
  function LimitRing(props) {
    const pct = Math.max(0, Math.min(100, Number(props.pct) || 0));
    const tick = Math.max(0, Math.min(100, Number(props.tick) || 0));
    const radius = 14;
    const center = 18;
    const angle = -Math.PI / 2 + (tick / 100) * Math.PI * 2;
    const tickX1 = center + Math.cos(angle) * 10.5;
    const tickY1 = center + Math.sin(angle) * 10.5;
    const tickX2 = center + Math.cos(angle) * 16.8;
    const tickY2 = center + Math.sin(angle) * 16.8;
    return h(
      "svg",
      {
        className: "tub-limit-ring",
        width: 36,
        height: 36,
        viewBox: "0 0 36 36",
        "aria-hidden": "true",
      },
      h("circle", { className: "tub-ring-track", cx: center, cy: center, r: radius, fill: "none", strokeWidth: 3.2 }),
      h("circle", {
        className: "tub-ring-arc",
        cx: center,
        cy: center,
        r: radius,
        fill: "none",
        strokeWidth: 3.2,
        strokeLinecap: "round",
        pathLength: 100,
        strokeDasharray: "100 100",
        strokeDashoffset: 100 - pct,
        transform: `rotate(-90 ${center} ${center})`,
      }),
      h("line", {
        className: "tub-ring-tick",
        x1: tickX1,
        y1: tickY1,
        x2: tickX2,
        y2: tickY2,
        strokeWidth: 1.6,
        strokeLinecap: "round",
      }),
    );
  }

  function LimitRow(props) {
    const w = props.w;
    const nowMs = props.nowMs;
    const privacy = !!props.privacy;
    const used = Number(w.usedPercent) || 0;
    const remaining = remainingPercent(w);
    const level = levelOf(used);
    const rowRef = useRef(null);
    const prevLevelRef = useRef(null);
    const pctText = privacy ? "剩余 ••" : `剩余 ${fmtPct(remaining)}`;
    const subText = privacy ? "已用 •• · 重置于已隐藏" : `已用 ${fmtPct(used)} · ${resetText(w, nowMs)}`;

    // 越线一次性提醒（参考 DawnUI fuel / fever）：只在等级变化、进入警示区时弹一下。
    useEffect(() => {
      const prev = prevLevelRef.current;
      const cur = level || "ok";
      prevLevelRef.current = cur;
      if (!prev || prev === cur || !level) return;
      const root = rowRef.current;
      if (!root) return;
      const fill = root.querySelector(".tub-bar-fill");
      if (fill) {
        motionAnimate(
          fill,
          [
            { transform: "scaleX(1)" },
            { transform: "scaleX(1.06)", offset: 0.35 },
            { transform: "scaleX(1)" },
          ],
          { duration: 560, easing: MOTION_EASE.outExpo },
        );
      }
      const pctEl = root.querySelector(".tub-limit-pct");
      if (pctEl) {
        motionAnimate(
          pctEl,
          [
            { transform: "scale(1)" },
            { transform: "scale(1.12)", offset: 0.4 },
            { transform: "scale(1)" },
          ],
          { duration: 460, easing: MOTION_EASE.outBack },
        );
      }
    }, [level]);

    return h(
      "div",
      { ref: rowRef, className: "tub-limit" + (level ? ` is-${level}` : "") },
      h(
        "div",
        { className: "tub-limit-head" },
        h(
          "span",
          { className: "tub-limit-title" },
          h(LimitRing, { pct: remaining, tick: elapsedPercent(w, nowMs) }),
          h("span", { className: "tub-limit-name" }, windowLabel(w)),
        ),
        h(RollingText, {
          as: "span",
          className: "tub-limit-pct" + (level ? ` is-${level}` : ""),
          title: privacy ? "已隐藏" : `已用 ${fmtPct(used)}`,
          text: pctText,
        }),
      ),
      h(Bar, { pct: remaining, tick: elapsedPercent(w, nowMs), level }),
      h("div", { className: "tub-limit-sub" }, subText),
    );
  }

  function ProviderCard(props) {
    const p = props.p;
    const nowMs = props.nowMs;
    const privacy = !!props.privacy;
    const windows = (Array.isArray(p.windows) ? p.windows : []).slice().sort((a, b) => windowRank(a) - windowRank(b));
    const stale = isStaleProvider(p);
    const statusText = p.status && p.status !== "ok" ? providerStatusText(p) : null;
    const extra = p.extra && Number(p.extra.limitUsd) > 0 ? p.extra : null;
    const extraPct = extra ? (Number(extra.usedUsd) / Number(extra.limitUsd)) * 100 : 0;

    const head = h(
      "div",
      { className: "tub-provider-head" },
      h("span", { className: "tub-provider-name" }, providerLabel(p)),
      p.badge ? h("span", { className: "tub-badge" }, p.badge) : null,
      p.plan ? h("span", { className: "tub-badge" }, p.plan) : null,
      statusText
        ? h("span", { className: "tub-badge" + (windows.length ? " is-stale" : "") }, windows.length ? `${statusText} · 上次数据` : statusText)
        : null,
      p.fetchedAt
        ? h("span", { className: "tub-badge is-fetched" }, `更新于 ${fmtAgo(nowMs - p.fetchedAt)}`)
        : null,
    );

    let body = null;
    if (windows.length > 0) {
      body = h(
        "div",
        null,
        windows.map((w, i) => h(LimitRow, { key: `${p.id}-${w.id || i}`, w, nowMs, privacy })),
      );
    } else {
      let text = "暂无限额窗口数据。";
      if (p.status === "signedOut") {
        text =
          p.id === "claude"
            ? "未检测到 Claude 官方订阅登录，读不到 5 小时 / 每周限额。CC GUI 只读取 Claude Code 的 OAuth 登录（Keychain 或 ~/.claude/.credentials.json）；通过第三方中转使用时没有这项数据。"
            : `未检测到 ${providerLabel(p)} 登录，无法读取限额。${loginHint(p.id)}`;
      } else if (p.status === "expired") text = `登录已过期，无法读取限额。${loginHint(p.id)}`;
      else if (p.status === "rateLimited") {
        text = p.retryAt ? `请求受限，将于 ${fmtResetAt(p.retryAt, nowMs)} 后自动重试。` : "请求受限，稍后会自动重试。";
      } else if (p.status === "offline") text = "当前离线，联网后会自动重试。";
      else if (p.status === "error") text = `获取限额失败${p.error ? `：${p.error}` : "。"}`;
      else if (p.error) text = p.error;
      body = h("div", { className: "tub-provider-note" }, text);
    }

    const mainWindows = pickMainWindows(p);
    const onlyLongWindow = windows.length > 0 && !mainWindows.session && !mainWindows.weekly;

    return h(
      "div",
      { className: "tub-provider", "data-provider-id": p.id },
      head,
      body,
      p.source === "ccswitch"
        ? h(
            "div",
            { className: "tub-provider-note" },
            "来自 CC Switch 当前启用的 Claude 提供方；百分比为 OpenCode Go 套餐 5 小时 / 每周 / 每月额度的剩余比例。",
          )
        : null,
      onlyLongWindow
        ? h("div", { className: "tub-provider-note" }, "当前套餐只返回了月限额窗口，没有 5 小时 / 每周窗口。")
        : null,
      stale && windows.length > 0
        ? h(
            "div",
            { className: "tub-provider-note" },
            p.status === "rateLimited"
              ? p.retryAt
                ? `显示的是上次成功获取的数据；请求受限，将于 ${fmtResetAt(p.retryAt, nowMs)} 后自动重试。`
                : "显示的是上次成功获取的数据；请求受限，稍后会自动重试。"
              : "显示的是上次成功获取的数据；当前离线。",
          )
        : null,
      p.error && windows.length > 0 && !stale ? h("div", { className: "tub-provider-note tub-note-err" }, p.error) : null,
      extra
        ? h(
            "div",
            { className: "tub-extra" },
            h("span", null, "额外用量"),
            h(
              "b",
              null,
              privacy
                ? "$•• / $••"
                : `${fmtUsd(Number(extra.usedUsd) || 0)} / ${fmtUsd(Number(extra.limitUsd) || 0)}`,
            ),
            h("div", { className: "tub-extra-bar" }, h(Bar, { pct: extraPct, tick: null })),
          )
        : null,
    );
  }

  function TodayCard(props) {
    const sum = props.sum;
    const today = props.today;
    const usage = props.usage;
    const onRetry = props.onRetry;
    const privacy = !!props.privacy;
    const hasRows = usage.rows.length > 0;
    let body = null;
    if (usage.phase === "loading" && !hasRows) {
      body = h("div", { className: "tub-empty" }, "正在读取本机用量…");
    } else if (usage.phase === "error" && !hasRows) {
      body = h(
        "div",
        { className: "tub-empty" },
        h("div", { className: "tub-note-err" }, `用量读取失败：${usage.error || "未知错误"}`),
        h("button", { type: "button", className: "tub-btn tub-btn-sm", onClick: onRetry }, "重试"),
      );
    } else {
      const foot = [`${privacy ? "••" : sum.requests} 次请求`];
      if (sum.unknownModels.length > 0) foot.push(`${sum.unknownModels.length} 个模型无价格，费用未计入`);
      body = h(
        "div",
        null,
        h(
          "div",
          { className: "tub-today" },
          privacy
            ? h("b", { className: "tub-today-num" }, "•••")
            : h(RollingText, { as: "b", className: "tub-today-num", text: fmtTokens(sum.tokens) }),
          h("span", { className: "tub-today-unit" }, "tokens"),
          sum.hasCost
            ? h("span", { className: "tub-today-cost" }, privacy ? "≈ $••" : `≈ ${fmtUsd(sum.cost)}`)
            : null,
        ),
        h(
          "div",
          { className: "tub-split" },
          [["输入", sum.input], ["输出", sum.output], ["缓存读", sum.cacheRead], ["缓存写", sum.cacheWrite]].map(([label, value]) =>
            h(
              "div",
              { key: label, className: "tub-split-item" },
              h("span", null, label),
              h("b", null, privacy ? "••" : fmtTokens(value)),
            ),
          ),
        ),
        h("div", { className: "tub-card-foot" }, foot.join(" · ")),
      );
    }
    return h(
      "div",
      { className: "tub-card", "data-module": "today" },
      h(
        "div",
        { className: "tub-card-head" },
        h("span", { className: "tub-card-title" }, "今日用量"),
        h("span", { className: "tub-card-date" }, fmtDayLong(today)),
      ),
      body,
      usage.error && hasRows
        ? h("div", { className: "tub-note tub-note-err tub-mt" }, `用量刷新失败：${usage.error}`)
        : null,
    );
  }

  function DaysCard(props) {
    const days = props.days;
    const today = props.today;
    const weekSum = props.weekSum;
    const privacy = !!props.privacy;
    const order = normalizeDaysOrder(props.order);
    const ordered = order === "desc" ? days.slice().reverse() : days;
    const max = Math.max(1, ...days.map((d) => d.tokens));
    const [hoverKey, setHoverKey] = useState(null);
    const [pinKey, setPinKey] = useState(null);
    const activeKey = hoverKey || pinKey;
    const active = activeKey ? ordered.find((d) => d.key === activeKey) || null : null;
    const activeIndex = active ? ordered.indexOf(active) : -1;

    const stepActive = (delta) => {
      if (!ordered.length) return;
      let idx = activeIndex;
      if (idx < 0) {
        idx = ordered.findIndex((d) => d.key === today);
        if (idx < 0) idx = ordered.length - 1;
      } else {
        idx = Math.max(0, Math.min(ordered.length - 1, idx + delta));
      }
      setHoverKey(null);
      setPinKey(ordered[idx].key);
    };

    return h(
      "div",
      { className: "tub-card", "data-module": "days" },
      h(
        "div",
        { className: "tub-card-head tub-days-head" },
        h("span", { className: "tub-card-title" }, "近 7 天"),
        h(
          "div",
          { className: "tub-days-tools" },
          h(
            "span",
            { className: "tub-card-date" },
            privacy ? "本周（周一至今）•• tok" : `本周（周一至今）${fmtTokens(weekSum.tokens)} tok`,
          ),
        ),
      ),
      h(
        "div",
        { className: "tub-day-preview" + (active ? " is-on" : ""), "aria-live": "polite" },
        active
          ? [
              h("span", { key: "date", className: "tub-day-preview-date" }, fmtDayLong(active.key)),
              h(
                "b",
                { key: "tok", className: "tub-day-preview-tok" },
                privacy ? "•• tokens" : `${fmtTokens(active.tokens)} tokens`,
              ),
              active.hasCost && active.cost > 0
                ? h(
                    "span",
                    { key: "cost", className: "tub-day-preview-cost" },
                    privacy ? "≈ $••" : `≈ ${fmtUsd(active.cost)}`,
                  )
                : null,
              h(
                "span",
                { key: "req", className: "tub-day-preview-req" },
                privacy ? "•• 次请求" : `${active.requests} 次请求`,
              ),
            ]
          : "悬停、点击或按方向键查看每日明细",
      ),
      h(
        "div",
        {
          className: "tub-days",
          role: "group",
          "aria-label": "近 7 天用量明细（方向键切换日期）",
          tabIndex: 0,
          onKeyDown: (e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowRight") {
              e.preventDefault();
              stepActive(1);
            } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
              e.preventDefault();
              stepActive(-1);
            } else if (e.key === "Escape" && (hoverKey || pinKey)) {
              e.stopPropagation();
              setHoverKey(null);
              setPinKey(null);
            }
          },
          onPointerLeave: () => setHoverKey(null),
        },
        ordered.map((d, idx) => {
          const width = d.tokens > 0 ? Math.max(2, (d.tokens / max) * 100) : 0;
          const isActive = activeKey === d.key;
          const isPinned = pinKey === d.key;
          return h(
            "div",
            {
              key: d.key,
              className:
                "tub-day" +
                (d.key === today ? " is-today" : "") +
                (isActive ? " is-active" : "") +
                (activeKey && !isActive ? " is-dim" : "") +
                (isPinned ? " is-pinned" : ""),
              style: { "--tub-i": idx },
              "data-day-key": d.key,
              onPointerEnter: () => setHoverKey(d.key),
              onPointerMove: () => {
                if (hoverKey !== d.key) setHoverKey(d.key);
              },
              onClick: () => {
                setPinKey((cur) => (cur === d.key ? null : d.key));
                setHoverKey(null);
              },
            },
            h("span", { className: "tub-day-lbl" }, fmtDay(d.key, today)),
            h("div", { className: "tub-day-bar" }, h("div", { className: "tub-day-fill", style: { width: `${width}%` } })),
            h("span", { className: "tub-day-num" }, privacy ? "••" : fmtTokens(d.tokens)),
            h(
              "span",
              { className: "tub-day-cost" },
              privacy ? (d.hasCost && d.cost > 0 ? "$••" : "") : d.hasCost && d.cost > 0 ? fmtUsd(d.cost) : "",
            ),
          );
        }),
      ),
    );
  }

  /* 高级取色：色相环 + 饱和度/亮度方块 + HEX 输入（参考 DawnUI colour-wheel）。
     原生 color input 保留在字段里作为无障碍/键盘回退。 */
  function ColorField(props) {
    const lbl = props.label;
    const fieldKey = props.fieldKey;
    const value = normalizeHexColor(props.value, "#000000");
    const disabled = !!props.disabled;
    const [open, setOpen] = useState(false);
    const [popPos, setPopPos] = useState(null);
    const rootRef = useRef(null);
    const advRef = useRef(null);
    const wheelRef = useRef(null);
    const svRef = useRef(null);
    const dragRef = useRef(null);
    const lastEmittedRef = useRef(value);
    const initialHsv = (() => {
      const rgb = hexToRgb(value);
      return rgbToHsv(rgb.r, rgb.g, rgb.b);
    })();
    const [hsv, setHsv] = useState(initialHsv);
    const hsvRef = useRef(initialHsv);
    const [hexText, setHexText] = useState(value);

    // 外部值变化（原生取色器 / 预设 / 撤销）时同步内部 HSV 和 HEX。
    useEffect(() => {
      if (value === lastEmittedRef.current) return;
      lastEmittedRef.current = value;
      const rgb = hexToRgb(value);
      const next = rgbToHsv(rgb.r, rgb.g, rgb.b);
      hsvRef.current = next;
      setHsv(next);
      setHexText(value);
    }, [value]);

    useEffect(() => {
      if (disabled && open) setOpen(false);
    }, [disabled, open]);

    // 打开时读取当前值并定位弹层（fixed 定位，避免被卡片的 overflow:hidden 裁切）。
    const openPicker = () => {
      if (open) {
        setOpen(false);
        return;
      }
      const btn = advRef.current;
      if (btn && typeof btn.getBoundingClientRect === "function" && typeof window !== "undefined") {
        const r = btn.getBoundingClientRect();
        const pw = 212;
        const ph = 272;
        const vw = window.innerWidth || 1024;
        const vh = window.innerHeight || 768;
        const left = Math.max(8, Math.min(vw - pw - 8, r.right - pw));
        const top = Math.max(8, Math.min(vh - ph - 8, r.bottom + 8));
        setPopPos({ left, top });
      }
      const rgb = hexToRgb(value);
      const next = rgbToHsv(rgb.r, rgb.g, rgb.b);
      hsvRef.current = next;
      setHsv(next);
      setHexText(value);
      lastEmittedRef.current = value;
      setOpen(true);
    };

    useEffect(() => {
      if (!open) return;
      const onDoc = (e) => {
        const root = rootRef.current;
        if (root && e.target && root.contains(e.target)) return;
        setOpen(false);
      };
      const onKey = (e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          setOpen(false);
          if (advRef.current && typeof advRef.current.focus === "function") advRef.current.focus();
        }
      };
      const onScroll = () => setOpen(false);
      document.addEventListener("pointerdown", onDoc, true);
      document.addEventListener("keydown", onKey);
      window.addEventListener("scroll", onScroll, true);
      window.addEventListener("resize", onScroll);
      return () => {
        document.removeEventListener("pointerdown", onDoc, true);
        document.removeEventListener("keydown", onKey);
        window.removeEventListener("scroll", onScroll, true);
        window.removeEventListener("resize", onScroll);
      };
    }, [open]);

    const emitHsv = (h, s, v) => {
      const hh = ((h % 360) + 360) % 360;
      const ss = Math.max(0, Math.min(100, s));
      const vv = Math.max(0, Math.min(100, v));
      const hex = hsvToHex(hh, ss, vv);
      const next = { h: hh, s: ss, v: vv };
      hsvRef.current = next;
      setHsv(next);
      setHexText(hex);
      if (hex !== lastEmittedRef.current) {
        lastEmittedRef.current = hex;
        props.onChange(hex);
      }
    };

    const updateFromEvent = (mode, e) => {
      const cur = hsvRef.current;
      if (mode === "hue") {
        const wheel = wheelRef.current;
        if (!wheel) return;
        const r = wheel.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
        deg = ((deg % 360) + 360) % 360;
        emitHsv(deg, cur.s, cur.v);
      } else {
        const sv = svRef.current;
        if (!sv) return;
        const r = sv.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
        const y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
        emitHsv(cur.h, x * 100, (1 - y) * 100);
      }
    };

    const onHexChange = (raw) => {
      setHexText(raw);
      const v = String(raw || "").trim().toLowerCase();
      const candidate = v.startsWith("#") ? v : `#${v}`;
      if (HEX_COLOR_RE.test(candidate)) {
        const prev = lastEmittedRef.current;
        lastEmittedRef.current = candidate;
        const rgb = hexToRgb(candidate);
        const next = rgbToHsv(rgb.r, rgb.g, rgb.b);
        hsvRef.current = next;
        setHsv(next);
        if (candidate !== prev) props.onChange(candidate);
      }
    };

    const applyColor = (inputValue) => {
      const v = normalizeHexColor(inputValue, null);
      if (!v) return;
      const prev = lastEmittedRef.current;
      lastEmittedRef.current = v;
      const rgb = hexToRgb(v);
      const next = rgbToHsv(rgb.r, rgb.g, rgb.b);
      hsvRef.current = next;
      setHsv(next);
      setHexText(v);
      if (v !== prev) props.onChange(v);
    };

    return h(
      "div",
      { ref: rootRef, className: "tub-color-field" },
      h("span", { className: "tub-color-lbl" }, lbl),
      h(
        "span",
        { className: "tub-color-ctl" },
        h("input", {
          type: "color",
          className: "tub-color-input",
          value,
          disabled,
          "aria-label": lbl,
          onInput: (e) => applyColor(e.target.value),
          onChange: (e) => applyColor(e.target.value),
        }),
        h("code", { className: "tub-color-hex" }, value),
        h(
          "button",
          {
            ref: advRef,
            type: "button",
            className: "tub-color-adv" + (open ? " is-open" : ""),
            disabled,
            "aria-label": `高级取色：${lbl}`,
            "aria-haspopup": "dialog",
            "aria-expanded": open,
            title: "高级取色（色相环）",
            onClick: openPicker,
          },
          "调色",
        ),
      ),
      open && !disabled
        ? h(
            "div",
            {
              className: "tub-color-pop",
              role: "dialog",
              "aria-label": `${lbl}高级取色`,
              style: popPos ? { left: `${popPos.left}px`, top: `${popPos.top}px` } : undefined,
            },
            h(
              "div",
              {
                ref: wheelRef,
                className: "tub-cwheel",
                "aria-hidden": "true",
                onPointerDown: (e) => {
                  const target = e.target;
                  const mode =
                    target && typeof target.closest === "function" && target.closest(".tub-cwheel-sv") ? "sv" : "hue";
                  dragRef.current = mode;
                  try {
                    if (typeof e.currentTarget.setPointerCapture === "function") e.currentTarget.setPointerCapture(e.pointerId);
                  } catch {
                    /* 忽略 */
                  }
                  updateFromEvent(mode, e);
                },
                onPointerMove: (e) => {
                  if (dragRef.current) updateFromEvent(dragRef.current, e);
                },
                onPointerUp: (e) => {
                  dragRef.current = null;
                  try {
                    if (typeof e.currentTarget.releasePointerCapture === "function") e.currentTarget.releasePointerCapture(e.pointerId);
                  } catch {
                    /* 忽略 */
                  }
                },
                onPointerCancel: () => {
                  dragRef.current = null;
                },
              },
              h("span", {
                className: "tub-cwheel-hue-knob",
                style: {
                  transform: `rotate(${hsv.h}deg) translateY(-59px)`,
                  backgroundColor: `hsl(${hsv.h} 100% 50%)`,
                },
              }),
              h(
                "span",
                {
                  ref: svRef,
                  className: "tub-cwheel-sv",
                  style: {
                    backgroundColor: `hsl(${hsv.h} 100% 50%)`,
                    backgroundImage:
                      "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
                  },
                },
                h("span", {
                  className: "tub-cwheel-sv-dot",
                  style: { left: `${hsv.s}%`, top: `${100 - hsv.v}%` },
                }),
              ),
            ),
            h(
              "label",
              { className: "tub-cwheel-hex" },
              h("span", null, "HEX"),
              h("input", {
                type: "text",
                className: "tub-cwheel-hex-input",
                value: hexText,
                maxLength: 7,
                spellCheck: false,
                autoComplete: "off",
                "aria-label": `${lbl} HEX 颜色`,
                onInput: (e) => onHexChange(e.target.value),
                onChange: (e) => onHexChange(e.target.value),
                onBlur: () => setHexText(value),
              }),
            ),
          )
        : null,
    );
  }

  function computePopoverPos(anchor) {
    if (!anchor || typeof window === "undefined") return null;
    const r = anchor.getBoundingClientRect();
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const width = Math.max(240, Math.min(430, vw - 16));
    const left = Math.min(Math.max(8, r.left - 4), Math.max(8, vw - width - 8));
    return {
      left,
      bottom: Math.max(8, vh - r.top + 6),
      width,
      maxHeight: Math.max(180, r.top - 14),
    };
  }

  function Popover(props) {
    const anchorRef = props.anchorRef;
    const onClose = props.onClose;
    const state = props.state;
    const view = props.view;
    const nowMs = props.nowMs;
    const privacy = !!props.privacy;
    const popRef = useRef(null);
    const providerListRef = useRef(null);
    const providerTopsRef = useRef(null);
    const [pos, setPos] = useState(() => computePopoverPos(anchorRef.current));
    const [refreshDone, setRefreshDone] = useState(false);
    const [copied, setCopied] = useState(false);
    const copyTimerRef = useRef(0);
    const wasRefreshingRef = useRef(false);

    useEffect(
      () => () => {
        clearTimeout(copyTimerRef.current);
      },
      [],
    );

    const summaryText = (() => {
      const parts = [`今日 ${fmtTokens(view.todaySum.tokens)} tokens`];
      if (view.todaySum.hasCost) parts.push(`≈ ${fmtUsd(view.todaySum.cost)}`);
      const winText = (label, w) => `${label} 余 ${w ? fmtPct(remainingPercent(w)) : "—"}`;
      parts.push(winText("5h", view.session), winText("本周", view.weekly), winText("本月", view.monthly));
      return `Token 用量摘要：${parts.join(" · ")}`;
    })();

    const copySummary = () => {
      const text = summaryText;
      const done = () => {
        setCopied(true);
        clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(() => setCopied(false), 1300);
      };
      try {
        if (
          typeof navigator !== "undefined" &&
          navigator.clipboard &&
          typeof navigator.clipboard.writeText === "function"
        ) {
          navigator.clipboard.writeText(text).then(done, () => fallbackCopyText(text, done));
          return;
        }
      } catch {
        /* fall through */
      }
      fallbackCopyText(text, done);
    };

    // 刷新结束后的短暂对勾确认（参考 DawnUI download-ring）。
    useEffect(() => {
      const was = wasRefreshingRef.current;
      wasRefreshingRef.current = !!state.refreshing;
      if (was && !state.refreshing) {
        setRefreshDone(true);
        const timer = setTimeout(() => setRefreshDone(false), 950);
        return () => clearTimeout(timer);
      }
    }, [state.refreshing]);

    useIsoLayoutEffect(() => {
      const update = () => setPos(computePopoverPos(anchorRef.current));
      update();
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }, [anchorRef]);

    useEffect(() => {
      const node = popRef.current;
      if (node && typeof node.focus === "function") {
        try {
          node.focus({ preventScroll: true });
        } catch {
          node.focus();
        }
      }
      const onKey = (e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onClose(true);
        }
      };
      const onPointer = (e) => {
        const target = e.target;
        if (popRef.current && target && popRef.current.contains(target)) return;
        if (anchorRef.current && target && anchorRef.current.contains(target)) return;
        onClose(false);
      };
      document.addEventListener("keydown", onKey);
      document.addEventListener("pointerdown", onPointer, true);
      return () => {
        document.removeEventListener("keydown", onKey);
        document.removeEventListener("pointerdown", onPointer, true);
      };
    }, []);

    const usage = state.usage;
    const limits = state.limits;
    const cc = state.ccswitch || { phase: "idle", quota: null, error: null, note: null, fetching: false };
    const providers = (limits.providers || []).slice().sort((a, b) => {
      const ai = PROVIDERS.indexOf(a.id);
      const bi = PROVIDERS.indexOf(b.id);
      return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
    });

    const ccQuota = cc.quota && Array.isArray(cc.quota.windows) && cc.quota.windows.length ? cc.quota : null;
    const excluded = Array.isArray(state.excludedProviders) ? state.excludedProviders : [];
    const isShown = (key) => !excluded.includes(key);

    // 可选供应商：当前有配额的 CC Switch 提供方 + 宿主返回的 Claude / Codex。
    const options = [];
    if (ccQuota) options.push({ key: "ccswitch", label: providerLabel(ccQuota) });
    for (const p of providers) options.push({ key: p.id, label: providerLabel(p) });

    const ccSelected = isShown("ccswitch");
    const visibleHostProviders = providers.filter((p) => isShown(p.id));
    const hostAllHidden = providers.length > 0 && visibleHostProviders.length === 0;

    const blocks = [];
    if (options.length > 0) {
      blocks.push(
        h(
          "div",
          { key: "picker", className: "tub-picker", role: "group", "aria-label": "选择详情里显示的供应商" },
          h("span", { className: "tub-picker-lbl" }, "显示"),
          options.map((opt) => {
            const on = isShown(opt.key);
            return h(
              "button",
              {
                key: opt.key,
                type: "button",
                className: "tub-toggle" + (on ? " is-on" : ""),
                role: "checkbox",
                "aria-checked": on,
                title: on ? `点击隐藏 ${opt.label}` : `点击显示 ${opt.label}`,
                onClick: () => monitor.toggleProvider(opt.key),
              },
              h(
                "span",
                { className: "tub-toggle-box", "aria-hidden": "true" },
                on
                  ? h(
                      "svg",
                      {
                        width: 9,
                        height: 9,
                        viewBox: "0 0 24 24",
                        fill: "none",
                        stroke: "currentColor",
                        strokeWidth: 3.4,
                        strokeLinecap: "round",
                        strokeLinejoin: "round",
                      },
                      h("path", { d: "M5 12.5l4.2 4.2L19 7", pathLength: 1 }),
                    )
                  : null,
              ),
              h("span", { className: "tub-toggle-lbl" }, opt.label),
            );
          }),
        ),
      );
    }

    if (ccQuota) {
      if (ccSelected) {
        blocks.push(h(ProviderCard, { key: "ccswitch", p: ccQuota, nowMs, privacy }));
        if (cc.error) {
          blocks.push(
            h("div", { key: "cc-err", className: "tub-note tub-note-err" }, `CC Switch 配额刷新失败：${cc.error}（显示的是上次数据）`),
          );
        }
      }
    } else if (cc.error) {
      blocks.push(
        h(
          "div",
          { key: "cc-err", className: "tub-alert" },
          h("div", null, `CC Switch 配额读取失败：${cc.error}`),
          h("div", { className: "tub-alert-sub" }, "确认 CC Switch 已安装，且当前 Claude 提供方为 OpenCode Go；右上角「刷新」可重试。"),
        ),
      );
    } else if (cc.note) {
      blocks.push(h("div", { key: "cc-note", className: "tub-note" }, cc.note));
    }

    if (!hostAllHidden) {
      if (limits.consentBlocked) {
        blocks.push(
          h(
            "div",
            { key: "consent", className: "tub-alert" },
            h("div", null, "尚未授权读取本机 CLI 登录信息，所以看不到 Claude / Codex 官方限额。用量统计不受影响。"),
            h("div", { className: "tub-alert-sub" }, "点击重试会再次弹出授权确认；拒绝后需在 CC GUI 的插件详情页重新允许。"),
            h(
              "button",
              { type: "button", className: "tub-btn tub-btn-sm", disabled: limits.fetching, onClick: props.onRetryLimits },
              limits.fetching ? "等待授权…" : "重试",
            ),
          ),
        );
      } else if (visibleHostProviders.length > 0) {
        for (const p of visibleHostProviders) blocks.push(h(ProviderCard, { key: p.id, p, nowMs, privacy }));
        if (limits.error) {
          blocks.push(
            h("div", { key: "host-err", className: "tub-note tub-note-err" }, `官方限额刷新失败：${limits.error}（显示的是上次数据）`),
          );
        }
      } else if (limits.phase === "idle" || limits.phase === "loading") {
        if (!ccQuota && !cc.error && !cc.note) {
          blocks.push(h("div", { key: "host-loading", className: "tub-empty" }, "正在读取限额…"));
        }
      } else if (limits.error) {
        blocks.push(
          h(
            "div",
            { key: "host-err", className: "tub-alert" },
            h("div", null, `官方限额读取失败：${limits.error}`),
            h("div", { className: "tub-alert-sub" }, "可能是网络问题，稍后会自动重试；也可以点右上角「刷新」立即重试。"),
            h(
              "button",
              { type: "button", className: "tub-btn tub-btn-sm", disabled: limits.fetching, onClick: props.onRetryLimits },
              limits.fetching ? "重试中…" : "重试",
            ),
          ),
        );
      }
    }

    const selectedCardCount = (ccQuota && ccSelected ? 1 : 0) + (limits.consentBlocked ? 0 : visibleHostProviders.length);
    if (options.length > 0 && selectedCardCount === 0) {
      blocks.push(h("div", { key: "none-selected", className: "tub-empty" }, "未选择任何供应商，点击上方标签即可重新显示。"));
    }
    if (options.length > 0) {
      blocks.push(
        h(
          "div",
          { key: "priority-note", className: "tub-note" },
          "底栏百分比始终优先显示 CC Switch 配额（如 OpenCode Go），没有时显示 Claude / Codex 官方限额；上方勾选只控制详情里显示哪些卡片。",
        ),
      );
    }

    const limitsBody = blocks.length
      ? h("div", { ref: providerListRef, className: "tub-providers" }, blocks)
      : h("div", { className: "tub-empty" }, "暂无可读取的限额数据。");

    // 供应商卡片切换时只让受影响的卡片入场/让位，其余卡片平滑滑到新位置（参考 DawnUI mode-switch / sort）。
    const providerSig =
      (ccQuota ? `cc:${ccQuota.id}` : "cc:-") +
      "|" +
      providers.map((p) => `${isShown(p.id) ? "+" : "-"}${p.id}`).join(",") +
      "|" +
      (limits.consentBlocked ? "1" : "0") +
      "|" +
      limits.phase;
    useIsoLayoutEffect(() => {
      const root = providerListRef.current;
      if (!root) return;
      const nodes = root.querySelectorAll("[data-provider-id]");
      const next = new Map();
      nodes.forEach((node) => {
        const id = node.getAttribute("data-provider-id");
        const top = node.getBoundingClientRect().top;
        next.set(id, top);
        const prevTop = providerTopsRef.current && providerTopsRef.current.get(id);
        if (prevTop == null) return;
        const dy = prevTop - top;
        if (Math.abs(dy) < 1) return;
        motionAnimate(
          node,
          [{ transform: `translateY(${dy}px)` }, { transform: "translateY(0)" }],
          { duration: 300, easing: MOTION_EASE.outExpo },
        );
      });
      providerTopsRef.current = next;
    }, [providerSig]);

    const footLeft = usage.scannedAt
      ? `用量来自本机 CLI 日志，不上传 · 扫描于 ${fmtAgo(nowMs - usage.scannedAt)}`
      : "用量来自本机 CLI 日志，不上传";
    const popGlass = glassConfigFor(state, "pop");
    const glassLevel = popGlass.level;
    const glassOn = popGlass.enabled;
    const glassClass = glassOn ? `tub-glass tub-glass-${glassLevel}` : "";
    const tint = glassTintPair(popGlass.color);
    const tintStyle = { "--tub-tint-a": tint.a, "--tub-tint-b": tint.b };

    return h(
      "div",
      {
        ref: popRef,
        className: "tub-root tub-pop" + (glassClass ? " " + glassClass : "") + (privacy ? " tub-privacy" : ""),
        role: "dialog",
        "aria-label": "Token 用量详情",
        tabIndex: -1,
        style: pos
          ? {
              ...tintStyle,
              left: `${pos.left}px`,
              bottom: `${pos.bottom}px`,
              width: `${pos.width}px`,
              maxHeight: `${pos.maxHeight}px`,
            }
          : { ...tintStyle, visibility: "hidden" },
      },
      glassOn ? h("span", { key: "glass-aura", className: "tub-glass-aura", "aria-hidden": "true" }) : null,
      glassOn ? h("span", { key: "glass-rim", className: "tub-glass-rim", "aria-hidden": "true" }) : null,
      h(
        "header",
        { className: "tub-pop-head" },
        h(GaugeIcon, { size: 18, className: "tub-pop-head-icon" }),
        h(
          "div",
          { className: "tub-pop-heads" },
          h("div", { className: "tub-pop-title" }, "Token 用量与限额"),
          h(
            "div",
            { className: "tub-pop-sub" },
            usage.scanning
              ? "正在扫描本机日志…"
              : usage.phase === "loading" && !usage.rows.length
                ? "正在读取本机用量…"
                : privacy
                  ? "今日 •• · 本周 •• tokens"
                  : `今日 ${fmtTokens(view.todaySum.tokens)} · 本周 ${fmtTokens(view.weekSum.tokens)} tokens`,
          ),
        ),
        h(
          "button",
          {
            type: "button",
            className: "tub-icon-btn tub-privacy-btn" + (privacy ? " is-on" : ""),
            title: privacy ? "显示数值" : "隐藏数值（方便截图）",
            "aria-label": privacy ? "显示数值" : "隐藏数值",
            "aria-pressed": privacy,
            onClick: props.onTogglePrivacy,
          },
          h(EyeIcon, { off: privacy }),
        ),
        h(
          "button",
          {
            type: "button",
            className: "tub-icon-btn tub-copy-btn" + (copied ? " is-copied" : ""),
            title: copied ? "已复制用量摘要" : "复制用量摘要",
            "aria-label": copied ? "已复制用量摘要" : "复制用量摘要",
            onClick: copySummary,
          },
          h(CopyIcon, { done: copied }),
          copied ? h("span", { className: "tub-sr", role: "status" }, "已复制用量摘要") : null,
        ),
        h(
          "button",
          {
            type: "button",
            className: "tub-btn tub-btn-refresh" + (state.refreshing ? " is-busy" : ""),
            disabled: state.refreshing,
            title: "重新读取用量并刷新限额",
            onClick: props.onRefresh,
          },
          state.refreshing
            ? h(
                "svg",
                {
                  className: "tub-refresh-ico tub-refresh-ring",
                  width: 12,
                  height: 12,
                  viewBox: "0 0 24 24",
                  fill: "none",
                  stroke: "currentColor",
                  strokeWidth: 2.6,
                  strokeLinecap: "round",
                  "aria-hidden": "true",
                },
                h("circle", { cx: 12, cy: 12, r: 8, strokeOpacity: 0.28 }),
                h("path", { d: "M20 12a8 8 0 0 0-8-8" }),
              )
            : refreshDone
              ? h(
                  "svg",
                  {
                    className: "tub-refresh-ico tub-refresh-done",
                    width: 12,
                    height: 12,
                    viewBox: "0 0 24 24",
                    fill: "none",
                    stroke: "currentColor",
                    strokeWidth: 2.6,
                    strokeLinecap: "round",
                    strokeLinejoin: "round",
                    "aria-hidden": "true",
                  },
                  h("path", { d: "M5 12.5l4.2 4.2L19 7", pathLength: 1 }),
                )
              : h(
                  "svg",
                  {
                    className: "tub-refresh-ico",
                    width: 12,
                    height: 12,
                    viewBox: "0 0 24 24",
                    fill: "none",
                    stroke: "currentColor",
                    strokeWidth: 2.2,
                    strokeLinecap: "round",
                    strokeLinejoin: "round",
                    "aria-hidden": "true",
                  },
                  h("path", { d: "M21 12a9 9 0 1 1-2.64-6.36" }),
                  h("path", { d: "M21 3v6h-6" }),
                ),
          state.refreshing ? "刷新中…" : refreshDone ? "已刷新" : "刷新",
        ),
        h(
          "button",
          {
            type: "button",
            className: "tub-btn",
            title: "打开插件设置（主题 / 液态玻璃）",
            onClick: props.onOpenSettings,
          },
          "设置",
        ),
      ),
      h(
        "div",
        { className: "tub-pop-body" },
        ...(() => {
          const modCfg = normalizeDetailModules(state.detailModules);
          const hidden = new Set(modCfg.hidden);
          const renderers = {
            today: () =>
              h(TodayCard, {
                key: "module-today",
                sum: view.todaySum,
                today: view.today,
                usage,
                privacy,
                onRetry: props.onRetryUsage,
              }),
            limits: () =>
              h("div", { key: "module-limits", className: "tub-module-limits", "data-module": "limits" }, limitsBody),
            days: () =>
              h(DaysCard, {
                key: "module-days",
                days: view.days,
                today: view.today,
                weekSum: view.weekSum,
                order: state.daysOrder,
                privacy,
              }),
          };
          const nodes = modCfg.order.filter((id) => !hidden.has(id)).map((id) => renderers[id]());
          if (nodes.length === 0) {
            return [
              h(
                "div",
                { key: "modules-empty", className: "tub-empty" },
                "详情模块已全部隐藏，可在「设置 → 插件 → Token 用量底栏 → 详情模块」里重新显示。",
              ),
            ];
          }
          return nodes;
        })(),
      ),
      h("footer", { className: "tub-foot" }, h("span", null, footLeft)),
    );
  }

  function limitNoteFor(limits, primary) {
    if (primary) return "";
    if (limits.consentBlocked) return "（未授权）";
    if (limits.phase === "loading" || (limits.fetching && !limits.providers.length)) return "（读取中）";
    if (limits.error) return "（读取失败）";
    return "（暂无数据）";
  }

  function buildChipTitle(view, state, nowMs) {
    const lines = ["Token 用量与限额"];
    const t = view.todaySum;
    if (state.usage.phase === "loading" && !state.usage.rows.length) {
      lines.push("今日：正在读取本机用量…");
    } else if (state.usage.phase === "error" && !state.usage.rows.length) {
      lines.push(`今日：读取失败（${state.usage.error || "未知错误"}）`);
    } else {
      const bits = [`${fmtTokens(t.tokens)} tokens`];
      if (t.requests > 0) bits.push(`${t.requests} 次请求`);
      if (t.hasCost) bits.push(`约 ${fmtUsd(t.cost)}`);
      lines.push(`今日：${bits.join("，")}`);
    }
    lines.push(`本周（周一至今）：${fmtTokens(view.weekSum.tokens)} tokens`);

    const limits = state.limits;
    const primary = view.primary;
    const pn = primary ? providerLabel(primary) : "";
    const slotLine = (name, w) => {
      if (w) return `${name}${pn ? `（${pn}）` : ""}：${describeWindow(w, nowMs)}`;
      if (primary) {
        const st = primary.status && primary.status !== "ok" ? providerStatusText(primary) : "";
        return `${name}（${pn}）：${st || "暂无此窗口数据"}`;
      }
      return `${name}${limitNoteFor(limits, null)}`;
    };
    lines.push(slotLine("5 小时限额", view.session));
    lines.push(slotLine("每周限额", view.weekly));
    lines.push(slotLine("月限额", view.monthly));

    // 其余提供方没被底栏选中，但在提示里说明它们的状态。
    for (const p of limits.providers || []) {
      if (!p || p === primary) continue;
      const name = providerLabel(p);
      const windows = Array.isArray(p.windows) ? p.windows : [];
      if (windows.length) {
        const suffix = p.status && p.status !== "ok" ? `（${providerStatusText(p)}，上次数据）` : "";
        lines.push(`${name}：${windows.map((w) => `${chipWindowLabel(w)}剩余 ${fmtPct(remainingPercent(w))}`).join(" · ")}${suffix}`);
      } else if (p.status && p.status !== "ok") {
        lines.push(`${name}：${providerStatusText(p)}`);
      } else {
        lines.push(`${name}：暂无限额窗口数据`);
      }
    }

    const cc = state.ccswitch || {};
    const ccQuota = cc.quota && Array.isArray(cc.quota.windows) && cc.quota.windows.length ? cc.quota : null;
    if (!ccQuota && cc.error) lines.push(`CC Switch 配额：${cc.error}`);
    else if (!ccQuota && cc.note) lines.push(`CC Switch：${cc.note}`);
    else if (ccQuota && cc.error) lines.push(`CC Switch 配额刷新失败：${cc.error}`);

    if (state.usage.error && state.usage.rows.length) lines.push(`用量刷新失败：${state.usage.error}`);
    if (state.limits.error && !state.limits.consentBlocked && state.limits.providers.length) {
      lines.push(`官方限额刷新失败：${state.limits.error}`);
    }
    lines.push("点击查看详情");
    return lines.join("\n");
  }

  /** 设置页：主题（液态玻璃同步 / 底栏与详情分别设置、开关、程度、颜色）。 */
  function SettingsSection() {
    const [snap, setSnap] = useState(() => monitor.getState());
    const [scopeTab, setScopeTab] = useState("bar");
    const flipRootRef = useRef(null);
    const flipTopsRef = useRef(null);
    const toastTimerRef = useRef(0);
    const [toast, setToast] = useState(null);

    const showUndo = (message, undo) => {
      const id = Date.now() + Math.random();
      setToast({ id, message, undo });
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => {
        setToast((cur) => (cur && cur.id === id ? null : cur));
      }, 4500);
    };
    useEffect(
      () => () => {
        clearTimeout(toastTimerRef.current);
      },
      [],
    );
    useEffect(() => {
      const unsubscribe = monitor.subscribe(() => setSnap(monitor.getState()));
      setSnap(monitor.getState());
      return unsubscribe;
    }, []);

    const sync = snap.glassSync !== false;
    const scope = sync ? "shared" : scopeTab === "pop" ? "pop" : "bar";
    const scopeLabel = scope === "pop" ? "详情" : "底栏";
    const cfg = glassConfigFor(snap, scope);
    const glassOn = cfg.enabled;
    const level = cfg.level;
    const color = cfg.color;
    const activePreset = findGlassGradientPreset(color);
    const daysOrder = normalizeDaysOrder(snap.daysOrder);
    const detailModules = normalizeDetailModules(snap.detailModules);
    const detailModuleDefs = detailModules.order
      .map((id) => DETAIL_MODULE_DEFS.find((d) => d.id === id))
      .filter(Boolean);
    const barSegments = normalizeBarSegments(snap.barSegments);
    const barSegmentDefs = barSegments.order
      .map((id) => BAR_SEGMENT_DEFS.find((d) => d.id === id))
      .filter(Boolean);
    const barOrderKey = barSegments.order.join(",");
    const detailOrderKey = detailModules.order.join(",");

    // anime.js 风格 FLIP：排序后让行从旧位置平滑滑到新位置（jsdom 等无布局环境自动跳过）。
    useIsoLayoutEffect(() => {
      const root = flipRootRef.current;
      if (!root) return;
      const nodes = root.querySelectorAll("[data-flip-id]");
      const next = new Map();
      nodes.forEach((node) => {
        const id = node.getAttribute("data-flip-id");
        const top = node.getBoundingClientRect().top;
        next.set(id, top);
        const prevTop = flipTopsRef.current && flipTopsRef.current.get(id);
        if (prevTop == null) return;
        const dy = prevTop - top;
        if (Math.abs(dy) < 1) return;
        motionAnimate(
          node,
          [{ transform: `translateY(${dy}px)` }, { transform: "translateY(0)" }],
          { duration: 300, easing: MOTION_EASE.outExpo },
        );
      });
      flipTopsRef.current = next;
    }, [barOrderKey, detailOrderKey]);

    const [dragRow, setDragRow] = useState(null);
    const [dropRow, setDropRow] = useState(null);
    const dragCleanupRef = useRef(null);
    useEffect(
      () => () => {
        if (dragCleanupRef.current) dragCleanupRef.current();
      },
      [],
    );

    // 指针拖拽排序（参考 DawnUI sort）：不依赖 HTML5 DnD，避免 WebView 里出现「添加」光标或无法放下。
    const startRowDrag = (kind, id, e) => {
      if (e.button != null && e.button !== 0) return;
      if (dragCleanupRef.current) return;
      const root = flipRootRef.current;
      if (!root) return;
      e.preventDefault();
      const cur = kind === "bar" ? normalizeBarSegments(snap.barSegments) : normalizeDetailModules(snap.detailModules);
      const rows = Array.from(root.querySelectorAll(`[data-flip-id^="${kind}:"]`))
        .map((node) => {
          const rect = node.getBoundingClientRect();
          const rid = node.getAttribute(kind === "bar" ? "data-bar-seg" : "data-module");
          return { id: rid, top: rect.top, bottom: rect.bottom };
        })
        .filter((r) => r.id);
      if (rows.length < 2) return;
      const rowNode = root.querySelector(`[data-flip-id="${kind}:${id}"]`);
      const labelNode = rowNode && rowNode.querySelector(".tub-set-title");
      const ghost = document.createElement("div");
      ghost.className = "tub-root tub-drag-ghost";
      ghost.textContent = labelNode ? labelNode.textContent : "";
      ghost.style.transform = `translate(${(e.clientX || 0) + 12}px, ${(e.clientY || 0) - 18}px)`;
      document.body.appendChild(ghost);
      document.documentElement.classList.add("tub-dragging");
      setDragRow({ kind, id });
      setDropRow(null);

      const st = { kind, id, rows, cur, targetId: null, after: false, lastKey: "" };
      const captureNode = e.currentTarget && typeof e.currentTarget.setPointerCapture === "function" ? e.currentTarget : null;
      const pointerId = e.pointerId;
      try {
        if (captureNode && pointerId != null) captureNode.setPointerCapture(pointerId);
      } catch {
        /* 忽略 */
      }

      const onMove = (ev) => {
        if (ev.cancelable) ev.preventDefault();
        ghost.style.transform = `translate(${(ev.clientX || 0) + 12}px, ${(ev.clientY || 0) - 18}px)`;
        const y = Number(ev.clientY) || 0;
        let target = null;
        let after = false;
        for (const r of rows) {
          if (r.id === id) continue;
          if (y >= r.top && y <= r.bottom) {
            target = r;
            after = y > r.top + (r.bottom - r.top) / 2;
            break;
          }
        }
        if (!target) {
          const others = rows.filter((r) => r.id !== id);
          if (others.length) {
            if (y < others[0].top) {
              target = others[0];
              after = false;
            } else if (y > others[others.length - 1].bottom) {
              target = others[others.length - 1];
              after = true;
            }
          }
        }
        const nextKey = target ? `${target.id}:${after ? "a" : "b"}` : "";
        if (nextKey !== st.lastKey) {
          st.lastKey = nextKey;
          st.targetId = target ? target.id : null;
          st.after = after;
          setDropRow(target ? { kind, id: target.id, after } : null);
        }
      };

      const onUp = () => {
        const targetId = st.targetId;
        const after = st.after;
        cleanup();
        if (!targetId || targetId === id) return;
        const order = st.cur.order.filter((x) => x !== id);
        const ti = order.indexOf(targetId);
        if (ti < 0) return;
        order.splice(after ? ti + 1 : ti, 0, id);
        if (order.join() === st.cur.order.join()) return;
        if (kind === "bar") monitor.setBarSegments({ ...st.cur, order });
        else monitor.setDetailModules({ ...st.cur, order });
      };

      const usesPointer =
        typeof window !== "undefined" && typeof window.PointerEvent !== "undefined";
      const moveEvent = usesPointer ? "pointermove" : "mousemove";
      const upEvent = usesPointer ? "pointerup" : "mouseup";
      const cancelEvent = usesPointer ? "pointercancel" : null;
      const cleanup = () => {
        window.removeEventListener(moveEvent, onMove);
        window.removeEventListener(upEvent, onUp);
        if (cancelEvent) window.removeEventListener(cancelEvent, onUp);
        if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
        try {
          if (captureNode && pointerId != null && typeof captureNode.releasePointerCapture === "function") {
            captureNode.releasePointerCapture(pointerId);
          }
        } catch {
          /* 忽略 */
        }
        document.documentElement.classList.remove("tub-dragging");
        dragCleanupRef.current = null;
        setDragRow(null);
        setDropRow(null);
      };
      dragCleanupRef.current = cleanup;
      window.addEventListener(moveEvent, onMove, { passive: false });
      window.addEventListener(upEvent, onUp);
      if (cancelEvent) window.addEventListener(cancelEvent, onUp);
    };
    const dragHandleProps = (kind, id) => ({
      onPointerDown: (e) => startRowDrag(kind, id, e),
      onMouseDown: (e) => {
        // 老 WebView 没有 PointerEvent 时回退到 mouse 事件
        if (typeof window !== "undefined" && typeof window.PointerEvent !== "undefined") return;
        startRowDrag(kind, id, e);
      },
    });
    const rowDragProps = () => ({});

    const levels = [
      { id: "clear", label: "清透", hint: "更通透、模糊更小，背后需要内容衬托" },
      { id: "standard", label: "标准", hint: "磨砂模糊，可读性优先" },
    ];
    const colorModes = [
      { id: "gradient", label: "渐变", hint: "起始色 → 结束色斜向渐变，光斑与描边同步渐变" },
      { id: "solid", label: "纯色", hint: "整块液态玻璃使用同一主色" },
    ];
    const scopeOptions = [
      { id: "bar", label: "底栏", hint: "单独设置底栏芯片的液态玻璃" },
      { id: "pop", label: "详情", hint: "单独设置点击后详情弹层的液态玻璃" },
    ];
    const scopeSuffix = sync ? "" : `（${scopeLabel}）`;
    const colorField = (label, key, value) =>
      h(ColorField, {
        key,
        label,
        fieldKey: key,
        value,
        disabled: !glassOn,
        onChange: (hex) => monitor.setGlassColor({ [key]: hex }, scope),
      });

    return h(
      "div",
      { ref: flipRootRef, className: "tub-root tub-settings" },
      h(
        "section",
        { className: "tub-set-card" },
        h(
          "div",
          { className: "tub-set-row" },
          h(
            "div",
            { className: "tub-set-info" },
            h("div", { className: "tub-set-title" }, "同步底栏与详情"),
            h(
              "div",
              { className: "tub-set-desc" },
              sync
                ? "底栏与详情共用同一套液态玻璃开关、程度与颜色；关闭后可分别设置。"
                : `底栏与详情各自保存液态玻璃开关、程度与颜色；开启后会用「${scopeLabel}」的设置覆盖两边并恢复同步。`,
            ),
          ),
          h(
            "button",
            {
              type: "button",
              role: "switch",
              "aria-checked": sync,
              "aria-label": "同步底栏与详情",
              className: "tub-switch" + (sync ? " is-on" : ""),
              title: sync ? "点击关闭同步，分别设置底栏与详情" : "点击开启同步，底栏与详情使用同一套设置",
              onClick: () => monitor.setGlassSync(!sync, scopeTab),
            },
            h("span", { className: "tub-switch-thumb", "aria-hidden": "true" }),
          ),
        ),
        sync
          ? null
          : h(
              "div",
              { className: "tub-set-row" },
              h(
                "div",
                { className: "tub-set-info" },
                h("div", { className: "tub-set-title tub-set-title-sm" }, "分别设置对象"),
                h(
                  "div",
                  { className: "tub-set-desc" },
                  scope === "pop"
                    ? "当前编辑：详情弹层（点击底栏芯片后弹出的面板）。"
                    : "当前编辑：底栏芯片（状态栏里的限额条）。",
                ),
              ),
              h(
                "div",
                { className: "tub-segment", role: "radiogroup", "aria-label": "分别设置对象" },
                scopeOptions.map((opt) => {
                  const on = scopeTab === opt.id;
                  return h(
                    "button",
                    {
                      key: opt.id,
                      type: "button",
                      role: "radio",
                      "aria-checked": on,
                      className: "tub-seg-btn" + (on ? " is-on" : ""),
                      title: opt.hint,
                      onClick: () => setScopeTab(opt.id),
                    },
                    opt.label,
                  );
                }),
              ),
            ),
        h(
          "div",
          { className: "tub-set-row" },
          h(
            "div",
            { className: "tub-set-info" },
            h("div", { className: "tub-set-title" + (sync ? "" : " tub-set-title-sm") }, "液态玻璃" + scopeSuffix),
            h(
              "div",
              { className: "tub-set-desc" },
              sync
                ? "底栏芯片与点击后的详情弹层使用半透明玻璃、流动彩色光斑和虹彩描边；关闭后回到经典纯色样式。"
                : scope === "pop"
                  ? "详情弹层使用半透明玻璃、流动彩色光斑和虹彩描边；关闭后详情回到经典纯色样式。"
                  : "底栏芯片使用半透明玻璃、流动彩色光斑和虹彩描边；关闭后底栏回到经典纯色样式。",
            ),
          ),
          h(
            "button",
            {
              type: "button",
              role: "switch",
              "aria-checked": glassOn,
              "aria-label": "液态玻璃" + scopeSuffix,
              className: "tub-switch" + (glassOn ? " is-on" : ""),
              title: glassOn ? "点击关闭液态玻璃" : "点击开启液态玻璃",
              onClick: () => monitor.setGlassEnabled(!glassOn, scope),
            },
            h("span", { className: "tub-switch-thumb", "aria-hidden": "true" }),
          ),
        ),
        h(
          "div",
          { className: "tub-set-row" + (glassOn ? "" : " is-disabled") },
          h(
            "div",
            { className: "tub-set-info" },
            h("div", { className: "tub-set-title tub-set-title-sm" }, "液态玻璃程度" + scopeSuffix),
            h(
              "div",
              { className: "tub-set-desc" },
              level === "clear"
                ? "清透：更通透、模糊更小，适合背后有内容的场景。"
                : "标准：磨砂模糊，可读性优先。",
            ),
          ),
          h(
            "div",
            { className: "tub-segment tub-level-seg", role: "radiogroup", "aria-label": "液态玻璃程度" + scopeSuffix },
            levels.map((opt) => {
              const on = level === opt.id;
              return h(
                "button",
                {
                  key: opt.id,
                  type: "button",
                  role: "radio",
                  "aria-checked": on,
                  disabled: !glassOn,
                  className: "tub-seg-btn" + (on ? " is-on" : ""),
                  title: opt.hint,
                  onClick: () => monitor.setGlassLevel(opt.id, scope),
                },
                opt.label,
              );
            }),
          ),
        ),
        h(
          "div",
          { className: "tub-set-row" + (glassOn ? "" : " is-disabled") },
          h(
            "div",
            { className: "tub-set-info" },
            h("div", { className: "tub-set-title tub-set-title-sm" }, "颜色类型" + scopeSuffix),
            h(
              "div",
              { className: "tub-set-desc" },
              color.mode === "gradient"
                ? "渐变：起始色与结束色做斜向渐变，光斑和描边同时渐变。"
                : "纯色：整块液态玻璃使用同一个主色。",
            ),
          ),
          h(
            "div",
            { className: "tub-segment tub-color-mode", role: "radiogroup", "aria-label": "颜色类型" + scopeSuffix },
            colorModes.map((opt) => {
              const on = color.mode === opt.id;
              return h(
                "button",
                {
                  key: opt.id,
                  type: "button",
                  role: "radio",
                  "aria-checked": on,
                  disabled: !glassOn,
                  className: "tub-seg-btn" + (on ? " is-on" : ""),
                  title: opt.hint,
                  onClick: () => monitor.setGlassColor({ mode: opt.id }, scope),
                },
                opt.label,
              );
            }),
          ),
        ),
        h(
          "div",
          { className: "tub-set-row" + (glassOn ? "" : " is-disabled") },
          h(
            "div",
            { className: "tub-set-info" },
            h("div", { className: "tub-set-title tub-set-title-sm" }, (color.mode === "gradient" ? "渐变颜色" : "颜色") + scopeSuffix),
            h(
              "div",
              { className: "tub-set-desc" },
              color.mode === "gradient"
                ? "点击色块自定义主色调，或在下方常用渐变里一键套用（仅在液态玻璃开启时生效）。"
                : "点击色块自定义液态玻璃的主色调（仅在液态玻璃开启时生效）。",
            ),
          ),
          h(
            "div",
            { className: "tub-color-fields" },
            color.mode === "gradient"
              ? [colorField("起始色", "from", color.from), colorField("结束色", "to", color.to)]
              : [colorField("颜色", "solid", color.solid)],
          ),
        ),
        color.mode === "gradient"
          ? h(
              "div",
              { className: "tub-set-row tub-grad-row" + (glassOn ? "" : " is-disabled") },
              h(
                "div",
                { className: "tub-set-info" },
                h("div", { className: "tub-set-title tub-set-title-sm" }, "常用渐变" + scopeSuffix),
                h(
                  "div",
                  { className: "tub-set-desc" },
                  activePreset
                    ? `当前套用「${activePreset.label}」${activePreset.from} → ${activePreset.to}；可用上方色块继续微调。`
                    : "当前为自定义渐变；点击色块一键套用，再用上方色块微调。",
                ),
              ),
              h(
                "div",
                { className: "tub-grad-presets", role: "group", "aria-label": "常用渐变色" + scopeSuffix },
                GLASS_GRADIENT_PRESETS.map((preset) => {
                  const on = !!activePreset && activePreset.id === preset.id;
                  return h(
                    "button",
                    {
                      key: preset.id,
                      type: "button",
                      className: "tub-grad-preset" + (on ? " is-on" : ""),
                      disabled: !glassOn,
                      "aria-pressed": on,
                      "aria-label": `${preset.label}渐变 ${preset.from} → ${preset.to}`,
                      title: `${preset.label} ${preset.from} → ${preset.to}`,
                      onClick: () =>
                        monitor.setGlassColor({ mode: "gradient", from: preset.from, to: preset.to }, scope),
                    },
                    h("span", {
                      className: "tub-grad-swatch",
                      style: { backgroundImage: `linear-gradient(135deg, ${preset.from}, ${preset.to})` },
                      "aria-hidden": "true",
                    }),
                    h("span", { className: "tub-grad-name" }, preset.label),
                  );
                }),
              ),
            )
          : null,
      ),
      h(
        "section",
        { className: "tub-set-card" },
        h(
          "div",
          { className: "tub-set-row" },
          h(
            "div",
            { className: "tub-set-info" },
            h("div", { className: "tub-set-title tub-set-title-sm" }, "近 7 天用量排序"),
            h(
              "div",
              { className: "tub-set-desc" },
              daysOrder === "desc"
                ? "逆序：今天在最上面，按日期从晚到早排列（默认）。"
                : "正序：今天在最下面，按日期从早到晚排列。",
            ),
          ),
          h(
            "div",
            { className: "tub-segment", role: "radiogroup", "aria-label": "近 7 天用量排序" },
            [
              { id: "asc", label: "正序", hint: "按日期从早到晚（今天在最下面）" },
              { id: "desc", label: "逆序", hint: "按日期从晚到早（今天在最上面）" },
            ].map((opt) => {
              const on = daysOrder === opt.id;
              return h(
                "button",
                {
                  key: opt.id,
                  type: "button",
                  role: "radio",
                  "aria-checked": on,
                  className: "tub-seg-btn" + (on ? " is-on" : ""),
                  title: opt.hint,
                  onClick: () => monitor.setDaysOrder(opt.id),
                },
                opt.label,
              );
            }),
          ),
        ),
      ),
      h(
        "section",
        { className: "tub-set-card" },
        h(
          "div",
          { className: "tub-set-row" },
          h(
            "div",
            { className: "tub-set-info" },
            h("div", { className: "tub-set-title tub-set-title-sm" }, "底栏显示"),
            h(
              "div",
              { className: "tub-set-desc" },
              "调整底栏芯片里各段的顺序（拖动左侧手柄或用 ↑/↓）；用右侧开关隐藏或显示。顺序与开关都会记住（全部隐藏时只保留图标，仍可点击打开详情）。",
            ),
          ),
          h(
            "button",
            {
              type: "button",
              className: "tub-btn tub-btn-sm",
              title: "恢复默认顺序并显示全部底栏段",
              onClick: () => {
                const prev = normalizeBarSegments(snap.barSegments);
                monitor.resetBarSegments();
                showUndo("底栏显示已恢复默认", () => monitor.setBarSegments(prev));
              },
            },
            "恢复默认",
          ),
        ),
        barSegmentDefs.map((def, idx) => {
          const hidden = barSegments.hidden.includes(def.id);
          const first = idx === 0;
          const last = idx === barSegmentDefs.length - 1;
          return h(
            "div",
            {
              key: def.id,
              className:
                "tub-set-row tub-module-row" +
                (hidden ? " is-hidden" : "") +
                (dragRow && dragRow.kind === "bar" && dragRow.id === def.id ? " is-dragging" : "") +
                (dropRow && dropRow.kind === "bar" && dropRow.id === def.id
                  ? dropRow.after
                    ? " is-drop-after"
                    : " is-drop-before"
                  : ""),
              "data-bar-seg": def.id,
              "data-flip-id": `bar:${def.id}`,
              ...rowDragProps("bar", def.id),
            },
            h(
              "div",
              { className: "tub-module-main" },
              h(
                "span",
                {
                  className: "tub-drag-handle",
                  "aria-hidden": "true",
                  title: "拖动排序",
                  ...dragHandleProps("bar", def.id),
                },
                "⋮⋮",
              ),
              h("span", { className: "tub-module-index", "aria-hidden": "true" }, String(idx + 1)),
              h(
                "div",
                { className: "tub-set-info" },
                h("div", { className: "tub-set-title tub-set-title-sm" }, def.label),
                h("div", { className: "tub-set-desc" }, def.hint),
              ),
            ),
            h(
              "div",
              { className: "tub-module-controls" },
              h(
                "button",
                {
                  type: "button",
                  className: "tub-move-btn",
                  disabled: first,
                  "aria-label": `上移 ${def.label}`,
                  title: "上移",
                  onClick: () => monitor.moveBarSegment(def.id, "up"),
                },
                "↑",
              ),
              h(
                "button",
                {
                  type: "button",
                  className: "tub-move-btn",
                  disabled: last,
                  "aria-label": `下移 ${def.label}`,
                  title: "下移",
                  onClick: () => monitor.moveBarSegment(def.id, "down"),
                },
                "↓",
              ),
              h(
                "button",
                {
                  type: "button",
                  role: "switch",
                  "aria-checked": !hidden,
                  "aria-label": `${def.label} 显示`,
                  className: "tub-switch" + (!hidden ? " is-on" : ""),
                  title: hidden ? "点击显示该段" : "点击隐藏该段",
                  onClick: () => {
                    const prev = normalizeBarSegments(snap.barSegments);
                    monitor.toggleBarSegment(def.id);
                    showUndo(
                      hidden ? `已显示「${def.label}」` : `已隐藏「${def.label}」`,
                      () => monitor.setBarSegments(prev),
                    );
                  },
                },
                h("span", { className: "tub-switch-thumb", "aria-hidden": "true" }),
              ),
            ),
          );
        }),
      ),
      h(
        "section",
        { className: "tub-set-card" },
        h(
          "div",
          { className: "tub-set-row" },
          h(
            "div",
            { className: "tub-set-info" },
            h("div", { className: "tub-set-title tub-set-title-sm" }, "详情模块"),
            h(
              "div",
              { className: "tub-set-desc" },
              "调整点击底栏后详情弹层里各模块的顺序（拖动左侧手柄或用 ↑/↓）；用右侧开关隐藏或显示模块。顺序与开关都会记住。",
            ),
          ),
          h(
            "button",
            {
              type: "button",
              className: "tub-btn tub-btn-sm",
              title: "恢复默认顺序并显示全部模块",
              onClick: () => {
                const prev = normalizeDetailModules(snap.detailModules);
                monitor.resetDetailModules();
                showUndo("详情模块已恢复默认", () => monitor.setDetailModules(prev));
              },
            },
            "恢复默认",
          ),
        ),
        detailModuleDefs.map((def, idx) => {
          const hidden = detailModules.hidden.includes(def.id);
          const first = idx === 0;
          const last = idx === detailModuleDefs.length - 1;
          return h(
            "div",
            {
              key: def.id,
              className:
                "tub-set-row tub-module-row" +
                (hidden ? " is-hidden" : "") +
                (dragRow && dragRow.kind === "detail" && dragRow.id === def.id ? " is-dragging" : "") +
                (dropRow && dropRow.kind === "detail" && dropRow.id === def.id
                  ? dropRow.after
                    ? " is-drop-after"
                    : " is-drop-before"
                  : ""),
              "data-module": def.id,
              "data-flip-id": `detail:${def.id}`,
              ...rowDragProps("detail", def.id),
            },
            h(
              "div",
              { className: "tub-module-main" },
              h(
                "span",
                {
                  className: "tub-drag-handle",
                  "aria-hidden": "true",
                  title: "拖动排序",
                  ...dragHandleProps("detail", def.id),
                },
                "⋮⋮",
              ),
              h("span", { className: "tub-module-index", "aria-hidden": "true" }, String(idx + 1)),
              h(
                "div",
                { className: "tub-set-info" },
                h("div", { className: "tub-set-title tub-set-title-sm" }, def.label),
                h("div", { className: "tub-set-desc" }, def.hint),
              ),
            ),
            h(
              "div",
              { className: "tub-module-controls" },
              h(
                "button",
                {
                  type: "button",
                  className: "tub-move-btn",
                  disabled: first,
                  "aria-label": `上移 ${def.label}`,
                  title: "上移",
                  onClick: () => monitor.moveDetailModule(def.id, "up"),
                },
                "↑",
              ),
              h(
                "button",
                {
                  type: "button",
                  className: "tub-move-btn",
                  disabled: last,
                  "aria-label": `下移 ${def.label}`,
                  title: "下移",
                  onClick: () => monitor.moveDetailModule(def.id, "down"),
                },
                "↓",
              ),
              h(
                "button",
                {
                  type: "button",
                  role: "switch",
                  "aria-checked": !hidden,
                  "aria-label": `${def.label} 显示`,
                  className: "tub-switch" + (!hidden ? " is-on" : ""),
                  title: hidden ? "点击显示该模块" : "点击隐藏该模块",
                  onClick: () => {
                    const prev = normalizeDetailModules(snap.detailModules);
                    monitor.toggleDetailModule(def.id);
                    showUndo(
                      hidden ? `已显示「${def.label}」` : `已隐藏「${def.label}」`,
                      () => monitor.setDetailModules(prev),
                    );
                  },
                },
                h("span", { className: "tub-switch-thumb", "aria-hidden": "true" }),
              ),
            ),
          );
        }),
      ),
      h(
        "section",
        { className: "tub-set-card" },
        h(
          "div",
          { className: "tub-set-row tub-github-row" },
          h(
            "div",
            { className: "tub-set-info" },
            h("div", { className: "tub-set-title tub-set-title-sm" }, "GitHub 仓库与更新"),
            h(
              "div",
              { className: "tub-set-desc" },
              "更新：在仓库目录执行 git pull，再回到 CC GUI「插件」对 token-usage-bar/ 重新「从本地目录安装」；点击右侧地址可打开仓库。",
            ),
          ),
          h(
            "a",
            {
              href: GITHUB_REPO_URL,
              target: "_blank",
              rel: "noopener noreferrer",
              className: "tub-github-link",
              "aria-label": `GitHub 仓库：${GITHUB_REPO_URL}`,
              title: GITHUB_REPO_URL,
            },
            h("span", { className: "tub-github-url" }, GITHUB_REPO_URL),
            h("span", { className: "tub-github-arrow", "aria-hidden": "true" }, "↗"),
          ),
        ),
      ),
      toast
        ? h(
            "div",
            {
              key: toast.id,
              className: "tub-toast",
              role: "status",
              "aria-live": "polite",
            },
            h("span", { className: "tub-toast-msg" }, toast.message),
            toast.undo
              ? h(
                  "button",
                  {
                    type: "button",
                    className: "tub-toast-btn",
                    onClick: () => {
                      const undo = toast.undo;
                      clearTimeout(toastTimerRef.current);
                      setToast(null);
                      if (undo) undo();
                    },
                  },
                  "撤销",
                )
              : null,
          )
        : null,
    );
  }

  function StatusBarChip() {
    const [snap, setSnap] = useState(() => monitor.getState());
    const [open, setOpen] = useState(false);
    const [nowMs, setNowMs] = useState(() => Date.now());
    const [privacy, setPrivacy] = useState(false);
    const anchorRef = useRef(null);

    useEffect(() => {
      const unsubscribe = monitor.subscribe(() => setSnap(monitor.getState()));
      // 订阅建立后补一次快照，避免首帧与订阅之间的更新被漏掉。
      setSnap(monitor.getState());
      return unsubscribe;
    }, []);

    useEffect(() => {
      const timer = setInterval(() => setNowMs(Date.now()), 30_000);
      return () => clearInterval(timer);
    }, []);

    // 刷新完成时轻微弹一下芯片（anime.js 风格 outBack）；减少动态效果时不执行。
    const wasRefreshing = useRef(false);
    useEffect(() => {
      if (wasRefreshing.current && !snap.refreshing) {
        motionAnimate(
          anchorRef.current,
          [
            { transform: "scale(1)" },
            { transform: "scale(1.045)", offset: 0.45 },
            { transform: "scale(1)" },
          ],
          { duration: 360, easing: MOTION_EASE.outBack },
        );
      }
      wasRefreshing.current = !!snap.refreshing;
    }, [snap.refreshing]);

    const usage = snap.usage;
    const limits = snap.limits;
    const cc = snap.ccswitch || { phase: "idle", quota: null, error: null, note: null, fetching: false };
    const ccQuota = cc.quota && Array.isArray(cc.quota.windows) && cc.quota.windows.length ? cc.quota : null;
    const view = (() => {
      const derived = deriveUsage(usage.rows, snap.today);
      const hostPrimary = pickPrimary(limits.providers);
      const primary = ccQuota || hostPrimary;
      const main = pickMainWindows(primary);
      return {
        ...derived,
        today: snap.today,
        primary,
        fromCcSwitch: !!ccQuota,
        session: main.session,
        weekly: main.weekly,
        monthly: main.monthly,
      };
    })();

    const hostPending = (limits.phase === "idle" || limits.phase === "loading") && !limits.providers.length;
    const ccPending = (cc.phase === "idle" || cc.phase === "loading") && !ccQuota;
    const limitsPending = !view.primary && (hostPending || ccPending);
    const usageLoading = usage.phase === "loading" && !usage.rows.length;
    const usageFailed = usage.phase === "error" && !usage.rows.length;
    const todayText = usageLoading ? "…" : usageFailed ? "—" : fmtTokens(view.todaySum.tokens);

    const barGlass = glassConfigFor(snap, "bar");
    const glassOn = barGlass.enabled;
    const barSegments = normalizeBarSegments(snap.barSegments);
    const barHidden = new Set(barSegments.hidden);
    const visibleBarSegments = barSegments.order.filter((id) => !barHidden.has(id));

    // 底栏：今日消耗 token 与三个剩余限额段，按设置顺序 / 显示状态渲染；
    // 全部隐藏时只保留图标，点击仍可打开详情。
    const chipChildren = [
      ...(glassOn ? [h("span", { key: "glass-aura", className: "tub-glass-aura", "aria-hidden": "true" })] : []),
      ...(glassOn ? [h("span", { key: "glass-rim", className: "tub-glass-rim", "aria-hidden": "true" })] : []),
      h(GaugeIcon, { key: "icon", size: 14, className: "tub-chip-icon" }),
    ];
    const renderLimitSegment = (id, label, w) => {
      const pct = w ? fmtPct(remainingPercent(w)) : limitsPending ? "…" : "—";
      const shownPct = w && privacy ? "••" : pct;
      const level = w ? levelOf(Number(w.usedPercent) || 0) : null;
      const seg = [h("span", { key: "lbl", className: "tub-lbl" }, label)];
      if (w) seg.push(h("span", { key: "rem", className: "tub-rem" }, "余"));
      seg.push(
        h(RollingText, {
          as: "b",
          key: "val",
          className: "tub-num" + (level ? ` is-${level}` : "") + (!w ? " is-empty" : ""),
          text: shownPct,
        }),
      );
      return h("span", { key: `seg-${id}`, className: "tub-seg", "data-bar-seg": id }, seg);
    };
    const segmentRenderers = {
      today: () =>
        h(
          "span",
          { key: "seg-today", className: "tub-seg", "data-bar-seg": "today" },
          h("span", { key: "lbl", className: "tub-lbl" }, "今日"),
          h(RollingText, {
            as: "b",
            key: "val",
            className: "tub-num" + (usageLoading || usageFailed ? " is-empty" : ""),
            text: privacy && !usageLoading && !usageFailed ? "••" : todayText,
          }),
        ),
      session: () => renderLimitSegment("session", "5h", view.session),
      weekly: () => renderLimitSegment("weekly", "本周", view.weekly),
      monthly: () => renderLimitSegment("monthly", "本月", view.monthly),
    };
    visibleBarSegments.forEach((id, idx) => {
      if (idx > 0) chipChildren.push(h("span", { key: `sep-${id}`, className: "tub-sep", "aria-hidden": "true" }));
      chipChildren.push(segmentRenderers[id]());
    });

    const toggle = () => {
      const next = !open;
      setOpen(next);
      setNowMs(Date.now());
      if (next) monitor.onPopoverOpen();
    };

    const close = (refocus) => {
      setOpen(false);
      if (refocus && anchorRef.current && typeof anchorRef.current.focus === "function") {
        anchorRef.current.focus();
      }
    };

    // 底栏限额越线提醒：等级变化时让对应段弹一下（首次加载不触发）。
    const prevLevelsRef = useRef(null);
    useEffect(() => {
      const lvOf = (w) => (w ? levelOf(Number(w.usedPercent) || 0) || "ok" : "none");
      const next = { session: lvOf(view.session), weekly: lvOf(view.weekly), monthly: lvOf(view.monthly) };
      const prev = prevLevelsRef.current;
      prevLevelsRef.current = next;
      if (!prev) return;
      for (const id of ["session", "weekly", "monthly"]) {
        if (prev[id] === "none" || next[id] === "none" || prev[id] === next[id]) continue;
        const node = anchorRef.current && anchorRef.current.querySelector(`[data-bar-seg="${id}"]`);
        if (!node) continue;
        motionAnimate(
          node,
          [
            { transform: "scale(1)" },
            { transform: "scale(1.14)", offset: 0.42 },
            { transform: "scale(1)" },
          ],
          { duration: 520, easing: MOTION_EASE.outBack },
        );
      }
    }, [view.session, view.weekly, view.monthly]);

    const glassClass = glassOn ? `tub-glass tub-glass-${barGlass.level}` : "";
    const tint = glassTintPair(barGlass.color);
    const openSettings = () => {
      setOpen(false);
      try {
        ctx.ui.openSettings("settings");
      } catch {
        /* 老宿主没有 openSettings 时只关闭弹层 */
      }
    };

    return h(
      "span",
      {
        className: "tub-root tub-chip-wrap" + (glassClass ? " " + glassClass : ""),
        style: { "--tub-tint-a": tint.a, "--tub-tint-b": tint.b },
      },
      h(
        "button",
        {
          ref: anchorRef,
          type: "button",
          className: "tub-chip" + (open ? " is-open" : ""),
          "aria-haspopup": "dialog",
          "aria-expanded": open,
          "aria-label": "Token 用量与限额",
          title: privacy ? "Token 用量与限额（数值已隐藏）" : buildChipTitle(view, snap, nowMs),
          onClick: toggle,
        },
        chipChildren,
      ),
      open
        ? h(Popover, {
            anchorRef,
            onClose: close,
            state: snap,
            view,
            nowMs,
            privacy,
            onTogglePrivacy: () => setPrivacy((v) => !v),
            onRefresh: () => {
              monitor.refreshAll().catch(() => {});
              setNowMs(Date.now());
            },
            onRetryUsage: () => {
              monitor.retryUsage();
            },
            onRetryLimits: () => {
              monitor.retryLimits();
            },
            onOpenSettings: openSettings,
          })
        : null,
    );
  }

  return { StatusBarChip, SettingsSection, GaugeIcon };
}

/* ------------------------------------------------------------------ */
/* 入口                                                                  */
/* ------------------------------------------------------------------ */

export default function activate(ctx) {
  const monitor = createMonitor(ctx);
  const components = makeComponents(ctx, monitor);
  ctx.ui.registerSettingsSection({
    key: "settings",
    label: () => "Token 用量底栏",
    icon: components.GaugeIcon,
    component: components.SettingsSection,
  });
  ctx.ui.registerStatusBarItem({
    key: "chip",
    zone: "start",
    order: 30,
    component: components.StatusBarChip,
  });
  monitor.start();
  return () => {
    monitor.dispose();
  };
}
