// Tab pages cannot receive query parameters, so the home page leaves the drink or
// category to show here and the menu takes it once on its next show.
let pending = null;

function focusMenu(target) { pending = target && (target.categoryId || target.productId) ? { ...target } : null; }
function takeMenuFocus() { const target = pending; pending = null; return target; }

module.exports = { focusMenu, takeMenuFocus };
