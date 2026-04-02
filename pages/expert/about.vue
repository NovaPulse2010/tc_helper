<template>
  <div>

    <NavBar :title="$t('关于我们')" />
    <div class="container">
      <div class="version">
        <div class="icon">
          <img v-if="config.public.NUXT_CHANNEL == 'ty121'" src="https://img.pandascore.live/config/pcIcon.png" alt="">
          <img v-else-if="config.public.NUXT_CHANNEL == 'ty122'" src="https://img.pandascore.live/static/logo1.png" alt="">
          <img v-else src="https://img.pandascore.live/config/pcIcon.png" alt="">
        </div>
        <div class="title">{{ $t('版本1.0.0') }}</div>
      </div>
      <div class="about_list">
        <NuxtLink class="item" to="/protocol/1">
          <span>{{ $t('用户协议') }}</span>
          <img src="../../assets/img/back.png" alt="">
        </NuxtLink>
        <NuxtLink class="item" to="/protocol/2">
          <span>{{ $t('隐私协议') }}</span>
          <img src="../../assets/img/back.png" alt="">
        </NuxtLink>
      </div>


    </div>
  </div>
</template>
<script lang="ts" setup>
const config = useRuntimeConfig();
</script>
<style lang="less" scoped>
.container {
  width: 100%;
  padding: 0 0.16rem;

  .icon {
    width: 0.75rem;
    height: 0.74rem;
    border: 1px solid #F5F7FA;
    margin: 0.34rem auto 0;
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 0.16rem;

    img {
      width: 100%;
      height: 100%;
    }

  }

  .title {
    font-size: .14rem;
    font-weight: 500;
    color: #303133;
    text-align: center;
    padding-top: 0.11rem;
  }

  .about_list {
    .item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.12rem 0;

      span {
        font-size: 0.14rem;
        font-weight: 500;
        color: #303133;

      }

      img {
        width: 0.1rem;
        height: 0.11rem;
      }
    }
  }


}
</style>