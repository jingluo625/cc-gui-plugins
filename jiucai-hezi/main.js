export default function activate(ctx) {
  "use strict";

  const h = ctx.react.createElement;
  const { useState, useEffect, useRef } = ctx.react;

  /* ============================================================
     常量
     ============================================================ */
  const UA =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
  const REQUEST_TIMEOUT_MS = 15000;
  const REFRESH_SEC = 15;
  const KLINE_TTL = { day: 60 * 1000, week: 10 * 60 * 1000, month: 10 * 60 * 1000 };
  const HOLDINGS_TTL = 24 * 60 * 60 * 1000;
  const NAV_TTL = 10 * 60 * 1000;
  const REFERER_FUND = "https://fundf10.eastmoney.com/";
  const SINA_REFERER = "https://finance.sina.com.cn/";
  const MAX_STATUS_ITEMS = 4;
  const PRESET_ITEMS = [
    { id: "sh000001", kind: "index", code: "000001", name: "上证指数", short: "上证", tag: "指数", py: "szzs shangzhengzhishu" },
    { id: "sz399001", kind: "index", code: "399001", name: "深证成指", short: "深证", tag: "指数", py: "szcz shenzhenchengzhi" },
    { id: "sz399006", kind: "index", code: "399006", name: "创业板指", short: "创业板", tag: "指数", py: "cybz chuangyeban" },
    { id: "sh000300", kind: "index", code: "000300", name: "沪深300", short: "沪深300", tag: "指数", py: "hs300 hushen300" },
    { id: "hkHSI", kind: "index", code: "HSI", name: "恒生指数", short: "恒生", tag: "港股指数", py: "hszs hengshengzhishu hangseng hsi" },
    { id: "hkHSTECH", kind: "index", code: "HSTECH", name: "恒生科技指数", short: "恒生科技", tag: "港股指数", py: "hskjzszs hengshengkeji hstech" },
    { id: "usNDX", kind: "index", code: "NDX", name: "纳斯达克100", short: "纳指100", tag: "美股指数", py: "nsdk100 nz100 nasdaq100 ndx" },
    { id: "usIXIC", kind: "index", code: "IXIC", name: "纳斯达克综合指数", short: "纳指", tag: "美股指数", py: "nsdk nz nasdaq ixic" },
    { id: "usINX", kind: "index", code: "INX", name: "标普500", short: "标普500", tag: "美股指数", py: "bp500 sp500 inx" },
    { id: "usDJI", kind: "index", code: "DJI", name: "道琼斯", short: "道琼斯", tag: "美股指数", py: "dqs daoqiongsi dowjones dji" },
    { id: "hf_XAU", kind: "commodity", code: "XAU", name: "伦敦金", short: "伦敦金", tag: "现货", py: "lundunjin huangjin xau gold 现货黄金" },
    { id: "hf_XAG", kind: "commodity", code: "XAG", name: "伦敦银", short: "伦敦银", tag: "现货", py: "lundunyin baiyin xag silver" },
    { id: "hf_GC", kind: "commodity", code: "GC", name: "纽约黄金", short: "纽约黄金", tag: "期货", py: "niuyuehuangjin gc gold" },
    { id: "hf_SI", kind: "commodity", code: "SI", name: "纽约白银", short: "纽约白银", tag: "期货", py: "niuyuebaiyin si silver" },
    { id: "hf_CL", kind: "commodity", code: "CL", name: "纽约原油", short: "纽约原油", tag: "期货", py: "niuyueyuanyou cl oil crude" },
    { id: "hf_OIL", kind: "commodity", code: "OIL", name: "布伦特原油", short: "布伦特", tag: "期货", py: "bulunteyuanyou brent oil" },
    { id: "hf_NG", kind: "commodity", code: "NG", name: "美国天然气", short: "天然气", tag: "期货", py: "meiguotianranqi ng gas" }
  ];
  const PRESET_MAP = {};
  for (const preset of PRESET_ITEMS) PRESET_MAP[preset.id] = preset;
  const LOCAL_SEARCH = PRESET_ITEMS.filter((it) => it.kind === "index" || it.kind === "commodity");
  const DEFAULT_SETTINGS = { statusBar: ["sh000001"] };
  const POPUP_SIZE = { wMin: 360, wMax: 900, wDef: 480, hMin: 420, hMax: 1200, hDef: 640 };
  const HF_DECIMALS = { hf_CL: 3, hf_OIL: 3, hf_NG: 3 };
  const US_INDEX_SYMBOLS = { NDX: true, IXIC: true, INX: true, DJI: true };
  const WATCH_ID_RE = /^(?:(?:sh|sz|jj)[A-Za-z0-9]{2,}|hk[A-Za-z0-9]{1,12}|us[A-Z0-9]{1,10}|hf_[A-Z]{2,6})$/;
  const KLINE_COUNTS = { day: 320, week: 160, month: 60 };
  const MA_DEFS = [[5, "#f59e0b"], [10, "#4f8ff7"], [20, "#c084fc"]];
  const ROW_ACTIONS_W = 138;
  const DEFAULT_WATCHLIST = [
    { id: "sh600519", kind: "stock", code: "600519", name: "贵州茅台" },
    { id: "jj001186", kind: "fund", code: "001186", name: "富国文体健康股票A" },
    { id: "hk00700", kind: "stock", code: "00700", name: "腾讯控股" },
    { id: "jj110022", kind: "fund", code: "110022", name: "易方达消费行业股票A" },
    { id: "sz300750", kind: "stock", code: "300750", name: "宁德时代" },
    { id: "sh510300", kind: "etf", code: "510300", name: "沪深300ETF华泰柏瑞" }
  ];
  const WATCH_KINDS = { stock: true, index: true, etf: true, fund: true, commodity: true };
  const URLS = {
    quotes: "https://qt.gtimg.cn/q=",
    smartbox: "https://smartbox.gtimg.cn/s3/?q=",
    holdings: "https://fundf10.eastmoney.com/FundArchivesDatas.aspx?type=jjcc&topline=10&code=",
    minute: "https://web.ifzq.gtimg.cn/appstock/app/minute/query?code=",
    kline: "https://web.ifzq.gtimg.cn/appstock/app/newfqkline/get?param=",
    hkKline: "https://web.ifzq.gtimg.cn/appstock/app/hkfqkline/get?param=",
    nav: "https://api.fund.eastmoney.com/f10/lsjz?fundCode="
  };
  const URLS_SINA = {
    quotes: "https://hq.sinajs.cn/list=",
    usKline: "https://stock.finance.sina.com.cn/usstock/api/jsonp.php/x=/US_MinKService.getDailyK?symbol=",
    hfMin: "https://stock.finance.sina.com.cn/futures/api/jsonp.php/x=/GlobalFuturesService.getGlobalFuturesMinLine?symbol="
  };

  /* ============================================================
     纯函数
     ============================================================ */
  const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
  const round = (v, d) => {
    const k = Math.pow(10, d);
    return Math.round(v * k) / k;
  };
  const pad2 = (n) => String(n).padStart(2, "0");
  const timeStr = (d) => pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + ":" + pad2(d.getSeconds());
  const dateStr = (d) => d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  const chgPct = (price, prevClose) => (prevClose ? (price / prevClose - 1) * 100 : 0);
  const tone = (v) => (v > 1e-9 ? "up" : v < -1e-9 ? "down" : "flat");
  const fmtPct = (p) => (p > 0 ? "+" : "") + p.toFixed(2) + "%";
  function hfDecimals(id) {
    return HF_DECIMALS[id] || 2;
  }
  function priceDecimals(x) {
    if (x && x.kind === "etf") return 3;
    if (x && x.kind === "commodity") return hfDecimals(x.id || "");
    return 2;
  }
  function guessKind(id) {
    if (id.indexOf("jj") === 0) return "fund";
    if (id.indexOf("hf_") === 0) return "commodity";
    return "stock";
  }
  function fmtSigned(v, d) {
    const r = round(v, d);
    const sign = r > 0 ? "+" : r < 0 ? "-" : "";
    return sign + Math.abs(r).toFixed(d);
  }
  function fmtMoney(n) {
    const sign = n > 0 ? "+" : n < 0 ? "-" : "";
    const abs = Math.abs(n);
    if (abs >= 10000) return sign + "¥" + (abs / 10000).toFixed(2) + "万";
    return sign + "¥" + abs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function trimNum(n) {
    const v = Number(Number(n).toFixed(4));
    return Number.isInteger(v) ? v.toLocaleString("en-US") : String(v);
  }
  function formatVolume(v) {
    if (v >= 1e8) return (v / 1e8).toFixed(2) + "亿手";
    if (v >= 1e4) return (v / 1e4).toFixed(2) + "万手";
    return Math.round(v) + "手";
  }
  function axisDate(t, period) {
    return period === "month" ? t.slice(2, 7) : t.slice(5);
  }
  function marketStatus(now) {
    const day = now.getDay();
    if (day === 0 || day === 6) return "已收盘";
    const m = now.getHours() * 60 + now.getMinutes();
    if (m >= 570 && m < 690) return "交易中";
    if (m >= 690 && m < 780) return "午间休市";
    if (m >= 780 && m < 900) return "交易中";
    return m < 570 ? "未开盘" : "已收盘";
  }
  function hasHoldings(item) {
    return (
      typeof item.shares === "number" &&
      item.shares > 0 &&
      typeof item.cost === "number" &&
      item.cost >= 0
    );
  }
  function holdingQuoteId(code) {
    const c = String(code || "").trim();
    if (/^\d{6}$/.test(c)) {
      if (c[0] === "6") return "sh" + c;
      if (c[0] === "0" || c[0] === "3") return "sz" + c;
      return null;
    }
    if (/^\d{5}$/.test(c)) return "hk" + c;
    return null;
  }

  /* ============================================================
     解析器 / 归一化
     ============================================================ */
  function normalizeWatchlist(raw) {
    if (!Array.isArray(raw)) return DEFAULT_WATCHLIST.map((w) => ({ ...w }));
    const out = [];
    const seen = new Set();
    for (const r of raw) {
      if (!r || typeof r !== "object") continue;
      const id = typeof r.id === "string" ? r.id.trim() : "";
      if (!WATCH_ID_RE.test(id) || seen.has(id)) continue;
      const kind = WATCH_KINDS[r.kind] ? r.kind : guessKind(id);
      const code = typeof r.code === "string" && r.code ? r.code : id.indexOf("hf_") === 0 ? id.slice(3) : id.slice(2);
      const name = typeof r.name === "string" && r.name.trim() ? r.name.trim() : id;
      const item = { id, kind, code, name };
      if (typeof r.shares === "number" && r.shares > 0 && typeof r.cost === "number" && r.cost >= 0) {
        item.shares = r.shares;
        item.cost = r.cost;
      }
      if (r.pinned === true) item.pinned = true;
      seen.add(id);
      out.push(item);
    }
    return out;
  }

  function normalizeHoldings(raw) {
    const out = {};
    if (!raw || typeof raw !== "object") return out;
    for (const code of Object.keys(raw)) {
      const entry = raw[code];
      if (!/^\d{6}$/.test(code) || !entry || typeof entry !== "object") continue;
      const items = [];
      if (Array.isArray(entry.items)) {
        for (const it of entry.items) {
          if (!it || typeof it !== "object") continue;
          if (typeof it.id !== "string" || !/^(sh|sz|hk)[a-z0-9]+$/.test(it.id)) continue;
          if (typeof it.weight !== "number" || !(it.weight > 0)) continue;
          items.push({ id: it.id, name: String(it.name || ""), weight: it.weight });
        }
      }
      if (!items.length) continue;
      const coverage =
        typeof entry.coverage === "number" ? entry.coverage : round(items.reduce((s, x) => s + x.weight, 0), 2);
      out[code] = {
        quarter: typeof entry.quarter === "string" ? entry.quarter : "",
        asOf: typeof entry.asOf === "string" ? entry.asOf : "",
        coverage,
        items,
        fetchedAt: typeof entry.fetchedAt === "number" ? entry.fetchedAt : 0
      };
    }
    return out;
  }

  function clampPopupSize(v, lo, hi, def) {
    const n = Number(v);
    if (!isFinite(n)) return def;
    return Math.round(Math.min(hi, Math.max(lo, n)));
  }
  function normalizeSettings(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    const popupW = clampPopupSize(src.popupW, POPUP_SIZE.wMin, POPUP_SIZE.wMax, POPUP_SIZE.wDef);
    const popupH = clampPopupSize(src.popupH, POPUP_SIZE.hMin, POPUP_SIZE.hMax, POPUP_SIZE.hDef);
    let list = DEFAULT_SETTINGS.statusBar.slice();
    if (Array.isArray(src.statusBar)) {
      list = [];
      const seen = new Set();
      for (const id of src.statusBar) {
        if (typeof id !== "string" || !WATCH_ID_RE.test(id) || seen.has(id)) continue;
        seen.add(id);
        list.push(id);
        if (list.length >= MAX_STATUS_ITEMS) break;
      }
    }
    return { statusBar: list, popupW: popupW, popupH: popupH };
  }

  function normalizeQuotes(raw) {
    const out = {};
    if (!raw || typeof raw !== "object") return out;
    for (const id of Object.keys(raw)) {
      const q = raw[id];
      if (!q || typeof q !== "object") continue;
      if (q.kind === "fund") {
        const nav = Number(q.nav);
        if (nav > 0 && typeof q.navDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(q.navDate)) {
          out[id] = {
            kind: "fund",
            name: String(q.name || ""),
            nav,
            accNav: Number(q.accNav) > 0 ? Number(q.accNav) : nav,
            navPct: Number.isFinite(Number(q.navPct)) ? Number(q.navPct) : 0,
            navDate: q.navDate
          };
        }
      } else if (q.kind === "quote") {
        const price = Number(q.price);
        const prevClose = Number(q.prevClose);
        if (price > 0 && prevClose > 0) {
          const change = Number(q.change);
          const pct = Number(q.pct);
          out[id] = {
            kind: "quote",
            name: String(q.name || ""),
            price,
            prevClose,
            open: Number(q.open) > 0 ? Number(q.open) : price,
            high: Number(q.high) > 0 ? Number(q.high) : price,
            low: Number(q.low) > 0 ? Number(q.low) : price,
            change: Number.isFinite(change) ? change : round(price - prevClose, 4),
            pct: Number.isFinite(pct) ? pct : chgPct(price, prevClose),
            time: String(q.time || "")
          };
        }
      }
    }
    return out;
  }

  function parseTencentQuotes(text) {
    const out = {};
    if (typeof text !== "string" || !text) return out;
    const re = /v_([a-z]{2}[A-Za-z0-9]+)="([^"]*)"/g;
    let m;
    while ((m = re.exec(text)) !== null) {
      const id = m[1];
      const parts = m[2].split("~");
      if (id.indexOf("jj") === 0) {
        if (parts.length < 9) continue;
        const nav = Number(parts[5]);
        const navDate = (parts[8] || "").trim();
        if (!(nav > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(navDate)) continue;
        out[id] = {
          kind: "fund",
          name: (parts[1] || "").trim(),
          nav,
          accNav: Number(parts[6]) > 0 ? Number(parts[6]) : nav,
          navPct: Number.isFinite(Number(parts[7])) ? Number(parts[7]) : 0,
          navDate
        };
      } else {
        if (parts.length < 35) continue;
        const price = Number(parts[3]);
        const prevClose = Number(parts[4]);
        if (!(price > 0) || !(prevClose > 0)) continue;
        const change = Number(parts[31]);
        const pct = Number(parts[32]);
        out[id] = {
          kind: "quote",
          name: (parts[1] || "").trim(),
          price,
          prevClose,
          open: Number(parts[5]) > 0 ? Number(parts[5]) : price,
          high: Number(parts[33]) > 0 ? Number(parts[33]) : price,
          low: Number(parts[34]) > 0 ? Number(parts[34]) : price,
          change: Number.isFinite(change) ? change : price - prevClose,
          pct: Number.isFinite(pct) ? pct : chgPct(price, prevClose),
          time: (parts[30] || "").trim()
        };
      }
    }
    return out;
  }

  function parseSmartbox(text) {
    const m = /v_hint="([^"]*)"/.exec(String(text || ""));
    if (!m || !m[1] || m[1] === "N") return [];
    const out = [];
    const seen = new Set();
    const parts = m[1].split("^");
    for (const entry of parts) {
      const f = entry.split("~");
      if (f.length < 5) continue;
      const market = f[0];
      const rawCode = f[1] || "";
      const type = f[4] || "";
      if (!rawCode) continue;
      let kind = "";
      if (type === "GP-A" || type === "GP") kind = "stock";
      else if (type === "ZS") kind = "index";
      else if (type === "ETF" || type === "LOF" || type === "QDII-ETF" || type === "QDII-LOF") kind = "etf";
      else if (type === "KJ" || type === "QDII") kind = "fund";
      else continue;
      let id = "";
      let code = "";
      if (kind === "fund") {
        if (market !== "jj" || !/^\d{6}$/.test(rawCode)) continue;
        code = rawCode;
        id = "jj" + rawCode;
      } else if (market === "sh" || market === "sz") {
        if (!/^\d{6}$/.test(rawCode)) continue;
        code = rawCode;
        id = market + rawCode;
      } else if (market === "hk") {
        const sym = rawCode.toUpperCase();
        if (!/^[A-Z0-9]{1,12}$/.test(sym)) continue;
        code = sym;
        id = "hk" + sym;
      } else if (market === "us") {
        const sym = rawCode.split(".")[0].toUpperCase();
        if (!/^[A-Z][A-Z0-9]{0,9}$/.test(sym)) continue;
        code = sym;
        id = "us" + sym;
      } else {
        continue;
      }
      if (seen.has(id)) continue;
      seen.add(id);
      let name = f[2] || code;
      try {
        name = JSON.parse('"' + String(f[2]).replace(/"/g, '\\"') + '"');
      } catch (_) {
        name = f[2] || code;
      }
      const isQdii = type === "QDII-ETF" || type === "QDII-LOF" || type === "QDII";
      const tag =
        type === "ZS"
          ? market === "us"
            ? "美股指数"
            : market === "hk"
              ? "港股指数"
              : "指数"
          : isQdii
            ? type
            : type === "ETF"
              ? "ETF"
              : type === "LOF"
                ? "LOF"
                : type === "KJ"
                  ? "场外基金"
                  : market === "hk"
                    ? "港股"
                    : market === "us"
                      ? "美股"
                      : market === "sh"
                        ? "沪A"
                        : "深A";
      out.push({ id: id, kind: kind, code: code, name: String(name || code), tag: tag });
      if (out.length >= 10) break;
    }
    return out;
  }

  function parseSinaHfQuotes(text) {
    const out = {};
    const re = /hq_str_(hf_[A-Za-z0-9]+)="([^"]*)"/g;
    let m;
    while ((m = re.exec(String(text || ""))) !== null) {
      const id = m[1];
      const raw = m[2];
      if (!raw) continue;
      const f = raw.split(",");
      if (f.length < 14) continue;
      const price = Number(f[0]);
      const prevClose = Number(f[7]);
      if (!(price > 0) || !(prevClose > 0)) continue;
      const dec = hfDecimals(id);
      const high = Number(f[4]) > 0 ? Number(f[4]) : price;
      const low = Number(f[5]) > 0 ? Number(f[5]) : price;
      const open = Number(f[8]) > 0 ? Number(f[8]) : price;
      out[id] = {
        kind: "quote",
        name: String(f[13] || "").trim(),
        price: price,
        prevClose: prevClose,
        open: open,
        high: high,
        low: low,
        change: round(price - prevClose, dec),
        pct: round((price / prevClose - 1) * 100, 2),
        time: (String(f[12] || "") + " " + String(f[6] || "")).trim()
      };
    }
    return out;
  }

  function parseSinaUsDaily(text) {
    const src = String(text || "");
    const start = src.indexOf("([");
    const end = src.lastIndexOf("]");
    if (start === -1 || end === -1 || end <= start) return null;
    let arr;
    try {
      arr = JSON.parse(src.slice(start + 1, end + 1));
    } catch (_) {
      return null;
    }
    if (!Array.isArray(arr)) return null;
    const out = [];
    for (const r of arr) {
      if (!r || typeof r !== "object") continue;
      const t = String(r.d || "").slice(0, 10);
      const o = Number(r.o);
      const hh = Number(r.h);
      const l = Number(r.l);
      const c = Number(r.c);
      const v = Number(r.v);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(t) || !(o > 0) || !(hh > 0) || !(l > 0) || !(c > 0)) continue;
      out.push({ t: t, o: o, c: c, h: hh, l: l, v: v > 0 ? v : 0 });
    }
    if (!out.length) return null;
    out.sort((a, b) => (a.t < b.t ? -1 : a.t > b.t ? 1 : 0));
    return out;
  }

  function isoWeekKeyOf(t) {
    const parts = t.split("-");
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return dateStr(d);
  }
  function aggregateBars(daily, period) {
    const out = [];
    let cur = null;
    let curKey = "";
    for (const b of daily) {
      const key = period === "week" ? isoWeekKeyOf(b.t) : b.t.slice(0, 7);
      if (!cur || key !== curKey) {
        cur = { t: b.t, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v };
        out.push(cur);
        curKey = key;
      } else {
        cur.t = b.t;
        cur.h = Math.max(cur.h, b.h);
        cur.l = Math.min(cur.l, b.l);
        cur.c = b.c;
        cur.v += b.v;
      }
    }
    return out;
  }

  function searchLocalCatalog(query) {
    const q = String(query || "").trim().toLowerCase();
    if (!q) return [];
    return LOCAL_SEARCH.filter(
      (it) =>
        it.name.toLowerCase().indexOf(q) !== -1 ||
        it.code.toLowerCase().indexOf(q) !== -1 ||
        it.py.indexOf(q) !== -1 ||
        it.id.toLowerCase().indexOf(q) !== -1
    ).slice(0, 8);
  }

  function parseFundHoldings(text) {
    const src = String(text || "");
    if (!/股票投资明细/.test(src)) return null;
    const hm = /content:"([\s\S]*?)",arryear:/.exec(src);
    const content = hm ? hm[1] : src;
    const headRe = /(\d{4})年(\d)季度股票投资明细/g;
    const first = headRe.exec(content);
    if (!first) return null;
    const start = first.index;
    const next = headRe.exec(content);
    const end = next ? next.index : content.length;
    const section = content.slice(start, end);
    const year = first[1];
    const quarterNum = first[2];
    const asM = /截止至：\s*(?:<[^>]+>)?\s*(\d{4}-\d{2}-\d{2})/.exec(section);
    const asOf = asM ? asM[1] : "";
    const items = [];
    const trRe = /<tr[^>]*>([\s\S]*?)<\/tr>/g;
    let tr;
    while ((tr = trRe.exec(section)) !== null) {
      const cells = [];
      const tdRe = /<td[^>]*>([\s\S]*?)<\/td>/g;
      let td;
      while ((td = tdRe.exec(tr[1])) !== null) {
        cells.push(
          td[1]
            .replace(/<[^>]*>/g, "")
            .replace(/&nbsp;/g, " ")
            .trim()
        );
      }
      if (cells.length < 7) continue;
      if (!/^\d+$/.test(cells[0])) continue;
      if (items.length >= 10) break;
      const stockCode = cells[1].replace(/[^\w]/g, "");
      const name = cells[2];
      let weight = 0;
      for (const c of cells) {
        const wm = /^(\d+(?:\.\d+)?)%$/.exec(c);
        if (wm) {
          weight = Number(wm[1]);
          break;
        }
      }
      const id = holdingQuoteId(stockCode);
      if (!id || !(weight > 0)) continue;
      items.push({ id, name, weight });
    }
    if (!items.length) return null;
    const coverage = round(
      items.reduce((s, x) => s + x.weight, 0),
      2
    );
    return { quarter: year + "Q" + quarterNum, asOf, coverage, items };
  }

  function parseKline(text, id, period) {
    let json;
    try {
      json = JSON.parse(text);
    } catch (_) {
      return null;
    }
    const node = json && json.data && json.data[id];
    if (!node || typeof node !== "object") return null;
    const arr = node["qfq" + period] || node[period];
    if (!Array.isArray(arr)) return null;
    const out = [];
    for (const row of arr) {
      if (!Array.isArray(row) || row.length < 6) continue;
      const t = String(row[0]).slice(0, 10);
      const o = Number(row[1]);
      const c = Number(row[2]);
      const hh = Number(row[3]);
      const l = Number(row[4]);
      const v = Number(row[5]);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(t) || !(o > 0) || !(c > 0) || !(hh > 0) || !(l > 0)) continue;
      out.push({ t, o, c, h: hh, l, v: v > 0 ? v : 0 });
    }
    return out.length ? out : null;
  }

  function parseNavHistory(text) {
    let json;
    try {
      json = JSON.parse(text);
    } catch (_) {
      return null;
    }
    const list = json && json.Data && Array.isArray(json.Data.LSJZList) ? json.Data.LSJZList : null;
    if (!list) return null;
    const out = [];
    for (const row of list) {
      if (!row || typeof row !== "object") continue;
      const t = String(row.FSRQ || "").slice(0, 10);
      const nav = Number(row.DWJZ);
      const pct = row.JZZZL === "" || row.JZZZL == null ? null : Number(row.JZZZL);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(t) || !(nav > 0)) continue;
      out.push({ t, nav, pct: Number.isFinite(pct) ? pct : null });
    }
    out.reverse();
    return out.length ? out : null;
  }

  function calcMA(series, len) {
    const out = new Array(series.length).fill(null);
    let sum = 0;
    for (let i = 0; i < series.length; i++) {
      sum += series[i].c;
      if (i >= len) sum -= series[i - len].c;
      if (i >= len - 1) out[i] = sum / len;
    }
    return out;
  }

  /* ============================================================
     状态 / store
     ============================================================ */
  const state = {
    hydrated: false,
    open: false,
    settings: normalizeSettings(null),
    popupView: "list",
    watchlist: [],
    quotes: {},
    est: {},
    holdings: {},
    loading: true,
    error: "",
    fetchedAt: 0,
    lastTime: "",
    refreshing: false,
    listTab: "all",
    listSort: "",
    editingId: null,
    swipeOpenId: null,
    searchQ: "",
    suggestOpen: false,
    suggestLoading: false,
    suggestions: [],
    suggestError: "",
    toastMsg: "",
    detailId: null,
    detailPeriod: "day",
    chartOffset: 0,
    chartBars: 60,
    chartHover: null,
    sparkMode: false,
    sparkFrom: "",
    spark: {},
    sparkLoading: false,
    minute: { id: "", data: null, loading: false, error: "" },
    kline: { id: "", period: "", bars: null, loading: false, error: "" },
    nav: { id: "", list: null, loading: false, error: "" }
  };
  const listeners = new Set();
  let disposed = false;

  function notify() {
    for (const fn of Array.from(listeners)) {
      try {
        fn();
      } catch (_) {
        /* 单个订阅者出错不影响其它订阅者 */
      }
    }
  }
  function setState(patch) {
    if (disposed) return;
    Object.assign(state, patch);
    notify();
  }
  function useStore() {
    const [, forceRender] = useState(0);
    useEffect(() => {
      let alive = true;
      const listener = () => {
        if (alive) forceRender((n) => n + 1);
      };
      listeners.add(listener);
      return () => {
        alive = false;
        listeners.delete(listener);
      };
    }, []);
    return state;
  }

  let toastTimer = null;
  function showToast(msg) {
    if (toastTimer !== null) clearTimeout(toastTimer);
    setState({ toastMsg: msg });
    toastTimer = setTimeout(() => {
      toastTimer = null;
      setState({ toastMsg: "" });
    }, 1300);
  }

  /* ============================================================
     存储
     ============================================================ */
  function storageGet(key) {
    try {
      return Promise.resolve(ctx.storage.get(key)).catch(() => null);
    } catch (_) {
      return Promise.resolve(null);
    }
  }
  function storageSet(key, value) {
    try {
      return Promise.resolve(ctx.storage.set(key, value)).catch(() => {});
    } catch (_) {
      return Promise.resolve();
    }
  }
  function persistWatchlist() {
    void storageSet("watchlist", state.watchlist);
  }
  function persistHoldings() {
    void storageSet("fundHoldings", state.holdings);
  }
  function persistSettings() {
    void storageSet("settings", state.settings);
  }
  let snapTimer = null;
  function persistSnapshot() {
    if (snapTimer !== null) clearTimeout(snapTimer);
    snapTimer = setTimeout(() => {
      snapTimer = null;
      void storageSet("snapshot", {
        fetchedAt: state.fetchedAt,
        time: state.lastTime,
        quotes: state.quotes,
        est: state.est
      });
    }, 800);
  }

  /* ============================================================
     网络
     ============================================================ */
  function httpGetText(url, headers) {
    const merged = Object.assign({ "User-Agent": UA }, headers || {});
    let timer = null;
    const timeout = new Promise((resolve) => {
      timer = setTimeout(
        () => resolve({ ok: false, status: 0, text: "", message: "请求超时，请检查网络后重试" }),
        REQUEST_TIMEOUT_MS
      );
    });
    const call = (async () => {
      let res;
      try {
        res = await ctx.bridge.invoke("plugin_http_request", { method: "GET", url: url, headers: merged });
      } catch (e) {
        return { ok: false, status: 0, text: "", message: "网络请求失败：" + ((e && e.message) || String(e)) };
      }
      if (!res || typeof res.status !== "number") {
        return { ok: false, status: 0, text: "", message: "网络请求没有返回有效响应" };
      }
      const text = typeof res.body === "string" ? res.body : "";
      if (res.status === 200) return { ok: true, status: 200, text: text };
      if (res.status === 429) return { ok: false, status: 429, text: text, message: "请求过于频繁，请稍后再试" };
      if (res.status === 403) return { ok: false, status: 403, text: text, message: "接口暂时拒绝访问，请稍后再试" };
      return { ok: false, status: res.status, text: text, message: "请求失败（HTTP " + res.status + "）" };
    })();
    return Promise.race([call, timeout]).then(
      (r) => {
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
        return r;
      },
      (e) => {
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
        return { ok: false, status: 0, text: "", message: "网络请求失败：" + ((e && e.message) || String(e)) };
      }
    );
  }

  /* ============================================================
     行情刷新 / 基金持仓 / K线 / 基金净值
     ============================================================ */
  let quoteInFlight = false;
  let quoteSeq = 0;
  let pendingRefresh = false;
  const holdingsFetching = new Set();
  const holdingsCooldown = new Map();
  const klineCache = new Map();
  const navCache = new Map();
  let klineSeq = 0;
  let navSeq = 0;

  function computeEstFromHoldings(fundQuote, hd, quotes) {
    if (!fundQuote || fundQuote.kind !== "fund" || !hd || !Array.isArray(hd.items) || hd.items.length < 3) return null;
    let cov = 0;
    let sum = 0;
    let n = 0;
    for (const it of hd.items) {
      const qq = quotes[it.id];
      if (!qq || qq.kind !== "quote") continue;
      cov += it.weight;
      sum += it.weight * qq.pct;
      n += 1;
    }
    if (n < 3 || cov < 20) return null;
    const raw = sum / cov;
    return {
      estPct: round(raw, 2),
      estNav: round(fundQuote.nav * (1 + raw / 100), 4),
      cov: round(cov, 2),
      quarter: hd.quarter || ""
    };
  }
  function computeAllEst(quotes, holdings, watchlist) {
    const est = {};
    for (const w of watchlist) {
      if (w.kind !== "fund") continue;
      const q = quotes[w.id];
      const hd = holdings[w.code];
      if (!q || q.kind !== "fund" || !hd) continue;
      const e = computeEstFromHoldings(q, hd, quotes);
      if (e) est[w.id] = e;
    }
    return est;
  }
  function buildQuoteCodes() {
    const set = new Set(state.settings.statusBar);
    for (const w of state.watchlist) {
      set.add(w.id);
      if (w.kind === "fund" && /^\d{6}$/.test(w.code)) {
        const hd = state.holdings[w.code];
        if (hd && Array.isArray(hd.items)) {
          for (const it of hd.items) set.add(it.id);
        }
      }
    }
    return Array.from(set);
  }
  function requestQuoteRefresh() {
    if (quoteInFlight) {
      pendingRefresh = true;
      return;
    }
    void refreshQuotes({ manual: false });
  }

  async function refreshQuotes(options) {
    const manual = !!(options && options.manual);
    if (quoteInFlight) {
      if (!manual) pendingRefresh = true;
      return;
    }
    quoteInFlight = true;
    const seq = ++quoteSeq;
    const startedAt = Date.now();
    if (manual) setState({ refreshing: true });
    const allCodes = buildQuoteCodes();
    const txCodes = allCodes.filter((c) => c.indexOf("hf_") !== 0);
    const hfCodes = allCodes.filter((c) => c.indexOf("hf_") === 0);
    const jobs = [httpGetText(URLS.quotes + txCodes.join(","))];
    if (hfCodes.length) jobs.push(httpGetText(URLS_SINA.quotes + hfCodes.join(","), { Referer: SINA_REFERER }));
    const results = await Promise.all(jobs);
    const txRes = results[0];
    const hfRes = results[1];
    const parsed = {};
    if (txRes.ok) Object.assign(parsed, parseTencentQuotes(txRes.text));
    if (hfRes && hfRes.ok) Object.assign(parsed, parseSinaHfQuotes(hfRes.text));
    let ok = false;
    let errMsg = "";
    if (Object.keys(parsed).length > 0) ok = true;
    else if (!txRes.ok) errMsg = txRes.message || "网络请求失败";
    else if (hfRes && !hfRes.ok) errMsg = hfRes.message || "网络请求失败";
    else errMsg = "行情数据解析失败";
    if (seq === quoteSeq && !disposed) {
      if (ok) {
        const quotes = Object.assign({}, state.quotes, parsed);
        const est = computeAllEst(quotes, state.holdings, state.watchlist);
        setState({
          quotes: quotes,
          est: est,
          loading: false,
          error: "",
          fetchedAt: Date.now(),
          lastTime: timeStr(new Date())
        });
        persistSnapshot();
        if (manual) {
          const wait = Math.max(0, 420 - (Date.now() - startedAt));
          if (wait > 0) await new Promise((r) => setTimeout(r, wait));
          if (seq === quoteSeq && !disposed) {
            setState({ refreshing: false });
            showToast("行情已刷新");
          }
        }
      } else {
        setState({ loading: false, error: errMsg });
        if (manual) {
          const wait = Math.max(0, 420 - (Date.now() - startedAt));
          if (wait > 0) await new Promise((r) => setTimeout(r, wait));
          if (seq === quoteSeq && !disposed) {
            setState({ refreshing: false });
            showToast("行情刷新失败");
          }
        }
      }
    }
    quoteInFlight = false;
    if (disposed) return;
    if (ok) {
      ensureHoldings();
      if (manual && state.open && state.popupView === "detail" && state.detailId) reloadDetailData(true);
      else if (!manual && state.open && state.popupView === "detail" && state.detailId && state.detailPeriod === "min") {
        void loadMinute(state.detailId, false);
      } else if (state.open && state.popupView === "list" && state.sparkMode) void loadSparklines(manual);
    }
    if (pendingRefresh) {
      pendingRefresh = false;
      void refreshQuotes({ manual: false });
    }
  }

  function ensureHoldings() {
    for (const w of state.watchlist) {
      if (w.kind !== "fund" || !/^\d{6}$/.test(w.code)) continue;
      const cur = state.holdings[w.code];
      const stale = !cur || Date.now() - (cur.fetchedAt || 0) > HOLDINGS_TTL;
      if (!stale) continue;
      if (holdingsFetching.has(w.code)) continue;
      if ((holdingsCooldown.get(w.code) || 0) > Date.now()) continue;
      void fetchHoldings(w.code);
    }
  }
  async function fetchHoldings(code) {
    holdingsFetching.add(code);
    const now = new Date();
    const year = now.getFullYear();
    const month = Math.floor(now.getMonth() / 3) * 3 + 3;
    const url = URLS.holdings + encodeURIComponent(code) + "&year=" + year + "&month=" + month;
    const res = await httpGetText(url, { Referer: REFERER_FUND });
    holdingsFetching.delete(code);
    if (disposed) return;
    if (!res.ok) {
      holdingsCooldown.set(code, Date.now() + 10 * 60 * 1000);
      return;
    }
    const parsed = parseFundHoldings(res.text);
    if (!parsed) {
      holdingsCooldown.set(code, Date.now() + 10 * 60 * 1000);
      return;
    }
    const entry = {
      quarter: parsed.quarter,
      asOf: parsed.asOf,
      coverage: parsed.coverage,
      items: parsed.items,
      fetchedAt: Date.now()
    };
    const holdings = Object.assign({}, state.holdings, { [code]: entry });
    setState({ holdings: holdings, est: computeAllEst(state.quotes, holdings, state.watchlist) });
    persistHoldings();
    requestQuoteRefresh();
  }

  async function fetchUsKlineBars(id, period) {
    const sym = id.slice(2);
    const param = US_INDEX_SYMBOLS[sym] ? "." + sym : sym;
    const res = await httpGetText(URLS_SINA.usKline + encodeURIComponent(param) + "&___qn=3", { Referer: SINA_REFERER });
    if (!res.ok) return { ok: false, message: res.message || "K 线获取失败" };
    const daily = parseSinaUsDaily(res.text);
    if (!daily) return { ok: false, message: "K 线数据解析失败" };
    const limit = KLINE_COUNTS[period] || 320;
    const bars = period === "day" ? daily.slice(-limit) : aggregateBars(daily, period).slice(-limit);
    if (!bars.length) return { ok: false, message: "K 线数据为空" };
    return { ok: true, bars: bars };
  }
  async function fetchKlineBars(id, period, count) {
    if (id.indexOf("us") === 0) return fetchUsKlineBars(id, period);
    const isHk = id.indexOf("hk") === 0;
    const base = isHk ? URLS.hkKline : URLS.kline;
    const url = base + encodeURIComponent(id) + "," + period + ",,," + count + ",qfq";
    let res = await httpGetText(url);
    if (!res.ok || !/^\s*\{/.test(res.text || "")) {
      await new Promise((r) => setTimeout(r, 600));
      if (disposed) return { ok: false, message: "K 线获取失败" };
      res = await httpGetText(url);
    }
    if (!res.ok) return { ok: false, message: res.message || "K 线获取失败" };
    if (!/^\s*\{/.test(res.text || "")) return { ok: false, message: "K 线接口繁忙，请稍后重试" };
    const bars = parseKline(res.text, id, period);
    if (!bars) return { ok: false, message: "K 线数据解析失败" };
    return { ok: true, bars: bars };
  }
  async function loadKline(id, period, force) {
    const seq = ++klineSeq;
    const key = id + ":" + period;
    const ttl = id.indexOf("us") === 0 ? 10 * 60 * 1000 : KLINE_TTL[period] || 60000;
    const hit = klineCache.get(key);
    const fresh = hit && Date.now() - hit.at < ttl;
    if (!force && fresh) {
      setState({ kline: { id: id, period: period, bars: hit.bars, loading: false, error: "" } });
      return;
    }
    setState({ kline: { id: id, period: period, bars: hit ? hit.bars : null, loading: true, error: "" } });
    const res = await fetchKlineBars(id, period, KLINE_COUNTS[period] || 320);
    if (seq !== klineSeq || disposed) return;
    if (!res.ok) {
      setState({
        kline: { id: id, period: period, bars: hit ? hit.bars : null, loading: false, error: res.message || "K 线获取失败，点击重试" }
      });
      return;
    }
    klineCache.set(key, { at: Date.now(), bars: res.bars });
    setState({ kline: { id: id, period: period, bars: res.bars, loading: false, error: "" } });
  }
  async function loadNav(id, item, force) {
    const seq = ++navSeq;
    const code = item && /^\d{6}$/.test(item.code) ? item.code : "";
    if (!code) {
      setState({ nav: { id: id, list: null, loading: false, error: "基金代码无效" } });
      return;
    }
    const hit = navCache.get(id);
    const fresh = hit && Date.now() - hit.at < NAV_TTL;
    if (!force && fresh) {
      setState({ nav: { id: id, list: hit.list, loading: false, error: "" } });
      return;
    }
    setState({ nav: { id: id, list: hit ? hit.list : null, loading: true, error: "" } });
    const res = await httpGetText(URLS.nav + encodeURIComponent(code) + "&pageIndex=1&pageSize=60", {
      Referer: REFERER_FUND
    });
    if (seq !== navSeq || disposed) return;
    if (!res.ok) {
      setState({ nav: { id: id, list: hit ? hit.list : null, loading: false, error: res.message || "净值历史获取失败" } });
      return;
    }
    const list = parseNavHistory(res.text);
    if (!list) {
      setState({ nav: { id: id, list: hit ? hit.list : null, loading: false, error: "净值数据解析失败" } });
      return;
    }
    navCache.set(id, { at: Date.now(), list: list });
    setState({ nav: { id: id, list: list, loading: false, error: "" } });
  }
  /* ============================================================
     分时（A股 / 港股：腾讯 minute/query；外盘：新浪 GlobalFutures MinLine）
     ============================================================ */
  function minuteSlot(hhmm, hk) {
    const s = String(hhmm).padStart(4, "0");
    const t = Number(s.slice(0, 2)) * 60 + Number(s.slice(2, 4));
    if (hk) {
      if (t >= 570 && t <= 720) return t - 570;
      if (t >= 780 && t <= 960) return 151 + (t - 780);
      return -1;
    }
    if (t >= 570 && t <= 690) return t - 570;
    if (t >= 780 && t <= 900) return 121 + (t - 780);
    return -1;
  }
  function minuteTimeLabel(x, data) {
    const fmt = (t) => pad2(Math.floor(t / 60) % 24) + ":" + pad2(t % 60);
    if (data.mode === "day") return fmt(clamp(Math.round(x), 0, 1439));
    if (data.hk) {
      if (x <= 150) return fmt(570 + x);
      return fmt(780 + (x - 151));
    }
    if (x <= 120) return fmt(570 + x);
    return fmt(780 + (x - 121));
  }
  function formatMinuteVol(v, unit) {
    if (v >= 1e8) return (v / 1e8).toFixed(2) + "亿" + unit;
    if (v >= 1e4) return (v / 1e4).toFixed(2) + "万" + unit;
    return Math.round(v) + unit;
  }
  function parseTencentMinute(text, id) {
    let json;
    try {
      json = JSON.parse(text);
    } catch (_) {
      return null;
    }
    const node = json && json.data && json.data[id];
    const arr = node && node.data && node.data.data;
    if (!Array.isArray(arr) || !arr.length) return null;
    const hk = id.indexOf("hk") === 0;
    const maxX = hk ? 331 : 241;
    const mult = hk ? 1 : 100;
    const raw = [];
    let prevCumVol = 0;
    for (const row of arr) {
      if (typeof row !== "string") continue;
      const f = row.split(" ");
      if (f.length < 4) continue;
      if (!/^\d{3,4}$/.test(f[0])) continue;
      const slot = minuteSlot(f[0], hk);
      if (slot < 0 || slot > maxX) continue;
      const price = Number(f[1]);
      const cumVol = Number(f[2]);
      const cumAmt = Number(f[3]);
      if (!(price > 0)) continue;
      const vol = Math.max(0, cumVol - prevCumVol);
      prevCumVol = cumVol;
      let avg = null;
      if (cumVol > 0 && cumAmt > 0) {
        const a = cumAmt / (cumVol * mult);
        if (a > price * 0.5 && a < price * 2) avg = a;
      }
      raw.push({ x: slot, price: price, avg: avg, vol: vol });
    }
    if (!raw.length) return null;
    const pts = [];
    for (const p of raw) {
      if (pts.length && pts[pts.length - 1].x === p.x) pts[pts.length - 1] = p;
      else pts.push(p);
    }
    const date = String((node.data && node.data.date) || "");
    return { mode: "session", hk: hk, maxX: maxX, date: date, points: pts };
  }
  function parseSinaHfMinute(text) {
    const src = String(text || "");
    const a = src.indexOf("({");
    const b = src.lastIndexOf(")");
    if (a === -1 || b === -1) return null;
    let json;
    try {
      json = JSON.parse(src.slice(a + 1, b));
    } catch (_) {
      return null;
    }
    const arr = json && Array.isArray(json.minLine_1d) ? json.minLine_1d : null;
    if (!arr || !arr.length) return null;
    const pts = [];
    let prevClose = null;
    for (let i = 0; i < arr.length; i++) {
      const r = arr[i];
      if (!Array.isArray(r)) continue;
      let time = "";
      let price = 0;
      let avg = 0;
      if (i === 0 && r.length >= 9 && /^\d{4}-\d{2}-\d{2}$/.test(String(r[0]))) {
        prevClose = Number(r[1]) > 0 ? Number(r[1]) : null;
        time = String(r[4] || "");
        price = Number(r[5]);
        avg = Number(r[8]);
      } else if (r.length >= 5) {
        time = String(r[0] || "");
        price = Number(r[1]);
        avg = Number(r[4]);
      } else {
        continue;
      }
      const tm = /^(\d{1,2}):(\d{2})$/.exec(time);
      if (!tm || !(price > 0)) continue;
      const x = Number(tm[1]) * 60 + Number(tm[2]);
      if (x < 0 || x > 1440) continue;
      if (pts.length && pts[pts.length - 1].x === x) pts[pts.length - 1].price = price;
      else pts.push({ x: x, price: price, avg: avg > 0 && avg > price * 0.5 && avg < price * 2 ? avg : null, vol: null });
    }
    if (!pts.length) return null;
    pts.sort((p, q) => p.x - q.x);
    return { mode: "day", prevClose: prevClose, maxX: 1440, points: pts };
  }
  function detailTabsFor(item) {
    if (!item) return [];
    if (item.kind === "fund") return [];
    if (item.kind === "commodity") return [["min", "分时"]];
    if (item.id.indexOf("us") === 0) return [["day", "日K"], ["week", "周K"], ["month", "月K"]];
    return [["min", "分时"], ["day", "日K"], ["week", "周K"], ["month", "月K"]];
  }
  function defaultDetailPeriod(item) {
    if (!item) return "day";
    if (item.kind === "fund") return "nav";
    if (item.kind === "commodity") return "min";
    if (item.id.indexOf("us") === 0) return "day";
    return "min";
  }
  const minuteCache = new Map();
  let minSeq = 0;
  async function fetchMinuteData(item, force) {
    const id = item.id;
    const hit = minuteCache.get(id);
    if (!force && hit && Date.now() - hit.at < 8000) return { data: hit.data, error: "" };
    let data = null;
    let failMsg = "";
    if (item.kind === "commodity") {
      const sym = id.indexOf("hf_") === 0 ? id.slice(3) : item.code;
      const res = await httpGetText(URLS_SINA.hfMin + encodeURIComponent(sym), { Referer: SINA_REFERER });
      if (res.ok) data = parseSinaHfMinute(res.text);
      else failMsg = res.message || "分时获取失败";
    } else {
      const res = await httpGetText(URLS.minute + encodeURIComponent(id));
      if (res.ok) data = parseTencentMinute(res.text, id);
      else failMsg = res.message || "分时获取失败";
    }
    if (data && Array.isArray(data.points) && data.points.length) {
      minuteCache.set(id, { at: Date.now(), data: data });
      return { data: data, error: "" };
    }
    return { data: hit ? hit.data : null, error: failMsg || "暂无分时数据（可能未开盘）" };
  }
  async function loadMinute(id, force) {
    const seq = ++minSeq;
    const item = state.watchlist.find((w) => w.id === id);
    if (!item) return;
    const hit = minuteCache.get(id);
    if (!force && hit && Date.now() - hit.at < 8000) {
      setState({ minute: { id: id, data: hit.data, loading: false, error: "" } });
      return;
    }
    setState({ minute: { id: id, data: hit ? hit.data : null, loading: true, error: "" } });
    const res = await fetchMinuteData(item, force);
    if (seq !== minSeq || disposed) return;
    if (!res.data || !res.data.points.length) {
      setState({ minute: { id: id, data: res.data, loading: false, error: res.error } });
      return;
    }
    setState({ minute: { id: id, data: res.data, loading: false, error: "" } });
  }

  /* ---- 分时走势视图（列表底部左右滑动切换）：每行分时趋势迷你图 ---- */
  let bottomSwipe = null;
  let listBodyEl = null;
  let springTimer = null;
  function setListBodyRef(el) {
    listBodyEl = el;
  }
  function onBottomSwipeDown(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (springTimer !== null) {
      clearTimeout(springTimer);
      springTimer = null;
    }
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (_) {}
    bottomSwipe = { id: e.pointerId, sx: e.clientX, sy: e.clientY, dx: 0, mode: null };
    if (listBodyEl) {
      listBodyEl.style.transition = "none";
      listBodyEl.style.transform = "";
      listBodyEl.style.opacity = "";
    }
  }
  function onBottomSwipeMove(e) {
    const sw = bottomSwipe;
    if (!sw || sw.id !== e.pointerId) return;
    const dx = e.clientX - sw.sx;
    const dy = e.clientY - sw.sy;
    if (!sw.mode) {
      if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
      sw.mode = Math.abs(dx) > Math.abs(dy) * 1.2 ? "h" : "v";
    }
    if (sw.mode !== "h") return;
    sw.dx = dx;
    if (!listBodyEl) return;
    const follow = clamp(dx * 0.55, -64, 64);
    listBodyEl.style.transform = "translateX(" + follow.toFixed(1) + "px)";
    listBodyEl.style.opacity = (1 - 0.25 * Math.min(1, Math.abs(follow) / 64)).toFixed(3);
  }
  function springBackListBody() {
    if (!listBodyEl) return;
    listBodyEl.style.transition = "transform 0.2s cubic-bezier(0.22, 0.61, 0.36, 1), opacity 0.2s ease-out";
    listBodyEl.style.transform = "";
    listBodyEl.style.opacity = "";
    springTimer = setTimeout(() => {
      springTimer = null;
      if (listBodyEl) listBodyEl.style.transition = "";
    }, 230);
  }
  function onBottomSwipeUp(e, cancelled) {
    const sw = bottomSwipe;
    if (!sw || sw.id !== e.pointerId) return;
    bottomSwipe = null;
    if (sw.mode !== "h") return;
    if (!cancelled && Math.abs(sw.dx) >= 36) {
      if (listBodyEl) {
        listBodyEl.style.transition = "none";
        listBodyEl.style.transform = "";
        listBodyEl.style.opacity = "";
      }
      setSparkMode(!state.sparkMode, sw.dx < 0 ? "right" : "left");
      return;
    }
    springBackListBody();
  }
  function onBottomSwipeCancel(e) {
    if (bottomSwipe && bottomSwipe.id === e.pointerId) {
      bottomSwipe = null;
      springBackListBody();
    }
  }
  function canSparkline(item) {
    if (!item) return false;
    if (item.kind === "fund") return false;
    if (item.id.indexOf("us") === 0) return false;
    return true;
  }
  function setSparkMode(on, from) {
    if (state.sparkMode === on) return;
    setState({ sparkMode: on, sparkFrom: from || (on ? "right" : "left"), swipeOpenId: null, editingId: null });
    if (on) void loadSparklines(false);
  }
  let sparkSeq = 0;
  async function loadSparklines(force) {
    if (!state.sparkMode || state.popupView !== "list") return;
    const seq = ++sparkSeq;
    const items = orderedWatchlist(state).filter(canSparkline);
    if (!items.length) return;
    if (!state.sparkLoading) setState({ sparkLoading: true });
    const results = await Promise.all(
      items.map((it) =>
        fetchMinuteData(it, force)
          .then((r) => [it.id, r.data])
          .catch(() => [it.id, null])
      )
    );
    if (seq !== sparkSeq || disposed) return;
    const next = {};
    for (const pair of results) {
      const prev = state.spark && state.spark[pair[0]];
      next[pair[0]] = pair[1] || prev || null;
    }
    setState({ spark: next, sparkLoading: false });
  }
  function sparkChartNodes(data, prevClose) {
    if (!data || !Array.isArray(data.points) || data.points.length < 2) return null;
    const pts = data.points;
    const W = 120;
    const H = 34;
    const PAD = 3;
    const dayMode = data.mode === "day";
    const xMin = dayMode ? pts[0].x : 0;
    const xMax = dayMode ? Math.max(pts[pts.length - 1].x, xMin + 1) : data.maxX || 241;
    const ref = prevClose > 0 ? prevClose : pts[0].price;
    let lo = ref;
    let hi = ref;
    for (const p of pts) {
      if (p.price < lo) lo = p.price;
      if (p.price > hi) hi = p.price;
    }
    if (!(hi > lo)) {
      hi += 0.01;
      lo -= 0.01;
    }
    const pad = (hi - lo) * 0.08;
    lo -= pad;
    hi += pad;
    const sx = (v) => ((v - xMin) / (xMax - xMin)) * W;
    const sy = (p) => PAD + ((hi - p) / (hi - lo)) * (H - PAD * 2);
    const last = pts[pts.length - 1];
    const tn = tone(last.price - ref);
    const col = tn === "up" ? "var(--jc-up)" : tn === "down" ? "var(--jc-down)" : "var(--jc-flat)";
    let line = "";
    for (const p of pts) line += (line ? "L" : "M") + sx(p.x).toFixed(1) + " " + sy(p.price).toFixed(1);
    const baseY = sy(ref).toFixed(1);
    const area = line + "L" + sx(last.x).toFixed(1) + " " + baseY + "L" + sx(pts[0].x).toFixed(1) + " " + baseY + "Z";
    return [
      h("line", { key: "b", x1: 0, y1: baseY, x2: W, y2: baseY, stroke: "var(--jc-text3)", strokeWidth: 1, strokeDasharray: "3 2", opacity: 0.55, vectorEffect: "non-scaling-stroke" }),
      h("path", { key: "a", d: area, fill: col, fillOpacity: 0.12, stroke: "none" }),
      h("path", { key: "l", d: line, fill: "none", stroke: col, strokeWidth: 1.25, strokeLinejoin: "round", strokeLinecap: "round", vectorEffect: "non-scaling-stroke" })
    ];
  }

  function reloadDetailData(force) {
    const item = state.watchlist.find((w) => w.id === state.detailId);
    if (!item) return;
    if (item.kind === "fund") void loadNav(item.id, item, force);
    else if (state.detailPeriod === "min") void loadMinute(item.id, force);
    else if (item.kind !== "commodity") void loadKline(item.id, state.detailPeriod, force);
  }

  /* ============================================================
     列表视图辅助
     ============================================================ */
  function metricFor(item) {
    const q = state.quotes[item.id];
    if (!q) return null;
    if (q.kind === "fund") {
      const prevNav = q.nav / (1 + q.navPct / 100);
      return { price: q.nav, pct: q.navPct, change: q.nav - prevNav };
    }
    return { price: q.price, pct: q.pct, change: q.change };
  }
  function orderedWatchlist(s) {
    const items = s.watchlist.filter((w) => s.listTab === "all" || hasHoldings(w));
    const parts = s.listSort ? s.listSort.split("-") : ["", ""];
    const key = parts[0];
    const dir = parts[1];
    const pinned = items.filter((w) => w.pinned);
    const rest = items.filter((w) => !w.pinned);
    if (key) {
      const cmp = (a, b) => {
        const ma = metricFor(a);
        const mb = metricFor(b);
        const va = ma ? ma[key] : null;
        const vb = mb ? mb[key] : null;
        if (va == null && vb == null) return 0;
        if (va == null) return 1;
        if (vb == null) return -1;
        return dir === "asc" ? va - vb : vb - va;
      };
      pinned.sort(cmp);
      rest.sort(cmp);
    }
    return pinned.concat(rest);
  }
  function itemView(item, s) {
    const qRaw = s.quotes[item.id];
    const fund = item.kind === "fund" || item.id.indexOf("jj") === 0;
    const q = qRaw && ((fund && qRaw.kind === "fund") || (!fund && qRaw.kind === "quote")) ? qRaw : null;
    const out = {
      q: q,
      fund: fund,
      priceText: "--",
      pct: null,
      chgText: "--",
      toneCls: "flat",
      est: null,
      estRaw: null,
      held: false,
      today: null,
      total: null,
      todayEst: false
    };
    const today = dateStr(new Date());
    if (q) {
      if (fund) {
        out.priceText = q.nav.toFixed(4);
        out.pct = q.navPct;
        const prevNav = q.nav / (1 + q.navPct / 100);
        out.chgText = fmtSigned(q.nav - prevNav, 4);
      } else {
        const dec = priceDecimals(item);
        out.priceText = q.price.toFixed(dec);
        out.pct = q.pct;
        out.chgText = fmtSigned(q.change, dec);
      }
      out.toneCls = tone(out.pct);
    }
    if (fund) {
      const raw = s.est[item.id] || null;
      out.estRaw = raw;
      if (raw && q && q.navDate !== today) out.est = raw;
    }
    out.held = hasHoldings(item);
    if (out.held && q) {
      if (fund) {
        const prevNav = q.nav / (1 + q.navPct / 100);
        if (q.navDate === today) {
          out.today = item.shares * (q.nav - prevNav);
        } else if (out.est) {
          out.today = item.shares * (out.est.estNav - q.nav);
          out.todayEst = true;
        }
        out.total = item.shares * (q.nav - item.cost);
      } else {
        out.today = item.shares * (q.price - q.prevClose);
        out.total = item.shares * (q.price - item.cost);
      }
    }
    return out;
  }

  /* ============================================================
     业务动作：弹窗 / 详情 / 列表 / 搜索
     ============================================================ */
  let chipEl = null;
  let rowSwipe = null;
  let dragSort = null;
  let dragTimer = null;
  let suppressRowClick = false;
  let searchTimer = null;
  let searchSeq = 0;

  function resetDetailFields() {
    state.popupView = "list";
    state.detailId = null;
    state.chartHover = null;
    state.chartOffset = 0;
    state.chartBars = 60;
  }
  function openPopup() {
    if (state.open) return;
    setState({ open: true, popupView: "list", sparkFrom: "" });
    if (Date.now() - state.fetchedAt > 5000) requestQuoteRefresh();
    ensureHoldings();
    if (state.sparkMode) void loadSparklines(false);
  }
  function closePopup() {
    if (!state.open) return;
    resetDetailFields();
    setState({
      open: false,
      swipeOpenId: null,
      editingId: null,
      suggestOpen: false,
      searchQ: "",
      suggestions: [],
      suggestError: "",
      suggestLoading: false
    });
    setTimeout(() => {
      if (chipEl && typeof chipEl.focus === "function") {
        try {
          chipEl.focus();
        } catch (_) {}
      }
    }, 0);
  }
  function toggleOpen() {
    if (state.open) closePopup();
    else openPopup();
  }
  function handleEscape() {
    if (state.suggestOpen) {
      setState({ suggestOpen: false });
      return;
    }
    if (!state.open) return;
    if (state.popupView === "detail") {
      closeDetail();
      return;
    }
    if (state.swipeOpenId) {
      setState({ swipeOpenId: null });
      return;
    }
    closePopup();
  }
  function openDetail(id) {
    const item = state.watchlist.find((w) => w.id === id);
    if (!item) return;
    const period = defaultDetailPeriod(item);
    setState({
      popupView: "detail",
      detailId: id,
      detailPeriod: period,
      chartOffset: 0,
      chartBars: 60,
      chartHover: null,
      swipeOpenId: null,
      editingId: null,
      suggestOpen: false,
      minute: { id: "", data: null, loading: false, error: "" },
      kline: { id: "", period: "", bars: null, loading: false, error: "" },
      nav: { id: "", list: null, loading: false, error: "" }
    });
    if (item.kind === "fund") void loadNav(id, item, false);
    else if (period === "min") void loadMinute(id, false);
    else void loadKline(id, period, false);
  }
  function closeDetail() {
    if (state.popupView !== "detail") return;
    resetDetailFields();
    setState({ popupView: "list", detailId: null, chartHover: null, chartOffset: 0, chartBars: 60, sparkFrom: "" });
    if (state.sparkMode) void loadSparklines(false);
  }
  function switchPeriod(id, period) {
    if (state.detailPeriod === period) return;
    setState({ detailPeriod: period, chartOffset: 0, chartHover: null });
    if (period === "min") void loadMinute(id, false);
    else void loadKline(id, period, false);
  }

  function setListTab(tab) {
    if (state.listTab === tab) return;
    setState({ listTab: tab, swipeOpenId: null, editingId: null });
  }
  function onSortClick(key) {
    const parts = state.listSort ? state.listSort.split("-") : ["", ""];
    let next;
    if (parts[0] !== key) next = key + "-desc";
    else if (parts[1] === "desc") next = key + "-asc";
    else next = "";
    setState({ listSort: next, swipeOpenId: null });
  }

  function addToWatchlist(entry) {
    if (state.watchlist.some((w) => w.id === entry.id)) return;
    const next = state.watchlist.concat([{ id: entry.id, kind: entry.kind, code: entry.code, name: entry.name }]);
    if (searchTimer !== null) {
      clearTimeout(searchTimer);
      searchTimer = null;
    }
    searchSeq += 1;
    setState({
      watchlist: next,
      listTab: "all",
      searchQ: "",
      suggestOpen: false,
      suggestions: [],
      suggestLoading: false,
      suggestError: ""
    });
    persistWatchlist();
    showToast("已添加 " + entry.name);
    ensureHoldings();
    requestQuoteRefresh();
    if (state.sparkMode) void loadSparklines(false);
  }
  function removeFromWatchlist(id) {
    const next = state.watchlist.filter((w) => w.id !== id);
    setState({
      watchlist: next,
      editingId: state.editingId === id ? null : state.editingId,
      swipeOpenId: state.swipeOpenId === id ? null : state.swipeOpenId
    });
    persistWatchlist();
    showToast("已删除自选");
  }
  function togglePin(id) {
    const item = state.watchlist.find((w) => w.id === id);
    if (!item) return;
    const wasPinned = !!item.pinned;
    const next = state.watchlist.map((w) => {
      if (w.id !== id) return w;
      const copy = Object.assign({}, w);
      if (copy.pinned) delete copy.pinned;
      else copy.pinned = true;
      return copy;
    });
    setState({ watchlist: next, swipeOpenId: null });
    persistWatchlist();
    showToast(wasPinned ? "已取消置顶 " + item.name : "已置顶 " + item.name);
  }
  function openEditor(id) {
    setState({ editingId: state.editingId === id ? null : id, swipeOpenId: null });
  }
  function commitHoldings(id, shares, cost) {
    const next = state.watchlist.map((w) =>
      w.id === id ? Object.assign({}, w, { shares: shares, cost: cost }) : w
    );
    setState({ watchlist: next, editingId: null });
    persistWatchlist();
    showToast("持仓已保存");
  }
  function commitClearHoldings(id) {
    const next = state.watchlist.map((w) => {
      if (w.id !== id) return w;
      const copy = Object.assign({}, w);
      delete copy.shares;
      delete copy.cost;
      return copy;
    });
    setState({ watchlist: next, editingId: null });
    persistWatchlist();
    showToast("已清除持仓");
  }

  function onRowClick(e, id) {
    if (e.target && e.target.closest && e.target.closest("form.jc-editor")) return;
    if (suppressRowClick) {
      suppressRowClick = false;
      return;
    }
    if (state.swipeOpenId) {
      setState({ swipeOpenId: null });
      return;
    }
    if (state.editingId === id) return;
    openDetail(id);
  }
  function onRowPointerDown(e, id) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.target.closest && e.target.closest("button, input, form, select, textarea")) return;
    const inner = e.currentTarget;
    const pid = e.pointerId;
    suppressRowClick = false;
    rowSwipe = {
      id: id,
      pid: pid,
      sx: e.clientX,
      sy: e.clientY,
      mode: null,
      start: state.swipeOpenId === id ? -ROW_ACTIONS_W : 0,
      inner: inner,
      offset: null,
      spark: !!state.sparkMode,
      sorting: false
    };
    clearDragTimer();
    dragTimer = setTimeout(() => {
      dragTimer = null;
      if (!rowSwipe || rowSwipe.pid !== pid || rowSwipe.mode) return;
      suppressRowClick = true;
      beginRowSort(rowSwipe);
    }, 380);
  }
  function clearDragTimer() {
    if (dragTimer !== null) {
      clearTimeout(dragTimer);
      dragTimer = null;
    }
  }
  function beginRowSort(sw) {
    if (state.popupView !== "list" || state.editingId || state.swipeOpenId) return;
    if (state.listSort) {
      showToast("按列排序中，先点列头取消排序再拖动");
      return;
    }
    const inner = sw.inner;
    const rowEl = inner ? inner.parentElement : null;
    const listEl = rowEl ? rowEl.parentElement : null;
    if (!rowEl || !listEl || !listEl.classList || !listEl.classList.contains("jc-list")) return;
    const rows = Array.from(listEl.children).filter((el) => el.classList && el.classList.contains("jc-row"));
    const visible = orderedWatchlist(state);
    if (!rows.length || rows.length !== visible.length) return;
    const fromIndex = rows.findIndex((el) => el.getAttribute("data-id") === sw.id);
    if (fromIndex === -1) return;
    const lr = listEl.getBoundingClientRect();
    const metrics = rows.map((el) => {
      const r = el.getBoundingClientRect();
      return { el: el, top: r.top - lr.top + listEl.scrollTop, height: r.height };
    });
    const pinned = !!visible[fromIndex].pinned;
    let lo = fromIndex;
    let hi = fromIndex;
    while (lo > 0 && !!visible[lo - 1].pinned === pinned) lo -= 1;
    while (hi < visible.length - 1 && !!visible[hi + 1].pinned === pinned) hi += 1;
    dragSort = {
      id: sw.id,
      pid: sw.pid,
      sw: sw,
      rowEl: rowEl,
      listEl: listEl,
      visibleIds: visible.map((w) => w.id),
      metrics: metrics,
      fromIndex: fromIndex,
      toIndex: fromIndex,
      lo: lo,
      hi: hi,
      startY: sw.sy,
      lastY: sw.sy,
      scroll0: listEl.scrollTop,
      height: metrics[fromIndex].height
    };
    sw.sorting = true;
    try {
      inner.setPointerCapture(sw.pid);
    } catch (_) {}
    rowEl.classList.add("is-sorting");
    rowEl.style.transition = "none";
    rowEl.style.zIndex = "6";
    rowEl.style.position = "relative";
    for (const m of metrics) {
      if (m.el !== rowEl) m.el.style.transition = "transform 0.16s cubic-bezier(0.22, 0.61, 0.36, 1)";
    }
    suppressRowClick = true;
  }
  function updateSortTransforms() {
    const ds = dragSort;
    if (!ds) return;
    const dy = ds.lastY - ds.startY + (ds.listEl.scrollTop - ds.scroll0);
    const center = ds.metrics[ds.fromIndex].top + ds.height / 2 + dy;
    let to = ds.fromIndex;
    for (let i = 0; i < ds.metrics.length; i++) {
      if (i === ds.fromIndex) continue;
      const c = ds.metrics[i].top + ds.metrics[i].height / 2;
      if (i > ds.fromIndex) {
        if (center > c && i > to) to = i;
      } else if (center < c && i < to) {
        to = i;
      }
    }
    to = clamp(to, ds.lo, ds.hi);
    ds.toIndex = to;
    ds.rowEl.style.transform = "translateY(" + dy.toFixed(1) + "px)";
    const h = ds.height;
    for (let i = 0; i < ds.metrics.length; i++) {
      if (i === ds.fromIndex) continue;
      const m = ds.metrics[i];
      let shift = 0;
      if (ds.fromIndex < to && i > ds.fromIndex && i <= to) shift = -h;
      else if (to < ds.fromIndex && i >= to && i < ds.fromIndex) shift = h;
      m.el.style.transform = shift ? "translateY(" + shift.toFixed(1) + "px)" : "";
    }
  }
  function finishRowSort(cancelled) {
    const ds = dragSort;
    if (!ds) return;
    dragSort = null;
    if (ds.sw) ds.sw.sorting = false;
    rowSwipe = null;
    for (const m of ds.metrics) {
      m.el.style.transition = "";
      m.el.style.transform = "";
    }
    ds.rowEl.classList.remove("is-sorting");
    ds.rowEl.style.zIndex = "";
    ds.rowEl.style.position = "";
    ds.rowEl.style.transition = "";
    suppressRowClick = true;
    setTimeout(() => {
      suppressRowClick = false;
    }, 80);
    if (cancelled || ds.toIndex === ds.fromIndex) return;
    const ids = ds.visibleIds.slice();
    const moved = ids.splice(ds.fromIndex, 1)[0];
    ids.splice(ds.toIndex, 0, moved);
    commitVisibleOrder(ids);
  }
  function commitVisibleOrder(visibleIds) {
    const orderMap = new Map();
    visibleIds.forEach((id, i) => orderMap.set(id, i));
    const reorderGroup = (group) => {
      const vis = group.filter((w) => orderMap.has(w.id));
      if (vis.length < 2) return group;
      const seq = vis.slice().sort((a, b) => orderMap.get(a.id) - orderMap.get(b.id));
      let k = 0;
      return group.map((w) => (orderMap.has(w.id) ? seq[k++] : w));
    };
    const pinned = state.watchlist.filter((w) => w.pinned);
    const rest = state.watchlist.filter((w) => !w.pinned);
    const next = reorderGroup(pinned).concat(reorderGroup(rest));
    let changed = false;
    for (let i = 0; i < next.length; i++) {
      if (next[i].id !== state.watchlist[i].id) {
        changed = true;
        break;
      }
    }
    if (!changed) return;
    setState({ watchlist: next, swipeOpenId: null });
    persistWatchlist();
    showToast("已调整排序");
  }
  function onRowPointerMove(e) {
    if (dragSort && dragSort.pid === e.pointerId) {
      clearDragTimer();
      dragSort.lastY = e.clientY;
      const lr = dragSort.listEl.getBoundingClientRect();
      const relY = e.clientY - lr.top;
      if (relY < 30) dragSort.listEl.scrollTop -= 10;
      else if (relY > lr.height - 30) dragSort.listEl.scrollTop += 10;
      updateSortTransforms();
      suppressRowClick = true;
      return;
    }
    if (!rowSwipe || rowSwipe.pid !== e.pointerId) return;
    if (rowSwipe.sorting) return;
    const dx = e.clientX - rowSwipe.sx;
    const dy = e.clientY - rowSwipe.sy;
    if (!rowSwipe.mode) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      clearDragTimer();
      rowSwipe.mode = Math.abs(dx) > Math.abs(dy) ? "h" : "v";
      if (rowSwipe.mode === "h") {
        if (rowSwipe.spark) {
          rowSwipe.mode = "v";
          return;
        }
        if (state.swipeOpenId && state.swipeOpenId !== rowSwipe.id) {
          setState({ swipeOpenId: null });
          rowSwipe.start = 0;
        }
        try {
          rowSwipe.inner.setPointerCapture(e.pointerId);
        } catch (_) {}
        rowSwipe.inner.style.transition = "none";
      }
    }
    if (rowSwipe.mode !== "h") return;
    const off = clamp(rowSwipe.start + dx, -ROW_ACTIONS_W, 0);
    rowSwipe.offset = off;
    rowSwipe.inner.style.transform = "translateX(" + off + "px)";
    suppressRowClick = true;
  }
  function onRowPointerEnd(e) {
    clearDragTimer();
    if (dragSort && dragSort.pid === e.pointerId) {
      finishRowSort(!!e && e.type === "pointercancel");
      return;
    }
    if (!rowSwipe || rowSwipe.pid !== e.pointerId) return;
    const sw = rowSwipe;
    rowSwipe = null;
    if (sw.sorting || sw.mode !== "h") return;
    const off = typeof sw.offset === "number" ? sw.offset : sw.start;
    const open = off <= -ROW_ACTIONS_W * 0.45;
    sw.inner.style.transform = "";
    sw.inner.style.transition = "";
    setState({ swipeOpenId: open ? sw.id : null });
    setTimeout(() => {
      suppressRowClick = false;
    }, 80);
  }

  function onSearchChange(v) {
    if (searchTimer !== null) {
      clearTimeout(searchTimer);
      searchTimer = null;
    }
    const q = String(v || "");
    if (!q.trim()) {
      searchSeq += 1;
      setState({ searchQ: q, suggestOpen: false, suggestions: [], suggestLoading: false, suggestError: "" });
      return;
    }
    setState({ searchQ: q, suggestOpen: true, suggestLoading: true, suggestError: "" });
    searchTimer = setTimeout(() => {
      searchTimer = null;
      void fetchSuggest(q.trim());
    }, 250);
  }
  async function fetchSuggest(q) {
    const seq = ++searchSeq;
    const res = await httpGetText(URLS.smartbox + encodeURIComponent(q) + "&t=all");
    if (seq !== searchSeq || disposed) return;
    const local = searchLocalCatalog(q);
    if (!res.ok) {
      if (local.length) {
        setState({ suggestLoading: false, suggestions: local, suggestError: "" });
      } else {
        setState({ suggestLoading: false, suggestions: [], suggestError: "搜索失败：" + (res.message || "请稍后重试") });
      }
      return;
    }
    const remote = parseSmartbox(res.text);
    const merged = [];
    const seen = new Set();
    for (const it of local.concat(remote)) {
      if (seen.has(it.id)) continue;
      seen.add(it.id);
      merged.push(it);
      if (merged.length >= 10) break;
    }
    setState({ suggestLoading: false, suggestions: merged, suggestError: "" });
  }
  function openSuggestFor(v) {
    const q = String(v || "").trim();
    if (!q) return;
    if (searchTimer !== null) {
      clearTimeout(searchTimer);
      searchTimer = null;
    }
    setState({ suggestOpen: true, suggestLoading: true, suggestError: "" });
    searchSeq += 1;
    void fetchSuggest(q);
  }
  function onSearchKeyDown(e) {
    if (e.key === "Escape" && state.suggestOpen) {
      e.stopPropagation();
      e.preventDefault();
      setState({ suggestOpen: false });
      return;
    }
    if (e.key === "Enter" && state.suggestOpen) {
      const first = state.suggestions.find((c) => !state.watchlist.some((w) => w.id === c.id));
      if (first) {
        e.preventDefault();
        addToWatchlist(first);
      }
    }
  }

  /* ============================================================
     图表：纯 SVG（React 元素）自绘
     ============================================================ */
  function drawCandleChart(opts) {
    const W = opts.w;
    const H = opts.h;
    const bars = opts.bars;
    const period = opts.period;
    const offset = opts.offset;
    const chartBars = opts.chartBars;
    const hover = opts.hover;
    const quote = opts.quote;
    const dec = opts.dec;
    if (!Array.isArray(bars) || bars.length < 2) return null;
    const today = dateStr(new Date());
    const last = bars[bars.length - 1];
    let series = bars;
    if (quote && quote.kind === "quote" && last.t === today) {
      const fixed = Object.assign({}, last, {
        c: quote.price,
        h: Math.max(last.h, quote.price),
        l: Math.min(last.l, quote.price)
      });
      series = bars.slice(0, bars.length - 1).concat([fixed]);
    }
    const count = Math.min(chartBars, series.length);
    const end = series.length - offset;
    const start = Math.max(0, end - count);
    const n = end - start;
    if (n < 2) return null;
    const PAD_L = 4, PAD_R = 46, PAD_T = 8, AXIS_H = 16, GAP = 8, VOL_H = 46;
    const mainH = H - PAD_T - AXIS_H - GAP - VOL_H;
    const volTop = PAD_T + mainH + GAP;
    const plotW = W - PAD_L - PAD_R;
    const step = plotW / n;
    const bodyW = Math.max(1, Math.min(10, step * 0.64));
    const vis = series.slice(start, start + n);
    const mas = MA_DEFS.map((m) => calcMA(series, m[0]));
    let lo = Infinity, hi = -Infinity;
    for (const b of vis) { if (b.l < lo) lo = b.l; if (b.h > hi) hi = b.h; }
    for (const arr of mas) {
      for (let i = start; i < start + n; i++) {
        const v = arr[i];
        if (v != null) { if (v < lo) lo = v; if (v > hi) hi = v; }
      }
    }
    if (!(hi > lo)) { lo -= 1; hi += 1; }
    const padY = (hi - lo) * 0.06;
    lo -= padY; hi += padY;
    const y = (p) => PAD_T + ((hi - p) / (hi - lo)) * mainH;
    const x = (i) => PAD_L + (i + 0.5) * step;
    const nodes = [];
    for (let k = 0; k <= 3; k++) {
      const p = hi - ((hi - lo) * k) / 3;
      const gy = Math.round(y(p)) + 0.5;
      nodes.push(h("line", { key: "g" + k, x1: PAD_L, y1: gy, x2: W - PAD_R, y2: gy, stroke: "var(--jc-sep)", strokeWidth: 1 }));
      nodes.push(h("text", { key: "gt" + k, x: W - PAD_R + 5, y: gy + 3.5, fontSize: 10, fill: "var(--jc-text3)" }, p.toFixed(dec)));
    }
    let vMax = 1;
    for (const b of vis) if (b.v > vMax) vMax = b.v;
    for (let i = 0; i < n; i++) {
      const b = vis[i];
      const up = b.c >= b.o;
      const col = up ? "var(--jc-up)" : "var(--jc-down)";
      const cx = x(i);
      nodes.push(h("line", { key: "w" + i, x1: cx, y1: y(b.h), x2: cx, y2: y(b.l), stroke: col, strokeWidth: 1 }));
      const top = Math.min(y(b.o), y(b.c));
      const bh = Math.max(1, Math.abs(y(b.o) - y(b.c)));
      nodes.push(h("rect", { key: "b" + i, x: cx - bodyW / 2, y: top, width: bodyW, height: bh, fill: col }));
      const vh = Math.max(1, (b.v / vMax) * VOL_H);
      nodes.push(h("rect", { key: "v" + i, x: cx - bodyW / 2, y: volTop + VOL_H - vh, width: bodyW, height: vh, fill: col, opacity: 0.5 }));
    }
    MA_DEFS.forEach((m, mi) => {
      const arr = mas[mi];
      let d = "";
      for (let i = 0; i < n; i++) {
        const v = arr[start + i];
        if (v == null) continue;
        d += (d ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1);
      }
      if (d) {
        nodes.push(h("path", { key: "ma" + m[0], d: d, fill: "none", stroke: m[1], strokeWidth: 1.1, strokeLinejoin: "round", strokeLinecap: "round" }));
      }
    });
    const hv = hover != null && hover >= start && hover < start + n ? hover - start : null;
    const refIdx = hv != null ? hv : n - 1;
    const refBar = vis[refIdx];
    const refGlobal = start + refIdx;
    const prevBar = series[refGlobal - 1];
    if (hv != null) {
      nodes.push(
        h("line", { key: "cx", x1: x(hv), y1: PAD_T, x2: x(hv), y2: volTop + VOL_H, stroke: "var(--jc-text3)", strokeWidth: 1, strokeDasharray: "3 3" })
      );
    }
    const refY = y(refBar.c);
    const refTone = prevBar ? tone(refBar.c - prevBar.c) : tone(refBar.c - refBar.o);
    const refColor = refTone === "up" ? "var(--jc-up)" : refTone === "down" ? "var(--jc-down)" : "var(--jc-flat)";
    nodes.push(
      h("line", { key: "ry", x1: PAD_L, y1: refY, x2: W - PAD_R, y2: refY, stroke: refColor, strokeWidth: 1, strokeDasharray: hv != null ? "3 3" : "4 3", opacity: 0.85 })
    );
    const tagY = clamp(refY, PAD_T + 8, PAD_T + mainH - 8);
    nodes.push(h("rect", { key: "tagbg", x: W - PAD_R + 2, y: tagY - 7, width: PAD_R - 4, height: 14, rx: 3, fill: refColor }));
    nodes.push(
      h("text", { key: "tagtx", x: W - PAD_R + 4, y: tagY + 3, fontSize: 10, fontWeight: 600, fill: "#ffffff" }, refBar.c.toFixed(dec))
    );
    const ticks = n >= 3 ? [0, Math.floor((n - 1) / 2), n - 1] : [0, n - 1];
    ticks.forEach((i, k) => {
      const anchor = k === 0 && ticks.length > 1 ? "start" : k === ticks.length - 1 ? "end" : "middle";
      const tx = k === 0 ? PAD_L + 1 : k === ticks.length - 1 ? W - PAD_R - 1 : x(i);
      nodes.push(h("text", { key: "dt" + k, x: tx, y: H - 4, textAnchor: anchor, fontSize: 10, fill: "var(--jc-text3)" }, axisDate(vis[i].t, period)));
    });
    const legend = MA_DEFS.map((m, mi) => {
      const v = mas[mi][refGlobal];
      return { key: "ma" + m[0], label: "MA" + m[0], color: m[1], val: v == null ? "—" : v.toFixed(dec) };
    });
    const infoGlobal = hv != null ? start + hv : series.length - 1;
    const infoBar = series[infoGlobal];
    const infoPrev = series[infoGlobal - 1];
    const pct = infoPrev ? (infoBar.c / infoPrev.c - 1) * 100 : null;
    const info = [
      { label: "日期", val: infoBar.t.slice(5), cls: "" },
      { label: "开", val: infoBar.o.toFixed(dec), cls: "" },
      { label: "高", val: infoBar.h.toFixed(dec), cls: "" },
      { label: "低", val: infoBar.l.toFixed(dec), cls: "" },
      { label: "收", val: infoBar.c.toFixed(dec), cls: "" },
      { label: "涨幅", val: pct == null ? "—" : fmtPct(pct), cls: pct == null ? "" : tone(pct) },
      { label: "量", val: formatVolume(infoBar.v), cls: "" }
    ];
    return { nodes: nodes, legend: legend, info: info };
  }

  function drawMinuteChart(opts) {
    const W = opts.w;
    const H = opts.h;
    const data = opts.data;
    const prevClose = opts.prevClose;
    const hover = opts.hover;
    const dec = opts.dec;
    if (!data || !Array.isArray(data.points) || !data.points.length) return null;
    const pts = data.points;
    const PAD_L = 4, PAD_R = 46, PAD_T = 8, AXIS_H = 16, GAP = 8, VOL_H = 46;
    const mainH = H - PAD_T - AXIS_H - GAP - VOL_H;
    const volTop = PAD_T + mainH + GAP;
    const plotW = W - PAD_L - PAD_R;
    const dayMode = data.mode === "day";
    const xMin = dayMode ? pts[0].x : 0;
    const xMax = dayMode ? Math.max(pts[pts.length - 1].x, xMin + 1) : data.maxX || 241;
    const x = (v) => PAD_L + ((v - xMin) / (xMax - xMin)) * plotW;
    const ref = prevClose > 0 ? prevClose : pts[0].price;
    let maxDev = 0;
    let hasAvg = false;
    let hasVol = false;
    for (const p of pts) {
      maxDev = Math.max(maxDev, Math.abs(p.price - ref));
      if (p.avg != null) {
        hasAvg = true;
        maxDev = Math.max(maxDev, Math.abs(p.avg - ref));
      }
      if (p.vol != null) hasVol = true;
    }
    if (!(maxDev > 0)) maxDev = Math.max(ref * 0.01, 0.01);
    const dev = maxDev * 1.1;
    const hi = ref + dev;
    const lo = ref - dev;
    const y = (p) => PAD_T + ((hi - p) / (hi - lo)) * mainH;
    const nodes = [];
    [hi, ref, lo].forEach((p, k) => {
      const gy = Math.round(y(p)) + 0.5;
      nodes.push(
        h("line", { key: "g" + k, x1: PAD_L, y1: gy, x2: W - PAD_R, y2: gy, stroke: "var(--jc-sep)", strokeWidth: 1, strokeDasharray: k === 1 ? "4 3" : undefined })
      );
      nodes.push(h("text", { key: "gt" + k, x: W - PAD_R + 5, y: gy + 3.5, fontSize: 10, fill: "var(--jc-text3)" }, p.toFixed(dec)));
    });
    if (data.mode === "session") {
      const mx = x(data.hk ? 150.5 : 120.5);
      nodes.push(h("line", { key: "mid", x1: mx, y1: PAD_T, x2: mx, y2: volTop + VOL_H, stroke: "var(--jc-sep)", strokeWidth: 1 }));
    }
    if (hasVol) {
      let vMax = 1;
      for (const p of pts) {
        if (p.vol != null && p.vol > vMax) vMax = p.vol;
      }
      const bw = Math.max(1, Math.min(6, (plotW / (xMax - xMin)) * 0.62));
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const prevP = i > 0 ? pts[i - 1].price : ref;
        const col = p.price >= prevP ? "var(--jc-up)" : "var(--jc-down)";
        const bh = Math.max(1, ((p.vol || 0) / vMax) * VOL_H);
        nodes.push(
          h("rect", { key: "v" + i, x: x(p.x) - bw / 2, y: volTop + VOL_H - bh, width: bw, height: bh, fill: col, opacity: 0.55 })
        );
      }
    }
    let pd = "";
    let ad = "";
    for (const p of pts) {
      pd += (pd ? "L" : "M") + x(p.x).toFixed(1) + " " + y(p.price).toFixed(1);
      if (p.avg != null) ad += (ad ? "L" : "M") + x(p.x).toFixed(1) + " " + y(p.avg).toFixed(1);
    }
    nodes.push(h("path", { key: "pl", d: pd, fill: "none", stroke: "var(--jc-accent)", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" }));
    if (hasAvg && ad) {
      nodes.push(h("path", { key: "al", d: ad, fill: "none", stroke: "#f59e0b", strokeWidth: 1.1, strokeLinejoin: "round", strokeLinecap: "round" }));
    }
    let hoverPt = null;
    if (hover != null) {
      let bd = Infinity;
      for (const p of pts) {
        const d = Math.abs(p.x - hover);
        if (d < bd) {
          bd = d;
          hoverPt = p;
        }
      }
    }
    const lastPt = pts[pts.length - 1];
    const curPt = hoverPt || lastPt;
    const curY = y(curPt.price);
    const curTone = tone(curPt.price - ref);
    const curColor = curTone === "up" ? "var(--jc-up)" : curTone === "down" ? "var(--jc-down)" : "var(--jc-flat)";
    nodes.push(
      h("line", { key: "lastl", x1: PAD_L, y1: curY, x2: W - PAD_R, y2: curY, stroke: curColor, strokeWidth: 1, strokeDasharray: hoverPt ? "3 3" : "4 3", opacity: 0.85 })
    );
    const tagY = clamp(curY, PAD_T + 8, PAD_T + mainH - 8);
    nodes.push(h("rect", { key: "tagbg", x: W - PAD_R + 2, y: tagY - 7, width: PAD_R - 4, height: 14, rx: 3, fill: curColor }));
    nodes.push(h("text", { key: "tagtx", x: W - PAD_R + 4, y: tagY + 3, fontSize: 10, fontWeight: 600, fill: "#ffffff" }, curPt.price.toFixed(dec)));
    if (pts.length === 1) {
      nodes.push(h("circle", { key: "only", cx: x(pts[0].x), cy: y(pts[0].price), r: 2.6, fill: "var(--jc-accent)" }));
    }
    if (hoverPt) {
      const hx = x(hoverPt.x);
      nodes.push(h("line", { key: "cx", x1: hx, y1: PAD_T, x2: hx, y2: volTop + VOL_H, stroke: "var(--jc-text3)", strokeWidth: 1, strokeDasharray: "3 3" }));
      nodes.push(h("circle", { key: "dot", cx: hx, cy: curY, r: 2.8, fill: curColor, stroke: "var(--jc-bg)", strokeWidth: 1.2 }));
      if (hoverPt.avg != null) {
        nodes.push(h("circle", { key: "dot2", cx: hx, cy: y(hoverPt.avg), r: 2.4, fill: "#f59e0b", stroke: "var(--jc-bg)", strokeWidth: 1.2 }));
      }
    }
    if (data.mode === "day") {
      const ticks = [pts[0], pts[Math.floor((pts.length - 1) / 2)], lastPt];
      ticks.forEach((p, k) => {
        const anchor = k === 0 ? "start" : k === 2 ? "end" : "middle";
        const tx = k === 0 ? PAD_L + 1 : k === 2 ? W - PAD_R - 1 : x(p.x);
        nodes.push(h("text", { key: "dt" + k, x: tx, y: H - 4, textAnchor: anchor, fontSize: 10, fill: "var(--jc-text3)" }, minuteTimeLabel(p.x, data)));
      });
    } else {
      const labels = ["09:30", data.hk ? "12:00/13:00" : "11:30/13:00", data.hk ? "16:00" : "15:00"];
      labels.forEach((lb, k) => {
        const anchor = k === 0 ? "start" : k === 2 ? "end" : "middle";
        const tx = k === 0 ? PAD_L + 1 : k === 2 ? W - PAD_R - 1 : x(data.hk ? 150.5 : 120.5);
        nodes.push(h("text", { key: "dt" + k, x: tx, y: H - 4, textAnchor: anchor, fontSize: 10, fill: "var(--jc-text3)" }, lb));
      });
    }
    const legend = [{ key: "px", label: "价格", val: "", color: "var(--jc-accent)" }];
    if (hasAvg) legend.push({ key: "avg", label: "均价", val: "", color: "#f59e0b" });
    const pct = ref > 0 ? ((curPt.price - ref) / ref) * 100 : null;
    const info = [
      { label: "时间", val: minuteTimeLabel(curPt.x, data), cls: "" },
      { label: "价格", val: curPt.price.toFixed(dec), cls: curTone },
      { label: "均价", val: curPt.avg != null ? curPt.avg.toFixed(dec) : "—", cls: "" },
      { label: "涨跌幅", val: pct == null ? "—" : fmtPct(pct), cls: pct == null ? "" : tone(pct) }
    ];
    if (hasVol) info.push({ label: "量", val: formatMinuteVol(curPt.vol || 0, data.hk ? "股" : "手"), cls: "" });
    return { nodes: nodes, legend: legend, info: info, infoCols: hasVol ? "1fr 1fr 1fr 1.1fr 1fr" : "1fr 1fr 1fr 1.1fr" };
  }

  function drawNavChart(opts) {
    const W = opts.w;
    const H = opts.h;
    const list = opts.list;
    const hover = opts.hover;
    const est = opts.est || null;
    if (!Array.isArray(list) || list.length < 2) return null;
    const n = Math.min(60, list.length);
    const start = list.length - n;
    const vis = list.slice(start);
    const PAD_L = 4, PAD_R = 48, PAD_T = 10, AXIS_H = 16;
    const plotW = W - PAD_L - PAD_R;
    const plotH = H - PAD_T - AXIS_H - 6;
    const step = plotW / n;
    let lo = Infinity, hi = -Infinity;
    for (const b of vis) { if (b.nav < lo) lo = b.nav; if (b.nav > hi) hi = b.nav; }
    if (est) { lo = Math.min(lo, est.estNav); hi = Math.max(hi, est.estNav); }
    if (!(hi > lo)) { lo -= 0.01; hi += 0.01; }
    const padY = (hi - lo) * 0.1;
    lo -= padY; hi += padY;
    const y = (p) => PAD_T + ((hi - p) / (hi - lo)) * plotH;
    const x = (i) => PAD_L + (i + 0.5) * step;
    const nodes = [];
    nodes.push(
      h("defs", { key: "defs" },
        h("linearGradient", { id: "jc-nav-grad", x1: 0, y1: 0, x2: 0, y2: 1 },
          h("stop", { offset: 0, stopColor: "var(--jc-accent)", stopOpacity: 0.26 }),
          h("stop", { offset: 1, stopColor: "var(--jc-accent)", stopOpacity: 0 })
        )
      )
    );
    for (let k = 0; k <= 2; k++) {
      const p = hi - ((hi - lo) * k) / 2;
      const gy = Math.round(y(p)) + 0.5;
      nodes.push(h("line", { key: "g" + k, x1: PAD_L, y1: gy, x2: W - PAD_R, y2: gy, stroke: "var(--jc-sep)", strokeWidth: 1 }));
      nodes.push(h("text", { key: "gt" + k, x: W - PAD_R + 5, y: gy + 3.5, fontSize: 10, fill: "var(--jc-text3)" }, p.toFixed(4)));
    }
    let line = "";
    for (let i = 0; i < n; i++) line += (i ? "L" : "M") + x(i).toFixed(1) + " " + y(vis[i].nav).toFixed(1);
    const bottom = (PAD_T + plotH).toFixed(1);
    nodes.push(
      h("path", {
        key: "area",
        d: line + "L" + x(n - 1).toFixed(1) + " " + bottom + "L" + x(0).toFixed(1) + " " + bottom + "Z",
        fill: "url(#jc-nav-grad)"
      })
    );
    nodes.push(h("path", { key: "line", d: line, fill: "none", stroke: "var(--jc-accent)", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" }));
    if (est) {
      const eyN = y(est.estNav);
      const eCol = est.estPct >= 0 ? "var(--jc-up)" : "var(--jc-down)";
      nodes.push(
        h("line", { key: "estl", x1: PAD_L, y1: eyN, x2: W - PAD_R, y2: eyN, stroke: eCol, strokeWidth: 1, strokeDasharray: "4 3", opacity: 0.8 })
      );
      const ly = clamp(eyN - 4, PAD_T + 10, PAD_T + plotH - 2);
      nodes.push(
        h("text", { key: "estt", x: PAD_L + 3, y: ly, fontSize: 10, fill: eCol, stroke: "var(--jc-bg)", strokeWidth: 3, style: { paintOrder: "stroke" } },
          "估算 " + fmtPct(est.estPct) + " → " + est.estNav.toFixed(4)
        )
      );
    }
    nodes.push(h("circle", { key: "last", cx: x(n - 1), cy: y(vis[n - 1].nav), r: 2.6, fill: "var(--jc-accent)" }));
    const hv = hover != null && hover >= start && hover < list.length ? hover - start : null;
    if (hv != null) {
      nodes.push(h("line", { key: "cx", x1: x(hv), y1: PAD_T, x2: x(hv), y2: PAD_T + plotH, stroke: "var(--jc-text3)", strokeWidth: 1, strokeDasharray: "3 3" }));
      nodes.push(h("circle", { key: "cxd", cx: x(hv), cy: y(vis[hv].nav), r: 3, fill: "var(--jc-accent)", stroke: "var(--jc-bg)", strokeWidth: 1.5 }));
    }
    [0, Math.floor((n - 1) / 2), n - 1].forEach((i, k) => {
      const anchor = k === 0 ? "start" : k === 2 ? "end" : "middle";
      const tx = k === 0 ? PAD_L + 1 : k === 2 ? W - PAD_R - 1 : x(i);
      nodes.push(h("text", { key: "dt" + k, x: tx, y: H - 4, textAnchor: anchor, fontSize: 10, fill: "var(--jc-text3)" }, vis[i].t.slice(5)));
    });
    const idx = hv != null ? start + hv : list.length - 1;
    const b = list[idx];
    const prev = list[idx - 1];
    const pct = prev ? (b.nav / prev.nav - 1) * 100 : null;
    const info = [
      { label: "日期", val: b.t.slice(5), cls: "" },
      { label: "净值", val: b.nav.toFixed(4), cls: "" },
      { label: "日涨幅", val: pct == null ? "—" : fmtPct(pct), cls: pct == null ? "" : tone(pct) },
      { label: "估算", val: est ? fmtPct(est.estPct) + " · " + est.estNav.toFixed(4) : "—", cls: est ? tone(est.estPct) : "" }
    ];
    return { nodes: nodes, info: info };
  }

  /* ============================================================
     图标
     ============================================================ */
  function svgIcon(name) {
    if (name === "chart") {
      return h(
        "svg",
        { className: "jc-sc-svg", viewBox: "0 0 16 16", width: 13, height: 13, fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true },
        h("path", { d: "M2 10.6l3.1-3.4 2.6 2 3-4.1 3.3 2.4" }),
        h("path", { d: "M2 13.5h12" })
      );
    }
    const common = {
      className: "jc-icon-svg",
      viewBox: "0 0 16 16",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.5,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": true
    };
    if (name === "refresh") {
      return h("svg", common, h("path", { d: "M13.2 8a5.2 5.2 0 1 1-1.52-3.68" }), h("path", { d: "M13.4 2.6v2.9h-2.9" }));
    }
    if (name === "close") {
      return h("svg", common, h("path", { d: "M4 4l8 8M12 4l-8 8" }));
    }
    if (name === "back") {
      return h("svg", common, h("path", { d: "M9.5 3.5L5 8l4.5 4.5" }), h("path", { d: "M5 8h7.5" }));
    }
    if (name === "search") {
      return h(
        "svg",
        { className: "jc-search-ico", viewBox: "0 0 16 16", width: 14, height: 14, fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", "aria-hidden": true },
        h("circle", { cx: 7.2, cy: 7.2, r: 4.2 }),
        h("path", { d: "M10.4 10.4L13.5 13.5" })
      );
    }
    return null;
  }

  /* ============================================================
     状态栏 chip + 弹窗
     ============================================================ */
  function statusItemFor(id, s) {
    const preset = PRESET_MAP[id];
    if (preset) return preset;
    const w = s.watchlist.find((x) => x.id === id);
    if (w) return w;
    return { id: id, kind: guessKind(id), code: id.indexOf("hf_") === 0 ? id.slice(3) : id.slice(2), name: id };
  }
  function statusLabelFor(id, s) {
    const preset = PRESET_MAP[id];
    if (preset) return preset.short || preset.name;
    const w = s.watchlist.find((x) => x.id === id);
    const name = w ? w.name : id;
    return name.length > 6 ? name.slice(0, 6) + "…" : name;
  }
  function StatusBarChip() {
    const s = useStore();
    const ids = Array.isArray(s.settings.statusBar) ? s.settings.statusBar : [];
    const idxNodes = ids.length
      ? ids.map((id) => {
          const item = statusItemFor(id, s);
          const v = itemView(item, s);
          return h(
            "span",
            { className: "jc-sc-idx", key: id },
            h("i", null, statusLabelFor(id, s)),
            h("b", { className: v.toneCls }, v.priceText),
            h("em", { className: v.toneCls }, v.pct == null ? "--" : fmtPct(v.pct))
          );
        })
      : [h("span", { className: "jc-sc-idx", key: "empty" }, h("i", null, "自选"))];
    return h(
      "div",
      { className: "jc-sc-wrap" },
      h(
        "button",
        {
          ref: (node) => {
            chipEl = node;
          },
          type: "button",
          className: "jc-sc" + (s.open ? " is-open" : ""),
          "aria-haspopup": "dialog",
          "aria-expanded": s.open ? "true" : "false",
          title: "大盘实时 · 点击查看自选",
          onClick: toggleOpen
        },
        h("span", { className: "jc-sc-lead", "aria-hidden": true }, svgIcon("chart")),
        h("span", { className: "jc-sc-indices" }, idxNodes)
      ),
      s.open ? h(WatchPopover, { key: "pop" }) : null
    );
  }

  function WatchPopover() {
    const s = useStore();
    useEffect(() => {
      const onKeyDown = (e) => {
        if (e.key === "Escape" && !e.defaultPrevented) handleEscape();
      };
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    }, []);
    const detailOpen = s.popupView === "detail";
    return h(
      "div",
      { className: "jc-pop-root" },
      h("div", { className: "jc-backdrop", onClick: closePopup }),
      h(
        "div",
        {
          className: "jc-popover",
          style: { width: s.settings.popupW + "px", height: s.settings.popupH + "px" },
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "自选行情"
        },
        !detailOpen ? h(PopHead, { key: "head" }) : null,
        !detailOpen ? h(WatchlistPane, { key: "list" }) : null,
        detailOpen ? h(DetailView, { key: "detail" }) : null,
        h("div", { className: "jc-toast" + (s.toastMsg ? " is-on" : ""), role: "status", "aria-live": "polite" }, s.toastMsg)
      )
    );
  }

  function PopHead() {
    const s = useStore();
    return h(
      "div",
      { className: "jc-pop-head" },
      h(
        "div",
        { className: "jc-pop-title" },
        h("span", { className: "jc-pop-name" }, "自选"),
        h("span", { className: "jc-pop-status" }, marketStatus(new Date()) + " · " + (s.lastTime || "--:--:--"))
      ),
      h(
        "div",
        { className: "jc-pop-actions" },
        h(
          "button",
          {
            type: "button",
            className: "jc-icon-btn" + (s.refreshing ? " is-spinning" : ""),
            title: "刷新行情",
            "aria-label": "刷新行情",
            onClick: () => {
              void refreshQuotes({ manual: true });
            }
          },
          svgIcon("refresh")
        ),
        h("button", { type: "button", className: "jc-icon-btn", title: "关闭", "aria-label": "关闭", onClick: closePopup }, svgIcon("close"))
      )
    );
  }

  function SuggestBox() {
    const s = useStore();
    let content;
    if (s.suggestLoading && s.suggestions.length === 0) {
      content = h("div", { className: "jc-sug-empty" }, "搜索中…");
    } else if (s.suggestError) {
      content = h("div", { className: "jc-sug-empty" }, s.suggestError);
    } else if (s.suggestions.length === 0) {
      content = h("div", { className: "jc-sug-empty" }, "未找到匹配的股票 / 指数 / 基金");
    } else {
      content = s.suggestions.map((c) => {
        const added = s.watchlist.some((w) => w.id === c.id);
        return h(
          "button",
          {
            key: c.id,
            type: "button",
            className: "jc-sug-item" + (added ? " is-added" : ""),
            disabled: added,
            onClick: () => {
              if (!added) addToWatchlist(c);
            }
          },
          h("span", { className: "jc-sug-name" }, c.name),
          h("span", { className: "jc-sug-code" }, c.id),
          h("span", { className: "jc-sug-tag" }, c.tag),
          added ? h("span", { className: "jc-sug-added" }, "已添加") : null
        );
      });
    }
    return h("div", { className: "jc-suggest" }, content);
  }

  function WatchlistPane() {
    const s = useStore();
    const items = orderedWatchlist(s);
    const sortParts = s.listSort ? s.listSort.split("-") : ["", ""];
    const sortKey = sortParts[0];
    const sortDir = sortParts[1];
    const inputRef = useRef(null);
    const listBody =
      s.loading && !s.fetchedAt && items.length > 0
        ? h("div", { className: "jc-empty" }, "加载中…")
        : items.length
          ? items.map((item) => h(WatchRow, { key: item.id, item: item }))
          : h(
              "div",
              { className: "jc-empty" },
              s.listTab === "holdings"
                ? "还没有持仓 · 在「自选」里左滑一行 → 持仓，填写份额 / 股数与成本"
                : "还没有自选 · 在上方搜索代码 / 名称 / 拼音添加，如 600519、茅台、001186"
            );
    return h(
      "div",
      { className: "jc-pane" },
      h(
        "div",
        { className: "jc-search" },
        h(
          "div",
          { className: "jc-search-box" },
          svgIcon("search"),
          h("input", {
            ref: inputRef,
            type: "text",
            value: s.searchQ,
            placeholder: "代码 / 名称 / 拼音，如 600519、茅台、001186",
            "aria-label": "搜索并添加自选",
            autoComplete: "off",
            spellCheck: false,
            onChange: (e) => onSearchChange(e.target.value),
            onFocus: () => {
              if (state.searchQ.trim() && !state.suggestOpen) openSuggestFor(state.searchQ);
            },
            onKeyDown: onSearchKeyDown
          }),
          h(
            "button",
            {
              type: "button",
              className: "jc-search-plus",
              title: "添加自选",
              "aria-label": "添加自选",
              onClick: () => {
                if (inputRef.current) inputRef.current.focus();
                if (state.searchQ.trim()) openSuggestFor(state.searchQ);
              }
            },
            "＋"
          )
        ),
        s.suggestOpen ? h(SuggestBox, null) : null
      ),
      h(
        "div",
        { className: "jc-list-tabs", role: "tablist", "aria-label": "自选分组" },
        [
          ["all", "自选"],
          ["holdings", "持仓"]
        ].map((pair) =>
          h(
            "button",
            {
              key: pair[0],
              type: "button",
              role: "tab",
              "aria-selected": s.listTab === pair[0] ? "true" : "false",
              className: s.listTab === pair[0] ? "is-on" : "",
              onClick: () => setListTab(pair[0])
            },
            pair[1]
          )
        )
      ),
      s.error
        ? h(
            "div",
            { className: "jc-error-bar", role: "alert" },
            h(
              "span",
              { className: "jc-error-text" },
              s.error + (s.fetchedAt ? "（显示 " + (s.lastTime || "缓存") + " 的数据）" : "")
            ),
            h(
              "button",
              {
                type: "button",
                className: "jc-btn jc-btn-sm",
                onClick: () => {
                  void refreshQuotes({ manual: false });
                }
              },
              "重试"
            )
          )
        : null,
      h(
        "div",
        {
          key: s.sparkMode ? "spark" : "table",
          ref: setListBodyRef,
          className: "jc-list-body" + (s.sparkFrom ? " from-" + s.sparkFrom : "")
        },
        s.sparkMode
          ? null
          : h(
              "div",
              { className: "jc-list-head" },
              h("span", { className: "jc-lh-name" }, "名称/代码"),
              [
                ["price", "最新"],
                ["pct", "涨幅"],
                ["change", "涨跌"]
              ].map((pair) => {
                const on = sortKey === pair[0];
                return h(
                  "button",
                  {
                    key: pair[0],
                    type: "button",
                    className: "jc-lh-btn" + (on ? " is-on" : ""),
                    onClick: () => onSortClick(pair[0])
                  },
                  pair[1],
                  h("i", { className: "jc-lh-arrow" }, on ? (sortDir === "asc" ? "▲" : "▼") : "")
                );
              })
            ),
        h(
          "div",
          {
            className: "jc-list",
            onPointerDown: (e) => {
              if (e.target === e.currentTarget) onBottomSwipeDown(e);
            },
            onPointerMove: onBottomSwipeMove,
            onPointerUp: onBottomSwipeUp,
            onPointerCancel: onBottomSwipeCancel
          },
          listBody
        )
      ),
      h(
        "div",
        {
          className: "jc-bottom-swipe",
          onPointerDown: onBottomSwipeDown,
          onPointerMove: onBottomSwipeMove,
          onPointerUp: onBottomSwipeUp,
          onPointerCancel: onBottomSwipeCancel
        },
        h(SummaryBar, null)
      )
    );
  }

  function rowEstNode(item, s, v) {
    const q = v.q;
    const today = dateStr(new Date());
    return v.est
      ? h(
          "div",
          { className: "jc-row-sub est" },
          h("span", { className: "jc-est-badge" }, "估"),
          h("span", { className: "jc-est-pct " + tone(v.est.estPct) }, fmtPct(v.est.estPct)),
          h("span", { className: "jc-est-nav" }, v.est.estNav.toFixed(4)),
          h("span", { className: "jc-dot" }, "·"),
          h("span", null, "覆盖 " + Math.round(v.est.cov) + "%"),
          h("span", { className: "jc-dot" }, "·"),
          h("span", null, v.est.quarter || "—")
        )
      : v.estRaw && q && q.kind === "fund" && q.navDate === today
        ? h("div", { className: "jc-row-sub" }, h("span", null, "今日净值已更新"))
        : null;
  }
  function rowHoldChildren(item, v) {
    const holdChildren = [];
    if (v.held) {
      holdChildren.push(
        h("span", { key: "pos" }, "持仓 " + item.shares.toLocaleString("en-US") + " " + (v.fund ? "份" : "股"))
      );
      holdChildren.push(h("span", { key: "d1", className: "jc-dot" }, "·"));
      holdChildren.push(h("span", { key: "cost" }, "成本 " + trimNum(item.cost)));
      if (v.today != null) {
        holdChildren.push(h("span", { key: "d2", className: "jc-dot" }, "·"));
        holdChildren.push(h("span", { key: "today" }, "今日 ", h("b", { className: tone(v.today) }, fmtMoney(v.today))));
      }
      if (v.total != null) {
        holdChildren.push(h("span", { key: "d3", className: "jc-dot" }, "·"));
        holdChildren.push(h("span", { key: "total" }, "累计 ", h("b", { className: tone(v.total) }, fmtMoney(v.total))));
      }
    }
    return holdChildren;
  }

  function SparkRow({ item, s }) {
    const v = itemView(item, s);
    const q = v.q;
    const delay = item.id.indexOf("hk") === 0 ? h("i", { className: "jc-tag-delay" }, "延") : null;
    const data = s.spark ? s.spark[item.id] || null : null;
    const can = canSparkline(item);
    const prevClose = q && q.kind === "quote" ? q.prevClose : data && data.prevClose ? data.prevClose : 0;
    const nodes = can && data && prevClose > 0 ? sparkChartNodes(data, prevClose) : null;
    const estNode = rowEstNode(item, s, v);
    const holdChildren = rowHoldChildren(item, v);
    const chipCls = v.pct == null ? "flat" : tone(v.pct);
    return h(
      "div",
      { className: "jc-row jc-spark-row", "data-id": item.id },
      h(
        "div",
        {
          className: "jc-row-inner",
          title: "长按拖动排序",
          onPointerDown: (e) => onRowPointerDown(e, item.id),
          onPointerMove: onRowPointerMove,
          onPointerUp: onRowPointerEnd,
          onPointerCancel: onRowPointerEnd
        },
        h(
          "div",
          { className: "jc-spark-top", onClick: (e) => onRowClick(e, item.id) },
          h(
            "div",
            { className: "jc-row-id" },
            h("span", { className: "jc-name" }, item.pinned ? h("i", { className: "jc-pin-tag" }, "顶") : null, item.name),
            h("span", { className: "jc-code" }, delay, item.id)
          ),
          h(
            "div",
            { className: "jc-spark-chart" },
            nodes
              ? h("svg", { viewBox: "0 0 120 34", preserveAspectRatio: "none", role: "img", "aria-label": "分时走势" }, nodes)
              : h("span", { className: "jc-spark-na" }, can ? (s.sparkLoading && !data ? "…" : "—") : "—")
          ),
          h(
            "div",
            { className: "jc-spark-right" },
            h("span", { className: "jc-spark-chip " + chipCls }, v.pct == null ? "--" : fmtPct(v.pct)),
            h("span", { className: "jc-spark-price " + v.toneCls }, v.priceText)
          )
        ),
        estNode,
        v.held ? h("div", { className: "jc-row-sub hold" }, holdChildren) : null
      )
    );
  }

  function WatchRow({ item }) {
    const s = useStore();
    if (s.sparkMode) return h(SparkRow, { item: item, s: s });
    const v = itemView(item, s);
    const editing = s.editingId === item.id;
    const swiped = s.swipeOpenId === item.id;
    const delay = item.id.indexOf("hk") === 0 ? h("i", { className: "jc-tag-delay" }, "延") : null;
    const estNode = rowEstNode(item, s, v);
    const holdChildren = rowHoldChildren(item, v);

    return h(
      "div",
      { className: "jc-row" + (editing ? " is-editing" : "") + (swiped ? " is-swiped" : ""), "data-id": item.id },
      h(
        "div",
        { className: "jc-row-swipe" },
        h("button", { type: "button", className: "jc-swipe-btn pin", onClick: (e) => { e.stopPropagation(); togglePin(item.id); } }, "置顶"),
        h("button", { type: "button", className: "jc-swipe-btn edit", onClick: (e) => { e.stopPropagation(); openEditor(item.id); } }, "持仓"),
        h("button", { type: "button", className: "jc-swipe-btn del", onClick: (e) => { e.stopPropagation(); removeFromWatchlist(item.id); } }, "删除")
      ),
      h(
        "div",
        {
          className: "jc-row-inner",
          title: "长按拖动排序",
          onPointerDown: (e) => onRowPointerDown(e, item.id),
          onPointerMove: onRowPointerMove,
          onPointerUp: onRowPointerEnd,
          onPointerCancel: onRowPointerEnd
        },
        h(
          "div",
          { className: "jc-row-top", onClick: (e) => onRowClick(e, item.id) },
          h(
            "div",
            { className: "jc-row-id" },
            h("span", { className: "jc-name" }, item.pinned ? h("i", { className: "jc-pin-tag" }, "顶") : null, item.name),
            h("span", { className: "jc-code" }, delay, item.id)
          ),
          h("span", { className: "jc-cell jc-c-price " + v.toneCls }, v.priceText),
          h("span", { className: "jc-cell jc-c-pct " + v.toneCls }, v.pct == null ? "--" : fmtPct(v.pct)),
          h("span", { className: "jc-cell jc-c-chg " + v.toneCls }, v.chgText)
        ),
        estNode,
        v.held ? h("div", { className: "jc-row-sub hold" }, holdChildren) : null,
        editing ? h(RowEditor, { item: item }) : null
      )
    );
  }

  function RowEditor({ item }) {
    const [msg, setMsg] = useState("");
    const fund = item.kind === "fund";
    const onSubmit = (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const sharesEl = form.querySelector('[name="shares"]');
      const costEl = form.querySelector('[name="cost"]');
      const sharesRaw = String(sharesEl ? sharesEl.value : "").trim();
      const costRaw = String(costEl ? costEl.value : "").trim();
      const numRe = /^\d+(\.\d+)?$/;
      if (!sharesRaw && !costRaw) {
        commitClearHoldings(item.id);
        return;
      }
      if (!numRe.test(sharesRaw) || !numRe.test(costRaw)) {
        setMsg("请同时填写有效的数字（份额/股数 > 0，成本 ≥ 0）");
        return;
      }
      const shares = Number(sharesRaw);
      const cost = Number(costRaw);
      if (!(shares > 0)) {
        setMsg("持有份额 / 股数需大于 0");
        return;
      }
      commitHoldings(item.id, shares, cost);
    };
    return h(
      "form",
      { className: "jc-editor", onSubmit: onSubmit, autoComplete: "off" },
      h(
        "label",
        null,
        "持有" + (fund ? "份额" : "股数"),
        h("input", {
          name: "shares",
          inputMode: "decimal",
          defaultValue: item.shares != null ? String(item.shares) : "",
          placeholder: fund ? "如 5000" : "如 100"
        })
      ),
      h(
        "label",
        null,
        fund ? "成本净值" : "成本价",
        h("input", {
          name: "cost",
          inputMode: "decimal",
          defaultValue: item.cost != null ? String(item.cost) : "",
          placeholder: fund ? "如 2.10" : "如 1400"
        })
      ),
      msg ? h("div", { className: "jc-editor-msg" }, msg) : null,
      h(
        "div",
        { className: "jc-editor-actions" },
        h("button", { type: "submit", className: "jc-btn jc-btn-primary" }, "保存"),
        h("button", { type: "button", className: "jc-btn", onClick: () => commitClearHoldings(item.id) }, "清除持仓"),
        h("button", { type: "button", className: "jc-btn jc-btn-danger", onClick: () => setState({ editingId: null }) }, "取消")
      )
    );
  }

  function SummaryBar() {
    const s = useStore();
    let todaySum = 0;
    let totalSum = 0;
    let any = false;
    let anyEst = false;
    for (const item of s.watchlist) {
      const v = itemView(item, s);
      if (!v.held) continue;
      any = true;
      if (v.today != null) {
        todaySum += v.today;
        if (v.todayEst) anyEst = true;
      }
      if (v.total != null) totalSum += v.total;
    }
    return h(
      "footer",
      { className: "jc-summary" },
      h(
        "div",
        { className: "jc-sum-left" },
        any
          ? [
              h(
                "span",
                { key: "t" },
                "今日 ",
                h("b", { className: tone(todaySum) }, fmtMoney(todaySum)),
                anyEst ? h("em", { className: "jc-est-note" }, "(含估算)") : null
              ),
              h("span", { key: "c" }, "累计 ", h("b", { className: tone(totalSum) }, fmtMoney(totalSum)))
            ]
          : h("span", { className: "jc-sum-empty" }, "暂无持仓 · 左滑一行 → 持仓")
      ),
      h("span", { className: "jc-sum-right" }, marketStatus(new Date()) + " · " + (s.lastTime || "--:--:--"))
    );
  }

  /* ============================================================
     详情：同花顺手机版布局（顶栏 / 大价格 + 统计 / 日K·周K·月K / 图）
     ============================================================ */
  function DetailView() {
    const s = useStore();
    const item = s.watchlist.find((w) => w.id === s.detailId) || null;
    const qRaw = item ? s.quotes[item.id] : null;
    const fund = item ? item.kind === "fund" : !!(qRaw && qRaw.kind === "fund");
    const commodity = !!(item && item.kind === "commodity");
    const minuteView = s.detailPeriod === "min";
    const q = qRaw && ((fund && qRaw.kind === "fund") || (!fund && qRaw.kind === "quote")) ? qRaw : null;
    const wrapRef = useRef(null);
    const svgRef = useRef(null);
    const panRef = useRef(null);
    const [size, setSize] = useState({ w: 450, h: 380 });

    useEffect(() => {
      const el = wrapRef.current;
      if (!el) return undefined;
      const measure = () => {
        const w = Math.max(220, Math.floor(el.clientWidth) || 450);
        const h = clamp(Math.floor(el.clientHeight) || 380, 240, 480);
        setSize((prev) => (prev.w === w && prev.h === h ? prev : { w: w, h: h }));
      };
      measure();
      let ro = null;
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(measure);
        ro.observe(el);
      }
      window.addEventListener("resize", measure);
      return () => {
        if (ro) ro.disconnect();
        window.removeEventListener("resize", measure);
      };
    }, []);

    useEffect(() => {
      const el = wrapRef.current;
      if (!el) return undefined;
      const onWheel = (e) => {
        if (state.popupView !== "detail" || !state.detailId) return;
        const cur = state.watchlist.find((w) => w.id === state.detailId);
        if (!cur || cur.kind === "fund" || cur.kind === "commodity" || state.detailPeriod === "min") return;
        e.preventDefault();
        const nextBars = clamp(Math.round(state.chartBars * (e.deltaY > 0 ? 1.2 : 1 / 1.2)), 20, 120);
        if (nextBars === state.chartBars) return;
        const k = state.kline;
        const total =
          k && k.id === state.detailId && k.period === state.detailPeriod && Array.isArray(k.bars) ? k.bars.length : 0;
        setState({
          chartBars: nextBars,
          chartHover: null,
          chartOffset: clamp(state.chartOffset, 0, Math.max(0, total - nextBars))
        });
      };
      el.addEventListener("wheel", onWheel, { passive: false });
      return () => el.removeEventListener("wheel", onWheel);
    }, []);

    const minuteForMe = s.minute.id === s.detailId;
    const minuteData = minuteForMe ? s.minute.data : null;
    const klineForMe = s.kline.id === s.detailId && s.kline.period === s.detailPeriod;
    const navForMe = s.nav.id === s.detailId;
    const bars = !fund && !commodity && !minuteView && klineForMe ? s.kline.bars : null;
    const navList = fund && navForMe ? s.nav.list : null;
    const loading = minuteView ? (minuteForMe ? s.minute.loading : true) : fund ? (navForMe ? s.nav.loading : true) : commodity ? false : klineForMe ? s.kline.loading : true;
    const chartError = minuteView ? (minuteForMe ? s.minute.error : "") : fund ? (navForMe ? s.nav.error : "") : commodity ? "" : klineForMe ? s.kline.error : "";

    const today = dateStr(new Date());
    const estAll = fund ? s.est[s.detailId] || null : null;
    const est = estAll && q && q.kind === "fund" && q.navDate !== today ? estAll : null;
    let priceText = "--";
    let pctNum = null;
    let chgText = "--";
    let stats = [];
    if (q && fund) {
      const prevNav = q.nav / (1 + q.navPct / 100);
      priceText = q.nav.toFixed(4);
      pctNum = q.navPct;
      chgText = fmtSigned(q.nav - prevNav, 4);
      stats = [
        { label: "净值日", val: q.navDate.slice(5), cls: "" },
        { label: "估算", val: est ? fmtPct(est.estPct) : "—", cls: est ? tone(est.estPct) : "" },
        { label: "估算净值", val: est ? est.estNav.toFixed(4) : "—", cls: "" },
        { label: "覆盖", val: est ? Math.round(est.cov) + "%" : "—", cls: "" }
      ];
    } else if (q && !fund) {
      const dec = priceDecimals(item || q);
      priceText = q.price.toFixed(dec);
      pctNum = q.pct;
      chgText = fmtSigned(q.change, dec);
      stats = [
        { label: "高", val: q.high.toFixed(dec), cls: tone(q.high - q.prevClose) },
        { label: "低", val: q.low.toFixed(dec), cls: tone(q.low - q.prevClose) },
        { label: "开", val: q.open.toFixed(dec), cls: tone(q.open - q.prevClose) },
        { label: "昨收", val: q.prevClose.toFixed(dec), cls: "" }
      ];
    } else {
      stats = [
        { label: "高", val: "—", cls: "" },
        { label: "低", val: "—", cls: "" },
        { label: "开", val: "—", cls: "" },
        { label: "昨收", val: "—", cls: "" }
      ];
    }
    const toneCls = pctNum == null ? "flat" : tone(pctNum);
    const dec = item ? priceDecimals(item) : 2;
    const chart = minuteView
      ? minuteData && q && q.kind === "quote"
        ? drawMinuteChart({ w: size.w, h: size.h, data: minuteData, prevClose: q.prevClose, hover: s.chartHover, dec: dec })
        : null
      : fund
        ? drawNavChart({ w: size.w, h: size.h, list: navList, hover: s.chartHover, est: est })
        : commodity
          ? null
          : drawCandleChart({
              w: size.w,
              h: size.h,
              bars: bars,
              period: s.detailPeriod,
              offset: s.chartOffset,
              chartBars: s.chartBars,
              hover: s.chartHover,
              quote: q,
              dec: dec
            });

    const geoStep = () => {
      const W = size.w;
      if (fund) {
        const list = Array.isArray(navList) ? navList : [];
        const n = Math.min(60, Math.max(1, list.length));
        return { n: n, start: Math.max(0, list.length - n), step: (W - 4 - 48) / n, padL: 4 };
      }
      const total = Array.isArray(bars) ? bars.length : 0;
      const end = total - state.chartOffset;
      const win = Math.min(state.chartBars, Math.max(1, total));
      const start = Math.max(0, end - win);
      const count = Math.max(1, end - start);
      return { n: count, start: start, step: (W - 4 - 46) / count, padL: 4 };
    };
    const hoverAt = (e) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      if (!rect.width) return;
      if (minuteView) {
        if (!minuteData || !Array.isArray(minuteData.points) || !minuteData.points.length) return;
        const plotW = size.w - 4 - 46;
        const px = clamp((e.clientX - rect.left - 4) / plotW, 0, 1);
        const mpts = minuteData.points;
        const xv =
          minuteData.mode === "day"
            ? mpts[0].x + px * (mpts[mpts.length - 1].x - mpts[0].x)
            : px * (minuteData.maxX || 241);
        let best = minuteData.points[0];
        let bd = Infinity;
        for (const p of minuteData.points) {
          const d = Math.abs(p.x - xv);
          if (d < bd) {
            bd = d;
            best = p;
          }
        }
        if (best.x !== state.chartHover) setState({ chartHover: best.x });
        return;
      }
      const g = geoStep();
      let i = Math.floor((e.clientX - rect.left - g.padL) / g.step);
      i = clamp(i, 0, g.n - 1);
      const idx = g.start + i;
      if (idx !== state.chartHover) setState({ chartHover: idx });
    };
    const onPointerDown = (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch (_) {}
      panRef.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, offset: state.chartOffset, moved: false };
    };
    const onPointerMove = (e) => {
      const pan = panRef.current;
      if (pan && pan.id === e.pointerId) {
        const dx = e.clientX - pan.sx;
        if (!pan.moved && Math.abs(dx) >= 4) pan.moved = true;
        if (pan.moved) {
          if (!fund && Array.isArray(bars)) {
            const g = geoStep();
            const shift = Math.round(dx / g.step);
            const maxOff = Math.max(0, bars.length - state.chartBars);
            const next = clamp(pan.offset + shift, 0, maxOff);
            if (next !== state.chartOffset) setState({ chartOffset: next, chartHover: null });
          }
          return;
        }
      }
      if (e.pointerType === "mouse") hoverAt(e);
    };
    const onPointerEnd = (e) => {
      const pan = panRef.current;
      if (!pan || pan.id !== e.pointerId) return;
      const moved = pan.moved;
      panRef.current = null;
      if (!moved && e.pointerType !== "mouse") hoverAt(e);
    };
    const onPointerLeave = () => {
      if (!panRef.current && state.chartHover != null) setState({ chartHover: null });
    };
    const onDoubleClick = () => {
      if (fund) return;
      setState({ chartOffset: 0, chartBars: 60, chartHover: null });
    };

    const infoCols = minuteView && chart && chart.infoCols ? { gridTemplateColumns: chart.infoCols } : fund ? { gridTemplateColumns: "1fr 1fr 1fr 1.7fr" } : undefined;
    return h(
      "div",
      { className: "jc-pane" },
      h(
        "div",
        { className: "jc-d-topbar" },
        h("button", { type: "button", className: "jc-icon-btn", title: "返回自选", "aria-label": "返回自选", onClick: closeDetail }, svgIcon("back")),
        h(
          "div",
          { className: "jc-d-title" },
          h("span", { className: "jc-name" }, item ? item.name : (q && q.name) || s.detailId || ""),
          h("span", { className: "jc-code" }, s.detailId && s.detailId.indexOf("hk") === 0 ? h("i", { className: "jc-tag-delay" }, "延") : null, s.detailId || "")
        ),
        h(
          "button",
          {
            type: "button",
            className: "jc-icon-btn" + (s.refreshing ? " is-spinning" : ""),
            title: "刷新行情",
            "aria-label": "刷新行情",
            onClick: () => {
              void refreshQuotes({ manual: true });
            }
          },
          svgIcon("refresh")
        ),
        h("button", { type: "button", className: "jc-icon-btn", title: "关闭", "aria-label": "关闭", onClick: closePopup }, svgIcon("close"))
      ),
      h(
        "div",
        { className: "jc-d-quote" },
        h(
          "div",
          { className: "jc-d-main" },
          h("span", { className: "jc-d-price " + toneCls }, priceText),
          h(
            "div",
            { className: "jc-d-chgline" },
            h("span", { className: toneCls }, chgText),
            h("span", { className: toneCls }, pctNum == null ? "--" : fmtPct(pctNum))
          )
        ),
        h(
          "div",
          { className: "jc-d-stats" },
          stats.map((st, i) =>
            h("span", { className: "jc-stat", key: i }, h("i", null, st.label), h("b", { className: st.cls || undefined }, st.val))
          )
        )
      ),
      h(
        "div",
        { className: "jc-d-bar" },
        detailTabsFor(item).length
          ? h(
              "div",
              { className: "jc-ktabs", role: "tablist", "aria-label": "行情周期" },
              detailTabsFor(item).map((pair) =>
                h(
                  "button",
                  {
                    key: pair[0],
                    type: "button",
                    role: "tab",
                    "aria-selected": s.detailPeriod === pair[0] ? "true" : "false",
                    className: s.detailPeriod === pair[0] ? "is-on" : "",
                    onClick: () => switchPeriod(s.detailId, pair[0])
                  },
                  pair[1]
                )
              )
            )
          : h("div", { className: "jc-ma" }, h("span", { className: "jc-d-note" }, fund ? "单位净值走势 · 近 60 个交易日" : "—")),
        chart && chart.legend && chart.legend.length
          ? h(
              "div",
              { className: "jc-ma" },
              chart.legend.map((m) =>
                h("span", { key: m.key, className: "jc-ma-item", style: { color: m.color } }, m.label, m.val ? " " : "", m.val ? h("b", null, m.val) : null)
              )
            )
          : null
      ),
      h(
        "div",
        { className: "jc-chart-info", style: infoCols },
        chart && chart.info
          ? chart.info.map((c) =>
              h("span", { className: "jc-ci", key: c.label }, h("i", null, c.label), h("b", { className: c.cls || undefined }, c.val))
            )
          : h("span", { className: "jc-ci" }, h("i", null, "—"), h("b", null, "—"))
      ),
      h(
        "div",
        { className: "jc-chart-wrap", ref: wrapRef },
        chart
          ? h(
              "svg",
              {
                ref: svgRef,
                className: "jc-chart",
                width: size.w,
                height: size.h,
                viewBox: "0 0 " + size.w + " " + size.h,
                role: "img",
                "aria-label": minuteView ? "分时图" : fund ? "单位净值走势图" : "K线图",
                onPointerDown: onPointerDown,
                onPointerMove: onPointerMove,
                onPointerUp: onPointerEnd,
                onPointerCancel: onPointerEnd,
                onPointerLeave: onPointerLeave,
                onDoubleClick: onDoubleClick
              },
              chart.nodes
            )
          : h(
              "div",
              { className: "jc-chart-state" },
              h("span", null, loading ? "加载中…" : chartError || "暂无数据"),
              chartError
                ? h(
                    "button",
                    {
                      type: "button",
                      className: "jc-btn jc-btn-sm",
                      onClick: () => reloadDetailData(true)
                    },
                    "重试"
                  )
                : null
            )
      ),
      h("div", { className: "jc-d-hint" }, fund ? "悬停 / 点按查看每日净值" : minuteView ? (commodity ? "外盘分时 · 悬停查看 · 点击 ↻ 刷新行情" : "悬停查看分时详情 · 点击 ↻ 刷新行情") : "拖动平移 · 滚轮缩放 · 双击回到最新")
    );
  }

  /* ============================================================
     样式（配色全部走宿主主题变量；涨跌色保留红涨绿跌）
     ============================================================ */
  /* ============================================================
     设置页：状态栏显示配置
     ============================================================ */
  function setStatusBar(next) {
    const cur = state.settings;
    const norm = normalizeSettings({ statusBar: next, popupW: cur.popupW, popupH: cur.popupH });
    state.settings = norm;
    persistSettings();
    setState({ settings: norm });
    requestQuoteRefresh();
  }
  function setPopupSize(w, h) {
    const cur = state.settings;
    const norm = normalizeSettings({ statusBar: cur.statusBar, popupW: w, popupH: h });
    if (norm.popupW === cur.popupW && norm.popupH === cur.popupH) return;
    state.settings = norm;
    persistSettings();
    setState({ settings: norm });
  }
  function resetPopupSize() {
    setPopupSize(POPUP_SIZE.wDef, POPUP_SIZE.hDef);
  }
  function toggleStatusItem(id) {
    const cur = state.settings.statusBar;
    if (cur.indexOf(id) !== -1) setStatusBar(cur.filter((x) => x !== id));
    else if (cur.length < MAX_STATUS_ITEMS) setStatusBar(cur.concat([id]));
  }
  function statusCandidates(s) {
    const groups = [];
    groups.push({
      title: "指数 / 外盘（内置）",
      items: PRESET_ITEMS.map((it) => ({ id: it.id, name: it.name, sub: it.id }))
    });
    const watchItems = [];
    for (const w of s.watchlist) {
      if (PRESET_MAP[w.id]) continue;
      watchItems.push({ id: w.id, name: w.name, sub: w.id });
    }
    if (watchItems.length) groups.push({ title: "自选列表", items: watchItems });
    return groups;
  }
  function SettingsPanel() {
    const s = useStore();
    const selected = s.settings.statusBar;
    const groups = statusCandidates(s);
    const full = selected.length >= MAX_STATUS_ITEMS;
    return h(
      "div",
      { className: "jc-settings" },
      h("div", { className: "jc-set-title" }, "状态栏显示"),
      h(
        "p",
        { className: "jc-set-desc" },
        "勾选要显示在底部状态栏的条目（最多 " +
          MAX_STATUS_ITEMS +
          " 个，按勾选顺序从左到右；默认只显示上证指数）。全部取消时状态栏只保留「自选」入口，点击仍可打开自选弹窗。"
      ),
      groups.map((g) =>
        h(
          "div",
          { className: "jc-set-group", key: g.title },
          h("div", { className: "jc-set-group-title" }, g.title),
          h(
            "div",
            { className: "jc-set-grid" },
            g.items.map((c) => {
              const order = selected.indexOf(c.id);
              const checked = order !== -1;
              const disabled = !checked && full;
              return h(
                "label",
                { key: c.id, className: "jc-set-item" + (checked ? " is-on" : "") + (disabled ? " is-disabled" : "") },
                h("input", {
                  type: "checkbox",
                  checked: checked,
                  disabled: disabled,
                  onChange: () => toggleStatusItem(c.id)
                }),
                h("span", { className: "jc-set-item-name" }, c.name),
                h("span", { className: "jc-set-item-id" }, c.sub),
                checked ? h("span", { className: "jc-set-order" }, String(order + 1)) : null
              );
            })
          )
        )
      ),
      h(
        "div",
        { className: "jc-set-actions" },
        h(
          "button",
          { type: "button", className: "jc-btn", onClick: () => setStatusBar(DEFAULT_SETTINGS.statusBar.slice()) },
          "恢复默认（仅上证指数）"
        )
      ),
      h("div", { className: "jc-set-title jc-set-title-sep" }, "弹窗大小"),
      h(
        "p",
        { className: "jc-set-desc" },
        "拖动滑块调整自选弹窗的宽度和高度（像素）；窗口较小时自动收窄到可用范围，默认 480 × 640。"
      ),
      h(
        "div",
        { className: "jc-set-size" },
        h(
          "label",
          { className: "jc-set-size-row" },
          h("span", { className: "jc-set-size-label" }, "宽度"),
          h("input", {
            type: "range",
            min: POPUP_SIZE.wMin,
            max: POPUP_SIZE.wMax,
            step: 10,
            value: s.settings.popupW,
            "aria-label": "弹窗宽度",
            onChange: (e) => setPopupSize(Number(e.target.value), state.settings.popupH)
          }),
          h("span", { className: "jc-set-size-val" }, s.settings.popupW + " px")
        ),
        h(
          "label",
          { className: "jc-set-size-row" },
          h("span", { className: "jc-set-size-label" }, "高度"),
          h("input", {
            type: "range",
            min: POPUP_SIZE.hMin,
            max: POPUP_SIZE.hMax,
            step: 20,
            value: s.settings.popupH,
            "aria-label": "弹窗高度",
            onChange: (e) => setPopupSize(state.settings.popupW, Number(e.target.value))
          }),
          h("span", { className: "jc-set-size-val" }, s.settings.popupH + " px")
        ),
        h(
          "div",
          { className: "jc-set-actions" },
          h("button", { type: "button", className: "jc-btn", onClick: () => resetPopupSize() }, "恢复默认大小（480 × 640）")
        )
      )
    );
  }

  const CSS = `
.jc-sc-wrap, .jc-settings {
  position: relative; display: inline-flex; align-items: center;
  font-family: inherit; line-height: 1.4;
  --jc-bg: var(--color-background-primary-default, #ffffff);
  --jc-bg2: var(--color-background-secondary-default, rgba(128, 128, 128, 0.10));
  --jc-bg2-hover: var(--color-background-secondary-hover, rgba(128, 128, 128, 0.18));
  --jc-hover: var(--color-background-tertiary-hover, rgba(128, 128, 128, 0.08));
  --jc-text: var(--color-text-primary, #18181b);
  --jc-text2: var(--color-text-secondary, #52525b);
  --jc-text3: var(--color-text-secondary, #6b7280);
  --jc-sep: var(--color-separator-border, rgba(128, 128, 128, 0.22));
  --jc-accent: var(--color-accent-primary-default, #2563eb);
  --jc-accent-hover: var(--color-accent-primary-hover, #1d4ed8);
  --jc-up: #e5484d;
  --jc-down: #12a150;
  --jc-flat: #8b8f98;
  --jc-up-bg: rgba(229, 72, 77, 0.10);
  --jc-down-bg: rgba(18, 161, 80, 0.10);
}
.dark .jc-sc-wrap, .dark .jc-settings {
  --jc-up: #ff6b6e;
  --jc-down: #30c46f;
  --jc-up-bg: rgba(255, 107, 110, 0.14);
  --jc-down-bg: rgba(48, 196, 111, 0.14);
}
.jc-sc-wrap, .jc-settings, .jc-sc-wrap *, .jc-settings * { box-sizing: border-box; }
.jc-sc-wrap .up { color: var(--jc-up); }
.jc-sc-wrap .down { color: var(--jc-down); }
.jc-sc-wrap .flat { color: var(--jc-flat); }

/* ---------- 状态栏大盘 chip ---------- */
.jc-sc {
  display: inline-flex; align-items: center; gap: 10px; height: 24px; padding: 0 8px;
  border: 1px solid transparent; border-radius: 6px; background: transparent;
  color: var(--jc-text2); font: inherit; font-size: 12px; line-height: 1;
  white-space: nowrap; cursor: pointer; user-select: none; appearance: none;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}
.jc-sc:hover { background: var(--jc-bg2-hover); color: var(--jc-text); }
.jc-sc.is-open { background: var(--jc-bg2-hover); border-color: var(--jc-sep); color: var(--jc-text); }
.jc-sc:focus-visible { outline: 2px solid var(--jc-accent); outline-offset: 2px; }
.jc-sc-lead { display: inline-flex; align-items: center; flex-shrink: 0; color: var(--jc-text3); }
.jc-sc-svg { display: block; }
.jc-sc-indices { display: inline-flex; align-items: baseline; gap: 12px; }
.jc-sc-idx { display: inline-flex; align-items: baseline; gap: 4px; font-variant-numeric: tabular-nums; }
.jc-sc-idx i { font-style: normal; font-size: 11px; color: var(--jc-text3); }
.jc-sc-idx b { font-size: 12px; font-weight: 600; }
.jc-sc-idx em { font-style: normal; font-size: 11px; font-weight: 600; }

/* ---------- 弹层：透明遮罩 + 底部右侧弹窗 ---------- */
.jc-backdrop { position: fixed; inset: 0; z-index: 9998; background: transparent; }
.jc-popover {
  position: fixed; right: 14px; bottom: 38px; z-index: 9999;
  display: flex; flex-direction: column; overflow: hidden;
  width: 480px; max-width: calc(100vw - 24px);
  height: min(640px, calc(100vh - 84px)); max-height: calc(100vh - 84px);
  border: 1px solid var(--jc-sep); border-radius: 16px;
  background: var(--jc-bg); color: var(--jc-text);
  box-shadow: 0 22px 48px -16px rgba(15, 23, 42, 0.32), 0 8px 18px -8px rgba(15, 23, 42, 0.16);
  font-family: inherit; font-size: 13px; line-height: 1.4;
  animation: jc-appear 0.16s cubic-bezier(0.16, 1, 0.3, 1);
}
.dark .jc-popover { box-shadow: 0 24px 52px -16px rgba(0, 0, 0, 0.65), 0 8px 20px -8px rgba(0, 0, 0, 0.5); }
@keyframes jc-appear { from { opacity: 0; transform: translateY(6px) scale(0.985); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .jc-popover { animation: none; } }

/* ---------- 弹窗头 ---------- */
.jc-pop-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-shrink: 0; height: 46px; padding: 0 10px 0 16px; border-bottom: 1px solid var(--jc-sep); }
.jc-pop-title { min-width: 0; display: flex; align-items: baseline; gap: 8px; }
.jc-pop-name { font-size: 15px; font-weight: 700; }
.jc-pop-status { font-size: 11.5px; color: var(--jc-text3); font-variant-numeric: tabular-nums; white-space: nowrap; }
.jc-pop-actions { display: flex; align-items: center; gap: 2px; flex-shrink: 0; }
.jc-icon-btn {
  display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; padding: 0;
  border: 0; border-radius: 7px; background: transparent; color: var(--jc-text2);
  font-size: 15px; line-height: 1; cursor: pointer; appearance: none;
  transition: background-color 0.12s ease, color 0.12s ease;
}
.jc-icon-svg { display: block; width: 15px; height: 15px; flex-shrink: 0; }
.jc-icon-btn:hover { background: var(--jc-bg2-hover); color: var(--jc-text); }
.jc-icon-btn:focus-visible { outline: 2px solid var(--jc-accent); outline-offset: -2px; }
.jc-icon-btn.is-spinning svg { animation: jc-spin 0.6s cubic-bezier(0.3, 0.7, 0.4, 1); }
@keyframes jc-spin { to { transform: rotate(360deg); } }

.jc-pane { flex: 1; min-height: 0; display: flex; flex-direction: column; }

/* ---------- 搜索 ---------- */
.jc-search { position: relative; flex-shrink: 0; padding: 10px 14px 8px; }
.jc-search-box {
  display: flex; align-items: center; gap: 6px; height: 32px; padding: 0 4px 0 9px;
  border: 1px solid var(--jc-sep); border-radius: 9px; background: var(--jc-bg2);
  transition: border-color 0.12s ease, background-color 0.12s ease;
}
.jc-search-box:focus-within { border-color: var(--jc-accent); background: var(--jc-bg); }
.jc-search-ico { flex-shrink: 0; color: var(--jc-text3); display: block; }
.jc-search input {
  flex: 1; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent;
  color: var(--jc-text); font: inherit; font-size: 12.5px;
}
.jc-search input::placeholder { color: var(--jc-text3); }
.jc-search-plus {
  width: 26px; height: 26px; flex-shrink: 0; border: 0; border-radius: 7px; background: transparent;
  color: var(--jc-text2); font-size: 16px; line-height: 1; cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center;
}
.jc-search-plus:hover { background: var(--jc-hover); color: var(--jc-text); }
.jc-suggest {
  position: absolute; left: 14px; right: 14px; top: 50px; z-index: 30; max-height: 244px; overflow-y: auto;
  padding: 4px; border: 1px solid var(--jc-sep); border-radius: 10px; background: var(--jc-bg);
  box-shadow: 0 12px 28px -8px rgba(15, 23, 42, 0.28), 0 2px 6px rgba(15, 23, 42, 0.10);
  scrollbar-width: thin;
}
.jc-sug-item {
  display: flex; align-items: center; gap: 8px; width: 100%; padding: 7px 8px;
  border: 0; border-radius: 7px; background: transparent; color: var(--jc-text);
  font: inherit; font-size: 12.5px; text-align: left; cursor: pointer;
}
.jc-sug-item:hover:not(:disabled) { background: var(--jc-hover); }
.jc-sug-item.is-added { color: var(--jc-text3); cursor: default; }
.jc-sug-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.jc-sug-code { flex-shrink: 0; font-size: 11px; color: var(--jc-text3); font-variant-numeric: tabular-nums; }
.jc-sug-tag { flex-shrink: 0; padding: 1px 5px; border-radius: 5px; background: var(--jc-bg2); color: var(--jc-text2); font-size: 10.5px; }
.jc-sug-added { flex-shrink: 0; font-size: 11px; color: var(--jc-text3); }
.jc-sug-empty { padding: 12px 8px; font-size: 12px; color: var(--jc-text3); text-align: center; }

/* ---------- 列表：分组页签 / 四列表头 ---------- */
.jc-list-tabs { display: flex; align-items: center; gap: 20px; flex-shrink: 0; padding: 4px 16px 0; border-bottom: 1px solid var(--jc-sep); }
.jc-list-tabs button { position: relative; border: 0; background: transparent; padding: 4px 0 7px; font: inherit; font-size: 12.5px; color: var(--jc-text2); cursor: pointer; }
.jc-list-tabs button.is-on { color: var(--jc-text); font-weight: 600; }
.jc-list-tabs button.is-on::after { content: ""; position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; border-radius: 2px; background: var(--jc-accent); }
.jc-list-tabs button:focus-visible { outline: 2px solid var(--jc-accent); outline-offset: 1px; border-radius: 4px; }

.jc-list-head {
  display: grid; grid-template-columns: minmax(0, 1fr) 84px 78px 78px; column-gap: 8px; align-items: center;
  flex-shrink: 0; padding: 5px 16px; border-bottom: 1px solid var(--jc-sep);
  font-size: 11.5px; color: var(--jc-text3);
}
.jc-lh-btn { display: inline-flex; align-items: center; justify-content: flex-end; gap: 2px; padding: 0; border: 0; background: transparent; color: var(--jc-text3); font: inherit; font-size: 11.5px; cursor: pointer; }
.jc-lh-btn:hover { color: var(--jc-text); }
.jc-lh-btn.is-on { color: var(--jc-accent); font-weight: 600; }
.jc-lh-arrow { font-size: 8px; line-height: 1; font-style: normal; }

.jc-error-bar {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-shrink: 0;
  padding: 6px 16px; border-bottom: 1px solid rgba(220, 38, 38, 0.2); background: rgba(220, 38, 38, 0.07);
}
.dark .jc-error-bar { border-bottom-color: rgba(248, 113, 113, 0.28); background: rgba(220, 38, 38, 0.14); }
.jc-error-text { flex: 1; min-width: 0; font-size: 11.5px; line-height: 1.45; color: #b91c1c; }
.dark .jc-error-text { color: #fca5a5; }

.jc-list { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: rgba(128, 128, 128, 0.35) transparent; }
.jc-list::-webkit-scrollbar { width: 8px; }
.jc-list::-webkit-scrollbar-thumb { border: 2px solid transparent; border-radius: 8px; background: rgba(128, 128, 128, 0.34); background-clip: padding-box; }
.jc-list::-webkit-scrollbar-thumb:hover { background: rgba(128, 128, 128, 0.52); background-clip: padding-box; }
.jc-empty { padding: 40px 26px; text-align: center; font-size: 12px; line-height: 1.7; color: var(--jc-text3); }

/* ---------- 行：左滑 置顶 / 持仓 / 删除 ---------- */
.jc-row { position: relative; overflow: hidden; border-bottom: 1px solid var(--jc-sep); }
.jc-row-swipe { position: absolute; top: 0; right: 0; bottom: 0; z-index: 0; display: flex; width: 138px; }
.jc-swipe-btn { flex: 1; min-width: 0; padding: 0; border: 0; color: #ffffff; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; }
.jc-swipe-btn.pin { background: #64748b; }
.jc-swipe-btn.edit { background: var(--jc-accent); }
.jc-swipe-btn.del { background: var(--jc-up); }
.jc-row-inner { position: relative; z-index: 1; padding: 9px 16px; background: var(--jc-bg); transition: transform 0.18s ease, background-color 0.12s ease; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.jc-row:hover .jc-row-inner { background: var(--jc-hover); }
.jc-row.is-swiped .jc-row-inner { transform: translateX(-138px); }
.jc-row.is-editing .jc-row-inner { background: var(--jc-hover); }

.jc-row-top { display: grid; grid-template-columns: minmax(0, 1fr) 84px 78px 78px; column-gap: 8px; align-items: center; cursor: pointer; }
.jc-row-id { min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.jc-name { font-size: 14px; font-weight: 600; line-height: 1.35; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.jc-code { font-size: 11px; line-height: 1.35; color: var(--jc-text3); font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.jc-pin-tag { display: inline-block; margin-right: 4px; padding: 0 3px; border-radius: 4px; background: var(--jc-bg2); color: var(--jc-text3); font-style: normal; font-size: 10px; line-height: 1.45; vertical-align: 1px; }
.jc-tag-delay { display: inline-block; margin-right: 3px; padding: 0 3px; border-radius: 4px; background: var(--jc-bg2); color: var(--jc-text2); font-style: normal; font-size: 10px; line-height: 1.45; vertical-align: 1px; }
.jc-cell { font-size: 13.5px; font-weight: 600; text-align: right; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; white-space: nowrap; }

.jc-row-sub { display: flex; flex-wrap: wrap; align-items: center; gap: 1px 4px; margin-top: 4px; font-size: 11.5px; line-height: 1.55; color: var(--jc-text2); font-variant-numeric: tabular-nums; }
.jc-row-sub b { font-weight: 600; }
.jc-dot { color: var(--jc-text3); }
.jc-est-badge { display: inline-flex; align-items: center; justify-content: center; padding: 0 4px; border-radius: 4px; background: var(--jc-bg2); color: var(--jc-text2); font-size: 10px; line-height: 1.5; margin-right: 2px; }
.jc-est-pct { font-weight: 600; }
.jc-est-nav { color: var(--jc-text); }

/* ---------- 行内持仓编辑 ---------- */
.jc-editor { margin-top: 8px; padding: 10px; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; border: 1px solid var(--jc-sep); border-radius: 10px; background: var(--jc-bg2); }
.jc-editor label { display: flex; flex-direction: column; gap: 4px; min-width: 0; font-size: 11px; color: var(--jc-text2); }
.jc-editor input {
  height: 28px; min-width: 0; padding: 0 8px; border: 1px solid var(--jc-sep); border-radius: 7px;
  background: var(--jc-bg); color: var(--jc-text); font: inherit; font-size: 12.5px;
  font-variant-numeric: tabular-nums; outline: none;
}
.jc-editor input:focus { border-color: var(--jc-accent); }
.jc-editor-msg { grid-column: 1 / -1; font-size: 11.5px; color: var(--jc-up); }
.jc-editor-actions { grid-column: 1 / -1; display: flex; align-items: center; gap: 6px; }
.jc-editor-actions .jc-btn-danger { margin-left: auto; }

.jc-btn {
  display: inline-flex; align-items: center; justify-content: center; height: 28px; padding: 0 11px;
  border: 1px solid var(--jc-sep); border-radius: 7px; background: var(--jc-bg);
  color: var(--jc-text); font: inherit; font-size: 12px; line-height: 1; white-space: nowrap; cursor: pointer;
  transition: background-color 0.12s ease, border-color 0.12s ease;
}
.jc-btn:hover { background: var(--jc-bg2-hover); }
.jc-btn-sm { height: 24px; padding: 0 9px; font-size: 11.5px; }
.jc-btn-primary { border-color: var(--jc-accent); background: var(--jc-accent); color: #ffffff; }
.jc-btn-primary:hover { background: var(--jc-accent-hover); }
.jc-btn-danger { border-color: transparent; background: transparent; color: var(--jc-up); }
.jc-btn-danger:hover { background: var(--jc-up-bg); }

/* ---------- 底部盈亏汇总条 ---------- */
.jc-summary {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-shrink: 0;
  height: 36px; padding: 0 16px; border-top: 1px solid var(--jc-sep);
  font-size: 11.5px; color: var(--jc-text2); font-variant-numeric: tabular-nums;
}
.jc-sum-left { display: flex; align-items: center; gap: 10px; min-width: 0; white-space: nowrap; overflow: hidden; }
.jc-sum-left b { font-weight: 600; }
.jc-sum-empty { color: var(--jc-text3); }
.jc-est-note { margin-left: 1px; font-style: normal; font-size: 10.5px; color: var(--jc-text3); }
.jc-sum-right { flex-shrink: 0; font-size: 11px; color: var(--jc-text3); }

/* ---------- 弹窗内 toast ---------- */
.jc-toast {
  position: absolute; left: 50%; bottom: 46px; transform: translateX(-50%); z-index: 40;
  padding: 5px 10px; border-radius: 8px; background: rgba(24, 24, 27, 0.86); color: #ffffff;
  font-size: 11.5px; white-space: nowrap; pointer-events: none; opacity: 0; transition: opacity 0.15s ease;
}
.jc-toast.is-on { opacity: 1; }
.dark .jc-toast { background: rgba(244, 244, 245, 0.92); color: #18181b; }

/* ---------- 详情：同花顺手机版布局 ---------- */
.jc-d-topbar { display: flex; align-items: center; gap: 4px; flex-shrink: 0; height: 44px; padding: 0 8px; border-bottom: 1px solid var(--jc-sep); }
.jc-d-title { flex: 1; min-width: 0; display: flex; align-items: baseline; gap: 6px; overflow: hidden; padding-left: 2px; }
.jc-d-title .jc-name { font-size: 15px; }
.jc-d-quote { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-shrink: 0; padding: 10px 16px 4px; }
.jc-d-main { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.jc-d-price { font-size: 26px; font-weight: 700; line-height: 1.12; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.jc-d-chgline { display: flex; align-items: baseline; gap: 8px; font-size: 12.5px; font-weight: 600; font-variant-numeric: tabular-nums; }
.jc-d-stats { display: grid; grid-template-columns: repeat(2, auto); gap: 3px 14px; flex-shrink: 0; font-size: 11.5px; font-variant-numeric: tabular-nums; }
.jc-stat { display: inline-flex; align-items: baseline; gap: 6px; white-space: nowrap; }
.jc-stat i { flex-shrink: 0; width: 46px; font-style: normal; color: var(--jc-text3); }
.jc-stat b { font-weight: 600; color: var(--jc-text); }

.jc-d-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-shrink: 0; min-height: 32px; padding: 4px 16px 0; }
.jc-ktabs { display: inline-flex; align-items: center; gap: 16px; flex-shrink: 0; }
.jc-ktabs button { position: relative; border: 0; background: transparent; padding: 3px 0 6px; font: inherit; font-size: 12.5px; color: var(--jc-text2); cursor: pointer; }
.jc-ktabs button.is-on { color: var(--jc-text); font-weight: 600; }
.jc-ktabs button.is-on::after { content: ""; position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; border-radius: 2px; background: var(--jc-accent); }
.jc-ma { display: inline-flex; align-items: center; gap: 7px; min-width: 0; font-size: 10.5px; white-space: nowrap; overflow: hidden; font-variant-numeric: tabular-nums; }
.jc-ma-item b { font-weight: 600; }
.jc-d-note { font-size: 10.5px; color: var(--jc-text3); }

.jc-chart-info { display: grid; grid-template-columns: 1.05fr 1fr 1fr 1fr 1fr 1.05fr 0.95fr; gap: 2px; flex-shrink: 0; padding: 6px 16px 4px; }
.jc-ci { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.jc-ci i { font-style: normal; font-size: 9.5px; line-height: 1.2; color: var(--jc-text3); }
.jc-ci b { font-size: 10.5px; line-height: 1.35; font-weight: 600; color: var(--jc-text); font-variant-numeric: tabular-nums; white-space: nowrap; }
.jc-chart-wrap { flex: 1; min-height: 0; margin: 0 14px; overflow: hidden; }
.jc-chart { display: block; touch-action: none; user-select: none; cursor: crosshair; }
.jc-chart-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; height: 100%; font-size: 12px; color: var(--jc-text3); }
.jc-d-hint { flex-shrink: 0; padding: 4px 16px 10px; font-size: 10.5px; color: var(--jc-text3); text-align: center; }

/* ---------- 设置页（宿主设置里渲染） ---------- */
.jc-settings { display: flex; flex-direction: column; gap: 12px; max-width: 620px; padding: 4px 0 8px; font-family: inherit; font-size: 13px; line-height: 1.5; color: var(--jc-text); }
.jc-set-title { font-size: 14px; font-weight: 600; }
.jc-set-desc { margin: 0; font-size: 12px; line-height: 1.6; color: var(--jc-text2); }
.jc-set-group-title { margin: 2px 0 6px; font-size: 11.5px; font-weight: 600; color: var(--jc-text3); }
.jc-set-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 4px 10px; }
.jc-set-item { display: flex; align-items: center; gap: 6px; min-width: 0; padding: 5px 8px; border: 1px solid transparent; border-radius: 8px; cursor: pointer; }
.jc-set-item:hover { background: var(--jc-hover); }
.jc-set-item.is-on { background: var(--jc-bg2); border-color: var(--jc-sep); }
.jc-set-item.is-disabled { opacity: 0.45; cursor: default; }
.jc-set-item input { margin: 0; flex-shrink: 0; }
.jc-set-item-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.jc-set-item-id { flex-shrink: 0; margin-left: auto; font-size: 11px; color: var(--jc-text3); font-variant-numeric: tabular-nums; }
.jc-set-order { flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; border-radius: 50%; background: var(--jc-accent); color: #ffffff; font-size: 10px; font-weight: 600; }
.jc-set-actions { display: flex; gap: 8px; }
.jc-list, .jc-bottom-swipe { touch-action: pan-y; }
.jc-bottom-swipe { flex-shrink: 0; user-select: none; -webkit-user-select: none; }
.jc-row.is-sorting { z-index: 6; border-radius: 10px; border-bottom-color: transparent; box-shadow: 0 10px 24px -10px rgba(15, 23, 42, 0.4), 0 2px 8px rgba(15, 23, 42, 0.12); }
.jc-row.is-sorting .jc-row-inner { background: var(--jc-bg); cursor: grabbing; }
.jc-row.is-sorting .jc-row-top, .jc-row.is-sorting .jc-spark-top { cursor: grabbing; }
.dark .jc-row.is-sorting { box-shadow: 0 12px 28px -10px rgba(0, 0, 0, 0.75), 0 2px 8px rgba(0, 0, 0, 0.4); }
.jc-set-title-sep { margin-top: 6px; padding-top: 14px; border-top: 1px solid var(--jc-sep); }
.jc-set-size { display: flex; flex-direction: column; gap: 10px; max-width: 420px; }
.jc-set-size-row { display: grid; grid-template-columns: 36px minmax(0, 1fr) 62px; align-items: center; gap: 10px; font-size: 12.5px; color: var(--jc-text2); }
.jc-set-size-row input[type="range"] { width: 100%; margin: 0; accent-color: var(--jc-accent); cursor: pointer; }
.jc-set-size-val { text-align: right; font-variant-numeric: tabular-nums; color: var(--jc-text); font-weight: 600; }
.jc-list-body { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.jc-list-body.from-right { animation: jc-list-in-right 0.24s cubic-bezier(0.16, 1, 0.3, 1); }
.jc-list-body.from-left { animation: jc-list-in-left 0.24s cubic-bezier(0.16, 1, 0.3, 1); }
@keyframes jc-list-in-right { from { opacity: 0; transform: translateX(44px); } to { opacity: 1; transform: translateX(0); } }
@keyframes jc-list-in-left { from { opacity: 0; transform: translateX(-44px); } to { opacity: 1; transform: translateX(0); } }
@media (prefers-reduced-motion: reduce) { .jc-list-body.from-right, .jc-list-body.from-left { animation: none; } }
.jc-spark-top { display: grid; grid-template-columns: minmax(0, 92px) minmax(0, 1fr) 72px; column-gap: 10px; align-items: center; cursor: pointer; }
.jc-spark-row .jc-row-inner { padding-top: 7px; padding-bottom: 7px; }
.jc-spark-chart { min-width: 0; height: 34px; display: flex; align-items: center; justify-content: center; }
.jc-spark-chart svg { display: block; width: 100%; height: 34px; }
.jc-spark-na { font-size: 11px; color: var(--jc-text3); }
.jc-spark-right { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; min-width: 0; }
.jc-spark-chip { display: inline-flex; align-items: center; justify-content: center; width: 72px; height: 26px; border-radius: 5px; font-size: 13px; font-weight: 700; color: #ffffff; font-variant-numeric: tabular-nums; letter-spacing: -0.01em; }
.jc-spark-row .jc-spark-chip, .jc-spark-row .jc-spark-chip.up, .jc-spark-row .jc-spark-chip.down, .jc-spark-row .jc-spark-chip.flat { color: #ffffff; }
.jc-spark-chip.up { background: var(--jc-up); }
.jc-spark-chip.down { background: var(--jc-down); }
.jc-spark-chip.flat { background: var(--jc-flat, #8e8e93); }
.jc-spark-price { font-size: 11.5px; font-weight: 600; line-height: 1.3; font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.jc-spark-price.up { color: var(--jc-up); }
.jc-spark-price.down { color: var(--jc-down); }
.jc-spark-price.flat { color: var(--jc-flat, #8e8e93); }
`;

  /* ============================================================
     初始化 / 注册 / 清理
     ============================================================ */
  async function hydrate() {
    const results = await Promise.all([storageGet("watchlist"), storageGet("fundHoldings"), storageGet("snapshot"), storageGet("settings")]);
    if (disposed) return;
    const wlRaw = results[0];
    const holdingsRaw = results[1];
    const snap = results[2];
    const settingsRaw = results[3];
    const settings = normalizeSettings(settingsRaw);
    const watchlist = normalizeWatchlist(wlRaw);
    const holdings = normalizeHoldings(holdingsRaw);
    const snapQuotes = snap && snap.quotes ? normalizeQuotes(snap.quotes) : {};
    const snapEst = snap && snap.est && typeof snap.est === "object" ? snap.est : {};
    const hasSnap = Object.keys(snapQuotes).length > 0;
    setState({
      hydrated: true,
      watchlist: watchlist,
      settings: settings,
      holdings: holdings,
      quotes: snapQuotes,
      est: snapEst,
      fetchedAt: snap && typeof snap.fetchedAt === "number" ? snap.fetchedAt : 0,
      lastTime: snap && typeof snap.time === "string" ? snap.time : "",
      loading: !hasSnap
    });
    if (wlRaw == null) persistWatchlist();
    if (settingsRaw == null) persistSettings();
    void refreshQuotes({ manual: false });
    ensureHoldings();
  }

  let autoTimer = null;
  function scheduleAuto() {
    if (autoTimer !== null) clearTimeout(autoTimer);
    autoTimer = setTimeout(() => {
      autoTimer = null;
      if (disposed) return;
      if (!document.hidden) void refreshQuotes({ manual: false });
      scheduleAuto();
    }, REFRESH_SEC * 1000);
  }
  function onVisibility() {
    if (!disposed && !document.hidden && Date.now() - state.fetchedAt > REFRESH_SEC * 1000) {
      void refreshQuotes({ manual: false });
    }
  }

  ctx.theme.injectCss(CSS);
  ctx.ui.registerStatusBarItem({ key: "chip", zone: "end", order: 20, component: StatusBarChip });
  ctx.ui.registerSettingsSection({ key: "settings", label: () => "韭菜盒子", component: SettingsPanel });
  ctx.ui.registerCommand({
    key: "toggle",
    title: () => "大盘：打开 / 关闭自选",
    keywords: () => ["大盘", "指数", "自选", "股票", "基金", "行情", "k线", "jiucai"],
    run: () => {
      toggleOpen();
    }
  });
  ctx.ui.registerCommand({
    key: "refresh",
    title: () => "大盘：刷新",
    keywords: () => ["大盘", "指数", "自选", "刷新", "行情", "jiucai"],
    run: () => {
      if (!state.open) openPopup();
      void refreshQuotes({ manual: true });
    }
  });
  ctx.ui.registerCommand({
    key: "settings",
    title: () => "大盘：状态栏显示设置",
    keywords: () => ["大盘", "状态栏", "底栏", "设置", "指数", "自选", "jiucai"],
    run: () => {
      ctx.ui.openSettings("settings");
    }
  });
  document.addEventListener("visibilitychange", onVisibility);
  void hydrate();
  scheduleAuto();

  return () => {
    disposed = true;
    if (autoTimer !== null) clearTimeout(autoTimer);
    autoTimer = null;
    if (toastTimer !== null) clearTimeout(toastTimer);
    toastTimer = null;
    if (searchTimer !== null) clearTimeout(searchTimer);
    searchTimer = null;
    if (dragTimer !== null) clearTimeout(dragTimer);
    dragTimer = null;
    dragSort = null;
    if (snapTimer !== null) {
      clearTimeout(snapTimer);
      snapTimer = null;
      void storageSet("snapshot", {
        fetchedAt: state.fetchedAt,
        time: state.lastTime,
        quotes: state.quotes,
        est: state.est
      });
    }
    document.removeEventListener("visibilitychange", onVisibility);
    listeners.clear();
    quoteSeq += 1;
    klineSeq += 1;
    navSeq += 1;
    searchSeq += 1;
  };
}
