<template>
  <div class="match flex-col">
    <!-- 顶部tab区域：二级菜单 + 筛选按钮 -->
    <van-sticky z-index="98" :offset-top="0">
      <div class="top-bar" v-if="!isTabLoading">
        <!-- 二级菜单：全部/竞足/北单/14场 -->
        <div class="secondary-tabs">
          <div
            class="secondary_tab_item flex-center"
            :class="{ active: secondaryTab === 'all' }"
            @click="handleSecondaryTabClick('all')"
          >
            全部
          </div>
          <div
            class="secondary_tab_item flex-center"
            :class="{ active: secondaryTab === 'jingzu' }"
            @click="handleSecondaryTabClick('jingzu')"
          >
            竞足
          </div>
          <div
            class="secondary_tab_item flex-center"
            :class="{ active: secondaryTab === 'beidan' }"
            @click="handleSecondaryTabClick('beidan')"
          >
            北单
          </div>
          <div
            class="secondary_tab_item flex-center"
            :class="{ active: secondaryTab === '14chang' }"
            @click="handleSecondaryTabClick('14chang')"
          >
            14场
          </div>
        </div>
        
        <!-- 筛选按钮 -->
        <div class="filter-button" @click="openFilterSelector">
          <img src="https://file.jiezuscores.com/web/icon_shaixuan_24.svg" alt="">
        </div>
      </div>
      

      <!-- 固定日期显示区域 + 筛选数据 -->
      <div 
        class="sticky-date-header" 
        v-if="(currentStickyDate && matchList.length > 0)"
      >
        <span class="current-date" v-if="currentStickyDate && matchList.length > 0">{{ currentStickyDate }}</span>
        <span class="filter-text" v-if="currentFilterText">{{ currentFilterText }}</span>
      </div>
    </van-sticky>

    <!-- 期数选择器（北单/14场） -->
    <DateIssueSelector
      v-if="secondaryTab === 'beidan' || secondaryTab === '14chang'"
      hide-selector
      :selector-type="secondaryTab"
      @confirm="handleIssueConfirm"
      ref="issueSelectorRef"
    />
    
    <!-- 日期选择器（全部/竞足） -->
    <DateIssueSelector
      v-if="secondaryTab === 'all' || secondaryTab === 'jingzu'"
      :key="secondaryTab"
      hide-selector
      selector-type="date"
      @confirm="handleDateChange"
      ref="dateSelectorRef"
    />
    
    <div class="match_row flex-col">
      <!-- <van-pull-refresh 
        v-model="refreshing" 
        @refresh="onPullRefresh"
        :disabled="false"
        :pull-distance="80"
      >
        <template #pulling="{ distance }">
          <div>下拉刷新</div>
        </template>
        <template #loosing>
          <div>释放刷新</div>
        </template>
        <template #loading>
          <van-loading>
            刷新中...
          </van-loading>
          
        </template> -->
        
        <van-list
          v-model:loading="loading"
          :immediate-check="false"
          :finished="isEnd"
          @load="handleMatchList"
          :style="{ opacity: customLoading ? 0 : 1, transition: 'opacity 0.3s' }"
        >      
         <template #loading>
          <van-loading>
            加载中...
          </van-loading>
          
        </template>  
       
        <div
          class="match_list flex-col"
          v-for="(item, index) in matchList"
          :key="index"
        >
          
          <!-- 日期分组标题 -->
          <div class="date-header" :id="`date-header-${index}`">
            <div class="match_list_time">
              <span>
                {{dayjs.unix(item.date).format("YYYY/MM/DD")}}
              </span>
              <span class="filter-text" v-if="index === 0 && currentFilterText">{{ currentFilterText }}</span>
            </div>
          </div>
          
          <div v-for="(it, ind) in item.data" :key="ind" :id="`match-${it.matchId}`">
            <MatchCard
              :match="it"
              :from="'match'"
              :secondary-tab="secondaryTab"
              @click="jumpSuccessful"
              @attention="handleAttention"
              @note="openNoteDialog"
              
            />
          </div>
        </div>
           <!-- 空状态 -->
        <EmptyState
          v-if="!loading && matchList && matchList.length === 0"
          description="暂无赛事"
          icon-size="1.5rem"
        >
        </EmptyState>
      </van-list>
      <!-- </van-pull-refresh> -->
    </div>
    
    <!-- 笔记对话框 -->
    <MatchNoteDialog
      v-model="showNoteDialog"
      :match-id="selectedMatchId"
      @saved="handleNoteSaved"
    />
    
  </div>

  <van-back-top class="back_top f12" bottom="0.6rem"
    ><van-icon name="arrow-up" />返回顶部</van-back-top
  >
  <Footer />
