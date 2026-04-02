<template>

  <div class="container">
    <!-- @click-left="handleBack" -->
    <NavBar :title="$t('下载APP')" />
    <iframe src="https://sdk-test.fnsjfnjf.com/" width="100%" frameborder="0"></iframe>
    <!-- <iframe v-else-if="showAnmite" :src="`https://sdk-test.fnsjfnjf.com/m/live?game_id=${game_id}&match_id=${match_id}`" width="100%" height="250" frameborder="0"></iframe> -->

  </div>
</template>
<script lang="ts" setup>



</script>
<style lang="less" scoped>
.container {
  min-height: 100vh;

  iframe {
    min-height: calc(100vh - 0.48rem);
  }
}
</style>