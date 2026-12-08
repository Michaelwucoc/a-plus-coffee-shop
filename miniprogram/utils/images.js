const { API_BASE } = require('../config');

// Photos that failed to load in this session (never uploaded, deleted, or unreachable).
// Every page then shows the item without a photo, so menu, bag, checkout and order agree.
const broken = new Set();

/** Absolute URL for a product photo, or '' when there is no usable photo. */
function productImage(path) {
  if (typeof path !== 'string' || !path.trim()) return '';
  const url = /^\/uploads\//.test(path) ? API_BASE.replace(/\/api\/?$/, '') + path : path;
  return /^(https?:)?\/\//.test(url) && !broken.has(url) ? url : '';
}

function markBroken(url) {
  if (url) broken.add(url);
}

module.exports = { productImage, markBroken };
