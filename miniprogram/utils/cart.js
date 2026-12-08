const { money } = require('./api');

const STORAGE_KEY = 'aplus.cart.v1';

function loadCart() {
  const value = wx.getStorageSync(STORAGE_KEY);
  return Array.isArray(value) ? value : [];
}

function saveCart(cart) {
  wx.setStorageSync(STORAGE_KEY, cart);
  return cart;
}

function lineKey(productId, options) {
  const choices = Object.keys(options).sort().map((name) => [name, options[name].slice().sort()]);
  return JSON.stringify([productId, choices]);
}

function addLine(product, options, unitPrice, spec, specEn = '') {
  const cart = loadCart();
  const key = lineKey(product.id, options);
  const existing = cart.find((line) => line.key === key);
  if (existing && existing.qty >= 99) throw new Error('同一规格最多可加购 99 份');
  if (!existing && cart.length >= 50) throw new Error('单笔订单最多可选 50 种商品规格');
  const line = { key, productId: product.id, options, name: product.name, nameEn: product.nameEn, image: product.image || '', qty: existing ? existing.qty + 1 : 1, unitPrice, spec, specEn };
  return saveCart(existing ? cart.map((item) => item.key === key ? line : item) : cart.concat(line));
}

function removeOrderedItems(ordered) {
  const quantities = new Map(ordered.map(({ key, qty }) => [key, qty]));
  return saveCart(loadCart().map((line) => ({
    ...line,
    qty: line.qty - (quantities.get(line.key) || 0),
  })).filter((line) => line.qty > 0));
}

function cartPayload(cart) {
  return cart.map(({ productId, qty, options }) => ({ productId, qty, options }));
}

function summary(cart) {
  return {
    count: cart.reduce((total, line) => total + line.qty, 0),
    amount: money(cart.reduce((total, line) => total + line.qty * line.unitPrice, 0)),
  };
}

module.exports = { loadCart, saveCart, addLine, removeOrderedItems, cartPayload, summary };
