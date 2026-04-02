<template>
  <ClientOnly>
      <iframe style="width: 100%;height: 90vh;" :src="`${config.public.NUXT_MLINK}/salesmartly?url=${detail.chatUrl}`"
        frameborder="0"></iframe>
      <Footer />
  </ClientOnly>
</template>
<script lang="ts" setup>
const userInfo = useCookie("userInfo") as any;
const config = useRuntimeConfig();
onMounted(() => {
  if (!userInfo?.value ) {
    navigateTo('/login')
  }
  init();

})
const detail = ref('');
const lang = useCookie("lang")
// const abroadType = ref(lang.value == 'zh_CN' ? 'DOMESTIC' : 'FOREIGN')
const abroadType = ref("DOMESTIC");
const init = async () => {
  const { result, status } = await useRequest.get(`/java/system/config`, { type: abroadType.value });
  if (status === "success") {
    detail.value = result
  }
};


</script>
<style lang="less" scoped></style>
