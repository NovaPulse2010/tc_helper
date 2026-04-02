<template>
 <div class="home_conent_title flex-x-between">
       <NavBar title="购票记录">
        <img
          class="nav_left"
          src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
          alt=""
        />        
      </NavBar>
    </div>
    <div class="buyRecord-plan common_new_bg">     

      <!-- 顶部标签栏 // 2待出票 3待开奖 1已中 4未中 -->
      <div class="tab-bar">
        <button
          v-for="tab in [
            { name: '待出票', val: '2' },
            { name: '待开奖', val: '3' },
            { name: '已中奖', val: '1' },
            { name: '未中奖', val: '4' }
          ]"
          :key="tab.val"
          :class="['tab-button', { active: type === tab.val }]"
          @click="handleTypeChange(tab.val)"
        >
          {{ tab.name }}
        </button>
      </div>

      <div class="choose">
        <!-- 筛选彩种 -->
        <div class="filter-item">
          <van-dropdown-menu active-color="#DC3223" :overlay="false">
            <van-dropdown-item v-model="lotteryType" 
            @change="handleFilterChange" :options="lotteryTypeOptions" />
          </van-dropdown-menu>
        </div>
        <!-- 日期筛选 -->
        <div class="filter-item filter-item--date">
          <van-dropdown-menu active-color="#DC3223" :overlay="false">
            <van-dropdown-item v-model="dateRange" 
            @change="handleFilterChange" :options="dateRangeOptions" />           
          </van-dropdown-menu>
        </div>
      </div>

      <!-- 方案列表 -->
      <van-list
        v-model:loading="loading"
        loading-text="正在加载数据..."
        :finished="finished"
        finished-text="没有更多了"
        @load="getList"
      >
        <template #loading>
          <div class="no-data" v-if="loading && planList.length === 0">            
            <img class="no-data-img" src="~/assets/h5/404.png" alt="" />
            <span class="no-data-text">正在加载数据...</span>
          </div>
        </template>
        <template #finished>
          <div class="no-data" v-if="planList.length == 0 && !loading">
            <img class="no-data-img" src="~/assets/h5/404.png" alt="" />
            <span class="no-data-text">暂无相关记录</span>
          </div>
        </template>
        
        <div class="plan-item-contain"
            v-for="(item,index) in planList"
            :key="index">
          <div           
            class="plan-item flex-x-between"
            @click="handleClick(item)"
          >
            <div class="plan-left">
              <van-checkbox @click.stop="" v-if="isEdit" v-model="item.selected" />
            </div>
            <div class="plan-center">
              <div class="img-cont">
                <img src="https://file.okayscore.com/icon/UI_icon_home03.png"  alt="icon" v-if="(item as any).tc_type == 22" />
                <img src="https://file.okayscore.com/icon/UI_icon_home04.png"  alt="icon" v-if="(item as any).tc_type == 41 && (item as any).free_pass == '9串1'" />
                <img src="https://file.okayscore.com/icon/UI_icon_home05.png"  alt="icon" v-if="(item as any).tc_type == 41 && (item as any).free_pass == '14串1'" />
              </div>
              <div class="plan-content">
                <div class="flex-col">
                  <span class="plan-type">{{
                  getType(item.tc_type, item.free_pass)
                }}</span>
                
                <span class="plan-time" v-if="type != 2 || item.status == '3' || item.status == '4'">{{ formatTime(item.orderCdt) }}</span> 
                </div>
                
                <img v-if="getStatusLabel(item) === '已兑奖'" src="https://file.okayscore.com/icon/duijiang_yinzhang.svg" alt="">
              </div>
            </div>                 
            <div class="plan-right">
              <span class="plan-plan-no">{{ (item as any).price }}元</span>
              <span class="plan-note" :class="getStatusClass(item)">
                <span :style="{ color: getStatusColor(item) }">
                  {{ getStatusLabel(item) }}
                </span>

                <span class="text-gray" v-if="type === '1'">
                  中奖
                </span>
              </span>
            </div>
          </div>

          <!-- 凭证操作区 -->
          <div class="plan-verify" v-if="shouldShowReceipt(item)">   
            
            <div class="verify-btns">
              <span class="plan-time">
              出票时间：{{ formatDay((item as any).checkoutCdt) }}
            </span>
             
              <span v-if="type === '2' && item.status == '4'" class="plan-status" @click.stop="getPlanstatus((item as any).refund_receipt)">
                退款凭证
              </span>
              <span v-if="type !== '2'" class="plan-status" @click.stop="getPlanstatus((item as any).checkout_receipt)">
                查看凭证
              </span>
            </div>
             <span v-if="item.exchangeButton ==1 && (item.matchStatus) == '1' && String(item.exchangeStatus) == '2'" class="plan-status go-redeem" @click.stop="goExchange(item)">
                去兑奖
              </span>
          </div>
        </div>
      </van-list>

      <!-- 底部操作栏（编辑模式下显示） -->
      <div class="bottom-bar" v-show="isEdit">
        <button @click="selectAll">全选</button>
        <button @click="cancelSelect">取消选择</button>
        <button class="delete-btn" @click="deletePlan">删除</button>
      </div>

      <!-- 查看凭证 -->
       <van-dialog confirmButtonText="确认" confirmButtonColor="#DC3223" v-model:show="plansState.visibale" :show-cancel-button="false">        
        <div class="history_img">
          <img  :src="plansState.planurl" v-if="plansState.planurl" />
          <img  src="~/assets/h5/404.png"  v-else alt=""></img>
        </div>        
      </van-dialog>
    </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import useRequest from '@/composables/useRequest'

