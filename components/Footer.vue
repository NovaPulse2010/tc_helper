<template>
  <div class="footer">
    <van-tabbar
      v-model="active"
      active-color="#DC3223 "
      inactive-color="#979797"
    >
      <van-tabbar-item
        v-for="(item, index) in menuList"
        :key="index"
        :to="item.url"
        :name="item.url"
        @click="handleTabClick(item, $event)"
        replace
        :badge="item.badge && Number(item.badge) > 0 ? item.badge : ''"
        >{{ item.title }}
        <template #icon="props">
          <img
            :src="props.active ? item.iconActivebalck : item.icon"
            v-if="router.fullPath == '/expert'"
          />
          <img :src="props.active ? item.iconActive : item.icon" v-else />
        </template>
      </van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<script lang="ts" setup>
  import { onMounted } from 'vue'
  import { ref } from 'vue'
import { useRedeemStats } from '@/composables/useRedeemStats';
import { showToast } from 'vant';
const token = useCookie("token");
const router = useRoute();
const route = useRoute();
const active = ref(router.fullPath);
const config = useRuntimeConfig();
const lang = useCookie("lang");
// const abroadType = ref(lang.value == "zh_CN" ? "DOMESTIC" : "FOREIGN");
const abroadType = ref("DOMESTIC");

onMounted(() => {
  const tabParam = route.query.tab;
  if (tabParam) {
    let geturlName = (router.name as string) == 'index' ? `/` : `/${router.name as string}`;
    active.value = geturlName;
  }
})

