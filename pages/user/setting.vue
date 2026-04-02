<template>
  <div class="login common_new_bg flex-col">
    <NavBar :title="$t('设置')">
      <img
      class="nav_left"
      src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
      alt=""
      />
    </NavBar>
    <!-- <van-cell title="账户密码" url="/user/password" is-link /> -->
    <!-- <div class="user_item">
      <span>{{ $t('绑定手机号') }}</span>
      <span>{{ $t('已绑定') }}</span>
    </div> -->
    <div class="menu_section">
      <div
      class="list_item user_item"
      @click="goJump('/user/accountSettings', { from: 'setting' })"
      >
        <span>{{ $t("修改密码") }}</span>
        <img src="../../assets/img/right.png" alt="" />
      </div>
      <div
      class="list_item user_item"
      >
        <span>{{ $t("手机号码") }}</span>
        <span class="user_mobile">{{userState?.mobile || $t('未绑定')}}</span>        
      </div>
      <!-- <div class="user_item" @click="goJump('/user/password')">
        <span>{{ $t('账户密码') }}</span>
        <img src="../../assets/img/right.png" alt="">
      </div> -->
      <!-- <div class="list_item user_item" @click="onClickLogout('/expert/logout')">
        <span>{{ $t("注销账号") }}</span>
        <img src="../../assets/img/right.png" alt="" />
      </div> -->
      <div class="version list_item user_item">
        <span>{{ $t("版本") }}</span>
        <span>v1.3.0</span>
      </div>
    </div>

    <div class="menu_section bottom_menu">
        
    </div>     

    <div class="flex-1"></div>

    <SheetSure :sheetState="sheetState" @sureCancle="handleLogOut"  />

    <div @click="sheetState.show = true"  class="login_btn f16 flex-center">
      {{ $t("退出登录") }}
    </div>
  </div>
</template>
<script lang="ts" setup>
import { useI18n } from 'vue-i18n';
import { showToast } from 'vant';
const { t } = useI18n();
const userInfo = useCookie("userInfo");
import {imManager} from '~/utils/imManager';
import { useRedeemStats } from '~/composables/useRedeemStats';
import { useMailUnread } from '~/composables/useMailUnread';
const userState = reactive({
  mobile: (userInfo.value as any)?.mobile || t('未绑定'),
})

const runtimeConfig = useRuntimeConfig();

useHead({
  title: `${runtimeConfig.public.NUXT_TITLE}-设置`,
});

// 退出登录确认弹窗
const sheetState = reactive({
    show: false,
    button_text: '确认退出',
    message: '退出登录后不会删除任何历史数据，下次登录依然可以使用此账号'
})

const router = useRouter();
const token = useCookie("token");
const goJump = async (url: string, params = {}) => {
  router.push({ path: url, query: params });
};
const onClickLogout = async (url: string) => {
  router.replace(url);
};

onBeforeMount(() => {
  if (!userInfo.value) {
    router.push("/login");;
  }
})

const handleLogOut = async () => {
  // 退出IM登录
  await imManager.logout();

  // 重置兑奖角标
  const { resetRedeemStats } = useRedeemStats();
  resetRedeemStats();

  // 重置邮件未读角标
  const { resetMailUnread } = useMailUnread();
  resetMailUnread();

  // 手动清除客服IM信息缓存
  sessionStorage.removeItem('customerServiceIMInfo');
  sessionStorage.removeItem('customerServiceIMInfoTime');

  token.value = null;
  userInfo.value = null;
  // 获取当前域名信息
  const hostname = location.hostname;
  const mainDomain = hostname.split(".").slice(-2).join(".");

  // 获取所有 cookies
  const cookies = document.cookie.split(";");

  // 可能的域名列表
  const possibleDomains = [
    "", // 无 domain
    hostname, // 完整域名
    `.${hostname}`, // 带点的完整域名
    mainDomain, // 主域名
    `.${mainDomain}`, // 带点的主域名
    `www.${mainDomain}`, // www域名
    `.www.${mainDomain}`, // 带点的www域名
  ];

  // 遍历所有 cookies
  cookies.forEach((cookie) => {
    // 获取 cookie 名称
    const cookieName = cookie.split("=")[0].trim();

    if (cookieName.toLowerCase() !== "lang") {
      // 对每个可能的域名都尝试删除
      possibleDomains.forEach((domain) => {
        // 尝试所有常见路径
        ["/"].forEach((path) => {
          // 构建删除字符串
          const deletionStr = domain
            ? `${cookieName}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=${path};domain=${domain}`
            : `${cookieName}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=${path}`;

          // 尝试删除
          document.cookie = deletionStr;
        });
      });
    }
    
    showToast(`已退出账号登录`);
  });
  setTimeout(() => {    
    router.replace("/");
  }, 1500);
};

</script>
<style lang="less" scoped>
.menu_section {
  margin-top: 32px;
  width: 100%;
  
}
.login {
  min-height: 100vh;

  .login_btn {
    width: 3.43rem;
    height: 0.48rem;
    background: #eee;
    border-radius: 0.3rem;
    color: #DC3223 ;
    margin: 0 auto calc(env(safe-area-inset-bottom) + 0.2rem) auto;
  }

  .user_item {
    display: flex;
    justify-content: space-between;
    font-size: 0.14rem;    
    font-weight: 500;
    color: #303133;    
    margin: 0 auto 20px;
    align-items: center;

    img {
      width: 0.09rem;
      height: 0.14rem;
    }
    .user_mobile {
      font-size: 30px;
      color: #969696;
    }
  }
}
 
</style>
