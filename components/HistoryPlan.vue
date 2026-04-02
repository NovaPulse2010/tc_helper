<template>
  <div class="history-plan common_new_bg">
    <!-- 顶部标签栏 // 筛选类型：''-全部，9未开  0黑 1红-->
    <div class="tab-bar">
      <button
        :class="['tab-button', { active: type === '' }]"
        @click="handleTypeChange('')"
      >
        全部
      </button>
      <button
        :class="['tab-button', { active: type === '9' }]"
        @click="handleTypeChange('9')"
      >
        待开奖
      </button>
      <button
        :class="['tab-button', { active: type === '1' }]"
        @click="handleTypeChange('1')"
      >
        已中奖
      </button>
      <button
        :class="['tab-button', { active: type === '0' }]"
        @click="handleTypeChange('0')"
      >
        未中奖
      </button>      
    </div>

    <div class="choose">
        <!-- 筛选彩种 -->
        <div class="filter-item">
          <!-- <span>彩种：</span> -->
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
        <div class="filter-item edit-btn" @click="toggleEdit">
          <img v-if="!isEdit" src="https://file.okayscore.com/h5_help/icon_edit.png" class="icon" alt="">
          {{ isEdit ? "取消" : "" }}
        </div>
      </div>

    <!-- 方案列表 -->
    <van-list
      v-model:loading="loading"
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
        <div class="no-data" v-if="planList.length == 0">
          <img class="no-data-img" src="~/assets/h5/404.png" alt="" />
          <span class="no-data-text">暂无数据</span>
        </div>
      </template>
      <div
        v-for="item in planList"
        :key="(item as any).id"
        class="plan-item flex-x-between"
        @click="handleClick(item)"
      >
        <!-- <nuxt-link :to="`/tactical-board/${item.planNo}`" class="plan-link"> -->
        <div class="plan-left">
          <van-checkbox @click.stop="" v-if="isEdit" v-model="(item as any).selected" />
        </div>
        <div class="plan-center">
          <div class="img-cont">
            <img
              :src="
                (item as any).tcType === 22
                  ? 'https://file.okayscore.com/icon/UI_icon_home03.png'
                  : (item as any).freePass === '9串1'
                  ? 'https://file.okayscore.com/icon/UI_icon_home04.png'
                  : 'https://file.okayscore.com/icon/UI_icon_home05.png'
              "
              alt=""
            />
          </div>
          <div class="plan-content">
            <span class="plan-type">{{
              getType((item as any).tcType, (item as any).freePass)
            }}</span>
            <span class="plan-time">{{ formatTime((item as any).cdt) }}</span>            
          </div>
          
          <!-- 中奖/任九+14场只显示已中奖状态,竞足显示具体中奖金额 -->
          <div class="win-amount" v-if="(item as any).status == '1' && (item as any).tcType == 22">
            <span class="text">中奖金额：{{ (item as any).winAmount }}</span>
            <div class="plan-time"></div>
          </div>
          <div class="win-amount" v-if="(item as any).status == '1' && (item as any).tcType == 41">
            <span class="text">已中奖</span>
            <div class="plan-time"></div>
          </div>

          <!-- 未中奖 -->
          <div class="win-amount win-amount-no" v-if="(item as any).status == '0'">
            <span class="text">未中奖</span>
            <div class="plan-time"></div>
          </div>
          <div class="win-amount win-amount-no" v-if="(item as any).status == '9'">
            <span class="text">待开奖</span>
            <!-- <div class="plan-time"></div> -->
          </div>
          
        </div>
        <div class="plan-right">
          <span class="plan-plan-no">{{ (item as any).amount }}元</span>
          <!-- 0: "黑",
    1: "红",
    9: "未开", -->
          <!-- <span
            class="plan-note"
            :class="{
              'status-red': (item as any).status == '1',
              'status-blue': (item as any).status == '9',
              'status-black': (item as any).status == '0',
            }"
            >{{ getStatusText((item as any).status) }}</span
          > -->
        </div>
        <!-- </nuxt-link> -->
      </div>
    </van-list>

    <!-- 底部操作栏（编辑模式下显示） -->
    <div class="bottom-bar" v-show="isEdit">
      <button @click="selectAll">全选</button>
      <button @click="cancelSelect">取消选择</button>
      <button class="delete-btn" @click="deletePlan">删除</button>
    </div>
  </div>