</template>
<script lang="ts" setup>
import EmptyState from "@/components/EmptyState.vue";
import MatchCard from "@/components/Match/MatchCard.vue";
import DateIssueSelector from "@/components/Match/DateIssueSelector.vue";
import MatchNoteDialog from "@/components/Match/MatchNoteDialog.vue";
import { useRouter, useCookie, useRuntimeConfig } from "#app";
import { useDayjs } from "#imports";

const config = useRuntimeConfig();
import { stateFilter, getLetterGroupedLeagues } from "../composables/filters";
import { useMatchFollow } from "../composables/useMatchFollow";
import { useMatchFilter } from "../composables/useMatchFilter";
import { useMatchScroll } from "../composables/useMatchScroll";
import { useMatchTabs } from "../composables/useMatchTabs";
import { updateMatchInList } from "../utils/listHelpers";

const router = useRouter();
const gameId = ref(202);
// const userId = ref("0") as any;
const token = useCookie("token");
const dayjs = useDayjs();
const loading = ref(true);
const isEnd = ref(false);
const date = ref("") as any;

const list = ref([]) as any;


const selectedLeagueIds = ref([]); // 选中的联赛ID数组

const page = ref(0); // 页数
const totalAll = ref(0);
const leagueIdsSelect = ref([]) as any;

// 使用滚动功能 composable
const {
  hasAutoScrolled,
  currentStickyDate,
  scrollToLiveOrUpcoming,
  jumpToDetail,
  resetScrollState,
  handleDateScroll: _handleDateScroll
} = useMatchScroll();

// 使用 Tab 功能 composable（只需要secondaryTab相关）
const {
  secondaryTab,
  restoreTabState,
  saveTabState,
  clearDetailFlag
} = useMatchTabs();

/**
 * 封装滚动处理，传递必要的响应式数据和 dayjs 实例
 */
const handleDateScroll = () => {
  _handleDateScroll(matchList.value, dayjs);
};

// 笔记功能相关（简化版）
const showNoteDialog = ref(false);
const selectedMatchId = ref('');

// 添加请求控制器，用于取消未完成的请求
const currentAbortController = ref(null);
const customLoading = ref(false); // 自定义loading状态，用于控制全局loading显示

// 添加请求队列
const pendingRequest = ref<Promise<void> | null>(null);
const consecutiveEmptyCount = ref(0);
// 使用筛选器 composable
const {
  selectedDate,
  selectedIssue,
  currentMonthOffset,
  updateDateFilter,
  updateIssueFilter,
  updateMonthFilter,
} = useMatchFilter();

// ========== 筛选选择器ref ==========
const dateSelectorRef = ref(null);
const issueSelectorRef = ref(null);

// 计算当前筛选显示文本 - 直接从选择器组件读取
const currentFilterText = computed(() => {
  // 期数筛选（北单/14场）
  if (secondaryTab.value === 'beidan' || secondaryTab.value === '14chang') {
    const issue = issueSelectorRef.value?.currentValue;
    if (issue) {
      return `第${issue}期`;
    }
  }
  // 日期筛选（全部/竞足）不显示文本
  
  return '';
});

// ========== 筛选按钮方法 ==========
const openFilterSelector = () => {
  if (secondaryTab.value === 'beidan' || secondaryTab.value === '14chang') {
    issueSelectorRef.value?.openPopup();
  } else {
    dateSelectorRef.value?.openPopup();
  }
};

const currentPageFromBackend = ref(0); // 后端返回的当前页码
const totalPagesFromBackend = ref(0); // 后端返回的总页码
const loadingPrevious = ref(false); // 是否正在加载前面的页面
const firstLoadedPage = ref(0); // 当前已加载的最早页码（用于北单加载历史数据）
const refreshing = ref(false); // 下拉刷新状态

const isTabLoading = ref(false); // 二级tab固定，不需要加载

//获取赛程列表加载
const isRequesting = ref(false);
const currentRequestId = ref(0);
const requestAborted = ref(false);
// 提供给子组件使用的方法和属性
provide("stateFilter", stateFilter);
provide("config", config);
provide("dayjs", dayjs);

