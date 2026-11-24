Page({
  data: {
    cartItems: [],
    subtotal: 0,
    couponDiscount: 0,
    total: 0,
    selectedCoupon: null
  },

  onLoad() {
    this.loadCart();
  },

  onShow() {
    this.loadCart();
  },

  loadCart() {
    const cart = wx.getStorageSync('cart') || [];
    const selectedCoupon = wx.getStorageSync('selectedCoupon');

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const couponDiscount = selectedCoupon ? selectedCoupon.discount : 0;
    const total = Math.max(0, subtotal - couponDiscount);

    // 预格式化价格显示
    const cartItemsFormatted = cart.map(item => ({
      ...item,
      itemTotal: (item.price * item.quantity).toFixed(2)
    }));

    this.setData({
      cartItems: cartItemsFormatted,
      subtotal: subtotal.toFixed(2),
      couponDiscount: couponDiscount.toFixed(2),
      total: total.toFixed(2),
      selectedCoupon
    });
  },

  increaseQty(e) {
    const itemId = e.currentTarget.dataset.id;
    const cart = this.data.cartItems;
    const item = cart.find(c => c.id === itemId);
    if (item) {
      item.quantity += 1;
      wx.setStorageSync('cart', cart);
      this.loadCart();
    }
  },

  decreaseQty(e) {
    const itemId = e.currentTarget.dataset.id;
    const cart = this.data.cartItems;
    const item = cart.find(c => c.id === itemId);
    if (item && item.quantity > 1) {
      item.quantity -= 1;
      wx.setStorageSync('cart', cart);
      this.loadCart();
    }
  },

  removeItem(e) {
    const itemId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个商品吗？',
      success: (res) => {
        if (res.confirm) {
          const cart = this.data.cartItems.filter(c => c.id !== itemId);
          wx.setStorageSync('cart', cart);
          this.loadCart();
        }
      }
    });
  },

  selectCoupon() {
    wx.navigateTo({
      url: '/pages/coupon/coupon?source=cart'
    });
  },

  continueShopping() {
    wx.switchTab({
      url: '/pages/menu/menu'
    });
  },

  checkout() {
    if (this.data.cartItems.length === 0) {
      wx.showToast({ title: '购物车为空', icon: 'error' });
      return;
    }

    wx.navigateTo({
      url: '/pages/order/order'
    });
  }
});
