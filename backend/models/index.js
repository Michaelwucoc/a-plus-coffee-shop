const mongoose = require('mongoose');

// 菜单项目架构
const menuItemSchema = new mongoose.Schema({
  categoryId: Number,
  name: String,
  nameEn: String,
  description: String,
  price: Number,
  image: String,
  specs: [String],
  popular: Boolean,
  createdAt: { type: Date, default: Date.now }
});

// 订单架构
const orderSchema = new mongoose.Schema({
  orderNo: String,
  userId: String,
  items: [{
    id: String,
    name: String,
    price: Number,
    quantity: Number
  }],
  subtotal: Number,
  discountAmount: Number,
  couponId: { type: mongoose.Schema.Types.ObjectId, ref: 'Coupon' },
  deliveryType: String, // 'pickup' or 'delivery'
  deliveryFee: Number,
  totalAmount: Number,
  status: String, // 'pending', 'paid', 'making', 'ready', 'completed', 'cancelled'
  pickupCode: String,
  recipientName: String,
  recipientPhone: String,
  address: String,
  remarks: String,
  paymentId: String, // 易支付交易ID
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// 优惠券架构
const couponSchema = new mongoose.Schema({
  name: String,
  discount: Number,
  minAmount: Number,
  maxUsageCount: Number,
  currentUsageCount: Number,
  expireDate: Date,
  description: String,
  code: String,
  active: Boolean,
  createdAt: { type: Date, default: Date.now }
});

// 用户架构
const userSchema = new mongoose.Schema({
  openid: String,
  nickname: String,
  avatar: String,
  phone: String,
  coupons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Coupon' }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = {
  MenuItem: mongoose.model('MenuItem', menuItemSchema),
  Order: mongoose.model('Order', orderSchema),
  Coupon: mongoose.model('Coupon', couponSchema),
  User: mongoose.model('User', userSchema)
};