// 状态管理
const type = ref('2') // 筛选类型：'2待出票 3待开奖 1已中 4未中
const isEdit = ref(false) // 是否编辑模式
const planList = ref<any[]>([]) // 方案列表
const loading = ref(false)
const finished = ref(false)
const page = ref(1)
const pageSize = ref(10)
const total = ref(0) // 总记录数
const isRequesting = ref(false) // 请求锁
const lotteryType = ref('') // 彩种筛选

const lotteryTypeOptions = [
  { text: '全部彩种', value: '' },
  { text: '竞足', value: '22' },
  { text: '14场/任9场', value: '41' },
]

const dateRange = ref('') // 日期范围筛选
const dateRangeOptions = [
  { text: '全部', value: '' },
  { text: '1天', value: '1' },
  { text: '7天', value: '7' },
  { text: '30天', value: '30' },
]

let requestVersion = 0 // 请求版本号，防止快速切换数据错乱

const router = useRouter()
const route = useRoute()

const plansState = reactive({
  visibale: false,
  planurl: '',
})

const handleClick = (item: any) => {
  router.push(`/buyRecord/${item.operationId}`)
}

const getType = (tcType: number, freePass: string) => {
  if (tcType === 22) return '竞足'
  if (tcType === 41) return freePass === '9串1' ? '任九' : '14场'
  return ''
}

// 状态显示逻辑
const getStatusLabel = (item: any) => {
  const s = String(item.status)
  const ms = String(item.matchStatus)
  const currentTab = String(type.value)

  // 1. 待出票 Tab：只看 item.status
  // 1待指派 2待出票  3已出票  4退款
  if (currentTab === '2') {
    if (s === '1' || s === '2') return '待出票'
    if (s === '3') return '已出票'
    if (s === '4') return '退款'
    return ''
  }

  // 2. 待开奖 Tab：只看 matchStatus 是不是 9
  if (currentTab === '3') {
    return ms === '9' ? '待开奖' : ''
  }

  // 3. 未中奖 Tab：只看 matchStatus 是不是 0
  if (currentTab === '4') {
    return ms === '0' ? '未中奖' : ''
  }

  // 4. 已中奖 Tab：只看 exchangeStatus 是否为 1,2,3,4
  if (currentTab === '1') {
    const es = String(item.exchangeStatus)
    let subStatus = '待兑奖'
    if (es === '1') subStatus = '待兑奖'
    if (es === '2') subStatus = '可兑奖'
    if (es === '3' || es === '4') subStatus = '已兑奖'
    return `${subStatus}`
  }
}