var detail = ref();
const menuListHongkong = ref([
  {
    title: "首页",
    url: "/",
    icon: "https://img.jiezu28.com/static/gaTi_gRcGfb19wIvXycu2_54_57.png",
    iconActive:
      "https://img.jiezu28.com/static/_WF1heYmllL0JKe_OLtXL_54_57.png",
  },
  {
    title: "比赛",
    url: "/",
    icon: "https://img.jiezu28.com/static/rbjRf3exNFK2lbyHpAyE1_54_57.png",
    iconActive:
      "https://img.jiezu28.com/static/0N7GcU5nP59M-lZQcwqkT_54_57.png",
  },
  {
    title: "直播",
    url: "/anchor",
    icon: "https://img.jiezu28.com/static/3kDG9jw3vbT9JeJDoUr1k_54_57.png",
    iconActive:
      "https://img.jiezu28.com/static/nmTh-ATU6Gi010kNO8QMK_54_57.png",
  },
  {
    title: "消息",
    url: "/chat",
    icon: "https://img.jiezu28.com/static/message.png",
    iconActive: "https://img.jiezu28.com/static/message-active.png",
  },
  {
    title: "我的",
    url: "/user",
    icon: "https://img.jiezu28.com/static/xbtuv4maUz5vw9d0MuHEN_54_57.png",
    iconActive:
      "https://img.jiezu28.com/static/CmWyIinNh2gUBEU7b8ZhN_54_57.png",
  },
]);
const menuListToal = ref([
  // {
  //   title: "首页",
  //   url: "/",
  //   icon: "https://img.jiezu28.com/static/gaTi_gRcGfb19wIvXycu2_54_57.png",
  //   iconActive:
  //     "https://img.jiezu28.com/static/_WF1heYmllL0JKe_OLtXL_54_57.png",
  // },
  {
    title: "比赛",
    url: "/",
    icon: "https://img.jiezu28.com/static/rbjRf3exNFK2lbyHpAyE1_54_57.png",
    iconActive:
      "https://img.jiezu28.com/static/0N7GcU5nP59M-lZQcwqkT_54_57.png",
  },
  {
    title: "直播",
    url: "/anchor",
    icon: "https://img.jiezu28.com/static/3kDG9jw3vbT9JeJDoUr1k_54_57.png",
    iconActive:
      "https://img.jiezu28.com/static/nmTh-ATU6Gi010kNO8QMK_54_57.png",
  },
  {
    title: "专家",
    url: "/expert",
    icon: "https://img.jiezu28.com/static/ahMBMe2m9ZZUQiIEmEK9C_54_57.png",
    iconActive: "https://img.jiezu28.com/default/170125019164942705.jpg",
    iconActivebalck: "https://img.jiezu28.com/default/170125019164942705.jpg",
  },
  {
    title: "我的",
    url: "/user",
    icon: "https://img.jiezu28.com/static/xbtuv4maUz5vw9d0MuHEN_54_57.png",
    iconActive:
      "https://img.jiezu28.com/static/CmWyIinNh2gUBEU7b8ZhN_54_57.png",
  },
]);
const menuListNoExpert = ref([
  // {
  //   title: "首页",
  //   url: "/",
  //   icon: "https://file.okayscore.com/icon/UI_icon_main01_1.png",
  //   iconActive: "https://file.okayscore.com/icon/UI_icon_main01_2.png",
  // },
  {
    title: "模拟足彩",
    url: "/",
    icon: "https://file.okayscore.com/h5_help/icon_tactical.jpg",
    iconActive: "https://file.okayscore.com/h5_help/iocn_tactical_active.jpg",
  },
  {
    title: "比赛",
    url: "/match",
    icon: "https://file.okayscore.com/h5_help/icon_match.jpg",
    iconActive: "https://file.okayscore.com/h5_help/icon_match_active.jpg",
  },
  {
    title: "专家",
    url: "/expert",
    icon: "https://file.okayscore.com/icon/UI_icon_main03_1.png",
    iconActive: "https://file.okayscore.com/icon/icon_tabbar_expert_no_28.svg",
    iconActivebalck: "https://file.okayscore.com/icon/icon_tabbar_expert_28.svg",
  },
  
  // {
  //   title: "在线客服",
  //   url: "/online_chat",
  //   icon: "https://file.okayscore.com/h5_help/icon_online.jpg",
  //   iconActive: "https://file.okayscore.com/h5_help/icon_online_active.jpg",
  // },
  // {
  //   title: "直播",
  //   url: "/anchor",
  //   icon: "https://img.pandascore.live/static/3kDG9jw3vbT9JeJDoUr1k_54_57.png",
  //   iconActive:
  //     "https://img.pandascore.live/static/nmTh-ATU6Gi010kNO8QMK_54_57.png",
  // },
  {
    title: "我的",
    url: "/user",
    icon: "https://file.okayscore.com/h5_help/icon_user.jpg",
    iconActive: "https://file.okayscore.com/h5_help/icon_user_active.jpg",
  },
]);
const menuListjtj = ref([
  // {
  //   title: "首页",
  //   url: "/",
  //   icon: "https://img.jiezu28.com/static/gaTi_gRcGfb19wIvXycu2_54_57.png",
  //   iconActive:
  //     "https://img.jiezu28.com/static/_WF1heYmllL0JKe_OLtXL_54_57.png",
  // },
  {
    title: "比赛",
    url: "/",
    icon: "https://img.jiezu28.com/static/rbjRf3exNFK2lbyHpAyE1_54_57.png",
    iconActive:
      "https://img.jiezu28.com/static/0N7GcU5nP59M-lZQcwqkT_54_57.png",
  },
  {
    title: "直播",
    url: "/anchor",
    icon: "https://img.jiezu28.com/static/3kDG9jw3vbT9JeJDoUr1k_54_57.png",
    iconActive:
      "https://img.jiezu28.com/static/nmTh-ATU6Gi010kNO8QMK_54_57.png",
  },
  {
    title: "客服",
    url: "/customer",
    icon: "https://img.jiezu28.com/static/message.png",
    iconActive: "https://img.jiezu28.com/static/message-active.png",
    isVisible: false, // 新增参数
  },
  {
    title: "我的",
    url: "/user",
    icon: "https://img.jiezu28.com/static/xbtuv4maUz5vw9d0MuHEN_54_57.png",
    iconActive:
      "https://img.jiezu28.com/static/CmWyIinNh2gUBEU7b8ZhN_54_57.png",
  },
]);

// 监听共享状态
const { redeemCount, fetchRedeemCount } = useRedeemStats();

