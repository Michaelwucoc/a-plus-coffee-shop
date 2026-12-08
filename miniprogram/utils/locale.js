const { shopView } = require('./shop');

const STORAGE_KEY = 'aplus.language';
let language;

function getLanguage() {
  if (!language) {
    try { language = wx.getStorageSync(STORAGE_KEY) === 'en' ? 'en' : 'zh'; }
    catch { return 'zh'; }
  }
  return language;
}

function setLanguage(lang) {
  if (lang !== 'zh' && lang !== 'en') return getLanguage();
  wx.setStorageSync(STORAGE_KEY, lang);
  language = lang;
  updateTabBar();
  return lang;
}

function t(zh, en, lang = getLanguage()) { return lang === 'en' ? en : zh; }

function updateTabBar() {
  if (!wx.setTabBarItem) return;
  const tabs = t(['首页', '点单', '订单', '我的'], ['Home', 'Menu', 'Orders', 'Me']);
  tabs.forEach((text, index) => wx.setTabBarItem({ index, text }));
}

// Page copy lives beside the page and is resolved once per language change.
function syncPage(page, copy, title, hasTabs = false) {
  const lang = getLanguage();
  if (page.data.lang !== lang) {
    const ui = {};
    Object.keys(copy).forEach((key) => { ui[key] = t(copy[key][0], copy[key][1], lang); });
    page.setData({ lang, ui });
  }
  wx.setNavigationBarTitle({ title: t(title[0], title[1], lang) });
  if (hasTabs) updateTabBar();
}

// Historical order snapshots only have the original names. Match known defaults
// exactly; arbitrary shop text and user-entered notes must remain intact.
const NAMES = {
  '普通美式': 'Classic Americano', '气泡美式': 'Sparkling Americano', '浓缩液': 'Espresso Shot',
  '椰青美式': 'Coconut Water Americano', '油柑气泡美式': 'Tangerine Sparkling Americano',
  '葡萄气泡美式': 'Grape Sparkling Americano', '橙子气泡美式': 'Orange Sparkling Americano',
  '苹果鲜萃美式': 'Apple Cold-Brew Americano', '苹果茉莉美式': 'Apple Jasmine Americano',
  '普通拿铁': 'Classic Latte', '香草 / 榛果拿铁': 'Vanilla / Hazelnut Latte', '摩卡 / 焦糖拿铁': 'Mocha / Caramel Latte',
  '燕麦奶拿铁': 'Oat Milk Latte', '生椰拿铁': 'Coconut Latte', '丝绒拿铁': 'Velvet Latte',
  '抹茶拿铁': 'Matcha Latte', '巧克力': 'Hot Chocolate', '苹果冰奶': 'Iced Apple Milk',
  '满 30 减 6': '¥6 off ¥30', '新人立减 5 元': 'New customer: ¥5 off', '拿铁 8.8 折': '12% off lattes',
  '模拟支付（测试）': 'Simulated payment (test)', '微信支付': 'WeChat Pay', '支付宝': 'Alipay', 'QQ钱包': 'QQ Wallet',
};
const SPEC = {
  '冰': 'Iced', '热': 'Hot', '标准糖': 'Regular sugar', '少糖': 'Less sugar', '不另外加糖': 'No added sugar',
  '加一份浓缩': 'Extra espresso shot', '香草': 'Vanilla', '榛果': 'Hazelnut', '摩卡': 'Mocha', '焦糖': 'Caramel',
};
const DEFAULT_FIELDS = {
  name: NAMES, couponName: NAMES,
  businessHours: { '今日休息': 'Closed today' },
  slogan: { '一杯好咖啡，从好好等待开始': 'Good coffee is worth the wait.' },
  notice: { '下单后请留意取餐号，制作完成会在页面提醒～': 'Watch your pickup number. This page will show when your order is ready.' },
  cancelReason: { '用户取消': 'Cancelled by customer', '超时未支付，已自动取消': 'Automatically cancelled after the payment deadline' },
  description: { '新用户首次登录自动发放': 'Issued automatically on first sign-in', '全场饮品可用': 'Valid on all drinks', '全场可用，最高优惠 10 元': 'Valid storewide, up to ¥10 off' },
};

