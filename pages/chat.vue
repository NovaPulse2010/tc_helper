<template>
  <ClientOnly>
    <TUIKit v-if="detail && imId" :SDKAppID="NUXT_SDKAppID" :userID="String(imId)" :userSig="userInfo?.usersig"
      :userInfo="userInfo" :detail="detail" />
  </ClientOnly>
</template>
<script lang="ts" setup>
const route = useRoute() as any;
const userInfo = useCookie("userInfo") as any;
const config = useRuntimeConfig();
const NUXT_SDKAppID = config.public.NUXT_SDKAppID as any
const detail = ref('') as any
const imId = ref(userInfo?.value?.imId || route.query.imId || '') as any
const token = useCookie("token");
const userId = ref(route.query.uid || '') as any;
const lang = useCookie("lang")
// const abroadType = ref(lang.value == 'zh_CN' ? 'DOMESTIC' : 'FOREIGN')
const abroadType = ref("DOMESTIC");

onMounted(() => {
  if (route.query.token) {
    token.value = route.query.token;
  }
  if (userInfo?.value?.usersig || route.query.imId) {
    if (imId.value) {
      init()
    } else {
      handleUserInfo()
    }
  } else {
    navigateTo('/login')
  }
})

const handleUserInfo = async () => {
  console.log(userId.value)
  const { result, status } = await useRequest.get(`/java/user/info`, {
    userId: userId.value || userInfo?.value?.uid
  });
  if (status === "success") {
    userInfo.value = result
    imId.value = result.imId
    // init()
  }
};

const init = async () => {
  const { result, status } = await useRequest.get(`/java/system/config`, { type: abroadType.value });
  if (status === "success") {
    detail.value = result
  }
};
</script>
<style lang="less" scoped></style>
