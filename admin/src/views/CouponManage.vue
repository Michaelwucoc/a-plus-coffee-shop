<template>
  <div class="coupon-manage">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>优惠券管理</span>
          <el-button type="primary" @click="showAddDialog">创建优惠券</el-button>
        </div>
      </template>

      <el-table :data="coupons" stripe v-loading="loading">
        <el-table-column prop="name" label="优惠券名称" width="150" />
        <el-table-column prop="discount" label="折扣金额" width="120">
          <template #default="{ row }">¥{{ row.discount }}</template>
        </el-table-column>
        <el-table-column prop="minAmount" label="最低消费" width="120">
          <template #default="{ row }">¥{{ row.minAmount }}</template>
        </el-table-column>
        <el-table-column prop="currentUsageCount" label="已使用" width="100">
          <template #default="{ row }">
            {{ row.currentUsageCount }} / {{ row.maxUsageCount }}
          </template>
        </el-table-column>
        <el-table-column prop="expireDate" label="有效期至" width="150">
          <template #default="{ row }">{{ formatDate(row.expireDate) }}</template>
        </el-table-column>
        <el-table-column prop="active" label="状态" width="100">
          <template #default="{ row }">
            <el-switch v-model="row.active" @change="updateCoupon(row)" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button link type="primary" @click="editCoupon(row)">编辑</el-button>
            <el-button link type="danger" @click="deleteCoupon(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 添加/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑优惠券' : '创建优惠券'">
      <el-form :model="formData" label-width="100px">
        <el-form-item label="优惠券名称">
          <el-input v-model="formData.name" />
        </el-form-item>
        <el-form-item label="折扣金额">
          <el-input-number v-model="formData.discount" :precision="2" />
        </el-form-item>
        <el-form-item label="最低消费">
          <el-input-number v-model="formData.minAmount" :precision="2" />
        </el-form-item>
        <el-form-item label="最大使用数">
          <el-input-number v-model="formData.maxUsageCount" />
        </el-form-item>
        <el-form-item label="有效期至">
          <el-date-picker v-model="formData.expireDate" type="datetime" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="formData.description" type="textarea" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveCoupon">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'

const coupons = ref([])
const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const formData = ref({
  name: '',
  discount: 0,
  minAmount: 0,
  maxUsageCount: 100,
  expireDate: null,
  description: ''
})

onMounted(() => {
  loadCoupons()
})

const loadCoupons = async () => {
  loading.value = true
  try {
    const response = await axios.get('/api/admin/coupons')
    coupons.value = response.data.data
  } catch (error) {
    ElMessage.error('加载优惠券失败')
  } finally {
    loading.value = false
  }
}

const showAddDialog = () => {
  isEdit.value = false
  formData.value = {
    name: '',
    discount: 0,
    minAmount: 0,
    maxUsageCount: 100,
    expireDate: null,
    description: ''
  }
  dialogVisible.value = true
}

const editCoupon = (coupon) => {
  isEdit.value = true
  formData.value = { ...coupon }
  dialogVisible.value = true
}

const saveCoupon = async () => {
  try {
    if (isEdit.value) {
      await axios.put(`/api/admin/coupons/${formData.value._id}`, formData.value)
      ElMessage.success('更新成功')
    } else {
      await axios.post('/api/admin/coupons', formData.value)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadCoupons()
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

const updateCoupon = async (coupon) => {
  try {
    await axios.put(`/api/admin/coupons/${coupon._id}`, coupon)
    ElMessage.success('已更新')
  } catch (error) {
    ElMessage.error('更新失败')
    loadCoupons()
  }
}

const deleteCoupon = (coupon) => {
  ElMessageBox.confirm(
    '确定要删除这个优惠券吗？',
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await axios.delete(`/api/admin/coupons/${coupon._id}`)
      ElMessage.success('删除成功')
      loadCoupons()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

const formatDate = (date) => {
  return new Date(date).toLocaleString('zh-CN')
}
</script>

<style scoped>
.coupon-manage {
  padding: 20px;
}
</style>
