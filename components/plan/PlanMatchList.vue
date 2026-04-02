<template>
  <div class="match-list">
    <!-- 未支付：显示遮罩 -->
    <template v-if="!isPaid">
      <div v-for="(match, index) in matches" :key="index" class="match-card">
        <MatchHeader
          v-if="match.matchInfo"
          :match-info="match.matchInfo"
          @match-click="$emit('match-click', match)"
        />
      </div>

      <!-- 支付提示 -->
      <div class="pay-prompt">
        <img src="https://file.jiezuscores.com/web/icon_suo.svg" alt="" />
        <p>支付后查看推荐项</p>
      </div>
    </template>

    <!-- 已支付：显示完整内容 -->
    <template v-else>
      <div v-for="(match, index) in matches" :key="index" class="match-card">
        <!-- 比赛头部 -->
        <MatchHeader
          v-if="match.matchInfo"
          :match-info="match.matchInfo"
          :match-status="match.matchStatus"
          :match-plan-status="match.matchPlanStatus"
          :home-score="match.homeScore"
          :away-score="match.awayScore"
          @match-click="$emit('match-click', match)"
        />

        <!-- 推荐玩法 -->
        <div
          v-if="match.predicts && match.predicts.some((p) => !p.isBonusPlay)"
          class="predict-section"
        >
          <div class="section-title">推荐玩法</div>

          <div
            v-for="(predict, pIndex) in match.predicts.filter(
              (p) => !p.isBonusPlay
            )"
            :key="'rec-' + pIndex"
            class="predict-row"
          >
            <div class="predict-type">
              <!-- 让球数 (仅让球玩法) -->
              <span
                v-if="predict.playType === 'rq' && predict.handicap"
                class="handicap-value"
              >
                {{ predict.handicap }}
              </span>
              <!-- 玩法名称 -->
              <span>{{ predict.groupName }}</span>
              <!-- 玩法状态图标 -->
              <img
                v-if="predict.playTypeStatus === 1"
                class="play-status-icon"
                src="https://file.okayscore.com/icon/icon_zhong.svg"
                alt="中"
              />
              <img
                v-else-if="predict.playTypeStatus === 0"
                class="play-status-icon"
                src="https://file.okayscore.com/icon/icon_zhong_no.svg"
                alt="未中"
              />
            </div>
            <div class="predict-options">
              <div
                v-for="option in predict.options"
                :key="option.id"
                :class="[
                  'option-item',
                  {
                    'option--user-selected': option.isUserSelected,
                    'option--other-hit': !option.isUserSelected && option.isHit,
                  },
                ]"
              >
                <!-- 主推/次推/末推标签 -->
                <span
                  v-if="option.recommendLevel === 1"
                  class="level-badge badge--primary"
                  >首推</span
                >
                <span
                  v-else-if="option.recommendLevel === 2"
                  class="level-badge badge--secondary"
                  >次推</span
                >
                <span
                  v-else-if="option.recommendLevel === 3"
                  class="level-badge badge--tertiary"
                  >末推</span
                >

                <!-- 选项名称 -->
                <div class="option-content">
                  <span class="option-name">{{ option.name }}</span>
                  <span v-if="option.odds" class="option-odds">{{
                    option.odds
                  }}</span>
                </div>

                <!-- 命中图标 -->
                <img
                  v-if="option.isUserSelected && option.isHit"
                  class="hit-icon"
                  src="https://file.jiezuscores.com/web/icon_dui_20.svg"
                  alt="命中"
                />
                <img
                  v-else-if="!option.isUserSelected && option.isHit"
                  class="hit-icon"
                  src="https://file.jiezuscores.com/web/icon_dui_red_20.svg"
                  alt="命中"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- 附赠玩法 -->
        <div
          v-if="match.predicts && match.predicts.some((p) => p.isBonusPlay)"
          class="predict-section bonus-section"
        >
          <div class="section-title">
            附赠玩法
            <span class="section-subtitle">（结果不计入作者战绩）</span>
          </div>

          <div
            v-for="(predict, pIndex) in match.predicts.filter(
              (p) => p.isBonusPlay
            )"
            :key="'bonus-' + pIndex"
            class="predict-row"
          >
            <div class="predict-type">
              <!-- 让球数 (仅让球玩法) -->
              <span
                v-if="predict.playType === 'rq' && predict.handicap"
                class="handicap-value"
              >
                {{ predict.handicap }}
              </span>
              <!-- 玩法名称 -->
              <span>{{ predict.groupName }}</span>
              <!-- 玩法状态图标 -->
              <img
                v-if="predict.playTypeStatus === 1"
                class="play-status-icon"
                src="https://file.okayscore.com/icon/icon_zhong.svg"
                alt="中"
              />
              <img
                v-else-if="predict.playTypeStatus === 0"
                class="play-status-icon"
                src="https://file.okayscore.com/icon/icon_zhong_no.svg"
                alt="未中"
              />
            </div>
            <div class="predict-options">
              <div
                v-for="option in predict.options"
                :key="option.id"
                :class="[
                  'option-item',
                  {
                    'option--user-selected': option.isUserSelected,
                    'option--other-hit': !option.isUserSelected && option.isHit,
                  },
                ]"
              >
                <!-- 选项名称 -->
                <div class="option-content">
                  <span class="option-name">{{ option.name }}</span>
                  <span v-if="option.odds" class="option-odds">{{
                    option.odds
                  }}</span>
                </div>

                <!-- 命中图标 -->
                <img
                  v-if="option.isUserSelected && option.isHit"
                  class="hit-icon"
                  src="https://file.jiezuscores.com/web/icon_dui_20.svg"
                  alt="命中"
                />
                <img
                  v-else-if="!option.isUserSelected && option.isHit"
                  class="hit-icon"
                  src="https://file.jiezuscores.com/web/icon_dui_red_20.svg"
                  alt="命中"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script lang="ts" setup>
