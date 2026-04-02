<template>
  <div class="ticket-tab-content">
    <div v-if="tabId === 'allTickets'" class="purchased-tickets-content">
      <!-- 加载状态 -->
      <van-loading type="spinner" class="loading flex-center" v-if="loading" />
      <!-- 列表内容 - 不需要分页，直接使用div展示 -->
      <div v-else class="solution-list">
        <div
          inset
          v-for="(ticket, index) in ticketsData"
          :key="index"
          class="solution-item"
        >
          <!-- 用户信息行 -->
          <van-cell class="solution-header">
            <template #icon>
              <img
                :src="ticket.userUrl || 'https://picsum.photos/id/64/100/100'"
              />
            </template>
            <template #title>
              <div class="user-info">
                <span class="user-name">{{ ticket.userName || "--" }}</span>
                <!-- 接口返回中没有level字段，暂不显示 -->
              </div>
            </template>
            <!-- <template #label>
              <div class="ticket-odds">
                <span class="odds-value">--</span>
                <span class="odds-text">返奖率</span>
              </div>
            </template> -->
          </van-cell>

          <!-- 赛事列表容器 -->
          <div class="matches-container">
            <!-- 赛事列表 - 使用接口返回的playTyps字段 -->
            <van-cell
              class="match-item"
              v-for="(match, mIndex) in ticket.playTyps"
              :key="mIndex"
              :class="{ 'hidden-match': mIndex >= 4 && !ticket.expanded }"
              @click="navigateToDetail(ticket)"
            >
              <template #title>
                <div class="match-info">
                  <!-- 格式化时间戳为可读时间 -->
                  <span class="match-time">{{
                    formatTime(match.matchTime)
                  }}</span>
                  <!-- 使用接口返回的comp字段代替league -->
                  <span class="match-league">{{ match.comp }}</span>
                </div>
              </template>
              <template #label>
                <div class="match-teams">
                  <!-- 使用接口返回的home和away字段 -->
                  <p>{{ match.home }} VS {{ match.away }}</p>
                </div>
              </template>
            </van-cell>
            <div class="ticket-info">
              <div class="ticket-info-item">
                <!-- 接口返回中没有type和playType字段，显示占位符 -->
                <!-- <span class="ticket-type">--</span>
                <span class="ticket-play-type"> --</span> -->
              </div>
            </div>
            <!-- 展开更多按钮 - 调整条件判断 -->
            <div
              v-if="
                ticket.playTyps &&
                ticket.playTyps.length > 4 &&
                !ticket.expanded
              "
              class="expand-more-btn"
              @click="ticket.expanded = true"
            >
              <span>展开更多 {{ ticket.playTyps.length - 4 }} 场</span>
              <van-icon name="arrow-down" color="#3a73a9" />
            </div>
          </div>
        </div>

        <!-- 空状态（无数据时显示） -->
        <!-- <van-empty
          v-if="ticketsData.length === 0"
          description="暂无数据"
          class="empty-state"
          key="empty-state"
        /> -->
      </div>
    </div>
    <!-- 我的神单内容 -->
    <div v-if="tabId === 'myTickets'" class="purchased-tickets-content">
      <!-- 加载状态 -->
      <van-loading type="spinner" class="loading flex-center" v-if="loading" />
      <!-- 列表内容 - 不需要分页，直接使用div展示 -->
      <div v-else class="solution-list">
        <div
          inset
          v-for="(ticket, index) in ticketsData"
          :key="index"
          class="solution-item"
        >
          <!-- 用户信息行 -->
          <van-cell class="solution-header">
            <template #icon>
              <img
                :src="ticket.userUrl || 'https://picsum.photos/id/64/100/100'"
              />
            </template>
            <template #title>
              <div class="user-info">
                <span class="user-name">{{ ticket.userName || "--" }}</span>
                <!-- 接口返回中没有level字段，暂不显示 -->
              </div>
            </template>
            <!-- <template #label>
              <div class="ticket-odds">
                <span class="odds-value">--</span>
                <span class="odds-text">返奖率</span>
              </div>
            </template> -->
          </van-cell>

          <!-- 赛事列表容器 -->
          <div class="matches-container">
            <!-- 赛事列表 - 使用接口返回的playTyps字段 -->
            <van-cell
              class="match-item"
              v-for="(match, mIndex) in ticket.playTyps"
              :key="mIndex"
              :class="{ 'hidden-match': mIndex >= 4 && !ticket.expanded }"
              @click="navigateToDetail(ticket)"
            >
              <template #title>
                <div class="match-info">
                  <!-- 格式化时间戳为可读时间 -->
                  <span class="match-time">{{
                    formatTime(match.matchTime)
                  }}</span>
                  <!-- 使用接口返回的comp字段代替league -->
                  <span class="match-league">{{ match.comp }}</span>
                </div>
              </template>
              <template #label>
                <div class="match-teams">
                  <!-- 使用接口返回的home和away字段 -->
                  <p>{{ match.home }} VS {{ match.away }}</p>
                </div>
              </template>
            </van-cell>
            <div class="ticket-info">
              <div class="ticket-info-item">
                <!-- 接口返回中没有type和playType字段，显示占位符 -->
                <!-- <span class="ticket-type">--</span>
                <span class="ticket-play-type"> --</span> -->
              </div>
            </div>
            <!-- 展开更多按钮 - 调整条件判断 -->
            <div
              v-if="
                ticket.playTyps &&
                ticket.playTyps.length > 4 &&
                !ticket.expanded
              "
              class="expand-more-btn"
              @click="ticket.expanded = true"
            >
              <span>展开更多 {{ ticket.playTyps.length - 4 }} 场</span>
              <van-icon name="arrow-down" color="#3a73a9" />
            </div>
          </div>
        </div>

        <!-- 空状态（无数据时显示） -->
        <van-empty
          v-if="ticketsData.length === 0"
          description="暂无数据"
          class="empty-state"
          key="empty-state"
        />
      </div>
    </div>
    <!-- 已购神单内容 -->
    <!-- <div
      v-else-if="tabId === 'purchasedTickets'"
      class="purchased-tickets-content"
    >
      <van-toast
        v-if="isShowToast"
        message="敬请期待"
        position="middle"
        duration="2000"
      />
      <van-empty description="敬请期待" key="empty-purchased" />
    </div> -->
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, watch } from "vue";
import useRequest from "@/composables/useRequest";
import { showToast } from "vant";
// 定义props
const props = defineProps<{
  tabId: string;
}>();