const getStatusClass = (item: any) => {
  const label = getStatusLabel(item)
  if (label.includes('中奖')) return 'status-won'
  if (label === '未中奖') return 'status-lost'
  if (label === '待开奖') return 'status-pending'
  if (label === '待出票') return 'status-waiting'
  return 'status-refunded'
}

// 获取状态颜色
const getStatusColor = (item: any) => {
  const label = getStatusLabel(item)
  if (label === '可兑奖') return '#DC3223'
  if (label === '待兑奖') return '#3FCC6B'
  if (label === '已兑奖') return '#969696'
  return '#969696'
}

const shouldShowReceipt = (item: any) => {
  const label = getStatusLabel(item)
  // 待出票状态下不显示凭证按钮和时间
  return label !== '待出票' && label !== ''
}

const goExchange = (item: any) => {
  router.push('/buyRecord/redeem')
}

// 处理类型切换
const handleTypeChange = (newType: string) => {
  type.value = newType
  localStorage.setItem('BuyrecordTab', type.value)
  resetPagination()
  getList()
}

const handleFilterChange = () => {
  resetPagination()
  getList()
}

const resetPagination = () => {
  planList.value = []
  page.value = 1
  finished.value = false
  total.value = 0
}

const getList = async () => {
  if (finished.value) return

  isRequesting.value = true
  loading.value = true
  const currentVersion = ++requestVersion

  try {
    const params: any = {
      page: page.value,
      size: pageSize.value,
      status: Number(type.value),
      tcType: lotteryType.value || 0,
      day: dateRange.value || 0,
    }

    const { result } = await useRequest.get(
      '/java/tc_plan_operation/list',
      params
    )

    // 如果版本号不匹配，说明用户已经切换了，丢弃这次结果
    if (currentVersion !== requestVersion) return

    total.value = result.total || 0
    const newData = (result.records || []).map((item: any) => ({
      ...item,
      selected: false,
    }))

    if (page.value === 1) {
      planList.value = newData
    } else {
      planList.value.push(...newData)
    }

    if (planList.value.length >= total.value) {
      finished.value = true
    } else {
      page.value++
    }
  } catch (error: any) {
    if (currentVersion !== requestVersion) return
    console.error('获取列表失败：', error)
  } finally {
    if (currentVersion === requestVersion) {
      loading.value = false
      isRequesting.value = false
    }
  }
}

const toggleEdit = () => {
  isEdit.value = !isEdit.value
  if (!isEdit.value) {
    planList.value.forEach((item) => (item.selected = false))
  }
}

const selectAll = () => {
  planList.value.forEach((item) => (item.selected = true))
}

const cancelSelect = () => {
  planList.value.forEach((item) => (item.selected = false))
}

const deletePlan = async () => {
  const selectedIds = planList.value
    .filter((item) => item.selected)
    .map((item) => item.id)
  if (selectedIds.length === 0) return

  try {
    const { status } = await useRequest.get('/java/del-plan', {
      ids: selectedIds,
    })
    if (status === 'success') {
      resetPagination()
      getList()
    }
  } catch (error) {
    console.error('删除失败：', error)
  }
}

