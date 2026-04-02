<template>
  <div v-if="visible" class="purchase-bar">
    <!-- 免责声明 -->
    <div class="disclaimer-tip">
      <img 
        src="https://img.pandascore.live/images/d07b6c11-6439-4226-bcbe-5422ba0005d4_24_24.png" 
        alt=""
      />
      <span>观点仅供参考，不提倡且不提供任何购彩业务</span>
    </div>
    
    <!-- 购买信息 -->
    <div class="purchase-content">
      <div class="purchase-info">
        <div class="price-row">
          <span class="label">需支付：</span>
          <span class="amount">{{ amount }}</span>
          <img src="https://file.jiezuscores.com/web/icon_zuanshi.svg" alt="">
        </div>
        <div v-if="diamond !== undefined" class="balance-row">
          钻石余额：{{ diamond }}
        </div>
      </div>
      
      <div class="purchase-button" @click="$emit('purchase')">
        立即购买
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
// ==================== Props & Emits ====================
const props = withDefaults(defineProps<{
  amount?: string | number
  diamond?: string | number
  visible: boolean
}>(), {
  amount: 0,
  diamond: 0,
  visible: false
})

const emit = defineEmits<{
  purchase: []
}>()
</script>

<style lang="less" scoped>
// ==================== 购买栏样式 ====================
.purchase-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
  background: var(--bg-card);
  // box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.1);
}

.disclaimer-tip {
  padding: 0 0.08rem;
  height: 0.22rem;
  line-height: 0.22rem;
  background: #FAFAFA;;
  .flex-row();
  align-items: center;
  gap: 0.04em;
  
  img {
    width: 0.12rem;
    height: 0.12rem;
  }
  
  span {
    font-size: 0.11rem;
    color: #3F82FF;
  }
}

.purchase-content {
  .flex-center();
}

.purchase-info {
  padding-left: 0.24rem;
  flex: 1;
}

.price-row {
  .flex-row-center();
  font-size: @font-sm;
  color: var(--text-secondary);
  
  .amount {
    font-size: @font-lg;
    font-weight: 600;
    color: var(--status-danger);
  }
  img{
    width: 0.2rem;
    height: 0.2rem;
  }
}

.balance-row {
  font-size: @font-sm;
  color: var(--text-secondary);
}

.purchase-button {
  width: 1.33rem;
  height: 0.54rem;
  padding: 0.08rem 0.16em;
  background: linear-gradient( 282deg, #2970FF 0%, #00ADFF 100%);
  color: var(--text-white);
  font-size: @font-md;
  font-weight: 600;
  white-space: nowrap;
  .flex-center();
  transition: opacity 0.3s;
  
  &:active {
    opacity: 0.8;
  }
}
</style>
