<template>
  <div class="user_history common_new_bg">
    <NavBar title="我的方案">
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

<style lang="less" scoped>
.user_history {
  :deep(.van-nav-bar) {
      background-color: #FAE8E8;
  }
}

</style>
