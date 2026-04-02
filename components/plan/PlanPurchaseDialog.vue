<template>
  <!-- 余额不足提示弹窗 -->
  <van-dialog
    v-model:show="insufficientBalanceDialog"
    title="提示"
    :show-cancel-button="true"
    confirm-button-text="去充值"
    cancel-button-text="取消"
    @confirm="handleRecharge"
    @cancel="handleClose"
  >
    <div class="insufficient-message">
      您当前账户剩余钻石不足，请先进行充值
    </div>
  </van-dialog>

  <!-- 购买确认弹窗 -->
  <van-overlay :show="showPurchaseDialog" @click="handleOverlayClick">
    <div class="dialog-wrapper" @click.stop>
      <div class="purchase-dialog">
        <!-- 标题 -->
        <div class="dialog-title">支付订单</div>
        
        <!-- 钻石数量 -->
        <div class="diamond-amount">
          <span class="amount-text">{{ amount }}</span>
          <img 
            src="https://file.jiezuscores.com/web/icon_zuanshi.svg" 
            alt="钻石"
          />
        </div>
        
        <!-- 说明 -->
        <div class="purchase-desc">订购专家方案</div>
        
        <!-- 余额 -->
        <div class="balance-info">
          剩余钻石：{{ diamond }}
        </div>
        
        <!-- 按钮 -->
        <div class="dialog-button" @click="handleConfirm">
          确认支付
        </div>
        
        <!-- 关闭按钮 -->
        <div class="close-button" @click="handleClose">
          ✕
        </div>
      </div>
    </div>
  </van-overlay>
</template>

<script lang="ts" setup>
import { ref, computed, watch } from 'vue'

// ==================== 类型定义 ====================
interface Predict {
  stage: string
  groupName: string
}

// ==================== Props & Emits ====================
const props = withDefaults(defineProps<{
  visible: boolean
  amount?: string | number
  diamond?: string | number
  predicts?: Predict[]
  lostRefund?: boolean
}>(), {
  amount: 0,
  diamond: 0,
  predicts: () => [],
  lostRefund: false
})

const emit = defineEmits<{
  confirm: []
  close: []
  recharge: []
}>()

// ==================== 响应式状态 ====================
const insufficientBalanceDialog = ref(false)

// ==================== 计算属性 ====================
const diamondNum = computed(() => 
  typeof props.diamond === 'string' ? parseFloat(props.diamond) : props.diamond
)

const amountNum = computed(() => 
  typeof props.amount === 'string' ? parseFloat(props.amount) : props.amount
)

const hasEnoughBalance = computed(() => diamondNum.value >= amountNum.value)

const showPurchaseDialog = computed(() => props.visible && hasEnoughBalance.value)

// ==================== 监听 visible 变化 ====================
watch(() => props.visible, (newVal) => {
  if (newVal && !hasEnoughBalance.value) {
    // 余额不足，显示提示弹窗
    insufficientBalanceDialog.value = true
    emit('close') // 关闭主弹窗
  }
})

// ==================== 事件处理 ====================
function handleConfirm() {
  emit('confirm')
}

function handleClose() {
  emit('close')
}

function handleOverlayClick() {
  // 点击遮罩层关闭
  emit('close')
}

function handleRecharge() {
  insufficientBalanceDialog.value = false
  emit('recharge') // 触发充值逻辑
}
</script>

<style lang="less" scoped>
// ==================== 余额不足弹窗样式 ====================
.insufficient-message {
  padding: 0.16em;
  text-align: center;
  font-size: @font-base;
  color: var(--text-secondary);
  line-height: 1.6;
}

// ==================== 弹窗容器 ====================
.dialog-wrapper {
  display: flex;
  align-items: flex-end;  // 底部对齐
  justify-content: center;
  min-height: 100vh;
  padding: 0;  // 移除内边距，让弹窗贴底
}

// ==================== 购买弹窗 ====================
.purchase-dialog {
  position: relative;
  width: 100%;
  max-width: 100vw;
  background: var(--bg-card);
  border-radius: 0.16rem 0.16rem 0 0;  // 只有顶部圆角
  padding: 0.24rem;
  padding-bottom: calc(0.24rem + env(safe-area-inset-bottom));  // 底部安全区域
  .flex-col();
  align-items: center;
  gap: 0.12rem;
  
  // 底部弹出动画
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.dialog-title {
  font-size: @font-lg;
  font-weight: 600;
  color: var(--text-primary);
  text-align: center;
}

.diamond-amount {
  .flex-row-center();
  gap: 0.04em;
  
  img {
    width: 0.28rem;
    height: 0.28rem;
  }
  
  .amount-text {
    font-size: 0.36rem;
    font-weight: 600;
    color: var(--status-danger);
  }
}

.purchase-desc {
  font-size: @font-base;
  color: var(--text-primary);
}

.balance-info {
  font-size: @font-sm;
  color: var(--text-secondary);
}

.dialog-button {
  width: 100%;
  height: 0.44rem;
  background: linear-gradient(282deg, #2970FF 0%, #00ADFF 100%);
  color: var(--text-white);
  font-size: @font-base;
  font-weight: 600;
  border-radius: @radius-md;
  text-align: center;
  .flex-center();
  transition: opacity 0.3s;
  
  &:active {
    opacity: 0.8;
  }
}

.close-button {
  position: absolute;
  top: 0.12rem;
  right: 0.12rem;
  width: 0.24rem;
  height: 0.24rem;
  .flex-center();
  cursor: pointer;
  font-size: @font-lg;
  color: var(--text-muted);
  
  &:active {
    opacity: 0.6;
  }
}
</style>
