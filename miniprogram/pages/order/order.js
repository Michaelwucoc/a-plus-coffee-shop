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
          // 预格式化订单数据
          const formattedOrders = res.data.data.map(order => ({
            ...order,
            totalAmountFormatted: order.totalAmount.toFixed(2),
            createdAtFormatted: new Date(order.createdAt).toLocaleString('zh-CN').split('/').join('-'),
            statusText: this.getStatusText(order.status)
          }));
          this.setData({ orders: formattedOrders });
        }
      },
      fail: () => {
        this.setData({ loading: false });
        wx.showToast({ title: '加载订单失败', icon: 'error' });
      }
    });
  },

  changeTab(e) {
    const status = e.currentTarget.dataset.status;
    this.setData({ activeTab: status });
    this.loadOrders(status);
  },

  viewOrder(e) {
    const order = e.currentTarget.dataset.order;
    wx.navigateTo({
      url: `/pages/orderDetail/orderDetail?orderId=${order._id}`
    });
  },

  goToMenu() {
    wx.switchTab({
      url: '/pages/menu/menu'
    });
  },

  getStatusText(status) {
    const statusMap = {
      'pending': '待支付',
      'paid': '待制作',
      'making': '制作中',
      'ready': '待取餐',
      'completed': '已完成',
      'cancelled': '已取消'
    };
    return statusMap[status] || status;
  },

  formatDate(date) {
    return new Date(date).toLocaleString('zh-CN').split('/').join('-');
  }
});
