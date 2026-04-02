<template>
  <div class="record-card">
    <div class="buybox">
      <p>购票记录</p>
    </div>
    <div class="stats-grid">
      <!-- 待出票 -->
      <div class="stat-item" @click="$emit('view-status', 2)">
        <span class="count">{{ stats.awaitOpen || 0 }}</span>
        <span class="label">待出票</span>
      </div>
      <!-- 待开奖 -->
      <div class="stat-item" @click="$emit('view-status', 3)">
        <span class="count">{{ stats.awaitTick || 0 }}</span>
        <span class="label">待开奖</span>
      </div>
      
      <!-- 已中奖 -->
      <div class="stat-item" @click="$emit('view-status', 1)">
        <div class="count-wrapper">
          <span class="count">{{ stats.won || 0 }}</span>
          <!-- 红点提示 -->
          <div v-if="stats.isShow" class="red-dot"></div>
        </div>
        <span class="label">已中奖</span>
      </div>
      <!-- 未中奖 -->
      <div class="stat-item" @click="$emit('view-status', 4)">
        <span class="count">{{ stats.lost || 0 }}</span>
        <span class="label">未中奖</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  stats: {
    awaitOpen: number;
    awaitTick: number;
    lost: number;
    won: number;
    isShow: boolean;
  }
}>();

defineEmits(['view-status']);
</script>

<style lang="less" scoped>
.record-card {
  width: 100%;
//   max-width: 3.51rem; // 略微加宽适配 4 列
  margin: 0 auto 0.2rem;
  padding: 0.16rem 0.1rem 0.24rem;
  background: linear-gradient(180deg, #fee, #fff);
  border-radius: 0.14rem;
  box-sizing: border-box;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03); // 添加淡淡的投影，更有质感

  .buybox {
    display: flex;
    justify-content: space-between;
    padding-bottom: 0.08rem;
    p {
      font-size: 32px;
    }
  }
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    align-items: center;
  }

  .stat-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
    cursor: pointer;

    &:active {
      opacity: 0.7;
    }

    .count-wrapper {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .count {
      font-size: 0.28rem; // 对应截屏中的大字号
      font-weight: 500;
      color: #333333;
      line-height: 1.2;
      margin-bottom: 0.08rem;
    }

    .red-dot {
      position: absolute;
      top: 0.04rem;
      right: -0.1rem;
      width: 0.08rem;
      height: 0.08rem;
      background-color: #FF4D4F;
      border-radius: 50%;
    }

    .label {
      font-size: 0.13rem;
      color: #777777; // 较淡的灰色
      font-weight: 400;
    }
  }
}
</style>
