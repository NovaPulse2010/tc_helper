<template>
  <iframe v-if="config.public.NUXT_plyUrl" :src="`${config.public.NUXT_plyUrl}?url=${encodeURIComponent(url)}`"
    frameborder="0" allowfullscreen webkitallowfullscreen="true" mozallowfullscreen="true"
    style="width:100%;height:100%"></iframe>
  <template v-else>
    <div v-if="isError" class="flex-col flex-center bg-black h-full">
      <img src="https://img.pandascore.live/static/z2zfFUnuJqq9WbenlcNz5_157_133.png" alt="">
      <div class="text-white" style="font-size:0.12rem">{{ $t('信号不好') }}</div>
    </div>
    <div v-else-if="isLoading" class="flex-col flex-center bg-black h-full">
      <div class="loading-spinner"></div>
      <div class="text-white" style="font-size:0.12rem;margin-top:10px">{{ $t('加载中...') }}</div>
    </div>
    <div style="position: relative;height: 100%;" v-else>
      <div id="vi" style="height: 100% !important; position: relative;">
      <div v-if="isError" class="error-container">
        <div class="error-message">{{ $t('视频加载失败') }}</div>
        <div class="error-tip">{{ $t('请检查网络连接或刷新页面重试') }}</div>
        <button class="retry-btn" @click="retryInit">{{ $t('重新加载') }}</button>
      </div>
    </div>

      <img v-if="config.public.NUXT_CHANNEL == 'ty122'" class="xg_logo" src="https://img.pandascore.live/static/logo1.png" alt="" srcset="">
      <img class="xg_logo"
        v-else
        src="~/assets/h5/liveIcon.png"
        alt="" />
        
      <div v-if="isCancel" @click="player.muted = false; player.volume = 0.6"
        class="btn flex-center cursor-pointer btn-text-sm">
        <img src='https://img.pandascore.live/default/170367168552588953.jpg' />
        <div>{{ $t('取消静音') }}</div>
      </div>
    </div>
  </template>
  <div class="view_style" v-if="isViewStyle">{{ $t('试看2分钟，观看完整直播请') }}<span @click.stop="goDowload">{{
    $t('开通会员')
      }}</span>
  </div>
  <div class="try_out" v-if="isTry" @click.stop="goDowload">
    <div class="try_title">{{ $t('本直播为会员专享内容') }}</div>
    <div class="try_text">{{ $t('试看已结束，继续观看请开通VIP会员') }}</div>
    <van-button class="try_btn" round>{{ $t('开通会员') }}</van-button>
    <div class="try_span">{{ $t('已是VIP会员？请登录观看') }}</div>
  </div>
</template>
<script lang="ts" setup>
const { $loadPlayer } = useNuxtApp()
const player = ref()
const config = useRuntimeConfig()
const userInfo = (useCookie("userInfo") as any) || {};
const lang = useCookie("lang")
const isLoading = ref(true) // 播放器加载状态
let PlayerClass: any = null
let HlsPluginClass: any = null
let FlvPluginClass: any = null