const matchList = computed(() => {
  let tmp = [] as any;
  if (list.value && list.value.length > 0) {
    if (secondaryTab.value === "14chang") {
      tmp = [...list.value];

      // 在每个日期分组内按matchNum升序排序
      tmp.forEach((dateGroup: any) => {
        if (dateGroup.data && Array.isArray(dateGroup.data)) {
          dateGroup.data.sort((matchA: any, matchB: any) => {
            const numA = matchA.matchNum || 0;
            const numB = matchB.matchNum || 0;
            return numA - numB;
          });
        }
      });
    } else {
      tmp = [...list.value];
      // 确保按日期排序
      tmp.sort((a: any, b: any) => {
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      });
    }
  }

  return tmp;
});

// getHeaderHeight 和 getContentPaddingTop 已从 useMatchFilter 中获取

const handleSecondaryTabClick = async (tabValue: string) => {
  // 如果点击的是当前选中的tab，不做任何操作
  if (secondaryTab.value === tabValue) {
    return;
  }
  // 重置数据加载状态
  resetDataLoadState();
  
  // 重置筛选条件
  selectedDate.value = null;
  selectedLeagueIds.value = [];
  
  // 重置自动滚动标记，允许在新tab中重新定位
  resetScrollState();

  secondaryTab.value = tabValue;
  saveTabState();
  
  // 如果是北单或14场，等待 DateIssueSelector 组件初始化完成后触发 confirm 事件来加载数据
  if (tabValue === "beidan" || tabValue === "14chang") {
    return;
  }
  
  try {
    await handleMatchList();
  } catch (error) {
    console.error("切换二级tab时发生错误:", error);
  }
};
// handleTabClick函数已删除 - 不再需要联赛切换功能

// 重置数据加载状态
const resetDataLoadState = () => {
  date.value = "";
  loading.value = true;
  isEnd.value = false;
  list.value = [];
  // 移除对 computed 属性的赋值
  page.value = 0;
  currentPageFromBackend.value = 0;
  totalPagesFromBackend.value = 0;
  firstLoadedPage.value = 0;
  totalAll.value = 0;
  isRequesting.value = false;
  consecutiveEmptyCount.value = 0; // 重置连续空数据计数器
  // 标记当前请求已被中止
  requestAborted.value = true;
  // 取消上一个未完成的请求
  if (currentAbortController.value) {
    currentAbortController.value.abort();
    currentAbortController.value = null;
  }
  // 清空请求队列
  pendingRequest.value = null;
};

// jumpSuccessful 已替换为 jumpToDetail (从 useMatchScroll)
const jumpSuccessful = (match: any) => jumpToDetail(match);

