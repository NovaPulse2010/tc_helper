<template>
  <div class="logout flex-col common_new_bg">
    <NavBar :title="$t('注销申请')">
      <img
        class="nav_left"
        src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
        alt=""
      />
    </NavBar>

    <div class="big_title">
      {{
        $t(
          "注销申请前请认真阅读一下重要提醒。账号注销后，您将无法再使用该账号，包括但不限于："
        )
      }}
    </div>
    <div class="des_list">
      1.{{ $t("无法登录、使用") }}{{ runtimeConfig.public.title
      }}{{ $t("账号，并移除该账号下所有的登录方式。") }}
    </div>
    <div class="des_list">2.{{ $t("账号头像重置为默认头像。") }}</div>
    <div data-v-806b15dc="" class="flex-1"></div>
    
    <SheetSure :sheetState="sheetState" @sureCancle="goloGout"  />

    <van-button type="danger" class="confirm_updata_btn"  @click="showLogOutSheet">提交注销</van-button>
  </div>
</template>
<script lang="ts" setup>
const router = useRouter();
const runtimeConfig = useRuntimeConfig();
const { t } = useI18n();
const token = useCookie("token");
const userInfo = useCookie("userInfo");

const sheetState = reactive({
    show: false,
    button_text: '确认注销',
    message: ' 1.无法登录、使用账号，并移除该账号下所有的登录方式。<br>2.账号头像重置为默认头像。'
})


//加载退出弹框
const showLogOutSheet = () => {
  sheetState.show = true;
}


const goloGout = () => {
  showToast(t("申请中"));
  setTimeout(() => {
    //退出流程 === start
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
    });
    setTimeout(() => {    
      router.replace("/user");
    }, 1500);

    //退出流程====end
    setTimeout(() => {
      showToast(t("申请已提交，请等待客服处理"));
    }, 1000);
  }, 2000);
};
</script>
<style lang="less" scope>
.logout {
  min-height: 100vh;
  padding: 0 0.16rem;

  .big_title {
    word-break: break-all;
    padding-top: 0.08rem;
    color: var(--van-nav-bar-title-text-color);
    font-weight: var(--van-font-bold);
    font-size: var(--van-nav-bar-title-font-size);
  }

  .des_list {
    font-size: 0.14rem;
    font-family: PingFang-SC-Medium, PingFang-SC;
    font-weight: 500;
    color: #303133;
    line-height: 0.2rem;
    padding-top: 0.1rem;
  }

  .confirm_updata_btn {  
      bottom: 180px;        
      position: absolute !important;
  }
}
</style>
