<template>
  <van-dialog v-model:show="visible" :show-confirm-button="false" class="success-dialog-custom">
    <div class="success-popup-content">
      <div class="success-icon-wrap">
        <div class="title">领取成功</div>
      </div>
      
      <div class="summary-box">
        本次共领取：<span class="red-text">{{ formatMoney(amount) }}</span>
      </div>

      <div class="info-list">
        <div class="info-row">
          <span class="label">银行名称：</span>
          <span class="value">{{ bankInfo.subbranch }}</span>
        </div>
        <div class="info-row">
          <span class="label">银行卡号：</span>
          <span class="value">{{ maskCardNumber(bankInfo.cardNumber) }}</span>
        </div>
      </div>

      <div class="tip-text">7个工作日内转账到该银行卡，请注意查收</div>
      
      <div class="footer-btn" @click="handleConfirm">确定</div>
    </div>
  </van-dialog>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: boolean;
  amount: number;
  bankInfo: {
    name: string;
    cardNumber: string;
    subbranch: string;
  };
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'confirm'): void;
}>();

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
});

const handleConfirm = () => {
  visible.value = false;
  emit('confirm');
};

const maskCardNumber = (num: string) => {
  if (!num) return '';
  if (num.length <= 8) return num;
  return num.slice(0, 4) + ' **** **** ' + num.slice(-4);
};

const formatMoney = (val: number | string) => {
  const num = Number(val);
  if (isNaN(num)) return '0.00';
  return num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};
</script>

<style lang="less" scoped>
.success-dialog-custom {
  width: 3rem !important;
  border-radius: 0.16rem !important;
  overflow: hidden;
  
  .success-popup-content {
    padding: 0.3rem 0.2rem 0.2rem;
    text-align: center;
    
    .success-icon-wrap {
      margin-bottom: 0.2rem;
      .title {
        font-size: 0.18rem;
        font-weight: 600;
        color: #333;
      }
    }
    
    .summary-box {
      border: 1px dashed #F9412D;
      border-radius: 0.08rem;
      padding: 0.12rem;
      margin-bottom: 0.2rem;
      font-size: 0.15rem;
      color: #333;
      .red-text { color: #F9412D; font-weight: bold; }
    }
    
    .info-list {
      text-align: left;
      border-bottom: 1px solid #f0f0f0;
      padding-bottom: 0.16rem;
      margin-bottom: 0.16rem;
      
      .info-row {
        margin-bottom: 0.08rem;
        font-size: 0.14rem;
        display: flex;
        .label { color: #333; flex-shrink: 0; }
        .value { color: #333; word-break: break-all; }
      }
    }
    
    .tip-text {
      font-size: 0.13rem;
      color: #999;
      margin-bottom: 0.24rem;
    }
    
    .footer-btn {
      color: #F9412D;
      font-size: 0.17rem;
      font-weight: 600;
      padding: 0.1rem 0;
      cursor: pointer;
    }
  }
}
</style>