const handleMatchList = async () => {
  // 如果有正在进行的请求，等待它完成
  if (pendingRequest.value) {
    await pendingRequest.value;
  }
  
  // 先递增 requestId，确保在任何检查之前都有最新的ID
  const requestId = ++currentRequestId.value;
  
  // 创建新的请求 Promise
  const requestPromise = (async () => {
    try {
      // 在设置状态前先检查是否已被中止，避免竞态条件
      if (requestAborted.value && requestId !== currentRequestId.value) {
        return;
      }
      
      isRequesting.value = true;
      requestAborted.value = false;
      
      // 取消上一个未完成的请求
      if (currentAbortController.value) {
        currentAbortController.value.abort();
      }

      // 创建新的AbortController
      currentAbortController.value = new AbortController();
      const signal = currentAbortController.value.signal;

      // 记录当前请求对应的tab信息（只需要secondaryTab）
      const requestTabInfo = {
        secondaryTab: secondaryTab.value,
        requestId: requestId
      };
      loading.value = true;
      
      // 构建请求参数
      const requestParams: any = {
        gameId: gameId.value,
        option: 9,
        leagueIds: selectedLeagueIds.value.join(",") || leagueIdsSelect.value.join(","),
      };

      // 确定使用的接口地址
      let apiUrl = "/java/jz/match/list";
      
      // 根据二级tab选择接口和参数
      switch (secondaryTab.value) {
        case "all":
          // 全部比赛：查询3天数据，支持日期选择和分页
          if (selectedDate.value) {
            requestParams.date = selectedDate.value;
          }
          // 使用后端返回的页码进行翻页
          requestParams.page = currentPageFromBackend.value || 0;
          break;
          
        case "jingzu":
          // 竞足：查询3天数据，支持日期选择和分页
          requestParams.lot = 1;
          if (selectedDate.value) {
            requestParams.date = selectedDate.value;
          }
          // 0=首次加载, 1=切换筛选条件, >1=加载下一页
          if (currentPageFromBackend.value === 0) {
            requestParams.page = 0;
          } else {
            requestParams.page = currentPageFromBackend.value;
          }
          break;
          
        case "beidan":
          // 北单：按期数查询
          requestParams.lot = 2;
          requestParams.page = page.value;
          if (issueSelectorRef.value?.currentValue) {
            requestParams.issue = issueSelectorRef.value.currentValue;
          }
          break;
          
        case "14chang":
          // 14场使用单独的接口，按期数查询
          apiUrl = "/java/jz/match-14/list";
          requestParams.lot = 3;
          if (issueSelectorRef.value?.currentValue) {
            requestParams.issue = issueSelectorRef.value.currentValue;
          }
          break;
      }

      // 发送请求前检查是否已被中止
      if (requestAborted.value || requestId !== currentRequestId.value) {
        return;
      }

      const response = await useRequest.post(apiUrl, requestParams, { signal: signal });

      // 关键检查：确保返回的是当前请求的数据，并且tab没有切换
      if (requestId !== currentRequestId.value || 
          secondaryTab.value !== requestTabInfo.secondaryTab ||
          requestAborted.value) {
        console.log("忽略过时的请求结果");
        return;
      }
      
      if (response.status === "success" && response.result) {
        const { result: responseResult } = response;
        let actualData = [];
        let actualTotal = 0;
        let actualCurrentPage: number | undefined; // 保存实际当前页（需要在外层作用域声明）

        // 根据不同的接口和tab类型，选择不同的解析方式
        if (secondaryTab.value === "14chang") {
          actualData = Array.isArray(responseResult) ? responseResult : [];
          actualTotal = actualData.reduce((total, dateGroup) => {
            return total + (dateGroup.data ? dateGroup.data.length : 0);
          }, 0);
        } else {
          actualData = responseResult.records || [];
          
          // 计算总数据量
          actualTotal = actualData.reduce((total, dateGroup) => {
            return total + (dateGroup.data ? dateGroup.data.length : 0);
          }, 0);
          
        // 保存实际当前页（后端返回的当前页）
        actualCurrentPage = responseResult.currentPage;
          
        if (responseResult.currentPage !== undefined) {
          currentPageFromBackend.value = responseResult.currentPage + 1;
          
          if (secondaryTab.value === "beidan") {
            page.value = responseResult.currentPage + 1;
          }
        }
        if (responseResult.totalPage !== undefined) {
          totalPagesFromBackend.value = responseResult.totalPage;
        }
      }

        if (requestId !== currentRequestId.value || requestAborted.value) {
          return;
        }

        // 对14场/北单数据处理
        console.log('[数据处理] secondaryTab:', secondaryTab.value, 'actualData:', actualData);
        if (secondaryTab.value === "14chang") {
          // 14场数据是一次性返回的，直接覆盖
          console.log('[14场] 直接设置list, 数据量:', actualData.length);
          list.value = actualData;
          isEnd.value = true;
        } else if (secondaryTab.value === "beidan") {
          let currentPageDataCount = 0;
          actualData.forEach((dateGroup: any) => {
            if (dateGroup && dateGroup.date && dateGroup.data && Array.isArray(dateGroup.data)) {
              if (dateGroup.data.length > 0) {
                currentPageDataCount += dateGroup.data.length;
                const existingGroup = list.value.find((item: any) => item.date === dateGroup.date);
                if (existingGroup) {
                  existingGroup.data = [...existingGroup.data, ...dateGroup.data];
                } else {
                  list.value.push(dateGroup);
                }
              }
            }
          });

          // 记录已加载的最早页码（使用实际当前页，而不是下一页）
          
          if (actualCurrentPage !== undefined && (firstLoadedPage.value === 0 || actualCurrentPage < firstLoadedPage.value)) {
            firstLoadedPage.value = actualCurrentPage;
            console.log('✅ firstLoadedPage 已更新为:', firstLoadedPage.value);
          }

          
          // 已经在上面 设置为 currentPage + 1，这里不需要再次递增，否则会导致页码错误
          if (totalPagesFromBackend.value > 0) {
            isEnd.value = currentPageFromBackend.value > totalPagesFromBackend.value;
          } else {
            isEnd.value = currentPageDataCount === 0;
          }
          
          // 重置连续空数据计数
          if (currentPageDataCount > 0) {
            consecutiveEmptyCount.value = 0;
          }
        } else {
         
          let currentPageDataCount = 0; // 当前页返回的数据总数
          actualData.forEach((dateGroup: any, idx: number) => {
            
            if (dateGroup && dateGroup.data && Array.isArray(dateGroup.data)) {
              // 容错机制：只添加有数据的 dateGroup，过滤掉 data 为空的异常情况
              if (dateGroup.data.length > 0) {
                
                currentPageDataCount += dateGroup.data.length;
                
                // 如果有 date，按日期分组；如果没有 date，直接添加所有数据
                if (dateGroup.date) {
                  const existingGroup = list.value.find((item: any) => item.date === dateGroup.date);
                  if (existingGroup) {
                    existingGroup.data = [...existingGroup.data, ...dateGroup.data];
                  } else {
                    list.value.push(dateGroup);
                  }
                } else {
                  
                  if (list.value.length > 0 && list.value[0].data) {
                    // 如果已有数据，追加到第一个分组
                    list.value[0].data = [...list.value[0].data, ...dateGroup.data];
                  } else {
                    // 创建一个新的分组
                    list.value.push({
                      date: null,
                      data: dateGroup.data
                    });
                  }
                }
              }
            }
          });
          
          // 新的分页判断逻辑
          if (totalPagesFromBackend.value > 0) {
            // currentPageFromBackend 现在存储的是"下一页"，所以用 > 判断
            isEnd.value = currentPageFromBackend.value > totalPagesFromBackend.value;
          } else {
            // 如果后端没有返回页码信息，使用数据量兜底判断
            isEnd.value = currentPageDataCount === 0;
          }
          
          // 如果首次加载且无数据，直接结束（使用实际当前页）
          if (actualCurrentPage === 0 && currentPageDataCount === 0) {
            isEnd.value = true;
          }
        }
      } else {
        isEnd.value = true;
      }
    } catch (error) {
      // 忽略取消请求的错误
      if (error.name !== "AbortError") {
        console.error("获取比赛数据时发生的错误:", error);
      }
      isEnd.value = true;
    } finally {
      if (requestId === currentRequestId.value) {
        loading.value = false;
        isRequesting.value = false;
        
        // 首次加载完成后，自动滚动到未开始或进行中的比赛
        if (!hasAutoScrolled.value && matchList.value.length > 0) {
          setTimeout(() => {
            scrollToLiveOrUpcoming(matchList.value);
            hasAutoScrolled.value = true;
          }, 100);
        }
      }
      pendingRequest.value = null;
    }
  })();
  
  pendingRequest.value = requestPromise;
  return requestPromise;
};



