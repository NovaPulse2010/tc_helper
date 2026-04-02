<template>
  <div class="match-header" @click="$emit('match-click')">
    <!-- 中奖状态图标 -->
    <img
      v-if="matchPlanStatus === 1"
      class="hit-status-icon"
      src="https://file.okayscore.com/icon/zhong_50.svg"
      alt="命中"
    />
    <img
      v-else-if="matchPlanStatus === 0"
      class="hit-status-icon"
      src="https://file.okayscore.com/icon/no_zhong_50.svg"
      alt="未命中"
    />

    <!-- 赛事信息 -->
    <div class="match-league">
      <span class="league-name">{{ matchInfo.comp }}</span>
      <span class="match-time">
        {{ matchStatus === 3 ? '完赛' : formatMatchTime(matchInfo.matchTime) }}
      </span>
    </div>

    <!-- 队伍对阵 -->
    <div class="match-teams">
      <div class="team">
        <img
          :src="matchInfo.homeLogo"
          :alt="matchInfo.home"
          class="team-logo"
        />
        <span class="team-name">{{ matchInfo.home }}</span>
      </div>

      <div class="vs-content">
        <!-- 比赛已结束显示比分，否则显示VS -->
        <span v-if="matchStatus === 3" class="score-text">
          {{ homeScore ?? 0 }} : {{ awayScore ?? 0 }}
        </span>
        <!-- <span v-else class="vs-text">VS</span> -->
         <img v-else class="vs-img" src="https://file.okayscore.com/icon/icon_vs.svg" alt="">
      </div>

      <div class="team">
        <img
          :src="matchInfo.awayLogo"
          :alt="matchInfo.away"
          class="team-logo"
        />
        <span class="team-name">{{ matchInfo.away }}</span>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
// ==================== 类型定义 ====================
interface MatchInfo {
  comp: string
  home: string
  away: string
  homeLogo: string
  awayLogo: string
  matchTime: number
}

// ==================== Props & Emits ====================
defineProps<{
  matchInfo: MatchInfo
  matchStatus?: number // 1-未开始，2-进行中，3-已结束
  matchPlanStatus?: number // 0-已开未中，1-已开中奖，9-未开奖
  homeScore?: number | null // 主队比分
  awayScore?: number | null // 客队比分
}>()

defineEmits<{
  'match-click': []
}>()

// ==================== 时间格式化 ====================
const dayjs = useDayjs()

function formatMatchTime(timestamp: number): string {
  if (!timestamp) return ''
  return dayjs(timestamp * 1000).format('MM-DD HH:mm')
}
</script>

<style lang="less" scoped>
// ==================== 比赛头部样式 ====================
.match-header {
  position: relative; // 添加相对定位
  // padding: 0.12rem;
  transition: background 0.3s;
}

// 中奖状态图标
.hit-status-icon {
  position: absolute;
  top: -0.2rem;
  right: -0.1rem;
  width: 0.6rem;
  height: 0.6rem;
  z-index: 1;
}

.match-league {
  .flex-center();
  gap: 0.04rem;
  margin-bottom: 0.08rem;
}

.league-name {
  font-size: @font-base;
  font-weight: 600;
  color: #dc3223;
}

.match-time {
  font-size: @font-sm;
  color: #969696;
}

.match-teams {
  .flex-row();
  align-items: center;
  justify-content: center;
  gap: 0.16em;
  // margin-bottom: 0.12rem;
}

.team {
  .flex-col();
  align-items: center;
  gap: 0.04em;
  flex: 1;
  min-width: 0;
}

.team-logo {
  width: 0.3rem;
  height: 0.3rem;
  object-fit: contain;
}

.team-name {
  font-size: @font-base;
  color: #363636;
  text-align: center;
  .text-ellipsis();
  max-width: 1rem;
}

.vs-content {
  .flex-column();
  gap: 0.04em;
}

// .vs-text {
//   font-size: @font-lg;
//   font-weight: bold;
//   color: var(--text-primary);
// }
.vs-img{
  width: 0.36rem;
  height: 0.36rem;
}

// 比分显示
.score-text {
  font-size: @font-lg;
  font-weight: bold;
}
</style>