// 定义emits
const emit = defineEmits<{
  navigate: [ticket: any];
}>();

// 数据 - 不需要分页相关状态
const ticketsData = ref<any[]>([]);
const loading = ref(false);
const isShowToast = ref(false);
// 格式化时间戳为可读时间
const formatTime = (timestamp) => {
  if (!timestamp) return "";
  const date = new Date(timestamp * 1000); // 接口返回的是秒级时间戳，需要乘以1000
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${month}-${day} ${hours}:${minutes}`;
};

// 导航到详情页
const navigateToDetail = (ticket: any) => {
  emit("navigate", ticket);
};

// 获取列表数据 - 调整为适配接口返回的数据结构和GET请求
const getList = async () => {
  loading.value = true;
  try {
    // 调用/plan/list接口，使用GET请求方式
    // 调整params参数，添加type字段
    let params = {};
    if (props.tabId === "allTickets") {
      params = {
        type: 1, //1: 所有神单，undefined: 我的发单
      };
    } else {
      params = {
        type: undefined, //1: 所有神单，undefined: 我的发单
      };
    }
    const { result } = await useRequest.get("/java/plan/list", {
      ...params,
    });
    console.log("获取数据成功：", result);

    // 接口返回的直接是数组数据
    const newData = result || [];

    // 为每条数据添加expanded属性
    newData.forEach((item) => {
      if (item.expanded === undefined) {
        item.expanded = false;
      }
    });

    ticketsData.value = newData;
  } catch (error) {
    console.error("获取数据失败：", error);
  } finally {
    loading.value = false;
  }
};
getList();
</script>

<style scoped lang="less">
// 样式部分基本保持不变，增加loading状态样式
.ticket-tab-content {
  padding: 0.1rem 0.1rem 0.8rem;
}

/* 加载状态 */
.loading-state {
  margin: 2rem 0;
}

/* 我的发单内容样式 */
.my-tickets-content {
  :deep(.van-empty) {
    margin: 2rem 0;
  }
}

/* 已购神单内容样式 */
.purchased-tickets-content {
  .solution-item {
    background: #fff;
    margin-bottom: 0.1rem;
    &:last-child {
      margin-bottom: 0;
    }
  }

  .solution-header {
    padding: 0.08rem 0.1rem 0;
    border-radius: 5px;
    font-size: 0.2rem;
    img {
      width: 0.4rem;
      height: 0.4rem;
      border-radius: 50%;
      margin-right: 0.08rem;
    }
  }
  /* 用户信息行 */
  .user-info {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .user-name {
    font-size: 14px;
    font-weight: 500;
  }

  .ticket-odds {
    text-align: right;
    display: flex;
    flex-direction: column;
    color: #f2292a;
    .odds-value {
      font-size: 0.18rem;
      font-weight: bold;
    }
    .odds-text {
      font-size: 0.12rem;
      margin-left: 0.04rem;
    }
  }

  /* 赛事列表容器 */
  .matches-container {
    background-color: #fff;
    position: relative;
    padding: 0.08rem 0.12rem 0;
    .match-item {
      background: #f8f8f8;
      margin-bottom: 0.05rem;
      transition: opacity 0.3s;
      padding: 0.02rem 0.1rem;
      font-size: 0.14rem;
      line-height: 0.24rem;
    }
    .ticket-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 0.04rem;
      .ticket-info-item {
        font-size: 0.12rem;
        color: #b1b1b1;
      }
      .ticket-amount {
        font-size: 0.16rem;
        color: #e32222;
      }
    }
  }

  /* 隐藏超出4场的比赛（未展开状态） */
  .hidden-match {
    display: none;
  }

  .match-info {
    display: flex;
    gap: 8px;
    font-size: 0.14rem;
    color: #585858;
  }

  .match-teams {
    font-size: 0.14rem;
    color: #585858;
  }

  /* 展开更多按钮 */
  .expand-more-btn {
    position: absolute;
    bottom: 0.04rem;
    left: 0.12rem;
    right: 0;
    width: 3.32rem;
    height: 0.62rem;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    background: linear-gradient(
      to bottom,
      rgba(248, 248, 248, 0.5),
      rgba(248, 248, 248, 0.7)
    );
    color: #3872a8;
    font-size: 0.14rem;
    z-index: 1;
  }

  /* 空状态样式 */
  .empty-state {
    margin: 2rem 0;
  }
}
</style>