// 创建一个超时Promise辅助函数
const createTimeoutPromise = (ms: number) => {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error('Request timeout')), ms);
  });
};


// handleCompetitionList函数已删除 - 不再需要联赛列表

// scrollToLiveOrUpcoming 已从 useMatchScroll 中获取

// 处理期数选择确认（简化版）
const handleIssueConfirm = (issue: string) => {
  updateIssueFilter(issue, () => {
    if (list.value.length > 0) {
      resetDataLoadState();
      page.value = 1;
      currentPageFromBackend.value = 1;
    }
    handleMatchList();
  });
};

// 处理日期选择变化（简化版）
const handleDateChange = (timestamp: number) => {
  updateDateFilter(timestamp, () => {
    resetDataLoadState();
    currentPageFromBackend.value = 1;
    handleMatchList();
  });
};


// handleMonthChange函数已删除 - 不再需要月份选择器

// 下拉刷新处理（重新加载当前筛选数据）
const onPullRefresh = async () => {
  try {
    // 重置数据状态
    resetDataLoadState();
    // 重新加载当前筛选条件的数据
    await handleMatchList();
  } finally {
    refreshing.value = false;
  }
};

// 使用关注功能 composable
const { toggleFollow, updateFollowStatus } = useMatchFollow();

// 关注/取消关注（优化版）
const handleAttention = async (match: any) => {
  const newStatus = await toggleFollow(match, match.isAttention);
  
  // 如果操作成功，使用工具函数更新列表状态
  if (newStatus !== null) {
    list.value = updateMatchInList(list.value, match.matchId, {
      isAttention: newStatus
    });
  }
};