function lookup(table, value) {
  return Object.prototype.hasOwnProperty.call(table, value) ? table[value] : value;
}
function field(record, key, lang = getLanguage()) {
  const zh = record && record[key];
  const en = record && record[`${key}En`];
  const translated = typeof en === 'string' && en.trim() ? en : '';
  if (lang !== 'en') return zh || translated || '';
  if (translated || !zh) return translated;
  if (key === 'spec') return zh.split(' / ').map((part) => lookup(SPEC, part)).join(' / ');
  return DEFAULT_FIELDS[key] ? lookup(DEFAULT_FIELDS[key], zh) : zh;
}

const ERRORS = {
  '请先登录': 'Please sign in.', '登录已失效，请重新登录': 'Your session has expired. Sign in again.', '服务器内部错误': 'Service unavailable. Please try again.',
  '服务暂时不可用，请重试': 'Service unavailable. Please try again.', '无法连接服务，请检查网络后重试': 'Cannot connect. Check your connection and try again.',
  '订单不存在': 'Order not found.', '订单已支付或已关闭': 'This order has been paid or closed.', '模拟支付未开启': 'Simulated payment is disabled.',
  '支付未配置，请联系店员': 'Payment is unavailable. Contact the staff.', '不支持的支付方式': 'Unsupported payment method.',
  '优惠券不可领取': 'This coupon is unavailable.', '活动尚未开始': 'This promotion has not started.', '优惠券已过期': 'This coupon has expired.',
  '优惠券已经被领完啦': 'All coupons have been claimed.', '已经领过这张券了': 'You have already claimed this coupon.', '兑换码无效': 'Invalid redemption code.',
  '门店休息中，暂不接单': 'The store is closed for orders.', '订单提交编号无效': 'Invalid submission ID.',
  '价格、商品或优惠已更新，请重新核对': 'Items, prices or discounts have changed. Review your order again.', '所选优惠券不可用': 'This coupon cannot be used.',
  '订单金额必须大于 0': 'The total must be greater than zero.', '优惠券状态已变化，请重试': 'Coupon status changed. Please try again.',
  '当前订单状态不可取消': 'This order can no longer be cancelled.', '购物车是空的': 'Your cart is empty.', '单笔订单商品过多': 'Too many items in one order.',
  '商品数量不正确': 'Invalid item quantity.', '有商品已下架，请刷新菜单': 'An item is no longer available. Refresh the menu.', '商品规格格式不正确': 'Invalid item options.',
  '付款码格式不正确': 'Invalid payment QR code', '无法打开付款码图片': 'Cannot open the payment QR code', '暂时无法打开收银台': 'Cannot open payment right now.',
};
function errorText(error, fallback) {
  const message = error && error.message;
  if (!message) return fallback;
  if (getLanguage() !== 'en') return message;
  return lookup(ERRORS, message)
    .replace(/^「(.+)」已售罄$/, '$1 is sold out.')
    .replace(/^「(.+)」的规格已更新，请移除后重新选择$/, 'Options for $1 changed. Remove it and select it again.')
    .replace(/^「(.+)」的规格「(.+)」已失效，请重新选择$/, 'The $2 option for $1 is unavailable. Select another.')
    .replace(/^「(.+)」的(.+)只能选一项$/, 'Select only one $2 option for $1.')
    .replace(/^请选择「(.+)」的(.+)$/, 'Select a $2 option for $1.');
}

function localizedShop(raw) {
  const shop = shopView(raw);
  const lang = getLanguage();
  const view = { ...shop, displayName: field(shop, 'name'), slogan: field(shop, 'slogan'), notice: field(shop, 'notice'), address: field(shop, 'address'), businessHours: field(shop, 'businessHours') };
  if (lang === 'zh') return view;
  return {
    ...view, status: shop.isOpen ? 'Open' : 'Closed for orders',
    reason: lookup({ '门店已暂停接单': 'The store has paused orders.', '当前不在营业时段': 'Outside ordering hours.' }, shop.reason),
    modeText: shop.modeText ? 'Taking orders during business hours' : '',
    nextText: shop.nextText.replace(/^本次接单至 /, 'Taking orders until ').replace(/^下次接单 /, 'Next opening: ').replace(/(\d+)月(\d+)日/, '$1/$2'),
  };
}

module.exports = { getLanguage, setLanguage, updateTabBar, syncPage, t, field, errorText, localizedShop };
