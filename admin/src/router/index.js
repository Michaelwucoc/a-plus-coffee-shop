import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '../views/Dashboard.vue'
import MenuManage from '../views/MenuManage.vue'
import OrderManage from '../views/OrderManage.vue'
import CouponManage from '../views/CouponManage.vue'
import UserManage from '../views/UserManage.vue'
import Login from '../views/Login.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/',
    name: 'Dashboard',
    component: Dashboard,
    meta: { requiresAuth: true }
  },
  {
    path: '/menu',
    name: 'MenuManage',
    component: MenuManage,
    meta: { requiresAuth: true }
  },
  {
    path: '/orders',
    name: 'OrderManage',
    component: OrderManage,
    meta: { requiresAuth: true }
  },
  {
    path: '/coupons',
    name: 'CouponManage',
    component: CouponManage,
    meta: { requiresAuth: true }
  },
  {
    path: '/users',
    name: 'UserManage',
    component: UserManage,
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('adminToken')

  if (to.meta.requiresAuth && !token) {
    next('/login')
  } else if (to.path === '/login' && token) {
    next('/')
  } else {
    next()
  }
})

export default router
