<template>
  <NavBar :title="$t('通知设置')">
    <img
      class="nav_left"
      src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
      alt=""
    />
  </NavBar>
  <div class="menu_section bottom_menu">
    <div class="notice_set">
        
        <van-cell center title="订单状态更新提醒">
        <template #right-icon>
            <van-switch v-model="noticeCheckedOrder" @change="handleSwitchChange('1', $event)" />
        </template>
        </van-cell>
        <van-cell center title="比赛状态更新提醒">
        <template #right-icon>
            <van-switch v-model="noticeCheckedGame" @change="handleSwitchChange('2', $event)" />
        </template>
        </van-cell>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { showConfirmDialog } from 'vant';

const { t } = useI18n();
const noticeCheckedOrder = ref(false);
const noticeCheckedGame = ref(false);

// 通知设置
const handleSwitchChange = (type: string, newVal: boolean) => {
  
  let notice_name = type == '1' ? '订单状态' : '比赛状态';
  notice_name += '更新提醒';
  
  // 先保存当前状态，用于取消时恢复
  const oldVal = type == '1' ? !noticeCheckedOrder.value : !noticeCheckedGame.value; 


  // 更新状态（v-model会自动更新，但这里为了确认流程，先更新）
  if (type == '1') {
    noticeCheckedOrder.value = newVal;
  } else if (type == '2') {
    noticeCheckedGame.value = newVal;
  }
  
  showConfirmDialog({
    title: '确认',
    message: `${newVal ? '开启' : '关闭'}${notice_name}？`,
  }).then(() => {
    console.log('确认');
    // on confirm - 状态已更新，无需再处理
    if (type === '1') {
      // 处理订单状态更新提醒的业务逻辑
    } else if (type === '2') {
      // 处理比赛状态更新提醒的业务逻辑
    }
  }).catch(() => {
    // 取消时恢复原来的状态
    type == "1" ? noticeCheckedOrder.value = oldVal : noticeCheckedGame.value = oldVal;

  });
}

</script>
<style lang="less" scoped>
.menu_section {
    background: #fff;

    margin: 0 auto;
    width: 100%;
}
.bottom_menu {
    border-top: 0.1rem solid #f4f4f4;
}
menu_section {
    background: #fff;

    margin: 0 auto;
    width: 100%;
}

</style>
