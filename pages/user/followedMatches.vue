<template>
  <NavBar title="关注">
    <img
      class="nav_left"
      src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
      alt=""
    />
  </NavBar>
  <!-- 页面容器 -->
  <div class="follow-page">
    <!-- 赛事列表容器 -->
    <div v-if="matches.length > 0">
      <van-list
        v-model:loading="loading"
        :finished="finished"
        finished-text="没有更多了"
        @load="getList"
        class="match-container"
      >
        <div v-for="(match, matchIndex) in matches" :key="match.matchId">
          <MatchCard
            :match="match"
            :from="'followedMatches'"
            @click="jumpSuccessful"
            @attention="handleAttention"
            @note="openNoteDialog"
          />
        </div>
      </van-list>
      <!-- 无比赛数据的情况保持不变 -->
      <div class="match_list flex-col" v-if="matches.length <= 0">
        <div class="match_list_no">
          <img
            src="~/assets/h5/404.png"
            alt=""
          />
        </div>
      </div>
    </div>

    <!-- 自定义空状态 -->
    <div v-if="matches.length === 0 && !loading" class="custom-empty-state">
      <!-- 空状态文本 -->
      <div class="empty-desc">
        <img
          src="https://file.okayscore.com/icon/UI_mine_follow_bg1.png"
          alt=""
        />
        <p>暂无关注的赛事</p>
      </div>
      <!-- 操作按钮 -->
      <van-button
        type="primary"
        size="small"
        @click="handleAddMatch"
        class="empty-btn"
      >
        去关注
      </van-button>
    </div>
    <van-action-sheet
      v-model:show="showNoteDialog"
      :title="editingNote ? '编辑笔记' : '创建笔记'"
    >
      <div class="edit-content">
        <van-field
          v-model="noteContent"
          type="textarea"
          :rows="6"
          placeholder="请输入笔记内容"
          maxlength="200"
          show-word-limit
        />
      </div>
      <div class="edit-actions">
        <van-button type="default" size="normal" @click="showNoteDialog = false"
          >取消</van-button
        >
        <van-button type="primary" size="normal" @click="saveNote"
          >确定</van-button
        >
      </div>
    </van-action-sheet>
  </div>
</template>

<script setup lang="ts">
import MatchCard from "@/components/Match/MatchCard.vue";
import NavBar from "@/components/NavBar.vue";
import { stateFilter, getLetterGroupedLeagues } from "@/composables/filters";
// 路由实例
const router = useRouter();
const config = useRuntimeConfig();
const dayjs = useDayjs();
// 状态管理
const matches = ref<any[]>([]); // 直接存储赛事列表，不再分组
const loading = ref(false);
const finished = ref(false);
const page = ref(1);
const pageSize = ref(10);
const total = ref(0); // 总记录数
const isRequesting = ref(false); // 请求锁
let abortController = null; // 用于取消请求的控制器
// 笔记功能相关
const showNoteDialog = ref(false);
const editingNote = ref<any>(null);
const noteContent = ref("");
const selectedMatch = ref<any>(null);
const matchNotes = ref<Record<string, string>>({}); // 存储比赛笔记
const token = useCookie("token");

// 提供给子组件使用的方法和属性
provide("stateFilter", stateFilter);
provide("config", config);
provide("dayjs", dayjs); // 如果项目中使用了dayjs
// 导航栏返回按钮事件
const handleGoBack = () => {
  router.back();
};

// 编辑按钮事件（顶部）
const handleEdit = () => {
  // 可实现批量编辑、删除关注等功能
  console.log("进入编辑模式");
};

const jumpSuccessful = (it: any) => {
  router.push(
    `/detail/${it.matchId}?game_id=${it.gameId}&liveType=${it.isLive ? 1 : ""}`
  );
};
// 单个赛事编辑按钮事件
const handleEditMatch = (match: any, matchIndex: number) => {
  // 可实现取消关注、编辑关注设置等功能
  console.log("编辑赛事关注", match, matchIndex);
  // 示例：取消关注（删除该赛事）
  matches.value.splice(matchIndex, 1);
};

// 添加关注按钮事件（空状态）
const handleAddMatch = () => {
  // 跳转至赛事列表页添加关注
  router.push("/");
};

// 重置分页状态
const resetPagination = () => {
  matches.value = [];
  page.value = 1;
  finished.value = false;
  total.value = 0;
};

// 格式化开始时间
const formatStartTime = (timestamp: number) => {
  if (!timestamp) return "";
  const date = new Date(timestamp * 1000);
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
};

// 格式化直播状态
const formatLiveStatus = (match: any) => {
  if (match.liveTime) {
    return match.liveTime;
  } else if (match.status === 2) {
    return "进行中";
  }
  return "";
};

// 处理关注事件
const handleAttention = (match: any) => {
  console.log("处理关注事件", match);
  // 这里可以实现关注/取消关注的逻辑
  match.isAttention = !match.isAttention;
};

