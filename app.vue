<template>
  <div>
    <!-- <NuxtPage v-show="isAppReady" :keepalive="{ max: 1 }" @vue:mounted="onPageMounted" /> -->
    <div v-show="isAppReady">
      <NuxtPage
        :keepalive="{ max: 1 }"
        @vue:mounted="onPageMounted"
      />
    </div>
      <!-- 横屏提示 -->
    <div id="landscape-mask">
      <div class="phone"></div>
      <span style="color:#fff;margin-left:32px">请竖屏使用</span>
    </div>
    <!-- <Dowload /> -->
  </div>
</template>

<script lang="ts" setup>
import toggleMask from './composables/notice.js'

// 首屏加载状态
const isAppReady = ref(false);
const onPageMounted = () => {
  // 页面组件挂载后显示内容，并移除HTML层的loading
  isAppReady.value = true;
  // 移除HTML层的初始loading
  const appLoading = document.getElementById('app-loading');
  if (appLoading) {
    appLoading.style.opacity = '0';
    appLoading.style.transition = 'opacity 0.3s';
    setTimeout(() => appLoading.remove(), 300);
  }
};

const { t } = useI18n();
const route = useRoute();
const config = useRuntimeConfig();
const userInfo = useCookie("userInfo");
const router = useRouter();

let preloadPromise: Promise<void> | null = null; // 跟踪预加载状态

watch(userInfo, async (newUserInfo, oldUserInfo) => {
  // 用户信息防御：当用户信息从有到无变化时，跳转到登录页面
  if (process.client) {
    if (newUserInfo) {
      // 用户登录成功，动态导入 imManager 并执行
      try {
        const { imManager } = await import('~/utils/imManager');
        imManager.logout(); // 退出客服IM登录, 清除IM单例缓存
        sessionStorage.setItem('isFirstLoadIMChat', 'true');
        // 延迟预加载客服IM，避免阻塞主流程
        setTimeout(() => {
          preloadCustomerServiceInfo();
        }, 2000);
      } catch (e) {
        console.log('imManager 加载失败:', e);
      }
    }
  }
});

// 预加载客服IM信息函数
const preloadCustomerServiceInfo = async () => {
  try {
    // 检查是否已经有缓存且未过期（缓存30分钟）
    const cachedData = sessionStorage.getItem('customerServiceIMInfo');
    const cachedTime = sessionStorage.getItem('customerServiceIMInfoTime');

    if (cachedData && cachedTime) {
      const cacheAge = Date.now() - parseInt(cachedTime);
      // 如果缓存未超过30分钟，不需要重新获取
      if (cacheAge < 30 * 60 * 1000) {
        console.log('客服IM信息已缓存，无需重新获取');
        return;
      }
    }
    
    console.log('开始预加载客服IM信息...');
    
    // 静默获取IM信息并缓存
    const { result, status } = await useRequest.post(`/java/api/open/tencent/im/info`);
    
    if (status === 'success' && result) {
      // 缓存到sessionStorage
      sessionStorage.setItem('customerServiceIMInfo', JSON.stringify(result));
      sessionStorage.setItem('customerServiceIMInfoTime', Date.now().toString());
      console.log('客服IM信息预加载完成并已缓存');

      // 动态导入 imManager 并初始化
      try {
        const { imManager } = await import('~/utils/imManager');
        const SDKAppID = result.IM_APPID;
        const userID = String(result.IM_USERID);
        const userSig = result.IM_SIG;
        const customerServiceId = result.IM_SERVICE_USERID || 'C2Cadministrator';
        await imManager.initAndLogin({
          SDKAppID,
          userID,
          userSig,
          nickName:(userInfo.value ? (userInfo.value as any)?.name : '') || String((userInfo.value ? (userInfo.value as any)?.uid : '') || ''),
          avatar: String((userInfo.value ? (userInfo.value as any)?.avatar : '') || ''),
        })
        // 打开客服会话
        await imManager.openConversation(customerServiceId);
      } catch (e) {
        console.log('imManager 初始化失败:', e);
      }
    }
  } catch (error) {
    // 预加载失败不影响页面，静默失败
    console.log('预加载客服IM信息失败（不影响使用）:', error);
  }
};


