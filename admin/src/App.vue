<template>
  <div class="app">
    <el-container>
      <el-aside width="200px" class="sidebar">
        <div class="logo">APlus Café</div>
        <el-menu :default-active="$route.path" router class="menu">
          <el-menu-item index="/">
            <span>仪表板</span>
          </el-menu-item>
          <el-menu-item index="/menu">
            <span>菜单管理</span>
          </el-menu-item>
          <el-menu-item index="/orders">
            <span>订单管理</span>
          </el-menu-item>
          <el-menu-item index="/coupons">
            <span>优惠券管理</span>
          </el-menu-item>
          <el-menu-item index="/users">
            <span>用户管理</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <el-container>
        <el-header class="header">
          <div class="header-right">
            <el-button @click="logout" type="danger" text>退出登录</el-button>
          </div>
        </el-header>

        <el-main class="main-content">
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()

const logout = () => {
  localStorage.removeItem('adminToken')
  ElMessage.success('已退出登录')
  router.push('/login')
}
</script>

<style scoped>
.app {
  height: 100vh;
  display: flex;
}

.sidebar {
  background-color: #001529;
  color: white;
  padding-top: 20px;
}

.logo {
  padding: 20px;
  font-size: 20px;
  font-weight: bold;
  text-align: center;
  color: white;
  border-bottom: 1px solid #333;
  margin-bottom: 20px;
}

.menu {
  border-right: none;
}

.header {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  border-bottom: 1px solid #eee;
}

.header-right {
  padding-right: 20px;
}

.main-content {
  background-color: #f5f7fa;
  overflow: auto;
}
</style>
