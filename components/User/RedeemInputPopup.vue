<template>
  <van-popup
    :show="modelValue"
    round
    position="bottom"
    :close-on-click-overlay="true"
    @update:show="$emit('update:modelValue', $event)"
    @closed="resetForm"
  >
    <div class="popup-header">
      <div class="close-icon" @click="$emit('update:modelValue', false)">
        <van-icon name="cross" />
      </div>
      <div class="popup-title">{{ popupTitle }}</div>
      <div class="amount-card">
        <span class="label-text">{{ labelText }}</span>
        <span class="num">{{ formatMoney(amount) }}</span>
      </div>
    </div>

    <div class="form-container">
      <div class="form-title">银行账户</div>
      <div class="input-group">
        <van-field v-model="form.subbranch" placeholder="开户行名称" class="custom-field" clearable maxlength="50" />
        <van-field v-model="form.cardNumber" type="digit" placeholder="银行卡号" class="custom-field" clearable maxlength="19" />
        <van-field v-model="form.name" placeholder="开户人" class="custom-field" clearable maxlength="20" />
      </div>
      <van-button class="confirm-btn" round block :loading="loading" :disabled="loading" @click="handleSubmit">
        领取返利
      </van-button>
    </div>
  </van-popup>
</template>

<script setup lang="ts">
import { showToast } from 'vant';

const props = withDefaults(defineProps<{
  modelValue: boolean;
  amount?: number;
  loading?: boolean;
  popupTitle?: string;
  labelText?: string;
  bankInfo?: { name: string; cardNumber: string; subbranch: string };
}>(), {
  amount: 0,
  popupTitle: '领取返利',
  labelText: '返利金额:',
  bankInfo: () => ({ name: '', cardNumber: '', subbranch: '' }),
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'submit', form: { name: string; cardNumber: string; subbranch: string }): void;
}>();

const form = reactive({ name: '', cardNumber: '', subbranch: '' });

// 弹窗打开时用外部传入的银行卡信息初始化
watch(() => props.modelValue, (val) => {
  if (val && props.bankInfo) {
    form.name = props.bankInfo.name || '';
    form.cardNumber = props.bankInfo.cardNumber || '';
    form.subbranch = props.bankInfo.subbranch || '';
  }
});

const handleSubmit = () => {
  if (!form.subbranch.trim()) return showToast('请输入开户行名称');
  if (!form.cardNumber.trim()) return showToast('请输入银行卡号');
  if (!form.name.trim()) return showToast('请输入开户人');
  emit('submit', { ...form });
};

const formatMoney = (val: number | string) => {
  const num = Number(val);
  if (Number.isNaN(num)) return '0.00';
  return num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const resetForm = () => { form.name = ''; form.cardNumber = ''; form.subbranch = ''; };
defineExpose({ resetForm });
</script>

<style lang="less" scoped>
.popup-header {
  padding: 0.2rem;
  text-align: center;
  position: relative;
  .close-icon {
    position: absolute; right: 0.2rem; top: 0.2rem;
    font-size: 0.24rem; color: #999; cursor: pointer;
  }
  .popup-title { font-size: 0.18rem; font-weight: 500; color: #333; }
  .amount-card {
    display: inline-flex; align-items: baseline; color: #F9412D;
    .label-text { font-size: 0.16rem; margin-right: 0.08rem; }
    .num { font-size: 0.24rem; font-weight: bold; }
  }
}
.form-container {
  padding: 0 0.2rem 0.2rem;
  .form-title { font-size: 0.15rem; color: #999; margin-bottom: 0.16rem; }
  .custom-field {
    background: #F4F5F7; margin-bottom: 0.16rem;
    border-radius: 0.12rem; padding: 0.12rem 0.16rem;
  }
  .confirm-btn {
    height: 0.48rem; background: #DC3223; border: none;
    font-size: 0.18rem; font-weight: 500; color: #fff; border-radius: 0.12rem;
  }
}
</style>
