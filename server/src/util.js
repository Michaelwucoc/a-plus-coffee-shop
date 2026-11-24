class AppError extends Error {
  constructor(msg, status = 400, code = 1) {
    super(msg);
    this.status = status;
    this.code = code;
  }
}

const fail = (msg, status) => { throw new AppError(msg, status); };
const ok = (res, data = null) => res.json({ code: 0, data });

function parseJSON(text, fallback) {
  try { return text ? JSON.parse(text) : fallback; } catch { return fallback; }
}

const toInt = (v, d = 0) => {
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) ? n : d;
};

/** 元(字符串/数字) → 分(整数) */
const yuanToFen = (v) => Math.round(Number(v) * 100);
const fenToYuan = (v) => (Number(v) / 100).toFixed(2);

function pick(obj, keys) {
  const out = {};
  for (const k of keys) if (obj[k] !== undefined) out[k] = obj[k];
  return out;
}

module.exports = { AppError, fail, ok, parseJSON, toInt, yuanToFen, fenToYuan, pick };