const props = defineProps({
  url: {
    type: String,
    default: "",
  },
  autoplayMuted: {
    type: Boolean,
    default: true,
  },
  isLive: {
    type: Boolean,
    default: true,
  },
  viewStyle: {
    type: String,
    default: "", //0: 需登录、1:不需登录 、2:需会员 、3: 需付费
  },
  matchId: {
    type: String,
    default: "",
  }
});
const plugins = ref([]) as any
const isTry = ref(false);
const isViewStyle = ref(false)
const isCancel = ref(false)
const isError = ref(false)
const videoIndex = ref(-1)
const videoWatchedData = ref([]) as any // 会员视频 存储
const router = useRouter();
const { t } = useI18n();
const handleTrialEnd = async () => {
  if (player.value) {
    // 暂停播放
    player.value.pause();
    try {
      // 1. 先暂停播放
      player.value.pause();

      // 2. 退出画中画模式
      if (document.pictureInPictureElement) {
        try {
          await document.exitPictureInPicture();
        } catch (e) {
          console.warn('退出画中画失败:', e);
        }
      }

      // 3. 退出全屏模式
      // 获取视频容器元素
      const container = player.value.root;
      const video = player.value.video;

      // 移除全屏相关的类名
      if (container) {
        container.classList.remove('xgplayer-fullscreen');
        container.classList.remove('xgplayer-is-fullscreen');
        container.classList.remove('xgplayer-rotate-fullscreen');
      }

      // 强制退出各种全屏模式
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        } else if (document.webkitFullscreenElement) {
          await document.webkitExitFullscreen();
        } else if (document.mozFullScreenElement) {
          await document.mozCancelFullScreen();
        } else if (document.msFullscreenElement) {
          await document.msExitFullscreen();
        }
      } catch (e) {
        console.warn('退出浏览器全屏失败:', e);
      }

      // 4. 重置播放器内部状态
      if (player.value.fullscreen) {
        player.value.fullscreen = false;
      }

      // 5. 触发内部事件更新
      player.value.emit('fullscreenChange', false);

      // 6. 重置视频元素样式
      if (video) {
        video.style.width = '';
        video.style.height = '';
      }

      // 7. 更新播放器尺寸
      player.value.resize();

    } catch (error) {
      console.error('退出全屏和画中画模式失败:', error);
    }
  }
}
const goDowload = () => {
  if (config.public.NUXT_CHANNEL == 'ty121' || config.public.NUXT_CHANNEL == 'ty122') {
    window.location.href = 'https://dbkal.mwbjaklh.com/api/c/z9qiift0';
    return
  }
  router.push(`/download`);
}
const init = async () => {
  console.log('Xgplayer初始化 - url:', props.url, 'viewStyle:', props.viewStyle, 'matchId:', props.matchId);
  
  if (!props.url) {
    console.error('Xgplayer初始化失败 - url为空');
    isError.value = true;
    isLoading.value = false;
    return;
  }
  
  try {
    // 懒加载播放器模块
    const { Player, HlsPlugin, FlvPlugin } = await $loadPlayer();
    PlayerClass = Player;
    HlsPluginClass = HlsPlugin;
    FlvPluginClass = FlvPlugin;
    
    // 根据URL类型选择插件
    if (props.url.indexOf('.m3u8') > -1) plugins.value = [HlsPluginClass];
    if (props.url.indexOf('.flv') > -1) plugins.value = [FlvPluginClass];
    
    // 先关闭 loading，让 DOM 渲染
    isLoading.value = false;
    
    // 等待 DOM 更新后再初始化播放器
    await nextTick();
    
    // 确保 DOM 元素存在
    const viElement = document.getElementById('vi');
    if (!viElement) {
      console.error('Xgplayer初始化失败 - #vi 元素不存在');
      isError.value = true;
      return;
    }
  } catch (e) {
    console.error('加载播放器模块失败:', e);
    isError.value = true;
    isLoading.value = false;
    return;
  }
  
  // 获取加载动画URL，提供默认值
  let loadingUrl = '';
  try {
    const configStr = localStorage.getItem('config');
    if (configStr) {
      const config = JSON.parse(configStr);
      if (config.liveLoading) {
        loadingUrl = config.liveLoading;
      }
    }
  } catch (e) {
    console.warn('获取配置失败，使用默认加载动画:', e);
  }
  
  player.value = new PlayerClass({
    id: 'vi',
    url: props.url,
    plugins: plugins.value,
    autoplayMuted: props.autoplayMuted,
    autoplay: true,
    playbackRate: false,
    pip: true,//画中画
    playsinline: true,
    currentTime: 0,
    cssFullscreen: false,//样式全屏
    isLive: props.isLive,
    fluid: true,
    errorTips: `<img
                style="width:100px"
                src="https://942sports.oss-cn-hongkong.aliyuncs.com/004840e17d941823596f74923bf687c.png"
                alt=""
              />`,
    lang: "zh-cn",
    icons: {
      pause: `<img style='height:21px;' src='https://img.pandascore.live/static/1v0sdl9CyYJBJb6iNVu3u_51_57.png' />`,
      play: `<img style='height:21px;' src='https://img.pandascore.live/static/4LxkXA7zNwD7YfLspnz0x_54_60.png' />`,
      pipIcon: `<img style='height:21px;' src='https://img.pandascore.live/static/pEguI0tzXbl8k43bCegJX_60_63.png' />`,
      pipIconExit: `<img style='height:21px;' src='https://img.pandascore.live/static/pEguI0tzXbl8k43bCegJX_60_63.png' />`,
      volumeMuted: `<img style='height:21px;' src='https://img.pandascore.live/static/-APG3rICF0rQrAXWFqvXB_60_63.png' />`,
      volumeLarge: `<img style='height:21px;' src='https://img.pandascore.live/static/-APG3rICF0rQrAXWFqvXB_60_63.png' />`,
      volumeSmall: `<img style='height:21px;' src='https://img.pandascore.live/static/-APG3rICF0rQrAXWFqvXB_60_63.png' />`,
      fullscreen: `<img style='height:21px;' src='https://img.pandascore.live/static/y1J1VsCAHrM35hNvXgaJI_60_63.png' />`,
      exitFullscreen: `<img style='height:21px;' src='https://img.pandascore.live/images/07c99e37-4754-4e14-b7f8-4117eac305be_66_66.png' />`,
    },
    enter: {
      innerHtml: `<div class='flex-center h-full'><img style='height:100px;' src='${loadingUrl}' /></div>`
    },
    fullscreen: {
      useCssFullscreen: true
    }
  });
  
  console.log('Xgplayer实例创建完成');
  // 会员判断
  if (props.viewStyle == '2') {
    if (!userInfo.value) {
      player.value.on('timeupdate', () => {
        if (player.value.currentTime >= 120) {
          showToast(t('登录观看这场比赛'))
          setTimeout(() => {
            router.push("/login");
          }, 1000);
        }
      });
    }
    if (userInfo.value && (userInfo.value.isVip || userInfo.value.isSVip)) {
      isViewStyle.value = false;
      isTry.value = false;
    } else {

      isViewStyle.value = true;
      if (videoIndex.value !== -1) {
        player.value.currentTime = videoWatchedData.value[videoIndex.value].watchedTime;
        if (player.value.currentTime > 120) {
          isTry.value = true;
          handleTrialEnd();
        } else {
          player.value.on('timeupdate', () => {
            if (player.value.currentTime > 120) {
              isTry.value = true;
              handleTrialEnd();
              videoWatchedData.value[videoIndex.value].watchedTime = player.value.currentTime;
              sessionStorage.setItem('videoWatchedData', JSON.stringify(videoWatchedData.value));
            }
          });
        }
      }

    }
  } else {
    isViewStyle.value = false;
    isTry.value = false;
  }
  // 监听播放事件，防止试看结束后继续播放
  player.value.on('play', () => {
    console.log('[Xgplayer] play 事件触发');
    if (isTry.value) {
      player.value.pause();
    }
  })
  
  // 播放器完成实例化
  player.value.on("ready", () => {
    console.log('[Xgplayer] ready 事件触发 - 播放器准备就绪');
    if (player.value.muted) {
      isCancel.value = true
    } else {
      isCancel.value = false
    }
  });
  
  // 监听加载数据
  player.value.on("loadeddata", () => {
    console.log('[Xgplayer] loadeddata 事件 - 数据已加载');
  });
  
  // 监听缓冲
  player.value.on("waiting", () => {
    console.log('[Xgplayer] waiting 事件 - 正在缓冲');
  });
  
  // 监听播放中
  player.value.on("playing", () => {
    console.log('[Xgplayer] playing 事件 - 正在播放');
  });
  
  // 音量变化
  player.value.on("volumechange", (e: any) => {
    if (e.muted) {
      isCancel.value = true
    } else {
      isCancel.value = false
    }
  });
  
  // 错误
  player.value.on("error", (e: any) => {
    console.error('[Xgplayer] 播放错误:', e);
    isError.value = true
  });
}

