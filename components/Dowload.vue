<template>
  <div class="dowload" v-if="Show && isShow">
    <div class="close" @click="goClose">
      <img src="../assets/img/close.png" alt="" />
    </div>
    <div class="content">
      <img
        v-if="config.public.NUXT_CHANNEL == 'ty121'"
        src="https://img.pandascore.live/config/pcIcon.png"
      />
      <img
        v-else-if="config.public.NUXT_CHANNEL == 'ty122'"
        src="https://img.pandascore.live/static/logo1.png"
      />
      <img v-else src="https://img.pandascore.live/config/pcIcon.png" />
      <div class="center">
        <div class="cn_tit">{{ $t(config.public.NUXT_TITLE) }}</div>
        <div class="sm_tit" v-html="downGuide"></div>
      </div>
      <div class="flex-1"></div>
      <div class="dowload_btn" @click="goDowload">{{ $t("下载APP") }}</div>
    </div>
  </div>
</template>
<script lang="ts" setup>
const config = useRuntimeConfig();
const router = useRouter();
const isShow = ref(true);
const route = useRoute();
const lang = useCookie("lang");
// const abroadType = ref("FOREIGN");
const abroadType = ref("DOMESTIC");
const downGuide = ref("");
const { locale, setLocale } = useI18n();
// 是否显示tabbar
const whitelist = ref([
  "/",
  "/user",
  "/user/",
  "/expert",
  "/expert/",
  "/expert/community",
  "/expert/community/",
  "/anchor",
  "/anchor/",
]);
const Show = ref(whitelist.value.includes(route.fullPath));
watch(
  () => route.fullPath,
  () => {
    Show.value = whitelist.value.includes(route.fullPath);
  },
  { deep: true, immediate: true }
);

const goDowload = () => {
  if (
    config.public.NUXT_CHANNEL == "ty121" ||
    config.public.NUXT_CHANNEL == "ty122"
  ) {
    window.location.href = "https://dbkal.mwbjaklh.com/api/c/z9qiift0";
    return;
  }
  router.push(`/download`);
};
const goClose = () => {
  isShow.value = false;
};

const getConfig = async () => {
  const { result, status } = await useRequest.get(`/java/system/config`, {
    type: abroadType.value,
  });
  if (status === "success") {
    downGuide.value = result?.downGuide || "";
    localStorage.setItem("config", JSON.stringify(result));
  }
};
// getConfig();
watch(
  () => locale.value,
  () => {
    abroadType.value = locale.value == "zh_CN" ? "DOMESTIC" : "FOREIGN";
    getConfig();
  },
  { deep: true, immediate: true }
);
</script>

<style lang="less" scope>
.dowload {
  width: 96%;
  position: fixed;
  bottom: 0.6rem;
  left: 2%;
  z-index: 999;
  background: rgba(0, 0, 0, 0.7);
  padding: 0.1rem 0.2rem;
  border-radius: 0.1rem;

  .close {
    position: absolute;
    right: -0.05rem;
    top: -0.08rem;

    img {
      width: 24px;
      height: 24px;
    }
  }

  .content {
    width: 100%;
    display: flex;
    align-items: center;

    .cn_tit {
      font-size: 0.18rem;
      color: #ffffff;
      line-height: 0.25rem;
      padding-left: 0.05rem;
    }

    .sm_tit {
      font-size: 0.1rem;
      color: #ffffff;
      line-height: 0.14rem;
      padding-left: 0.05rem;
    }

    img {
      width: 0.38rem;
      height: 0.38rem;
      border-radius: 0.08rem;
    }

    .dowload_btn {
      padding: 0 0.1rem;
      white-space: nowrap;
      height: 0.32rem;
      background: #ffffff;
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: center;

      font-size: 0.14rem;
      font-weight: 500;
      color: #000000;
      line-height: 0.2rem;
    }
  }
}
</style>
