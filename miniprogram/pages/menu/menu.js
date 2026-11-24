Page({
  data: {
    categories: [
      { id: 1, name: '美式类', icon: 'americano' },
      { id: 2, name: '果味美式', icon: 'fruit' },
      { id: 3, name: '拿铁类', icon: 'latte' },
      { id: 4, name: '无咖啡夜类', icon: 'nocoffee' }
    ],
    currentCategory: 1,
    menu: [],
    loading: true,
    scrollTop: 0
  },

  onLoad() {
    this.loadMenu();
  },

  loadMenu() {
    wx.request({
      url: `${getApp().globalData.apiBase}/menu/items`,
      success: (res) => {
        if (res.data.code === 0) {
          this.setData({ menu: res.data.data, loading: false });
        }
      },
      fail: () => {
        wx.showToast({ title: '加载菜单失败', icon: 'error' });
        this.setData({ loading: false });
      }
    });
  },

  selectCategory(e) {
    const categoryId = e.currentTarget.dataset.id;
    this.setData({ currentCategory: categoryId });
  },

  addToCart(e) {
    const item = e.currentTarget.dataset.item;
    const cart = wx.getStorageSync('cart') || [];
    const existItem = cart.find(c => c.id === item.id);

    if (existItem) {
      existItem.quantity += 1;
    } else {
      cart.push({ ...item, quantity: 1 });
    }

    wx.setStorageSync('cart', cart);
    wx.showToast({ title: '已添加到购物车', icon: 'success', duration: 1000 });
  },

  viewDetail(e) {
    const item = e.currentTarget.dataset.item;
    wx.navigateTo({
      url: `/pages/itemDetail/itemDetail?id=${item.id}`
    });
  },

  get filteredMenu() {
    return this.data.menu.filter(item => item.categoryId === this.data.currentCategory);
  }
});