onUnmounted(() => {
  window.removeEventListener('resize', toggleMask);
});

// useHead({\n//   title: `${config.public.NUXT_TITLE} - ${t('数据全面的赛事直播平台')}`,\n//   meta: [\n//     { name: "description", content: t('快速稳定的比赛直播，资讯。提供全面的赛事信息及专业化的数据查询。') },\n//     { name: "keywords", content: t('数据,直播,赛事,比分') }\n//   ]\n// });

// if (config.public.NUXT_CHANNEL === "ty121") {
//   useHead({
//     title: "77TV | NBA、MLB、棒球、籃球線上直播免費看",
//     meta: [
//       {
//         name: "description",
//         content:
//           "77TV 提供NBA、MLB、中職、日職、韓職等精彩賽事直播，隨時隨地免費觀看。還有專業美女主播陪你即時解說，讓看球更有趣！",
//       },
//       {
//         name: "keywords",
//         content:
//           "77TV NBA直播免費, MLB線上看高清, 中華職棒直播, 日職棒直播, 韓職棒直播, 世界盃足球線上看, WBC直播, 12強棒球賽直播",
//       },
//     ],
//   });
// } else if (config.public.NUXT_CHANNEL === "ty122") {
//   useHead({
//     title: "九州直播 | NBA、MLB、棒球、籃球線上直播免費看",
//     meta: [
//       {
//         name: "description",
//         content:
//           "九州直播 提供NBA、MLB、中職、日職、韓職等精彩賽事直播，隨時隨地免費觀看。還有專業美女主播陪你即時解說，讓看球更有趣！",
//       },
//       {
//         name: "keywords",
//         content:
//           "NBA直播免費, MLB線上看高清, 中華職棒直播, 日職棒直播, 韓職棒直播, 世界盃足球線上看, WBC直播, 12強棒球賽直播",
//       },
//     ],
//   });
// } else {
  // 其他情况下的标题和描述
  useHead({
    title: `${config.public.NUXT_TITLE} - ${t("数据全面的赛事直播平台")}`,
    meta: [
      {
        name: "description",
        content: t(
          "快速稳定的比赛直播，资讯。提供全面的赛事信息及专业化的数据查询。"
        ),
      },
      { name: "keywords", content: t("数据,直播,赛事,比分") },
    ],
  });
// }
// 推广渠道ID
const promotionChannelId = ref("") as any;

promotionChannelId.value = route.query.Channelid
  ? route.query.Channelid
  : route.query.promotionChannelId
  ? route.query.promotionChannelId
  : route.query.ChannelId
  ? route.query.ChannelId
  : "";
console.log("推广渠-----------------------------------------------------道ID===", route.query);
// 归因参数
const attributionParams = ref({
  channelID: "",
  channelName: "",
  stationID: "",
  stationName: "",
  source: "", // 添加来源标识
  timestamp: 0, // 添加时间戳
  expiryTime: 0, // 添加过期时间
});

// 解析URL参数获取归因信息
const getUrlParams = () => {
  const params: any = {};
  const search = window.location.search.slice(1); // 获取 ? 后面的字符串（去掉 ?）
  if (search) {
    search.split("&").forEach((item) => {
      const [key, value] = item.split("=");
      if (key && value) {
        params[key] = decodeURIComponent(value);
      }
    });
  }
  return params;
};

// 从Android端获取归因信息
const getAttributionFromAndroid = () => {
  const params: any = {};
  // 注意：需判断 AppInterface 是否存在（避免非 Android 环境报错）
  if (window.AppInterface) {
    try {
      params.channelID = window.AppInterface.getChannelID?.();
      params.channelName = window.AppInterface.getChannelName?.();
      params.stationID = window.AppInterface.getStationID?.();
      params.stationName = window.AppInterface.getStationName?.();
      params.source = "android";
    } catch (e) {
      console.error("调用 Android 方法失败：", e);
    }
  } else {
    console.log("未检测到 AppInterface（非 Android 环境）");
  }

  return params;
};

