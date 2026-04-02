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

      <!-- 顶部标签栏 // 筛选类型：''-全部，9未开  0黑 1红-->
      <div class="tab-bar">
        <button
          :class="['tab-button', { active: type === '0' }]"
          @click="handleTypeChange('0')"
        >
         全部
        </button>
        <button
          :class="['tab-button', { active: type === '2' }]"
          @click="handleTypeChange('2')"
        >
          待出票
        </button>
        <button
          :class="['tab-button', { active: type === '3' }]"
          @click="handleTypeChange('3')"
        >
          待开奖
        </button>
        <button
          :class="['tab-button', { active: type === '1' }]"
          @click="handleTypeChange('1')"
        >
          已开奖
        </button>
        <!-- <button class="edit-btn tab-button" @click="toggleEdit">
          {{ isEdit ? "取消" : "编辑" }}
        </button> -->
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
          <div class="no-data" v-if="loading">            
            <img class="no-data-img" src="~/assets/h5/404.png" alt="" />
            <span class="no-data-text">正在加载数据...</span>
          </div>
        </template>
        <template #finished>
          <div class="no-data" v-if="planList.length == 0 ">
            <img class="no-data-img" src="~/assets/h5/404.png" alt="" />
            <span class="no-data-text">暂无数据</span>
          </div>
        </template>
        <div class="plan-item-contain"
            v-if="planList.length > 0"
            v-for="(item,index) in planList"
            :key="index">
          <div           
            class="plan-item flex-x-between"
            @click="handleClick(item)"
          >
            <!-- <nuxt-link :to="`/tactical-board/${item.planNo}`" class="plan-link"> -->
            <div class="plan-left">
              <van-checkbox @click.stop="" v-if="isEdit" v-model="item.selected" />
            </div>
            <div class="plan-center">
              <div class="img-cont">
                <img src="https://file.okayscore.com/icon/UI_icon_home03.png"  alt="icon_loading" v-if="(item as any).tc_type == 22" />
                <img src="https://file.okayscore.com/icon/UI_icon_home04.png"  alt="icon_loading" v-if="(item as any).tc_type == 41 && (item as any).free_pass == '9串1'" />
                <img src="https://file.okayscore.com/icon/UI_icon_home05.png"  alt="icon_loading" v-if="(item as any).tc_type == 41 && (item as any).free_pass == '14串1'" />
              </div>
              <div class="plan-content">
                <span class="plan-type">{{
                  getType(item.tc_type, item.free_pass)
                }}</span>
                <span class="plan-time">{{ formatTime(item.planCdt) }}</span>             
                
              </div>
            </div>                 
            <div class="plan-right">
              <span class="plan-plan-no">{{ rmbSymbol((item as any).price || 0) }}元</span>
              <!-- 待出票 -->
              <span      
                v-if="(item as any).status == '2' || (item as any).status == '1'"          
                class="plan-note"
                >{{ getStatusText((item as any).status) }}
              </span>
              <!-- 已退款 -->
              <span      
                v-if="(item as any).status == '4'"          
                class="plan-note"
                :class="{'status-gray': (item as any).status == '4'}"
                >{{ getStatusText((item as any).status) }}
              </span>

              <span         
                v-if="(item as any).status == '3'"          
                class="plan-note"
                :class="{
                  'status-red': (item as any).matchStatus == '1'
                }"
                >{{ getStatusText((item as any).matchStatus, 'matchStatus') }}
              </span>
            </div>
            <!-- </nuxt-link> -->
          </div>
          <!-- 查看凭证单开一行 -->
           <div class="plan-verify" v-if="(item as any).orderCdt && (item as any).status != '2'">   
            <span class="plan-time">出票时间：{{ formatDay((item as any).orderCdt) }}</span>      
            <span class="plan-status" @click.prevent.stop="getPlanstatus((item as any).checkout_receipt)">购买凭证</span>
           </div>
           <!-- 已退票时间--退票凭证 -->
           <div class="plan-verify" v-if="(item as any).refundCdt && (item as any).status == '4'">   
            <span class="plan-time">退票时间：{{ formatDay((item as any).refundCdt) }}</span>      
            <span class="plan-status" @click.prevent.stop="getPlanstatus((item as any).refund_receipt)">退票凭证</span>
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
import useRequest from '@/composables/useRequest';
// 状态管理
const type = ref(""); // 筛选类型：'0-全部，2-待出票，3 待开奖 1已经开奖
const isEdit = ref(false); // 是否编辑模式
const planList = ref([]); // 方案列表
const loading = ref(false);
const finished = ref(false);
const page = ref(1);
const pageSize = ref(10);
const total = ref(0); // 总记录数
const isRequesting = ref(false); // 请求锁
const lotteryType = ref(""); // 彩种筛选
const lotteryTypeOptions = [
  {
    text: "全部彩种",
    value: "",
  },
  {
    text: "竞足",
    value: "22",
  },
  {
    text: "14场胜负/任9场",
    value: "41",
  }
];
const dateRange = ref(""); // 日期范围筛选
const dateRangeOptions = [
  {
    text: "全部",
    value: "",
  },
  {
    text: "1天",
    value: "1",
  },
  {
    text: "7天",
    value: "7",
  },
  {
    text: "30天",
    value: "30",
  }
];
let abortController = null; // 用于取消请求的控制器
// import { useRequest } from "../composables/useRequest";
import { useRouter } from "vue-router";

