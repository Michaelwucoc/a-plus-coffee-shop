function scheduleDate(value) {
  if (!value) return '';
  const text = String(value);
  // 后端如返回不带时区的时间，保留门店当地时间。
  const local = text.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}:\d{2})(?::\d{2})?$/);
  if (local) return `${Number(local[2])}月${Number(local[3])}日 ${local[4]}`;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return text;
  // 带时区的时间统一按门店时间（中国标准时间）显示。
  const shopTime = new Date(date.getTime() + 8 * 60 * 60 * 1000);
  const hour = String(shopTime.getUTCHours()).padStart(2, '0');
  const minute = String(shopTime.getUTCMinutes()).padStart(2, '0');
  return `${shopTime.getUTCMonth() + 1}月${shopTime.getUTCDate()}日 ${hour}:${minute}`;
}

function shopView(shop) {
  const schedule = shop.schedule || {};
  const isOpen = shop.isOpen === true;
  const nextOpen = scheduleDate(schedule.nextOpenAt);
  const nextChange = scheduleDate(schedule.nextChangeAt);
  const reasons = {
    paused: '门店已暂停接单',
    scheduled_closed: '当前不在营业时段',
  };
  const modeText = schedule.mode === 'auto' && isOpen && !nextChange ? '按营业时间接单' : '';
  const displayedChange = isOpen && nextChange ? `本次接单至 ${nextChange}` : '';
  const displayedOpening = !isOpen && (nextOpen || nextChange) ? `下次接单 ${nextOpen || nextChange}` : '';
  return {
    ...shop,
    isOpen,
    status: isOpen ? '营业中' : '暂停接单',
    modeText,
    reason: reasons[schedule.reason] || '',
    nextText: displayedChange || displayedOpening,
  };
}

module.exports = { shopView };