// 保存归因信息到localStorage（添加有效期控制）
const saveAttributionToLocalStorage = (params: any) => {
  try {
    if (Object.keys(params).length > 0 && typeof localStorage !== "undefined") {
      // 设置7天有效期
      const expiryTime = Date.now() + 7 * 24 * 60 * 60 * 1000;
      const dataToSave = {
        ...params,
        timestamp: Date.now(),
        expiryTime,
      };
      localStorage.setItem("attributionParams", JSON.stringify(dataToSave));
    }
  } catch (e) {
    console.error("保存归因信息到localStorage失败：", e);
  }
};

// 从localStorage获取归因信息（检查有效期）
const getAttributionFromLocalStorage = () => {
  try {
    if (typeof localStorage !== "undefined") {
      const stored = localStorage.getItem("attributionParams");
      if (stored) {
        const attribution = JSON.parse(stored);

        // 检查是否过期
        if (attribution.expiryTime && attribution.expiryTime > Date.now()) {
          return attribution;
        } else {
          // 过期则清除
          localStorage.removeItem("attributionParams");
        }
      }
    }
  } catch (e) {
    console.error("从localStorage读取归因信息失败：", e);
  }
  return {};
};

// 归因上报函数（添加防重复上报机制）
const reportAttribution = async (params: any) => {
  // 如果没有有效的归因参数，则不进行上报
  if (!params.channelID && !params.stationID) {
    return;
  }

  try {
    // 检查是否已经上报过
    const reportedKey = `attribution_reported_${
      params.channelID || params.stationID
    }`;
    if (
      typeof localStorage !== "undefined" &&
      localStorage.getItem(reportedKey)
    ) {
      return;
    }

    // await useRequest.post("/java/attribution/report", {
    //   channelID: params.channelID,
    //   channelName: params.channelName,
    //   stationID: params.stationID,
    //   stationName: params.stationName,
    //   timestamp: Date.now(),
    //   url: window.location.href,
    //   source: params.source || "unknown",
    // });

    // 标记已上报，设置较短的有效期以避免长期缓存
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(reportedKey, "true");
      // 设置上报标记的有效期为24小时
      const expiryKey = reportedKey + "_expiry";
      localStorage.setItem(expiryKey, String(Date.now() + 24 * 60 * 60 * 1000));
    }
  } catch (err) {
    console.error("归因上报失败：", err);
  }
};

// 清理过期的上报标记
const cleanExpiredReportMarkers = () => {
  try {
    if (typeof localStorage !== "undefined") {
      const keys = Object.keys(localStorage);
      keys.forEach((key) => {
        if (
          key.startsWith("attribution_reported_") &&
          key.endsWith("_expiry")
        ) {
          const expiryTime = parseInt(localStorage.getItem(key) || "0");
          if (Date.now() > expiryTime) {
            const reportedKey = key.replace("_expiry", "");
            localStorage.removeItem(reportedKey);
            localStorage.removeItem(key);
          }
        }
      });
    }
  } catch (e) {
    console.error("清理过期上报标记失败:", e);
  }
};