const router = useRouter();
const route = useRoute();

const plansState = reactive({
  visibale: ref(false),
  planurl:''
});


const onClickLeft = () => {
  router.push("/user");
};
const handleCustomeClick = () => {
  router.push("/online_chat");
};

const handleClick = (item:any) => {
  router.push(`/buyRecord/${item.operationId}`);
};

const getType = (tcType:number, freePass:string) => {
  if (tcType === 22) {
    return "竞足";
  }
  if (tcType === 41 && freePass === "9串1") {    
      return "任九"; 
  }
   if (tcType === 41 && freePass === "14串1") {    
      return "14场"; 
  }

  return "";
};

// 处理类型切换
const handleTypeChange = (newType) => {
  // 取消正在进行的请求
  if (abortController) {
    abortController.abort();
  }

  type.value = newType;
  localStorage.setItem('BuyrecordTab', type.value);
  // 重置分页状态
  resetPagination();
  // 重新获取列表数据
  getList();
};
// 处理筛选条件变化
const handleFilterChange = () => {
  // 取消正在进行的请求
  if (abortController) {
    abortController.abort();
  }

  // 重置分页状态
  resetPagination();
  // 重新获取列表数据
  getList();
};

// 重置分页状态
const resetPagination = () => {
  planList.value = [];
  page.value = 1;
  finished.value = false;
  total.value = 0;
};

// 获取列表
const getList = async () => {
    // 如果正在请求中，则不重复请求
    if (isRequesting.value) {
      return;
    }

    // 如果已经没有更多数据，则不再请求
    if (finished.value) {
      return;
    }

    // 创建新的AbortController
    abortController = new AbortController();
    const signal = abortController.signal;

    isRequesting.value = true;
    loading.value = true;

    try {
      const { result } = await useRequest.get(
        "/java/tc_plan_operation/list",
        {          
          page: page.value,
          size: pageSize.value,
          status: type.value || 2, // 2待出票 3 待开奖 1已开奖【matchStatus 0 /9/1】 4 已退款

          // 订单 1待指派 2待出票  3已出票【待开奖】  4退款【显示退款凭证】
          // 方案 matchStatus  0 1 9
          tcType: lotteryType.value || 0, // 彩种筛选
          day: dateRange.value || 0, // 日期范围筛选
        },      
      );

      // 保存总记录数
      total.value = result.total || 0;

      // 处理返回的数据，为每个项目添加selected属性
      const newData = (result.records || []).map((item) => ({
        ...item,
        selected: false, // 初始化为未选中
      }));

      if (page.value === 1) {
        // 第一页数据，直接替换
        planList.value = newData;
      } else {
        // 分页数据，追加到现有列表
        planList.value = [...planList.value, ...newData];
      }

      // 判断是否还有更多数据
      const currentLoadedCount = planList.value.length;
      if (currentLoadedCount >= total.value) {
        finished.value = true; // 没有更多数据了
      } else {
        page.value++; // 准备加载下一页
      }
    } catch (error) {
      // 忽略取消请求的错误
      if (error.name !== "AbortError") {
        console.error("获取列表失败：", error);
      }
    } finally {
      loading.value = false;
      isRequesting.value = false;
      abortController = null; // 释放控制器
    }
};

