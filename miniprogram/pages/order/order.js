Page({
  data: {
    orders: [],
    activeTab: 'all',
    loading: false
  },

  onLoad() {
    this.loadOrders();
  },

  onShow() {
    this.loadOrders();
  },

  loadOrders(status = 'all') {
    this.setData({ loading: true });

    const statusParam = status === 'all' ? '' : `?status=${status}`;

    wx.request({
      url: `${getApp().globalData.apiBase}/orders${statusParam}`,
      header: {
        'Authorization': `Bearer ${wx.getStorageSync('token')}`
      },
      success: (res) => {
        this.setData({ loading: false });
        if (res.data.code === 0) {
          this.setData({ orders: res.data.data });
        }
      },
      fail: () => {
        this.setData({ loading: false });
      }
    });
  },

  changeTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ activeTab: tab });
    this.loadOrders(tab);
  },

  viewOrder(e) {
    const orderId = e.currentTarget.dataset.order.id;
    wx.navigateTo({
      url: `/pages/orderDetail/orderDetail?orderId=${orderId}`
    });
  }
});