import MatchHeader from './MatchHeader.vue'

// ==================== 类型定义 ====================
interface MatchInfo {
  comp: string
  home: string
  away: string
  homeLogo: string
  awayLogo: string
  matchTime: number
  isFollow?: boolean
}

interface PredictOption {
  id: string | number
  name: string
  recommendLevel?: number
  isHit?: boolean
  isMiss?: boolean
  isUserSelected?: boolean // 用户是否选择了这个选项
  odds?: string // 赔率
}

interface Predict {
  groupName: string
  isBonusPlay: boolean
  options: PredictOption[]
}

interface Match {
  matchInfo?: MatchInfo
  predicts?: Predict[]
}

// ==================== Props & Emits ====================
defineProps<{
  matches: Match[]
  isPaid: boolean
  seriesName?: string
  matchStartTime?: number
}>()

defineEmits<{
  'match-click': [match: any]
}>()
</script>

<style lang="less" scoped>
// ==================== 比赛列表样式 ====================
.match-list {
  display: flex;
  flex-direction: column;
}

.match-card {
  padding-top: 0.12rem;
  background: #fff5f5;
  // overflow: hidden;
  border-bottom: 1px solid #ffeeec;
  border-radius: 0.1rem;
  &:last-child {
    border-bottom: none;
  }
}

// ==================== 支付提示 ====================
.pay-prompt {
  width: 100%;
  height: 0.4rem;
  background: linear-gradient(90deg, #fbead8 0%, #ffd7ac 100%);
  border-radius: @radius-md;
  .flex-center();
  gap: 0.08rem;
  color: #9b7153;
  font-size: @font-md;

  img {
    width: 0.32rem;
    height: 0.32rem;
  }
}

// ==================== 预测区域 ====================
.predict-section {
  padding: 0.16rem;
  // border-top: 1px solid var(--border-light);

  &.bonus-section {
    background: rgba(16, 172, 132, 0.02);
  }
}

.section-title {
  font-size: @font-base;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 0.12rem;
  .flex-row();
  align-items: center;
  gap: 0.04em;
}

.section-subtitle {
  font-size: @font-xs;
  color: var(--text-muted);
  font-weight: 400;
}

.predict-row {
  display: flex;
  gap: 0.06rem;
  margin-bottom: 0.06rem;
  align-items: center; // 改为居中对齐

  &:last-child {
    margin-bottom: 0;
  }
}

.predict-type {
  position: relative;
  flex-shrink: 0;
  width: 0.67rem;
  padding: 0 0.04em;
  background: #fff;
  color: #363636;
  font-size: @font-sm;
  border-radius: @radius-md;
  .flex-center();
  text-align: center;
  height: 0.44rem;
  white-space: nowrap; // 不换行
  overflow: hidden; // 超出隐藏
  text-overflow: ellipsis; // 文字省略号
  gap: 0.02rem; // 让球数和文字之间的间距
}

// 让球数
.handicap-value {
  color: var(--status-danger);
  font-weight: 600;
}

// 玩法状态图标
.play-status-icon {
  .absolute(0,auto,auto,0);
  width: 0.16rem;
  height: 0.16rem;
}

.predict-options {
  flex: 1;
  display: flex;
  height: 0.44rem;
  gap: 0.06rem;
  overflow-x: auto; // 横向滚动
  overflow-y: hidden;
  flex-wrap: nowrap; // 不换行

  // 隐藏滚动条
  &::-webkit-scrollbar {
    display: none;
  }
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.option-item {
  position: relative;
  min-width: 0.44rem;
  padding: 0.04em 0.08rem;
  background: #fff;
  color: #969696;
  font-size: @font-sm;
  font-weight: 500;
  border-radius: @radius-sm;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  width: 0.76rem;
  transition: all 0.3s;

  // 主推玩法命中背景色
  &.option--user-selected {
    background: #dc3223;
    color: #fff;
  }

  // 附赠玩法命中背景色
  &.option--other-hit {
    background: #f2e6e6 !important;
  }
}

.option-content {
  .flex-col();
  align-items: center;
  gap: 0.02rem;
  width: 100%;
}

.option-name {
  font-size: @font-base;
  text-align: center;
  line-height: 1.3;
  // color: #8b919b;
}

.option-odds {
  font-size: @font-xs;
  color: #969696;
  line-height: 1;
}

.level-badge {
  .absolute(0,0,auto,auto);
  padding: 0.01rem 0.04rem;
  font-size: 0.08rem;
  color: #fff;
  border-radius: 0.04rem;
  line-height: 1.2;

  &.badge--primary {
    background: #ff575a;
  }

  &.badge--secondary {
    background: #3ed655;
  }
  &.badge--tertiary {
    background: #ffa82e;
  }
}

.hit-icon {
  .absolute(auto,0,0,auto);
  width: 0.2rem;
  height: 0.2rem;
}
</style>