// 重试初始化
const retryInit = () => {
  console.log('重新初始化Xgplayer');
  isError.value = false;
  if (player.value) {
    player.value.destroy();
    player.value = null;
  }
  setTimeout(() => {
    init();
  }, 500);
}

// 处理未处理的Promise错误
const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
  console.error('未处理的Promise错误:', event.reason);
  if (event.reason && event.reason.message && event.reason.message.includes('liveLoading')) {
    console.warn('检测到liveLoading相关错误，标记为错误状态');
    isError.value = true;
    event.preventDefault(); // 阻止默认处理
  }
}

onMounted(() => {
  try {
    const stored = sessionStorage.getItem('videoWatchedData');
    if (stored) {
      videoWatchedData.value = JSON.parse(stored);
      videoIndex.value = videoWatchedData.value.findIndex((entry: any) => {
        return entry.matchId === props.matchId; // 根据 matchId 查找
      });
    }
  } catch (e) {
    console.warn('读取观看历史失败:', e);
    videoWatchedData.value = [];
    videoIndex.value = -1;
  }
  
  // 添加全局错误处理
  window.addEventListener('unhandledrejection', handleUnhandledRejection);
  
  init()
})

onBeforeUnmount(() => {
  // 移除全局错误处理
  window.removeEventListener('unhandledrejection', handleUnhandledRejection);
  
  if (player.value && player.value.currentTime < 120 && props.viewStyle == '2') {
    if (videoIndex.value === -1) {
      videoWatchedData.value.push({
        matchId: props.matchId,
        watchedTime: player.value.currentTime,
      });
    } else {
      videoWatchedData.value[videoIndex.value].watchedTime = player.value.currentTime + videoWatchedData.value[videoIndex.value].watchedTime;
    }
    try {
      sessionStorage.setItem('videoWatchedData', JSON.stringify(videoWatchedData.value));
    } catch (e) {
      console.warn('保存观看历史失败:', e);
    }
  }
  if (player.value) {
    player.value.destroy() // 销毁播放器
    player.value = null // 将实例引用置空
  }
})
</script>

