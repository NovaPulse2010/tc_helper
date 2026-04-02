<template>
  <div class="match-card" @click="emit('click', match)">
    <div class="match-card__body">
      <!-- 头部：赛事信息和标签 -->
      <div class="match-header">
        <div class="match-info">
          <div class="match-meta">
            <div class="league-name">
              {{ match.gameId > 200 ? match.leagueName : match.seriesName }}
            </div>
            {{ formatTime(match.startTime) }}
            <div v-if="match.bo > 0" class="bo-info">
              BO{{ match.bo }}
            </div>
          </div>
        </div>

        <div class="match-tags">
          <!-- 根据 lotType 显示标签 -->
          <span
            v-if="match.lotType && match.lotType.includes(1)"
            class="match-tag match-tag--jing"
          >
            竞
          </span>
          <span
            v-if="match.lotType && match.lotType.includes(2)"
            class="match-tag match-tag--bei"
          >
            北
          </span>
          <span
            v-if="match.lotType && match.lotType.includes(3)"
            class="match-tag match-tag--14"
          >
            14
          </span>
        </div>
      </div>

      <!-- 主体：比赛内容 -->
      <div class="match-content">
        <!-- 赛事对阵信息 -->
        <div class="match-teams">
          <!-- <div 
            class="attention-area"
            v-if="secondaryTab && (secondaryTab === 'beidan' || secondaryTab === '14chang')"
          > -->
            <p class="match-num">{{ match.matchNum }}</p>
          <!-- </div> -->
          <!-- 主队 -->
          <div class="team team--home">
            <img
              class="team__logo"
              :src="match.homeLogo"
              alt=""
            />
            <div
              class="team__name"
              :style="{ color: match.winTeam === match.home ? '#E95900' : '#212121' }"
            >
              {{ match.homeName }}
            </div>
          </div>

          <!-- 中间比分区域 -->
          <div class="score-area">
            <!-- 未开始 -->
            <div class="match-status" v-if="match.status === 1">
              未开始
            </div>
            <!-- 进行中 -->
            <div class="match-status match-status--live" v-if="match.status === 2">
              <div v-if="match.gameId >= 200" class="status-blink">
                {{ parentStateFilter(match, 200) }}
              </div>
              <span v-else>进行中</span>
            </div>
            <!-- 已结束 -->
            <div class="match-status" v-if="match.status === 3">
              已结束
            </div>
            <div class="match-status" v-if="match.status === 4">
              已取消
            </div>
            <div class="match-status" v-if="match.status === 5">
              推迟
            </div>

            <!-- 未开始显示胜率 -->
            <div class="win-rate" v-if="match.status === 1 || match.status === 5">
               <!-- <div 
                class="attention-area" 
                @click.stop="handleAttention" 
                v-show="match.status === 1"
              >
                <van-icon 
                  name="like-o" 
                  class="attention-icon" 
                  size="0.2rem" 
                  v-if="!match.isAttention" 
                />
                <van-icon 
                  name="like" 
                  class="attention-icon attention-icon--active" 
                  size="0.2rem" 
                  v-else 
                />
                
              </div>
              <p>{{ match.isAttention ? '已关注' : '关注' }}</p> -->
              <img v-show="match.status === 1 || match.status === 5" class="vs-text" src="https://file.okayscore.com/h5_help/icon_vs_30.svg" alt="">
            </div>

            <!-- 已开始/已结束显示比分 -->
            <template v-else>
              <!-- 比分主行 -->
              <div class="score-main">
                <div class="score-side score-side--home">
                  <img
                    class="trophy-icon"
                    v-if="match.winTeam === match.home"
                    src="https://file.jiezuscores.com/web/icon_win.svg"
                    alt=""
                  />
                  <div class="card-indicator card-indicator--red" v-if="match.homeRedCard">
                    {{ match.homeRedCard }}
                  </div>
                  <div class="card-indicator card-indicator--yellow" v-if="match.homeYellowCard">
                    {{ match.homeYellowCard }}
                  </div>
                </div>

                <!-- 体育比分 -->
                <template v-if="match.gameId > 200">
                  <div
                    class="score-number"
                  >
                    {{ match.homeScore }} - {{ match.awayScore }}
                  </div>
                </template>

                <div class="score-side score-side--away">
                  <div class="card-indicator card-indicator--yellow" v-if="match.awayYellowCard">
                    {{ match.awayYellowCard }}
                  </div>
                  <div class="card-indicator card-indicator--red" v-if="match.awayRedCard">
                    {{ match.awayRedCard }}
                  </div>
                  <img
                    class="trophy-icon"
                    v-if="match.winTeam === match.away"
                    src="https://file.jiezuscores.com/web/icon_win.svg"
                    alt=""
                  />
                </div>
              </div>

              <!-- 比分副行 -->
              <template v-if="match.status === 2 || match.status === 3">
                <div class="score-detail" v-if="match.gameId === 202">
                  {{ match.homeFirstHalfScore }} 半场
                  {{ match.awayFirstHalfScore }}
                  {{ match.homeCornerKick }} 角球
                  {{ match.awayCornerKick }}
                </div>
                <div class="score-detail" v-else-if="match.gameId === 201">
                  {{ match.homeThreePointGoals * 3 }} 三分球
                  {{ match.awayThreePointGoals * 3 }}
                </div>
                <div class="score-detail" v-else>
                  {{ match.homeScore }} 全场
                  {{ match.awayScore }}
                </div>
              </template>
            </template>
          </div>

          <!-- 客队 -->
          <div class="team team--away">
            <img
              class="team__logo"
              :src="match.awayLogo"
              alt=""
            />
            <div
              class="team__name"
              :style="{ color: match.winTeam === match.away ? '#C6833A' : '#303133' }"
            >
              {{ match.awayName }}
            </div>
          </div>
        </div>

        <!-- 笔记按钮 -->
        <div class="note-button" @click.stop="handleNote">
          <img
            class="note-icon"
            src="https://file.jiezuscores.com/web/icon_bianji.svg"
            alt=""
          />
        </div>
      </div>

      <!-- 主播直播 -->
      <div class="anchor-rooms" v-if="match.anchorRoomVos">
        <div
          v-for="item in match.anchorRoomVos"
          :key="item.userName"
          class="anchor-room"
        >
          <nuxt-link
            @click.native.stop
            :to="`/live/${item.anchorId}`"
            v-if="item.liveId"
          >
            <img :src="item.userAvatar" alt="" />
          </nuxt-link>
          <div v-else>
            <img :src="item.userAvatar" alt="" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, inject } from "vue";

