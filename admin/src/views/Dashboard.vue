<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card">
          <template #header>
            <div class="card-header">
              <span>今日订单</span>
            </div>
          </template>
          <div class="stat-value">{{ stats.todayOrders }}</div>
          <div class="stat-label">笔</div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card">
          <template #header>
            <div class="card-header">
              <span>今日销额</span>
            </div>
          </template>
          <div class="stat-value">¥{{ stats.todaySales }}</div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card">
          <template #header>
            <div class="card-header">
              <span>用户总数</span>
            </div>
          </template>
          <div class="stat-value">{{ stats.totalUsers }}</div>
          <div class="stat-label">人</div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card">
          <template #header>
            <div class="card-header">
              <span>菜单数量</span>
            </div>
          </template>
          <div class="stat-value">{{ stats.menuItems }}</div>
          <div class="stat-label">项</div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="mt-20">
      <template #header>
        <div class="card-header">
          <span>最近订单</span>
        </div>
      </template>

      <el-table :data="recentOrders" stripe>
        <el-table-column prop="orderNo" label="订单号" width="150" />
        <el-table-column prop="recipientName" label="用户" width="100" />
        <el-table-column prop="totalAmount" label="金额" width="100">
          <template #default="{ row }">¥{{ row.totalAmount }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="时间" width="180">
          <template #default="{ row }">{{ formatDate(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button link type="primary" @click="viewOrder(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const stats = ref({
  todayOrders: 0,
  todaySales: 0,
  totalUsers: 0,
  menuItems: 0
})

const recentOrders = ref([])

onMounted(() => {
  loadStats()
  loadRecentOrders()
})

const loadStats = async () => {
  try {
    const response = await axios.get('/api/admin/stats')
    stats.value = response.data.data
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

const loadRecentOrders = async () => {
  try {
    const response = await axios.get('/api/admin/orders?limit=5')
    recentOrders.value = response.data.data
  } catch (error) {
    console.error('加载订单列表失败:', error)
  }
}

const getStatusType = (status) => {
  const typeMap = {
    'pending': '',
    'paid': 'success',
    'making': 'warning',
    'ready': 'success',
    'completed': 'info',
    'cancelled': 'danger'
  }
  return typeMap[status] || ''
}

const getStatusText = (status) => {
  const textMap = {
    'pending': '待支付',
    'paid': '待制作',
    'making': '制作中',
    'ready': '待取餐',
    'completed': '已完成',
    'cancelled': '已取消'
  }
  return textMap[status] || status
}

const formatDate = (date) => {
  return new Date(date).toLocaleString('zh-CN')
}

const viewOrder = (order) => {
  console.log('查看订单:', order)
}
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

.stat-card {
  text-align: center;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  margin: 20px 0 10px 0;
}

.stat-label {
  font-size: 14px;
  color: #999;
}

.mt-20 {
  margin-top: 20px;
}
</style>
