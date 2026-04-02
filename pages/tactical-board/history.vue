<template>
  <div class="tactical_history common_new_bg">
    <!-- 导航栏 -->
    <NavBar title="方案列表">
      <img
        class="nav_left"
        src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
        alt=""
      />
    </NavBar>
    <HistoryPlan />
  </div>
</template>

<script lang="ts" setup>
</script>
<style scoped lang="less">
.tactical_history {
  :deep(.van-nav-bar) {
      background-color: #FAE8E8;
  }
}
:deep(.van-dropdown-item__content){
      position: absolute !important;
      max-height: var(--van-dropdown-menu-content-max-height);
  }
</style>
