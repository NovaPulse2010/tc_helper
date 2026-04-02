<template>
  <div class="sheet_sure">
       <!-- 使用v-if避免不必要的DOM渲染 -->
      <van-action-sheet
        v-if="props.sheetState.show"
        v-model:show="props.sheetState.show"
        @cancel="handleCancel"
        cancel-text="取消"
        close-on-click-action
      >
        <div class="content" v-html="props.sheetState.message"></div>
        <div class="sheet_sure_btn" @click="handleSure">{{props.sheetState.button_text}}</div>
      </van-action-sheet>
  </div>
 
</template>

<script lang="ts" setup>
import { showToast } from 'vant';

// 定义组件接收的props并设置默认值
const props = withDefaults(defineProps<{
  sheetState: {
    show: boolean;
    button_text: string;
    message?: string;
    duration?: number;
  } 
}>(), {
  sheetState: () => ({
    show: false,
    button_text: '确认操作',
    message: '确认操作？',
    duration: 1000
  })
});

// 定义组件发送的事件 - 必须在顶层作用域
const emit = defineEmits(['sureCancle']);

const handleSure = () => {
  emit('sureCancle');
};

// 处理取消操作
const handleCancel = () => {
  
};
</script>

<style lang="less" scoped>
.sheet_sure {
  :deep(.van-action-sheet) {
    color: #363636;
    height: 580px;
    margin: auto;
    width: 702px;
    left: 50%;
    transform: translateX(-50%);
    bottom: 68px;
    background-color: transparent;
  }
  :deep(.van-action-sheet__header) {
    background-color: #fff;

  }
  :deep(.van-action-sheet__content) {
    background-color: #fff;
    border-radius: 0 0 28px 28px;
    position: relative;
    
    .content {
      width: 90%;
      margin: auto;
      padding-top: 56px;
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      font-size: 28px;
      color: #363636;
      line-height: 40px;
    }
    .sheet_sure_btn {
      width: 100%;
      text-align: center;
      font-size: 32px;
      color: #DC3223;
      line-height: 40px;
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      bottom: 34px;
    }
  }
  :deep(.van-action-sheet__gap) {
    background: unset;
    height: 24px;
  }
  :deep(.van-action-sheet__cancel) {
    border-radius: 28px;
    font-size: 32px;
  }
}

</style>
