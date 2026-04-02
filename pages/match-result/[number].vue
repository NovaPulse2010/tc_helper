<template>
  <NavBar title="任九14场">
    <img
      class="nav_left"
      src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
      alt=""
    />
  </NavBar>
  <!-- 期数标题 -->
  <div v-if="loading" class="loading-container">
    <div class="loading-spinner"></div>
    <span>加载中...</span>
  </div>
  <div
    v-else-if="!tcIssueMatches || tcIssueMatches.length === 0"
    class="empty-container"
  >
    <p>暂无数据</p>
  </div>

  <div v-else>
    <div class="issue-number">
      <p>{{ issueNumber }}期</p>
      <div class="issue-bj"></div>
    </div>

    <!-- 开奖结果信息 -->
    <div class="draw-result-info" v-if="drawResults.length > 0">
      <div class="draw-result-card">
        <!-- 改用原生table标签（更适合合并行逻辑） -->
        <div class="prize-info">
          <table class="prize-table" border="1">
            <!-- 表头 -->
            <thead>
              <tr class="prize-header">
                <th class="prize-cell">玩法</th>
                <th class="prize-cell">奖级</th>
                <th class="prize-cell">中奖注数</th>
                <th class="prize-cell">单注金额(元)</th>
              </tr>
            </thead>
            <!-- 表格主体：动态渲染玩法+奖级 -->
            <tbody>
              <template
                v-for="(play, playIndex) in unifiedPlayTypes"
                :key="playIndex"
              >
                <!-- 循环当前玩法的所有奖级 -->
                <tr
                  class="prize-row"
                  v-for="(prize, prizeIndex) in play.prizes"
                  :key="prizeIndex"
                >
                  <!-- 关键逻辑：只在当前玩法的第1个奖级渲染玩法单元格，并设置rowspan -->
                  <td
                    class="prize-cell play-name-cell"
                    :class="`play-name-cell-${playIndex}`"
                    :rowspan="play.rowspan"
                  >
                    {{ play.playName }}
                  </td>

                  <!-- 奖级、注数、金额列（始终渲染） -->
                  <td class="prize-cell">{{ prize.prizeLevel }}</td>
                  <td class="prize-cell">{{ formatNumber(prize.potCount) }}</td>
                  <td class="prize-cell">{{ formatAmount(prize.amount) }}</td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    <div class="match-table-container">
      <!-- 表格头部（轮次） -->
      <div class="table-header">
        <div class="round-cell">场次</div>
        <div
          v-for="match in tcIssueMatches"
          :key="match.matchNum"
          class="round-cell"
        >
          {{ match.matchNum }}
        </div>
      </div>

      <!-- 表格主体 -->
      <div class="table-body">
        <!-- 联赛行 -->
        <!-- <div class="table-row">
          <div class="fixed-cell">联赛</div>
          <div
            v-for="match in tcIssueMatches"
            :key="match.matchNum"
            class="match-cell"
          >
            <div class="comp-name">{{ match.comp }}</div>
          </div>
        </div> -->

        <!-- 比赛时间行 -->
        <!-- <div class="table-row">
          <div class="fixed-cell">时间</div>
          <div
            v-for="match in tcIssueMatches"
            :key="match.matchNum"
            class="match-cell"
          >
            <div class="match-time">{{ formatMatchTime(match.matchTime) }}</div>
          </div>
        </div> -->

        <!-- 合并后的对阵行 -->
        <div class="table-row">
          <div class="fixed-cell">比赛</div>
          <div
            v-for="match in tcIssueMatches"
            :key="match.matchNum"
            class="match-cell"
          >
            <div class="team-match">
              <div class="team-name home-team">{{ match.home }}</div>
              <div class="vs">VS</div>
              <div class="team-name away-team">{{ match.away }}</div>
            </div>
          </div>
        </div>

        <!-- 比分行 -->
        <div class="table-row score-row">
          <div class="fixed-cell">比分</div>
          <div
            v-for="match in tcIssueMatches"
            :key="match.matchNum"
            class="match-cell"
          >
            <div
              class="score"
              :class="{ 'result-out': match.matchStatus === 'past' }"
            >
              {{ match.homeScore || 0 }}:{{ match.awatScore || 0 }}
            </div>
          </div>
        </div>

        <!-- 赛果行 -->
        <div class="table-row result-row">
          <div class="fixed-cell">赛果</div>
          <div
            v-for="match in tcIssueMatches"
            :key="match.matchNum"
            class="match-cell"
          >
            <div class="result" v-if="match.matchStatus === 'past'">
              {{ getMatchResult(match) }}
            </div>
            <div class="result pending" v-else>-</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const router = useRouter();