// 定义props
const props = defineProps({
  match: {
    type: Object,
    required: true,
  },
  from: {
    type: String,
    default: "match",
  },
  // 二级tab类型：'jingzu'（竞足）, 'beidan'（北单）, '14chang'（14场）, 'all'（全部）
  secondaryTab: {
    type: String,
    default: "",
  },
});

// 定义emits
const emit = defineEmits(["click", "attention", "note"]);

// 从父组件获取状态过滤函数和配置信息
const parentStateFilter = inject("stateFilter", (match, gameId) => {
  return "进行中";
});

const parentConfig = inject("config", { public: { NUXT_CHANNEL: "" } });

// 格式化时间
const formatTime = (timeStamp) => {
  const dayjs = inject("dayjs");
  if (props.from === "followedMatches") {
    return dayjs.unix(timeStamp).format("YYYY-MM-DD HH:mm");
  } else {
    if (dayjs) {
      return dayjs.unix(timeStamp).format("HH:mm");
    }
    // 默认实现
    const date = new Date(timeStamp * 1000);
    return `${String(date.getHours()).padStart(2, "0")}:${String(
      date.getMinutes()
    ).padStart(2, "0")}`;
  }
};

// 处理关注
const handleAttention = () => {
  emit("attention", props.match);
};

// 处理笔记
const handleNote = () => {
  emit("note", props.match);
};
</script>

<style scoped lang="less">
// ==================== 主容器 ====================
.match-card {
  width: 100%;
  margin: 0 auto 0.08rem;
  background-color: #fff;
  border-radius: 0.15rem;
  min-height: 0.9rem;
  box-sizing: border-box;
}

.match-card__body {
  position: relative;
  width: 100%;
  color: #212121;
  padding: 0.1rem 0.12rem;
}

// ==================== 头部区域 ====================
.match-header {
  .flex-between();
  margin-bottom: 0.16rem;
}

.match-info {
  .flex-row-center();
}

.match-meta {
  .flex-row-center();
  font-size: 0.1rem;
  color: #969696;
  gap: 0.04rem;
  
  .league-name {
    max-width: 1.4rem;
    .text-ellipsis();
  }
  
  .bo-info {
    margin-left: 0.04rem;
  }
}

