Page({
  data: {
    order: null,
    pickupCode: '',
    orderStatus: '',
    statusText: '',
    countdown: 0
  },

  onLoad(options) {
    const { orderId } = options;
    this.loadOrderDetail(orderId);
  },

  loadOrderDetail(orderId) {
    wx.showLoading({ title: '加载中...' });

    wx.request({
      url: `${getApp().globalData.apiBase}/orders/${orderId}`,
      header: {
        'Authorization': `Bearer ${wx.getStorageSync('token')}`
      },
      success: (res) => {
        wx.hideLoading();
        if (res.data.code === 0) {
          const order = res.data.data;
          const orderItems = order.items.map(item => ({
            ...item,
            itemTotal: (item.price * item.quantity).toFixed(2)
          }));

          this.setData({
            order,
            orderItems,
            pickupCode: order.pickupCode,
            orderStatus: order.status,
            subtotalFormatted: order.subtotal.toFixed(2),
            discountAmountFormatted: order.discountAmount.toFixed(2),
            deliveryFeeFormatted: order.deliveryFee.toFixed(2),
            totalAmountFormatted: order.totalAmount.toFixed(2)
          });

          // 更新状态文本
          this.updateStatusText(order.status);
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '加载失败', icon: 'error' });
      }
    });
  },

  updateStatusText(status) {
    const statusMap = {
      'pending': '待支付',
      'paid': '待制作',
      'making': '制作中',
      'ready': '待取餐',
      'completed': '已完成',
      'cancelled': '已取消'
    };
    this.setData({ statusText: statusMap[status] || '未知' });
  },

  copyPickupCode() {
    wx.setClipboardData({
      data: this.data.pickupCode,
      success: () => {
        wx.showToast({
          title: '已复制取餐码',
          icon: 'success',
          duration: 1000
        });
      }
    });
  },

  shareOrder() {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  },

  confirmReceived() {
    wx.showModal({
      title: '确认已取餐',
      content: '确认您已取到所有饮品？',
      success: (res) => {
        if (res.confirm) {
          this.updateOrderStatus('completed');
        }
      }
    });
  },

  updateOrderStatus(newStatus) {
    wx.request({
      url: `${getApp().globalData.apiBase}/orders/${this.data.order.id}/status`,
      method: 'PUT',
      header: {
        'Authorization': `Bearer ${wx.getStorageSync('token')}`
      },
      data: { status: newStatus },
      success: (res) => {
        if (res.data.code === 0) {
          wx.showToast({ title: '已更新', icon: 'success' });
          this.setData({ orderStatus: newStatus });
          this.updateStatusText(newStatus);
        }
      }
    });
  }
});
