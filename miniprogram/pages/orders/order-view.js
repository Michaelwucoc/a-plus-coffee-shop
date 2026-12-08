const { money } = require('../../utils/api');

const { field } = require('../../utils/locale');
const { productImage } = require('../../utils/images');

const PICKUP_STATUSES = ['paid', 'making', 'ready'];
const STATUS_EN = { pending: 'Awaiting payment', paid: 'Order received', making: 'In preparation', ready: 'Ready for pickup', completed: 'Completed', cancelled: 'Cancelled', refunded: 'Refunded' };
const BADGES = { pending: 'flow-badge-orange', paid: 'flow-badge-blue', making: 'flow-badge-blue', ready: 'flow-badge-ready' };

// Server times are shop-local "YYYY-MM-DD HH:mm:ss" strings.
function clock(value) {
  const match = /\d{2}:\d{2}/.exec(String(value || '').slice(11));
  return match ? match[0] : '';
}
function shortTime(value) {
  const text = String(value || '');
  return /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(text) ? `${text.slice(5, 10)} ${text.slice(11, 16)}` : text;
}

// Staff also uses this presenter. Keep its original labels unless a customer language is passed.
function presentOrder(order, lang = 'zh') {
  return {
    ...order,
    statusText: (lang === 'en' && STATUS_EN[order.status]) || order.statusText || order.status,
    couponName: field(order, 'couponName', lang),
    cancelReason: field(order, 'cancelReason', lang),
    subtotalText: money(order.subtotal),
    discountText: money(order.discount),
    totalText: money(order.total),
    activePickup: PICKUP_STATUSES.includes(order.status),
    badge: BADGES[order.status] || '',
    payByClock: order.status === 'pending' ? clock(order.expireAt) : '',
    createdShort: shortTime(order.createdAt),
    items: (order.items || []).map((item, index) => ({
      ...item,
      name: field(item, 'name', lang),
      spec: field(item, 'spec', lang),
      lineKey: index,
      image: productImage(item.image),
      lineTotal: money(item.unitPrice * item.qty),
    })),
  };
}

function routeId(options) {
  const id = Number(options && options.id);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function confirm(title, content, confirmText, cancelText) {
  return new Promise((resolve) => {
    wx.showModal({ confirmColor: '#3a2a22', cancelColor: '#8a7b70', title, content, confirmText, ...(cancelText ? { cancelText } : {}), success: (result) => resolve(result.confirm), fail: () => resolve(false) });
  });
}

module.exports = { presentOrder, routeId, confirm, clock };