// 切换编辑模式
const toggleEdit = () => {
  isEdit.value = !isEdit.value;
  if (!isEdit.value) {
    // 退出编辑模式时清空所有选中状态
    planList.value.forEach((item) => {
      item.selected = false;
    });
  }
};

// 全选
const selectAll = () => {
  planList.value.forEach((item) => {
    item.selected = true;
  });
};

// 取消选择
const cancelSelect = () => {
  planList.value.forEach((item) => {
    item.selected = false;
  });
};

// 删除方案（这里仅做示例，实际需调用删除接口）
const deletePlan = async () => {
  // 获取选中的项目ID
  const selectedIds = planList.value
    .filter((item) => item.selected)
    .map((item) => item.id);
  if (selectedIds.length === 0) return;

  try {
    // 调用删除接口：axios.post('/java/del-plan', { ids: selectedIds.value })
    const { result } = await useRequest.get("/java/del-plan", {
      ids: selectedIds,
    });

    // 模拟删除操作
    planList.value = planList.value.filter(
      (item) => !selectedIds.includes(item.id)
    );

    // 如果删除后列表为空，且还有更多数据，则重新加载
    if (planList.value.length === 0 && !finished.value) {
      resetPagination();
      getList();
    }
  } catch (error) {
    console.error("删除失败：", error);
  }
};

// 格式化时间 yy--mm-dd
const formatTime = (timeString) => {
  if (!timeString) return "";
  const date = new Date(timeString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${month}-${day} ${hours}:${minutes}`;
};

// yyyyy--mm--dd
const formatDay = (daytime:any) => {
  if (!daytime) return "";
  const date = new Date(daytime);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}`;
};



// 人民币符号
const rmbSymbol = (amount: number) => {
if (!amount) return '￥0.00'

  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 2
  }).format(Number(amount))
}

// 根据状态获取文本
const getStatusText = (status:number, type = 'status') => {
  const statusMap = {
    0: "未中奖",
    1: type =='status' ? "待出票" : "中奖",
    2: "待出票",
    3: "已出票",
    4: "已退款",
    9: "待开奖",
  };
  return statusMap[status] || "";
};

// 查看凭证
const getPlanstatus = async (img_url:any) => {
  console.log(img_url, "test123")
  plansState.planurl = ""  
  plansState.planurl = img_url || "https://file.okayscore.com/h5_help/404.jpg"  
  setTimeout(() => {
    plansState.visibale = true;
  }, 200);

  
  // try {
  //   const { result,status} = await useRequest.get(
  //     "/java/tc_plan_operation/getReceiptById",
  //     {
  //       id: id,
  //     },
  //   );
  //   if(status == 'success') {    
  //     plansState.planurl = ""  
  //     plansState.planurl = result.checkoutReceipt || "https://file.okayscore.com/h5_help/404.jpg"     

  //   }
  //   plansState.visibale = true;
  //   loading.value = false;
  // } catch (error) {
  //   console.error("获取凭证失败：", error);
  //   loading.value = false;
  // }
  
}

onMounted(() => {  
  let getBuyrecordTab = localStorage.getItem('BuyrecordTab');  
  const queryStatus = route.query.status;
  if(getBuyrecordTab) {
    type.value = getBuyrecordTab;
  } else {   
    type.value = queryStatus || "0";
    localStorage.setItem('BuyrecordTab', type.value);
  }
  // 页面加载后自动获取数据
  getList();
});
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
  color: #1E1E1E;  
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
::deep(.van-nav-bar){
    background-color: transparent;
}
  .nav_left {
    width: 0.34rem;
    height: 0.34rem;
    margin-right: 0.06rem;
  }

  
  :deep(.van-nav-bar){
      background-color: #FAE8E8;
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
      width: 0.3rem;
      height: 0.3rem;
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
      flex-direction: column;
      justify-content: center;
      gap: @gap-small;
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
  font-size: @font-size-small;
  padding: 0 0.02rem;
  scale: 0.7;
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
    background: #EBEBEB;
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
</style>