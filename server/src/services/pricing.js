/**
 * 商品规格结构（products.options 字段，JSON 数组）：
 * [
 *   { "name": "温度", "multi": false, "required": true,
 *     "items": [ { "name": "冰", "price": 0 }, { "name": "热", "price": 0 } ] },
 *   { "name": "加料", "multi": true, "required": false,
 *     "items": [ { "name": "加一份浓缩", "price": 500 } ] }
 * ]
 * price 单位为分。单选必填组的第一个可用项为默认值。
 */
const { db } = require('../db');
const { fail, parseJSON } = require('../util');

function publicProduct(row) {
  return {
    id: row.id,
    categoryId: row.category_id,
    name: row.name,
    nameEn: row.name_en,
    description: row.description,
    price: row.price,
    image: row.image,
    tags: parseJSON(row.tags, []),
    options: parseJSON(row.options, []),
    status: row.status,
    sort: row.sort,
    featured: Boolean(row.featured),
    sold: row.sold,
  };
}

function normalizeOptions(options) {
  if (!Array.isArray(options)) return [];
  const groups = options
    .filter((g) => g && g.name && Array.isArray(g.items) && g.items.length)
    .map((g) => ({
      name: String(g.name).trim(),
      multi: Boolean(g.multi),
      required: g.multi ? Boolean(g.required) : g.required !== false,
      items: g.items
        .filter((i) => i && i.name)
        .map((i) => ({ name: String(i.name).trim(), price: Math.max(0, Math.round(Number(i.price) || 0)) })),
    }));
  if (groups.some((group) => !group.name || !group.items.length || group.items.some((item) => !item.name))) {
    fail('请填写规格组名称和选项');
  }
  if (new Set(groups.map((group) => group.name)).size !== groups.length) fail('规格组名称不能重复');
  for (const group of groups) {
    if (new Set(group.items.map((item) => item.name)).size !== group.items.length) fail('同一规格组的选项名称不能重复');
  }
  return groups;
}

/**
 * 校验所选规格并计算单价
 * @param {object} product publicProduct
 * @param {Record<string,string[]|string>} selected
 */
function priceLine(product, selected = {}) {
  if (typeof selected !== 'object' || Array.isArray(selected)) fail('商品规格格式不正确');
  if (Object.keys(selected).some((name) => !product.options.some((group) => group.name === name))) {
    fail(`「${product.name}」的规格已更新，请移除后重新选择`, 409);
  }
  let unit = product.price;
  const specParts = [];
  for (const group of product.options) {
    let picked = selected[group.name];
    if (picked == null) picked = [];
    if (!Array.isArray(picked)) picked = [picked];
    picked = [...new Set(picked.map(String))];
    if (!group.multi && picked.length > 1) fail(`「${product.name}」的${group.name}只能选一项`);
    if (group.required && picked.length === 0) fail(`请选择「${product.name}」的${group.name}`);
    for (const name of picked) {
      const item = group.items.find((i) => i.name === name);
      if (!item) fail(`「${product.name}」的规格「${name}」已失效，请重新选择`);
      unit += item.price;
      specParts.push(item.name);
    }
  }
  return { unitPrice: unit, spec: specParts.join(' / ') };
}

/**
 * 根据购物车计算明细
 * @param {{productId:number, qty:number, options:object}[]} cart
 */
function quote(cart) {
  if (!Array.isArray(cart) || cart.length === 0) fail('购物车是空的');
  if (cart.length > 50) fail('单笔订单商品过多');
  const getProduct = db.prepare('SELECT * FROM products WHERE id = ?');
  const lines = [];
  let subtotal = 0;
  for (const raw of cart) {
    const qty = Number.parseInt(raw.qty, 10);
    if (!(qty >= 1 && qty <= 99)) fail('商品数量不正确');
    const row = getProduct.get(Number(raw.productId));
    if (!row || row.status === 'off') fail('有商品已下架，请刷新菜单');
    const product = publicProduct(row);
    if (product.status === 'soldout') fail(`「${product.name}」已售罄`);
    const { unitPrice, spec } = priceLine(product, raw.options || {});
    lines.push({ productId: product.id, name: product.name, image: product.image, spec, unitPrice, qty });
    subtotal += unitPrice * qty;
  }
  return { lines, subtotal };
}

module.exports = { publicProduct, normalizeOptions, priceLine, quote };