</template>

<script setup lang="ts">
// 状态管理
const type = ref(""); // 筛选类型：''全部，9未开  0黑 1红
const isEdit = ref(false); // 是否编辑模式
const planList = ref([]); // 方案列表
const loading = ref(true);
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
    text: "14场/任9场",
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

const handleClick = (item) => {
  router.push(`/tactical-board/${item.id}`);
};
const getType = (tcType, freePass) => {
  if (tcType === 22) {
    return "竞足";
  }
  if (tcType === 41) {
    if (freePass === "9串1") {
      return "任九";
    } else {
      return "14场";
    }
  }
  return "";
};

// 处理类型切换
const handleTypeChange = (newType = '') => {
  // 取消正在进行的请求
  if (abortController) {
    abortController.abort();
  }

  type.value = newType;
  // 存储当前tab状态,保证详情页返回保证选中状态
  localStorage.setItem('ItemTab', newType);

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
  console.log('type.valuetest', type.value);
  try {
    const { result } = await useRequest.get(
      "/java/plan/match/list",
      {
        type: type.value || '',
        page: page.value || 1,
        pageSize: pageSize.value || 10,
        tcType: lotteryType.value || 0, // 彩种筛选
        day: dateRange.value || 0, // 日期范围筛选
      },
      {
        signal: signal, // 添加取消信号
      }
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

// 格式化时间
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

// 根据状态获取文本
const getStatusText = (status) => {
  const statusMap = {
    0: "黑",
    1: "红",
    9: "未开",
  };
  return statusMap[status] || "";
};

onMounted(() => {
  // 从详情id返回，数据还是原来的tab状态保证
  let getItemTab = localStorage.getItem('ItemTab') || '';
  if (getItemTab) {
    type.value = getItemTab;
  }  
  handleTypeChange(getItemTab)
});

</script>

<style scoped lang="less">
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

.history-plan {
  height: 100vh;
  display: flex;
  flex-direction: column;
  :deep(.van-checkbox__icon--checked .van-icon){
      background-color: #DC3223;
      border-color: #ffffff;
  }
}

.tab-bar {
  display: flex;
  padding: @gap-small;
  border-bottom: 1px solid @border-color;
  .tab-button {
    flex: 1;
    height: 42px;
    border: none;
    background: transparent;
    color: #585858;
  }
  button {
    // .tab-button();

    &.active {
      color: @text-primary;
    }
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
  padding: @gap-small;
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
      flex: 0.6;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: @gap-small;
      
    }
    .win-amount {
      // margin-left: 0.2rem;
      font-size: 0.1rem;
      //靠左显示
      //min-width: 180px;
       .text {
        background-color: #ffc7b86b;
        padding: 2px 6px;
        min-width: 15px;
        text-align: center;
        border-radius: 6px;
        color: @danger-color;
        // border: 1px solid #f5222d47;

        
       }
       &.win-amount-no {
        .text {
          // background-color:#EBEBEB;
          // color:#2d2d2d;
          // border-color: #EBEBEB;
          background: #ade0fb;
        color: #006bcf;
        }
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
}

.plan-right {
  min-width: 0.7rem;
  display: flex;
  // flex-direction: column;
  align-items: center;
  justify-content: end;
  .plan-plan-no {
    font-size: 0.18rem;
    color: #332a4d;
  }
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
    background: #DC3223 !important;
    color: @white;
    border-radius: 8px;
  }

  .select-all {
    color: @secondary-color;
  }
}
</style>
