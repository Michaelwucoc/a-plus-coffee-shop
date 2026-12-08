const zh = {
  title: '饮品菜单', nav: '店内点单', language: 'English', open: '营业中', closed: '暂停接单', unknown: '营业状态暂不可用', retry: '刷新',
  loading: '正在加载菜单…', failed: '菜单加载失败', empty: '暂无饮品', search: '搜索饮品', clear: '清除', results: '搜索结果', noMatches: '没有找到相关饮品', back: '返回分类',
  soldOut: '已售罄', choose: '选规格', add: '加入', close: '关闭', confirm: '加入购物袋', requiredMulti: '至少选一项', multi: '可多选', single: '单选', optional: '可选',
  bag: '购物袋', clearBag: '清空', clearTitle: '清空购物袋？', clearConfirm: '清空', cancel: '取消', checkout: '去结算', total: '合计', added: '已加入购物袋',
  decrease: '减少一份', increase: '增加一份', unavailable: '暂不可加购', addFailed: '未能加入购物袋', limitLine: '同一规格最多可加购 99 份', limitCart: '单笔订单最多可选 50 种商品规格',
};
const en = {
  title: 'Drinks menu', nav: 'Order in store', language: '中文', open: 'Open', closed: 'Orders paused', unknown: 'Store status unavailable', retry: 'Refresh',
  loading: 'Loading menu…', failed: 'Couldn\'t load the menu', empty: 'No drinks available yet', search: 'Search drinks', clear: 'Clear', results: 'Search results', noMatches: 'No matching drinks', back: 'Back to menu',
  soldOut: 'Sold out', choose: 'Options', add: 'Add', close: 'Close', confirm: 'Add to bag', requiredMulti: 'Choose at least one', multi: 'Choose any', single: 'Choose one', optional: 'Optional',
  bag: 'Your bag', clearBag: 'Clear', clearTitle: 'Clear your bag?', clearConfirm: 'Clear', cancel: 'Cancel', checkout: 'Checkout', total: 'Total', added: 'Added to bag',
  decrease: 'Remove one', increase: 'Add one', unavailable: 'Unavailable', addFailed: 'Couldn\'t add to bag', limitLine: 'Limit: 99 per drink option', limitCart: 'Limit: 50 drink options per order',
};

// Display labels only. Order payloads always use the merchant\'s original option keys.
const translations = {
  '温度': 'Temperature', '冰': 'Iced', '热': 'Hot', '甜度': 'Sweetness', '标准糖': 'Regular sugar', '少糖': 'Less sugar', '不另外加糖': 'No added sugar',
  '加料': 'Extras', '加一份浓缩': 'Extra espresso shot', '风味': 'Flavour', '香草': 'Vanilla', '榛果': 'Hazelnut', '摩卡': 'Mocha', '焦糖': 'Caramel',
  '经典意式浓缩兑水，干净回甘': 'Espresso and water with a clean finish.', '浓缩撞上气泡水，清爽解腻': 'Espresso topped with sparkling water.', '一份意式浓缩，可单点': 'A single shot of espresso.',
  '椰青水的清甜托住咖啡的苦': 'Fresh coconut water softens the espresso.', '油柑先涩后甘，气泡加持': 'Sparkling Indian gooseberry with a tart, sweet finish.', '葡萄果香与气泡的夏日组合': 'Grape and sparkling water over espresso.',
  '鲜橙酸甜，提神又开胃': 'Sweet-tart orange with espresso.', '苹果汁鲜萃，果味明亮': 'Bright apple juice with cold-brew coffee.', '茉莉花香 × 苹果清甜': 'Floral jasmine with sweet apple.',
  '浓缩与鲜奶的经典比例': 'Espresso balanced with fresh milk.', '可选香草或榛果风味糖浆': 'With vanilla or hazelnut syrup.', '可选摩卡或焦糖风味': 'Choose mocha or caramel.',
  '燕麦奶替代牛奶，谷物香更浓': 'Oat milk adds a toasted grain note.', '生椰乳的绵密椰香': 'Espresso with creamy coconut milk.', '口感丝滑如绒': 'A smooth, velvety latte.',
  '宇治风味抹茶 × 鲜奶': 'Uji-style matcha with fresh milk.', '浓郁可可，冷热皆宜': 'Rich cocoa, served hot or iced.', '苹果汁与鲜奶的温柔相遇': 'Apple juice with fresh milk.',
  '招牌': 'Signature', '人气': 'Popular', '新品': 'New', '无奶 · 纯粹咖啡风味': 'Black coffee, no milk', '仅冰饮 · 无热款': 'Served iced', '浓缩 × 鲜奶': 'Espresso with fresh milk', '不含咖啡因': 'Caffeine-free',
};
function english(value) { return Object.prototype.hasOwnProperty.call(translations, value) ? translations[value] : value; }
function names(item, lang) {
  return lang === 'en' && item.nameEn ? { label: item.nameEn, subtitle: item.name } : { label: item.name, subtitle: item.nameEn || '' };
}
module.exports = { copy: { zh, en }, english, names };