var menuList = ref(menuListNoExpert.value);

const init = async () => {
  console.log("config.public.NUXT_CHANNEL", config.public.NUXT_CHANNEL);
  const { result, status } = await useRequest.get(`/java/system/config`, {
    type: abroadType.value,
  });
  if (status === "success") {
    detail.value = result;
    // 更新客服菜单项的可见性
    menuListjtj.value[3].isVisible = detail.value?.enableChat || false; // 假设客服是列表中的第4项

    if (config.public.NUXT_CHANNEL === "fifa48") {
      menuList.value = menuListNoExpert.value;
    } else if (config.public.NUXT_CHANNEL === "jtj") {
      menuList.value = menuListjtj.value.filter(
        (item) => item.isVisible !== false
      ); // 过滤不可见的菜单项
    } else if (
      config.public.NUXT_CHANNEL === "jz0901" ||
      config.public.NUXT_CHANNEL === "test" ||
      config.public.NUXT_CHANNEL === "dev"
    ) {
      console.log("config.public.NUXT_CHANNEL", config.public.NUXT_CHANNEL);
      menuList.value = menuListNoExpert.value;
    } else {
      menuList.value = menuListHongkong.value;
    }
  } else {
    console.log("config.public.NUXT_CHANNEL--------------");
    menuList.value = menuListHongkong.value;
  }
// 获取兑奖统计，更新"我的"Tab徽标 (使用共享状态)
  fetchRedeemCount(); 
};

const updateMyBadge = (count: number) => {
  const targetTitle = "我的";
  // 更新当前使用的列表
  const targetItem = menuList.value.find(item => item.title === targetTitle);
  if (targetItem) {
    targetItem.badge = count;
  }
  
  // 同步更新源数据，以防切换
  const lists = [menuListHongkong, menuListToal, menuListNoExpert, menuListjtj];
  lists.forEach(list => {
    const item = list.value.find(i => i.title === targetTitle);
    if (item) item.badge = count;
  });
};
watch(redeemCount, (newVal) => {
  updateMyBadge(newVal || 0);
}, { immediate: true });



init();
 const handleTabClick = (item: any, event?: Event) => {
  if (item.title === '比赛' || item.url === '/match') {
    // 点击菜单切换tab
    sessionStorage.setItem('matchSecondaryTab', 'jingzu');
  }

  // 判断是否为在线客服
  if (item.title === '在线客服' || item.url === '/user/online_chat') {
    // 检查用户是否登录
    if (!token.value) {
      // 阻止默认跳转行为
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      
      // 显示提示
      showToast('请先登录后再使用在线客服功能');
      
      // 延迟跳转到登录页面，确保Toast显示
      navigateTo('/login');
      
      
      return;
    }
    
    // 已登录，允许正常跳转
    console.log('用户已登录，跳转到在线客服页面');
    navigateTo(item.url);
  }
  
  console.log('当前点击的菜单项:', item.title, '路由:', item.url);
};
</script>

<style lang="less" scoped>
.isactive {
  .van-tabbar {
    width: 100%;
    background: linear-gradient(
      180deg,
      rgba(0, 0, 0, 0.14) 0%,
      rgba(0, 0, 0, 0.14) 100%
    );
    backdrop-filter: blur(10px);
  }

}

// 修复 van-tabbar 的 position: fixed 被覆盖的问题
// Vant 的 .van-hairline--top-bottom 设置了 position: relative，会覆盖 fixed 定位
.footer {
  :deep(.van-tabbar) {
    height: 98px !important;
    padding-bottom: 20px !important;
    z-index: 10;
    
    // 强制确保 fixed 定位生效，覆盖 .van-hairline--top-bottom 的 position: relative
    &.van-tabbar--fixed {
      position: fixed !important;
      bottom: 0 !important;
      left: 0 !important;
      right: 0 !important;
    }
  }
  
  :deep(.van-tabbar-item__icon img) {
    height: 0.28rem !important;
  }
  :deep(.van-badge--top-right){
    top: 0.05rem;
  }
}
</style>