const handleMessage = (data: any) => {
  if (data.channel && data.channel === "LIVE") {
    if (!data.data.matchId) return false;
    if (data.data.gameId === 2) {
      list.value = list.value.map((item: any) => {
        if (item.matchId === data.data.matchId) {
          item = {
            ...item,
            ...data.data,
          };
        }
        return item;
      });
    }
  }
};
// 打开笔记对话框（简化版）
const openNoteDialog = (match: any) => {
  if (!token.value) {
    showToast("请先登录, 再进行操作");
    router.push("/login");
  } else {
    selectedMatchId.value = match.matchId;
    showNoteDialog.value = true;
  }
};

// 笔记保存成功回调
const handleNoteSaved = (matchId: string, content: string) => {
  console.log('笔记已保存', matchId, content);
  // 可以在这里添加其他逻辑，如刷新UI、更新缓存等
};



const initPage = async () => {
  // 不再需要加载联赛列表
  // 二级tab（全部/竞足/北单/14场）是固定的，不需要从接口获取
};


onMounted(async() => {
  // 恢复 Tab 状态（从详情页返回时）
  restoreTabState();
  
  // WebSocket 初始化
  const ws = new WebSocket(`${config.public.NUXT_JAVA_WS}/live?os=app`);
  ws.addEventListener("open", () => {
    console.log("<======连接成功======>");
  });
  ws.addEventListener("message", ({ data }) => {
    const res = JSON.parse(data);
    if (!res) return;
    handleMessage(res);
  });
  
  try {


    // 只有非“北单”和“14场”的主动加载，其他由组件触发
    const isIssueTab = secondaryTab.value === 'beidan' || secondaryTab.value === '14chang';
    if (!isIssueTab) {
      await handleMatchList();
    }
  } catch (error) {
    console.error("初始化页面时发生错误:", error);
  }
  
  // 添加滚动监听
  window.addEventListener('scroll', handleDateScroll);
});

// 不再需要监听allTabs变化，因为没有联赛tab了

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleDateScroll);
  // 清理返回标记（如果不需要保留）
  clearDetailFlag();
});
</script>
<style lang="less" scoped>
.custom-loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 9999;
  background-color: rgba(255, 255, 255, 0.95);
  .flex(column, center, center);
}

.competition_selection {
  position: fixed;
  left: 50%;
  transform: translate(-50%, -50%);
  bottom: 0.66rem;

  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  .selection_right {
    animation: slideIn 1s forwards !important;
  }

  .competition {
    width: 2.1rem;
    height: 0.36rem;
    background: var(--bg-card);
    border-radius: var(--radius-pill);
    border: 1px solid #550cec;
    padding: var(--space-xs) 0.11rem var(--space-xs) var(--space-xs);

    .stop {
      width: 8px;
      height: 8px;
      margin-left: 0.09rem;
    }

    .selection_active {
      background: #550cec !important;
      color: var(--text-white) !important;
    }

    .selection {
      width: 0.66rem;
      height: 0.32rem;
      background: var(--bg-card);
      border-radius: var(--radius-lg);
      font-weight: 400;
      font-size: var(--space-md);
      color: #550cec;

      img {
        width: 0.1rem;
        height: 0.1rem;
        margin-right: 0.05rem;
      }
    }
  }
}

.match_select {
  position: fixed;
  right: 0;
  bottom: 0.86rem;
  width: 0.36rem;
  height: 0.32rem;
  background: #550cec;
  border-radius: var(--radius-lg) 0 0 var(--radius-lg);

  img {
    width: 0.2rem;
    height: 0.2rem;
    margin: 0.06rem auto 0;
  }
}

:deep(.van-button--normal) {
  height: 0.48rem;
  line-height: 0.48rem;
  padding: 0 var(--space-xl);
  width: 1.45rem;
  border-radius: 0.1rem;
}

:deep(.van-popup--bottom.van-popup--round) {
  border-radius: 0.15rem 0.15rem 0 0;
}

:deep(.van-icon-success) {
  border-right: 50% !important;
}

:deep(.van-button--primary) {
  background-color: var(--primary);
}

:deep(.van-action-sheet__close) {
  color: var(--text-primary);
}

:deep(.van-tab--shrink) {
  font-weight: 400;
  font-size: 0.14rem;
  color: var(--text-tertiary);
}

:deep(.van-tab--active) {
  font-weight: 600 !important;
  font-size: 0.21rem !important;
  color: var(--text-white);
}