// 打开笔记对话框
const openNoteDialog = async (match: any) => {
  if (!token.value) {
    showToast(t("请先登录, 再进行操作"));
    router.push("/login");;
  } else {
    console.log("match=======", match);
    selectedMatch.value = match;
    // 检查是否有已保存的笔记
    noteContent.value = matchNotes.value[match.matchId] || "";
    if (!noteContent.value) {
      await fetchMatchNote(match.matchId);
    }
    showNoteDialog.value = true;
  }
};

// 获取比赛笔记
const fetchMatchNote = async (matchId: string) => {
  try {
    const { result, status } = await useRequest.get(
      `/java/match-note/getMacthNote`,
      {
        matchId: matchId,
      }
    );
    if (status === "success") {
      noteContent.value = result.note || "";
    }
  } catch (error) {
    console.error("获取笔记失败:", error);
  }
};

const saveNote = async () => {
  if (!noteContent.value.trim()) {
    showToast("笔记内容不能为空");
    return;
  }

  try {
    const params = {
      matchId: selectedMatch.value.matchId,
      content: noteContent.value.trim(),
    };

    if (editingNote.value) {
      // 编辑现有笔记
      await useRequest.get("/java/match-note/modify", params);
      showToast("笔记更新成功");
    } else {
      // 创建新笔记
      await useRequest.get("/java/match-note/modify", params);
      showToast("笔记创建成功");
    }

    // 关闭弹窗并刷新列表
    showNoteDialog.value = false;
    // await fetchMatchNote(selectedMatch.value.matchId);
  } catch (error) {
    console.error("保存笔记失败:", error);
    showToast("保存失败，请重试");
  }
};

// 获取赛事列表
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
    const { result } = await useRequest.post("/java/sports_match_h5/list", {
      option: 3,
      page: page.value,
    });

    // 保存总记录数
    total.value = result.total || 0;

    // 处理返回的数据
    if (page.value === 1) {
      // 第一页数据，直接替换
      matches.value = result.records || [];
    } else {
      // 分页数据，追加到现有列表
      matches.value = [...matches.value, ...(result.records || [])];
    }

    // 判断是否还有更多数据
    if (matches.value.length >= total.value) {
      finished.value = true; // 没有更多数据了
    } else {
      page.value++; // 准备加载下一页
    }
  } catch (error) {
    // 忽略取消请求的错误
    if (error.name !== "AbortError") {
      console.error("获取关注赛事列表失败：", error);
    }
  } finally {
    loading.value = false;
    isRequesting.value = false;
    abortController = null; // 释放控制器
  }
};

// 页面挂载时加载数据
onMounted(() => {
  getList();
});
</script>

<style lang="less" scoped>
// 定义Less变量
@bg-gray: #f4f4f4;
@bg-light-gray: #fafafa;
@primary-color: #3a7dff;
@text-primary: #8f8f8f;
@text-secondary: #666;
@text-tertiary: #999;
@font-xs: 0.12rem;
@font-sm: 0.14rem;
@font-md: 0.16rem;
@font-lg: 0.18rem;
@gap-xs: 0.04rem;
@gap-sm: 0.08rem;

.follow-page {
  min-height: calc(100vh - 0.44rem);
  background-color: @bg-gray;
}

// 导航栏样式
.nav-bar {
  --van-nav-bar-height: 44px;
  --van-nav-bar-title-font-size: @font-lg;
  --van-nav-bar-text-color: @primary-color;

  .edit-btn {
    font-size: @font-sm;
    padding: 0 @gap-sm;
  }
}

// 赛事容器
.match-container {
  padding: 0;
  flex: 1;
}

.game_icon_color {
  color: #8f8f8f;
}

.text_over {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.match_type {
  display: flex;
  align-items: center;
}

.card_source_num {
  font-size: 0.18rem;
  font-weight: 600;
  color: #303133;
  margin: 0 0.05rem;
}

.card_source_num_red {
  color: #ff4d4f;
}

.score_text {
  font-size: 0.12rem;
  color: #8f8f8f;
  margin-top: 0.05rem;
  text-align: center;
}

.note_button {
  width: 0.4rem;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-left: 0.1rem;
}

/* 自定义空状态样式 */
.custom-empty-state {
  min-height: calc(100vh - 0.44rem);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem 0;
  text-align: center;
}

.empty-desc {
  img {
    width: 100%;
    height: 100%;
    padding: 0.2rem 0;
  }
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 0.14rem;
  color: @text-primary;
  padding: 0 0.3rem;
  margin-bottom: 0.2rem;
  margin-bottom: 0.16rem;
}

.empty-btn {
  border-radius: 25px;
  min-width: 1.2rem;
  font-size: @font-md;
}
.edit-content {
  padding: 0 0.16rem;
}

.edit-actions {
  padding: 0 0.6rem 0.1rem;
  display: flex;
  justify-content: space-between;
}
:deep(.van-nav-bar__title) {
  font-weight: normal;
}
</style>
