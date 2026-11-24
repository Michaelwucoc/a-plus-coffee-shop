<template>
  <div class="order-manage">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>订单管理</span>
          <el-button type="primary" @click="refreshOrders">刷新</el-button>
        </div>
      </template>

      <el-table :data="orders" stripe v-loading="loading">
        <el-table-column prop="orderNo" label="订单号" width="150" />
        <el-table-column prop="recipientName" label="用户" width="100" />
        <el-table-column prop="totalAmount" label="金额" width="100">
          <template #default="{ row }">¥{{ row.totalAmount }}</template>
        </el-table-column>
        <el-table-column prop="pickupCode" label="取餐码" width="100" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="{ row }">
            <el-select
              v-model="row.status"
              @change="updateOrderStatus(row)"
              size="small"
            >
              <el-option label="待支付" value="pending" />
              <el-option label="待制作" value="paid" />
              <el-option label="制作中" value="making" />
              <el-option label="待取餐" value="ready" />
              <el-option label="已完成" value="completed" />
              <el-option label="已取消" value="cancelled" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="下单时间" width="180">
          <template #default="{ row }">{{ formatDate(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button link type="primary" @click="viewOrder(row)">详情</el-button>
            <el-button
              link
              type="danger"
              @click="deleteOrder(row)"
              v-if="row.status === 'pending'"
            >
              取消
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        style="text-align: center; margin-top: 20px"
        @change="loadOrders"
      />
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'

const orders = ref([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)

onMounted(() => {
  loadOrders()
})

const loadOrders = async () => {
  loading.value = true
  try {
    const response = await axios.get('/api/admin/orders', {
      params: {
        page: currentPage.value,
        limit: pageSize.value
      }
    })
    orders.value = response.data.data.orders
    total.value = response.data.data.total
  } catch (error) {
    ElMessage.error('加载订单失败')
  } finally {
    loading.value = false
  }
}

const updateOrderStatus = async (order) => {
  try {
    await axios.put(`/api/admin/orders/${order._id}/status`, {
      status: order.status
    })
    ElMessage.success('状态已更新')
  } catch (error) {
    ElMessage.error('更新失败')
    loadOrders()
  }
}

const viewOrder = (order) => {
  console.log('查看订单:', order)
}

const deleteOrder = (order) => {
  ElMessageBox.confirm(
    '确定要取消这个订单吗？',
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await axios.delete(`/api/admin/orders/${order._id}`)
      ElMessage.success('订单已取消')
      loadOrders()
    } catch (error) {
      ElMessage.error('取消失败')
    }
  })
}

const formatDate = (date) => {
  return new Date(date).toLocaleString('zh-CN')
}

const refreshOrders = () => {
  loadOrders()
}
</script>

<style scoped>
.order-manage {
  padding: 20px;
}
</style>
