<template>
  <NavBar :title="$t('申请专家号')" />
  <van-loading type="spinner" class="loading flex-center" v-if="loading" />
  <div class="container" v-else>
    <div class="title">{{ $t('专家号的权利') }}</div>
    <div class="text">{{ $t('开通专家号后，能够有权限发布预测方案并指定价格，机器会将其推荐给粉丝和可能感兴趣的用户群体。') }}</div>
    <div class="title">{{ $t('专家号创作要求') }}</div>
    <div class="text"> {{ $t('·注重实效性：选择近期发生的，新鲜的内容。') }}
      <br />
      {{ $t('·内容原创：同质化、搬运的内容会让读者厌倦，经过自身思考发布的内容更有吸引力。') }}<br />
      {{ $t('·图文并茂：精美、有信息增量的配图更能抓住读者眼球。') }}

    </div>
    <template v-if="appluStatus === 2">
      <div class="title">{{ $t('专家号开通申请') }}</div>
      <van-field v-model="contactInformation" type="tel" placeholder="请输入联系方式" />
    </template>
    <div class="apply_but inreview flex-center" v-if="appluStatus === 0">{{ $t('专家号审核中…') }}</div>
    <NuxtLink class="apply_but flex-center" to="/expert/publish" v-if="appluStatus === 1">{{ $t('发布预测') }}</NuxtLink>
    <div class="apply_but flex-center" v-if="appluStatus === 2" @click="handleApply">{{ $t('申请开通专家号') }}</div>
  </div>
</template>
<script lang="ts" setup>
const { t } = useI18n();
const loading = ref(true);
const contactInformation = ref("");
const appluStatus = ref("");
const handleApply = async () => {
  if (!contactInformation.value) {
    showToast(t('请输入联系方式'));
    return;
  }
  const { status } = await useRequest.post(`/java/user/expertApply`, {
    contactInformation: contactInformation.value,
  });
  if (status === "success") {
    showToast(t("提交申请成功"));
    init();
  }
};
const init = async () => {
  const { result, status } = await useRequest.post(
    `/java/user/expertApplyStart`
  );
  if (status === "success") {
    appluStatus.value = result;
    loading.value = false;
  }
};
init();
</script>
<style lang="less" scoped>
.container {
  width: 100%;
  padding: 0 0.16rem;

  .title {
    font-size: 0.16rem;
    font-weight: 500;
    color: #303133;
    margin: 0.04rem 0;
  }

  .text {
    font-size: 0.14rem;
    font-weight: 400;
    color: #303133;
    margin-bottom: 0.3rem;
  }

  :deep(.van-cell) {
    width: 3.45rem;
    height: 0.48rem;
    background: #f6f6f6;
    border-radius: 0.1rem;
    margin-top: 0.08rem;
  }

  .apply_but {
    width: 3.23rem;
    height: 0.48rem;
    background: #000000;
    border-radius: 0.24rem;
    position: fixed;
    bottom: calc(env(safe-area-inset-bottom) + 0.3rem);
    left: 0.26rem;
    color: #fff;
    font-size: 0.16rem;
    font-weight: 500;
    color: #ffffff;

    &.inreview {
      background: rgba(0, 0, 0, 0.2);
    }
  }
}
</style>