// 初始化归因功能（优化优先级和缓存逻辑）
const initAttribution = async () => {
  try {
    // 先清理过期的上报标记
    cleanExpiredReportMarkers();

    let params: any = {};

    // 调整优先级：URL参数 > Android端 > localStorage
    // 这样确保用户从新渠道访问时能正确归因

    // 1. 首先尝试从URL参数获取（最高优先级）
    const urlParams = getUrlParams();
    if (urlParams.channelID || urlParams.stationID) {
      params = {
        channelID: urlParams.channelID || "",
        channelName: urlParams.channelName || "",
        stationID: urlParams.stationID || "",
        stationName: urlParams.stationName || "",
        source: "url",
      };
      console.log("从URL获取到新的归因信息，将覆盖现有缓存", params.channelID, params.stationID);
    } else {
      // 2. 如果URL参数中没有，则尝试从Android端获取
      const androidParams = getAttributionFromAndroid();
      if (androidParams.channelID || androidParams.stationID) {
        params = androidParams;
        // console.log("从Android端获取到归因信息", params);
      } else {
        // 3. 最后才从localStorage获取
        params = getAttributionFromLocalStorage();
        if (Object.keys(params).length > 0) {
          // console.log("从localStorage获取到归因信息", params);
        }
      }
    }

    // 保存获取到的归因信息
    if (Object.keys(params).length > 0) {
      attributionParams.value = params;
      saveAttributionToLocalStorage(params);
    }

    // 进行归因上报
    if (Object.keys(params).length > 0) {
      await reportAttribution(params);
    }
  } catch (error) {
    console.error("归因初始化失败:", error);
    // 确保应用其他功能不受影响
  }
};

// 获取邀请人ID并缓存到 sessionStorage
const fetchAndSaveInviteUserId = () => {
  // 优先从 URL query 获取
  const queryInviteUserId = route.query.inviteUserId as string;
  if (queryInviteUserId) {
    sessionStorage.setItem('inviteUserId', queryInviteUserId);
    console.log('邀请人ID已从URL保存:', queryInviteUserId);
    return;
  }

};

onMounted(() => {  
  // 获取并缓存邀请人ID
  fetchAndSaveInviteUserId();

  // 检测并保存外部来源
  detectAndSaveExternalReferrer();

  // 确保每次都保存地址栏的  channelId
  const channelId = route.query.channelId;
  if (channelId) {
    localStorage.setItem('channelId', channelId as string);
  }

  if(location.pathname == '/tactical-board') {
    router.push({
      path: '/',
      query: {
        tab:route.query.tab,
        channelId: route.query.channelId
      }
    })
  }

  // 非阻塞：延迟执行非关键初始化任务，避免阻塞首屏渲染
  setTimeout(() => {
    // 初始化归因功能（不阻塞）
    initAttribution();
    // 推广渠道处理（不阻塞）
    addPromotion();
    // 在线人数统计（不阻塞）
    online();
  }, 100);

  window.addEventListener('resize', () =>{
    toggleMask();
  });  
  

  if (promotionChannelId.value) {
    localStorage.setItem("promotionChannelId", promotionChannelId.value);
  }

});

// 访问量
const addPromotion = async () => {
  if (promotionChannelId.value) {
    await nextTick();
    await useRequest.get(`/java/promotion/v2/addPromotionReg`, {
      id: promotionChannelId.value,
    });
  }
};

// 在线人数
const online = async () => {
  await nextTick();
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const length = 8; // 你想要的字符串长度

  let result = "";
  const charactersLength = characters.length;
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  await useRequest.get(`/java/system/online`, { id: result });
};

// 检测并保存外部来源
const detectAndSaveExternalReferrer = () => {
  try {
    // 获取 document.referrer
    const referrer = document.referrer;
    
    if (!referrer) {
      console.log('[External Referrer] 无外部来源');
      return;
    }

    // 动态导入 safeRedirect 工具
    import('~/utils/safeRedirect').then(({ isSafeInternalUrl, isTrustedExternalUrl, saveExternalReferrer }) => {
      // 检查是否为内部 URL
      if (isSafeInternalUrl(referrer)) {
        console.log('[External Referrer] 来源为内部页面，不保存');
        return;
      }

      // 检查是否为信任的外部域名
      if (isTrustedExternalUrl(referrer)) {
        saveExternalReferrer(referrer);
        console.log('[External Referrer] 检测到信任的外部来源:', referrer);
      } else {
        console.log('[External Referrer] 来源不在白名单中:', referrer);
      }
    });
  } catch (error) {
    console.error('[External Referrer] 检测外部来源失败:', error);
  }
};


</script>
<style scoped>
  @import './assets/css/notice.css';
</style>