// ==================== 比赛标签 ====================
.match-tags {
  .flex-row();
  gap: 0.04rem;
}

.match-tag {
  width: 0.14rem;
  height: 0.14rem;
  line-height: 0.14rem;
  text-align: center;
  border-radius: 0.04rem;
  font-size: 0.08rem;
  font-weight: 500;
  color: #fff;
  
  &--jing {
    background: #FF7371; // 竞彩专用色
  }
  
  &--bei {
    background: #FFA639; // 北单专用色
  }
  
  &--14 {
    background: #AB78FE; // 14场专用色
  }
}

// ==================== 比赛内容区域 ====================
.match-content {
  .flex-row();
  gap: var(--space-xs);
}

// ==================== 关注区域 ====================
.attention-area {
  // .flex-center(); // 使用Mixin
  .flex-column();
  width: 0.2rem;
  height: 0.2rem;
  flex-shrink: 0;
  gap: var(--space-xs);
}

.attention-icon {
  color: var(--text-muted);
  
  &--active {
    background: linear-gradient(45deg, #FF8753 0%, #F2571F 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
}

.match-num {
  font-size: 0.12rem;
  color: #DC3223;
}

// ==================== 赛事对阵信息 ====================
.match-teams {
  flex: 1;
  .flex-row();
  // align-items: stretch;
  align-items: center;
  gap: var(--space-xs);
  .match-num{
    position: relative;
    bottom: -0.12rem;
    left: 0;
    color: #DC3223;
    font-size: 0.12rem;
  }
}

// ==================== 队伍信息 ====================
.team {
  .flex-col();
  align-items: center;
  width: 0.7rem;
  gap: 0.06rem;
  
  &__logo {
    width: 0.18rem;
    height: 0.18rem;
  }
  
  &__name {
    font-size: 0.13rem;
    font-weight: 500;
    width: 0.65rem;
    text-align: center;
    .text-ellipsis();
  }
}

// ==================== 比分区域 ====================
.score-area {
  .flex-column();
  flex: 1;
  font-size: 0.12rem;
}

.match-status {
  position: absolute;
  top: 0.08rem;
  font-size: 0.12rem;
  color: #969696;
  
  &--live {
    color: #212121;
  }
}

.status-blink {
  animation: fade 1s infinite;
}

@keyframes fade {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

// ==================== 胜率显示 ====================
.win-rate {
  .flex-col();
  align-items: center;
  gap: var(--space-xs);
  // &__text {
  //   font-size: 0.1rem;
  //   color: var(--text-tertiary);
  // }
}

.vs-text {
  width: 0.24rem;
  height: 0.24rem;
}

// ==================== 比分显示 ====================
.score-main {
  .flex-center();
  width: 100%;
  gap: var(--space-xs);
  margin-bottom: var(--space-md);
}

.score-side {
  .flex-row-center();
  flex: 1;
  
  &--home {
    justify-content: flex-end;
  }
  
  &--away {
    justify-content: flex-start;
  }
}

.score-number {
  min-width: 0.75rem;
  font-size: 0.16rem;
  font-weight: bold;
  color: var(--text-primary);
  text-align: center;
  
  &--red {
    color: #DC3223 !important;
  }
}

// ==================== 卡牌图标 ====================
.card-indicator {
  width: 0.12rem;
  height: 0.16rem;
  border-radius: var(--radius-sm);
  text-align: center;
  line-height: 0.16rem;
  font-size: 0.12rem;
  color: var(--text-white);
  margin: 0 0.01rem;
  
  &--yellow {
    background: #fcc346; // 黄牌专用色
  }
  
  &--red {
    background: #DC3223;
  }
}

.trophy-icon {
  width: 0.2rem;
  height: 0.2rem;
}

// ==================== 比分详情 ====================
.score-detail {
  font-size: 0.1rem;
  color: var(--text-tertiary);
}

// ==================== 笔记按钮 ====================
.note-button {
  .flex-center();
  width: 0.24rem;
  flex-shrink: 0;
}

.note-icon {
  width: 0.2rem;
  height: 0.2rem;
}

// ==================== 主播直播房间 ====================
.anchor-rooms {
  .flex-row();
  gap: var(--space-xs);
  margin-top: var(--space-xs);
}

.anchor-room {
  img {
    width: 0.32rem;
    height: 0.32rem;
    border-radius: 50%;
  }
}
</style>