.match {
  min-height: 100vh;
  // background: linear-gradient(181deg, #fff3f3 10%, #fafafa 30%, #fafafa);
  background: linear-gradient( 180deg, #FFF3F3 0%, #FAFAFA 100%);
  padding-bottom: 0.75rem;

  :deep(.van-tabs__nav) {
    background: transparent;
  }

  .filter-button {
    .flex-center();
    img {
      width: 0.24rem;
      height: 0.24rem;
    }
  }

  .tab-item {
    .flex-row-center();  // 使用Mixin
    font-size: 0.14rem;
    color: #212121;
    transition: all 0.2s ease;
    user-select: none;
    height: 100%;

    &.active {
      position: relative;
      font-weight: 500;

      &::after {
        content: "";
        position: absolute;
        bottom: var(--space-xs);
        left: 50%;
        transform: translateX(-50%);
        width: 0.2rem;
        height: var(--space-xs);
        background: var(--gradient-primary);
      }
    }
  }

  /* ========== 二级Tab样式 ========== */
  .secondary_tab_item {
    width: 0.68rem;
    height: 0.24rem;
    font-size: 0.13rem;
    background-color: #ffe9e9;
    color: #8f8f8f;
    border-radius: 0.12rem;
    cursor: pointer;
    transition: all 0.2s ease;
    white-space: nowrap;
  }

  .secondary_tab_item.active {
    background-color: #dc3223;
    color: #fff;
    font-weight: 500;
    position: relative;
    &::after {
      background: url(https://file.okayscore.com/h5_help/icon_index_active.png) no-repeat 50%;
      background-size: 100% 100%;
      bottom: -0.03rem;
      content: "";
      height: 0.035rem;
      left: 50%;
      position: absolute;
      transform: translate(-50%);
      width: 0.2rem;
    }
  }


  /* ========== 顶部bar：二级Tab + 筛选按钮 ========== */
  .top-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    height: 0.5rem;
    padding: 0 0.16rem;
    background: rgba(255, 243, 243, 0.95); // 半透明背景与页面融合
    backdrop-filter: blur(8px); // 毛玻璃效果
    box-sizing: border-box;
  }

  /* ========== 二级Tab容器 ========== */
  .secondary-tabs {
    display: flex;
    align-items: center;
    flex: 1;
    gap: 8px;
  }

  /* ========== 固定日期显示区域 ========== */
  .sticky-date-header {
    width: 100%;
    height: 0.41rem;
    padding: 0 0.16rem;
    font-size: 0.14rem;
    color: #212121;
    background: rgba(255, 243, 243, 0.95);
    backdrop-filter: blur(8px);
    .flex-between();
    align-items: center;
    z-index: 99;
    
    .current-date {
      flex-shrink: 0;
    }
    
    .filter-text {
      font-size:0.14rem;
      color: #212121;
      font-weight: 500;
      white-space: nowrap;
    }
  }

  /* ========== 赛事列表 ========== */
  .match_row {
    width: 100%;
    // position: relative 会影响sticky定位，移除

    .match_list {
      width: 100%;
      padding: 0 0.16rem;
      .match_list_time {
        .flex-between();
        width: 100%;
        height: 0.41rem;
        font-size: 0.14rem;
        color: #787878;
        .filter-text{
          color: #212121;
        }
        .selector-value {
          .flex-end();
          width: 1.8rem;
          height: 0.24rem;

          img {
            width: 0.24rem;
            height: 0.24rem;
          }
        }

        .selector-reset-btn {
          padding: var(--space-xs) 0.1rem;
          font-size: var(--space-md);
          color: var(--text-link);
          border-radius: var(--radius-sm);
          
          margin-right: 8px;
          transition: opacity 0.2s ease;

          &:hover {
            opacity: 0.8;
          }
        }

        .match_list_time_icon {
          width: 0.14rem;
          height: 0.14rem;
          margin-left: 0.06rem;
        }
      }
    }
  }
}

/* ==================== Sticky样式 ==================== */
:deep(.van-sticky) {
  background-position: left;
  background-origin: content-box;
}

/* ==================== 骨架屏 ==================== */
.skeleton-wrapper {
  padding: var(--space-lg);
  width: 100%;
}

/* ==================== 加载按钮 ==================== */
.load-previous-btn {
  padding: var(--space-lg);
  text-align: center;
}

.load-previous-loading {
  padding: var(--space-lg);
  text-align: center;
  color: var(--text-muted);
}
</style>
