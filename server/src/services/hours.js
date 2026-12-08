const { createHash } = require('node:crypto');
const { db, settings } = require('../db');
const { fail } = require('../util');

const MINUTES_PER_DAY = 1440;
const MINUTES_PER_WEEK = 7 * MINUTES_PER_DAY;
const MINUTE_MS = 60000;
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_LABELS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const MODES = ['auto', 'paused', 'open'];
const HH_MM = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const shanghaiClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Shanghai', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

const getSchedule = db.prepare('SELECT mode, days FROM shop_hours WHERE id = 1');
const saveSchedule = db.prepare(`INSERT INTO shop_hours(id, mode, days) VALUES (1, ?, ?)
  ON CONFLICT(id) DO UPDATE SET mode = excluded.mode, days = excluded.days`);
const setMode = db.prepare('UPDATE shop_hours SET mode = ? WHERE id = 1');

function minuteOfDay(time) {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
}

function validateDays(days) {
  if (!Array.isArray(days) || days.length !== 7) fail('请提交周一至周日的完整排班');
  const seen = new Set();
  const normalized = days.map((entry) => {
    const { day, enabled, ranges } = entry || {};
    if (!Number.isInteger(day) || day < 1 || day > 7 || seen.has(day)) fail('每个星期必须填写一次，编号为 1 至 7');
    seen.add(day);
    const label = DAY_LABELS[day - 1];
    if (typeof enabled !== 'boolean' || !Array.isArray(ranges)) fail(`${label}的营业时段格式不正确`);
    if (enabled && ranges.length === 0) fail(`${label}已启用，请添加至少一个营业时段`);

    const sorted = ranges.map((range) => {
      const { start, end } = range || {};
      if (typeof start !== 'string' || typeof end !== 'string' || start.length !== 5 || end.length !== 5
        || !HH_MM.test(start) || (!HH_MM.test(end) && end !== '24:00')) {
        fail(`${label}的时间须为 HH:mm，24:00 仅可作为结束时间`);
      }
      if (start >= end) {
        fail(`${label}的结束时间必须晚于开始时间。跨午夜请拆为当天至 24:00、次日从 00:00 开始的两个时段`);
      }
      return { start, end };
    }).sort((a, b) => a.start.localeCompare(b.start));
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i].start < sorted[i - 1].end) fail(`${label}的营业时段不能重叠`);
    }
    return { day, enabled, ranges: sorted };
  });
  return normalized.sort((a, b) => a.day - b.day);
}

function load() {
  const row = getSchedule.get();
  if (row) return { mode: row.mode, days: JSON.parse(row.days), legacy: false };
  return {
    mode: settings.get('is_open') === '1' ? 'open' : 'paused',
    days: WEEKDAYS.map((_, i) => ({ day: i + 1, enabled: false, ranges: [] })),
    legacy: true,
  };
}

function localTime(at) {
  const parts = Object.fromEntries(shanghaiClock.formatToParts(at).map(({ type, value }) => [type, value]));
  return { day: WEEKDAYS.indexOf(parts.weekday) + 1, minute: Number(parts.hour) * 60 + Number(parts.minute) };
}

function shanghaiIso(at) {
  // Modern Asia/Shanghai is UTC+08:00 year-round.
  return `${new Date(at + 8 * 60 * MINUTE_MS).toISOString().slice(0, -5)}+08:00`;
}

function statusFor({ mode, days, legacy }, at, clock) {
  if (mode !== 'auto') {
    const isOpen = mode === 'open';
    const reason = legacy ? (isOpen ? 'legacy_open' : 'legacy_closed') : (isOpen ? 'manual_open' : 'paused');
    return { isOpen, reason, nextOpenAt: null, nextChangeAt: null };
  }

  const minute = (clock.day - 1) * MINUTES_PER_DAY + clock.minute;
  const transitions = new Map();
  const addTransition = (boundary, delta) => {
    const key = boundary % MINUTES_PER_WEEK;
    transitions.set(key, (transitions.get(key) || 0) + delta);
  };
  let isOpen = false;
  for (const { day, enabled, ranges } of days) {
    if (!enabled) continue;
    const base = (day - 1) * MINUTES_PER_DAY;
    for (const range of ranges) {
      const start = base + minuteOfDay(range.start);
      const end = base + minuteOfDay(range.end);
      if (start <= minute && minute < end) isOpen = true;
      // Adjacent start/end events cancel, including Sunday 24:00 / Monday 00:00.
      addTransition(start, 1);
      addTransition(end, -1);
    }
  }

  let nextChange = Infinity;
  let nextOpen = Infinity;
  for (const [boundary, delta] of transitions) {
    if (!delta) continue;
    const offset = (boundary - minute - 1 + MINUTES_PER_WEEK) % MINUTES_PER_WEEK + 1;
    nextChange = Math.min(nextChange, offset);
    if (delta > 0) nextOpen = Math.min(nextOpen, offset);
  }
  const startOfMinute = Math.floor(at / MINUTE_MS) * MINUTE_MS;
  const isoAfter = (offset) => Number.isFinite(offset) ? shanghaiIso(startOfMinute + offset * MINUTE_MS) : null;
  return { isOpen, reason: isOpen ? 'scheduled_open' : 'scheduled_closed', nextOpenAt: isoAfter(nextOpen), nextChangeAt: isoAfter(nextChange) };
}

function status(at = Date.now()) {
  const config = load();
  return statusFor(config, at, config.mode === 'auto' ? localTime(at) : null);
}

function revisionOf({ mode, days }) {
  return createHash('sha256').update(JSON.stringify([mode, days])).digest('hex');
}

function get(at = Date.now()) {
  const config = load();
  const clock = config.mode === 'auto' ? localTime(at) : null;
  return { mode: config.mode, days: config.days, revision: revisionOf(config), status: statusFor(config, at, clock) };
}

const save = db.transaction((payload, at = Date.now()) => {
  const { mode, days, revision } = payload || {};
  if (!MODES.includes(mode)) fail('营业模式须为按排班、暂停营业或强制营业');
  const normalized = validateDays(days);
  if (revision !== undefined && revision !== revisionOf(load())) {
    fail('接单模式或营业时间已被更新，请重新加载后再保存。', 409);
  }
  saveSchedule.run(mode, JSON.stringify(normalized));
  return get(at);
}).immediate;

function shopStatus(at = Date.now()) {
  const config = load();
  const clock = config.legacy ? null : localTime(at);
  const { isOpen, ...schedule } = statusFor(config, at, clock);
  const today = clock && config.days[clock.day - 1];
  return {
    isOpen,
    schedule: { mode: config.mode, ...schedule },
    ...(today && { todayHours: { ...today, ranges: today.enabled ? today.ranges : [] } }),
  };
}

const setManualMode = db.transaction((mode, at = Date.now()) => {
  if (mode !== 'open' && mode !== 'paused') fail('请选择手动营业或暂停接单');
  if (load().legacy) settings.set('is_open', mode === 'open' ? '1' : '0');
  else setMode.run(mode);
  return shopStatus(at);
}).immediate;

module.exports = { get, save, shopStatus, status, setManualMode };