const route = useRoute();

// 任九14场数据
const tcIssueMatches = ref([]);
const drawResults = ref([]); // 新增：存储开奖结果数据
const issueNumber = ref("");
const loading = ref(false);

// 计算属性：转换原始数据为统一玩法格式（适配动态渲染）
const unifiedPlayTypes = computed(() => {
  const playList = [];
  drawResults.value.forEach((item) => {
    const { zcType, firstPrize, firstPotCount, secondPrize, secondPotCount } =
      item;
    let playName = "";
    const prizes = [];

    switch (zcType) {
      case 1: // 14场（2个奖级 → rowspan=2）
        playName = "14场";
        if (firstPrize > 0)
          prizes.push({
            prizeLevel: "一等奖",
            potCount: firstPotCount,
            amount: firstPrize,
          });
        if (secondPrize > 0)
          prizes.push({
            prizeLevel: "二等奖",
            potCount: secondPotCount,
            amount: secondPrize,
          });
        break;
      case 4: // 九场（1个奖级 → rowspan=1）
        playName = "九场";
        if (firstPrize > 0)
          prizes.push({
            prizeLevel: "任选9场",
            potCount: firstPotCount,
            amount: firstPrize,
          });
        break;
    }

    if (prizes.length > 0) {
      playList.push({ playName, rowspan: prizes.length, prizes });
    }
  });
  return playList;
});
// 格式化比赛时间
const formatMatchTime = (timestamp) => {
  if (!timestamp) return "";
  const date = new Date(timestamp * 1000);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${month}-${day} ${hours}:${minutes}`;
};

// 获取比赛结果
const getMatchResult = (match) => {
  if (match.homeScore === null || match.awatScore === null) return "-";
  if (match.homeScore > match.awatScore) return "胜";
  if (match.homeScore < match.awatScore) return "负";
  return "平";
};
// 获取玩法名称
const getZcTypeName = (zcType) => {
  switch (zcType) {
    case 1:
      return "14场胜负彩";
    case 4:
      return "任选9场";
    default:
      return "其他玩法";
  }
};

// 格式化金额
const formatAmount = (amount) => {
  if (!amount || amount === 0) return "0";
  return amount.toLocaleString("zh-CN");
};

// 格式化数字
const formatNumber = (num) => {
  if (!num || num === 0) return "0";
  return num.toLocaleString("zh-CN");
};
// 获取当前期数详情
const getIssueDetail = async () => {
  try {
    loading.value = true;
    // 从路由参数中获取issue值
    const issue = route.params.number;

    const { result } = await useRequest.get(`/java/match-draw-14/detail`, {
      issue: issue,
    });
    if (result) {
      // 更新比赛数据
      if (result.tcIssueMatches) {
        tcIssueMatches.value = result.tcIssueMatches;
        // 从第一个匹配项获取期数
        if (result.tcIssueMatches.length > 0) {
          issueNumber.value = result.tcIssueMatches[0].issue;
        }
      }

      if (result.tcResults) {
        drawResults.value = result.tcResults;
      }
    }
  } catch (error) {
    showToast({
      message: "网络错误，请稍后重试",
      duration: 2000,
    });
    console.error("获取任九14场详情失败：", error);
  } finally {
    loading.value = false;
  }
};

// 组件加载时获取数据
onMounted(() => {
  getIssueDetail();
});
</script>

<style scoped lang="less">
/* 保持现有样式不变 */
.match-table-container {
  /* overflow-x: auto; */
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  margin: 0.12rem;
}

/* 表头样式 */
.table-header {
  display: flex;
  background-color: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.round-cell {
  width: 0.24rem;
  line-height: 0.24rem;
  text-align: center;
  font-size: 0.14rem;
  border-right: 1px solid #e5e7eb;
  color: #2d2d2d;
  background: #f8f8f8;
  &:first-child {
    background-color: #b8c5e0;
    color: #fff;
  }
  /*  奇数列是白色*/
  &:nth-child(2n) {
    background-color: #fff;
  }
  &:last-child {
    border-right: none;
  }
}

/* 表格主体 */
.table-body {
  display: flex;
  flex-direction: column;
}

.table-row {
  display: flex;
  border-bottom: 1px solid #e5e7eb;
}

.table-row:last-child {
  border-bottom: none;
}
.fixed-cell {
  width: 0.24rem;
  text-align: center;
  font-size: 0.14rem;
  font-weight: 500;
  background-color: #b8c5e0;
  border-right: 1px solid #ebebeb;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.match-cell {
  width: 0.24rem;
  border-right: 1px solid #ebebeb;
  display: flex;
  // flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #f8f8f8;
  /*  奇数列是白色*/
  &:nth-child(2n) {
    background-color: #fff;
  }
  &:last-child {
    border-right: none;
  }
}
/* 合并后的对阵样式 */
.team-match {
  display: flex;
  flex-direction: column;
  // padding: .04rem;
}

.team-name {
  font-size: 0.12rem;
  padding: 0.04rem;
}

/* VS行样式 */
.vs {
  font-size: 12px;
  color: #666;
  font-weight: 500;
  text-align: center;
}

/* 比分行样式 */
.score {
  font-size: 0.14rem;
  font-weight: 500;
  color: #2d2d2d;
  text-align: center;
}

/* 赛果行样式 */
.result-row {
  color: #e32222;
  .fixed-cell {
    background-color: #aea1ca;
  }
  .match-cell {
    background: #f9e2e2;
    /*  奇数列是白色*/
    &:nth-child(2n) {
      background-color: #fef2f2;
    }
    &:last-child {
      border-right: none;
    }
  }
}

.issue-number {
  color: #2d2d2d;
  font-size: 0.14rem;
  font-weight: 500;
  padding: 0.08rem 0 0 0.12rem;
  border-top: 1px solid #e0e0e0;
  .issue-bj {
    width: 0.4rem;
    height: 0.06rem;
    // 背景渐变 从左到右
    background: linear-gradient(
      to right,
      #ff9899 0%,
      #ffdddd 30%,
      #fffdfd 100%
    );
    border-radius: 25px;
    margin-top: -0.08rem;
    margin-left: -0.04rem;
  }
}

.status-tag {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  background-color: #4caf50;
  color: white;
}

.status-tag.pending {
  background-color: #ff9800;
}

.prize-info {
  margin: 12px;
  overflow: hidden;
}

.prize-table {
  width: 100%;
  border-collapse: collapse;
  border: 1px solid #b8c5e0;
}

.prize-header {
  display: flex;
  // 从上到下背景渐变
  background: linear-gradient(to bottom, #3da1ff 0%, #69d1ff 100%);
  color: white;
  .prize-cell {
    color: #fff;
  }
}

.prize-row {
  display: flex;
  border-bottom: 1px solid #b8c5e0;
  .prize-cell {
    color: #2d2d2d;
    &:last-child {
      color: #e32222;
    }
  }
}

.prize-row:last-child {
  border-bottom: none;
}

.prize-cell {
  flex: 1;
  padding: 0.1rem 0.05rem;
  color: #585858;
  text-align: center;
  font-size: 0.14rem;
  border-right: 1px solid #b8c5e0;
  &:last-child {
    border-right: none;
  }
}
/* 为合并的单元格添加特殊样式 */
.play-name-cell {
  background-color: #f9f9f9;
  font-weight: 500;
  // 确保合并单元格垂直居中显示
  display: flex;
  align-items: center;
  justify-content: center;
  &.play-name-cell-0 {
    background-color: #c6f8f6;
  }
  &.play-name-cell-1 {
    background-color: #c6f8dd;
  }
}
.table-row {
  border-bottom: 1px solid #f5f5f5;
}

.table-row:last-child {
  border-bottom: none;
}

.table-cell {
  padding: 10px 5px;
  text-align: center;
  font-size: 14px;
  flex: 1;
  min-width: 40px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.vs-cell {
  text-align: left;
  padding-left: 8px;
  color: #666;
}

.score-cell {
  font-weight: 500;
}

.score-cell.result-out {
  color: #e53e3e; /* 结果已出时比分红色 */
}

.pending-score {
  color: #999; /* 结果未出时比分灰色占位符 */
}

.result-row {
  background-color: #fff8e6;
}

.result-cell {
  font-weight: 500;
}

.result-cell.result-out {
  color: #d97706; /* 结果已出时赛果橙色 */
}

.result-cell.selected {
  color: #1677ff; /* 结果未出时选中场次蓝色 */
}

/* 加载状态样式 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  color: #999;
}

.loading-spinner {
  width: 0.3rem;
  height: 0.3rem;
  border: 2px solid #f3f3f3;
  border-top: 2px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 0.1rem;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* 空状态样式 */
.empty-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  color: #999;
}
</style>