<style lang="less" scoped>
#vi {
  height: 100% !important;
}

:deep(.xgplayer) {
  height: 100% !important;
}

.try_out {
  .try_span {
    font-weight: 400;
    font-size: .12rem;
    color: #F2CF9D;
    line-height: .17rem;
    margin-top: .16rem;
  }

  .try_btn {
    border: none;
    margin-top: .12rem;
    background: linear-gradient(45deg, #DDD67F 0%, #DDB77F 42%, #F7DAA3 78%, #FAD5B3 100%);
    border-radius: .18rem;
    width: .94rem;
    height: .28rem;
  }

  .try_text {
    font-weight: 400;
    font-size: .12rem;
    color: #C4C4C4;
    line-height: .17rem;
    margin-top: .04rem;
  }

  .try_title {
    margin-top: .39rem;
    font-weight: 400;
    font-size: .14rem;
    color: #FFFFFF;
    line-height: .20rem;
  }

  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  text-align: center;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0.4) 100%);
  border-radius: .06rem;
  backdrop-filter: blur(.04rem);
  z-index: 98;
}

.view_style {
  font-weight: 400;
  font-size: .11rem;
  color: #FFFFFF;
  padding: .07rem .1rem .07rem .08rem;
  background-color: rgba(0, 0, 0, 0.65);
  border-radius: .06rem;
  position: absolute;
  left: .05rem;
  bottom: .05rem;

  span {
    color: #F2CF9D;
    margin-left: .04rem;
  }
}

.xg_logo {
  width: 0.8rem;
  position: absolute;
  right: 0.1rem;
  top: 0.1rem;
}

.error-container {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: #fff;
  background: rgba(0, 0, 0, 0.8);
  padding: 0.3rem;
  border-radius: 0.1rem;
  z-index: 100;
}

.error-message {
  font-size: 0.16rem;
  margin-bottom: 0.1rem;
  color: #ff6b6b;
}

.error-tip {
  font-size: 0.12rem;
  margin-bottom: 0.15rem;
  color: #ccc;
}

.retry-btn {
  background: linear-gradient(45deg, #DDD67F 0%, #DDB77F 42%, #F7DAA3 78%, #FAD5B3 100%);
  border: none;
  border-radius: 0.18rem;
  padding: 0.08rem 0.2rem;
  color: #333;
  font-size: 0.14rem;
  cursor: pointer;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top: 3px solid #fff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.btn {
  background: #EC4848;
  position: absolute;
  z-index: 10;
  width: 1.2rem !important;
  height: 0.4rem;
  color: #fff;
  left: 0;
  right: 0;
  margin: auto;
  bottom: 0.3rem;
  font-size: 0.14rem;
  border-radius: 0.16rem;

  img {
    width: 0.2rem;
    margin-right: 0.1rem;
  }
}
</style>