const formatTime = (timeString: string) => {
  if (!timeString) return ''
  const date = new Date(timeString)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${month}-${day} ${hours}:${minutes}`
}

const formatDay = (daytime: any) => {
  if (!daytime) return ''
  const date = new Date(daytime)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

const getPlanstatus = (img_url: any) => {
  plansState.planurl = img_url || 'https://file.okayscore.com/h5_help/404.jpg'
  setTimeout(() => {
    plansState.visibale = true
  }, 200)
}

onMounted(() => {
  const getBuyrecordTab = localStorage.getItem('BuyrecordTab')
  const queryStatus = route.query.status as string
  if (getBuyrecordTab) {
    type.value = getBuyrecordTab
  } else if (queryStatus) {
    type.value = queryStatus
    localStorage.setItem('BuyrecordTab', type.value)
  } else {
    type.value = '0'
  }
  getList()
})
</script>

<style scoped lang="less">
.history_img {
  padding: 0.2rem 0.15rem;
  min-height: 300px;
  min-width: 60px;
  img {
    max-height: 50vh;
    width: 100%;
  }
}
// 公共颜色变量
@primary-color: #1c69ff;
@secondary-color: #4886ff;
@danger-color: #f5222d;
@text-primary: #2d2d2d;
@text-secondary: #8f8f8f;
@text-light: #b4b4b4;
@border-color: #e0e0e2;
@bg-gray: #f4f4f4;
@white: #fff;

// 公共字体变量
@font-size-small: 0.12rem;
// 公共间距变量
@gap-small: 0.1rem;
@button-height: 0.3rem;
@bottom-bar-height: 0.64rem;
@edit-btn-width: 0.6rem;

.home_conent_title {
  width: 750px;
  height: 88px;
  font-size: 36px;
  color: #1e1e1e;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-sizing: border-box;
  .title {
    font-size: 0.14rem;
    width: 3rem;
    text-align: center;
  }
  ::deep(.van-nav-bar) {
    background-color: transparent;
  }
  .nav_left {
    width: 0.34rem;
    height: 0.34rem;
    margin-right: 0.06rem;
  }

  :deep(.van-nav-bar) {
    background-color: #fae8e8;
  }
}
// 公共混合样式
.primary-button() {
  border: 1px solid @secondary-color;
  color: @secondary-color;
  border-radius: 4px;
}

.status-label() {
  padding: 2px 6px;
  border-radius: 4px;
  font-size: @font-size-small;
}

.tab-button() {
  font-size: 0.14rem;
  height: @button-height;
  border: none;
  background: transparent;
  color: #585858;
}
.filter-icon {
  width: 0.4rem;
  height: 0.4rem;
}
.buyRecord-plan {
  height: 100vh;
}

.tab-bar {
  display: flex;
  .tab-button {
    flex: 1;
    height: @button-height;
    border: none;
    background: transparent;
    color: #585858;
  }
  button {
    // .tab-button();
  }

  .edit-btn {
    width: @edit-btn-width;
    border-radius: 25px;
    .primary-button();
  }
}
.plan-left {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: @gap-small;
  padding-right: @gap-small;
}
.plan-item {
  .plan-center {
    flex: 1;
    display: flex;
    align-items: center;
    gap: @gap-small;
    .img-cont {
      width: 0.5rem;
      height: 0.5rem;
      border-radius: 50%;
      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }
    .plan-content {
      flex: 1;
      display: flex;
      align-items: center;
      gap: @gap-small;
      img{
        width: 0.6rem;
        height: 0.6rem;
      }
    }
  }
}

.plan-icon {
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 50%;
}

.plan-time {
  font-size: @font-size-small;
  color: @text-light;
  margin-right: @gap-small;
}

.plan-note {
  font-size: 0.12rem;
  // padding: 0 0.02rem;
  // scale: 0.7;
  &.status-red {
    background: #ffc7b8;
    color: #f65e59;
  }
  &.status-black {
    background: #878198;
    color: #332a4d;
  }
  &.status-blue {
    background: #ade0fb;
    color: #006bcf;
  }
  &.status-gray {
    background: #ebebeb;
    padding: 1px 4px;
  }
}

.plan-right {
  min-width: 0.5rem;
  display: flex;
  flex-direction: column;
  align-items: end;
}

.plan-price {
  margin-right: @gap-small;
}

.plan-status {
  .status-label();
}

.red {
  background: @danger-color;
  color: @white;
}

.black {
  background: @text-primary;
  color: @white;
}

.gray {
  background: @bg-gray;
  color: @white;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: @white;
  display: flex;
  border-top: 1px solid @border-color;
  padding: @gap-small;
  justify-content: space-between;
  button {
    .tab-button();
  }

  .delete-btn {
    width: @edit-btn-width;
    background: #3a7dff !important;
    color: @white;
    border-radius: 8px;
  }

  .select-all {
    color: @secondary-color;
  }
}

:deep(.van-dropdown-item__content) {
  position: absolute !important;
  max-height: var(--van-dropdown-menu-content-max-height);
}
</style>