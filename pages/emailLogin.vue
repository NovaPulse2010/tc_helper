<template>
  <div class="login">
    <div class="home_conent_title flex-x-between" @click="onClickLeft('back')">
      <div class="flex-y-center">
        <img v-if="config.public.NUXT_CHANNEL == 'ty121'" class="login_img" src="https://img.pandascore.live/config/pcIcon.png" alt="" srcset="">
        <img v-else-if="config.public.NUXT_CHANNEL == 'ty122'" class="login_img" src="https://img.pandascore.live/static/logo1.png" alt="" srcset="">
        <img v-else class="login_img" src="https://img.pandascore.live/config/pcIcon.png" alt="" srcset="">
        {{ $t(config.public.NUXT_TITLE) }}
      </div>
      <img class="new_cloe" src="https://img.pandascore.live/static/new_cloe.png" alt="" srcset="">
    </div>
    <div class="login_conent flex-x-between">
      <div class="flex-y-center login_title">
        <img @click="onClickLeft('pash')" src="https://img.pandascore.live/static/返回@2x (2).png" alt="" srcset="">
        <div class="f24 fw " v-if="loginType === 1">{{ $t('Sign up.') }}</div>
        <div class="f24 fw " v-else-if="loginType === 3">{{ $t('Email reset password.') }}</div>
        <div class="f24 fw " v-else-if="loginType === 4">{{ $t('Mobile reset password.') }}</div>
        <div class="f24 fw " v-else>{{ type === 'phone' ? $t('Mobile login.') : $t('Email login.') }}</div>
      </div>
      <img v-if="loginType === 1" class="login_img" src="https://img.pandascore.live/static/login_emderl.png" alt=""
        srcset="">
    </div>
    <!-- 邮箱 密码 登录 -->
    <div v-if="loginType === 1">
      <!-- <van-field left-icon="https://img.pandascore.live/static/用户@2x.png" v-model="name" v-if="type === 'password'"
        :placeholder="t('用户名仅能由字母、数字组成')" /> -->
      <van-field v-model="phone" v-if="type === 'phone'" :placeholder="t('手机号')" clearable>
        <template #label>
          <span @click="handleLabelClick">{{ regionObj.countryAbbr || 'CN' }} + {{ areaCode || '86' }}</span>
        </template>
      </van-field>
      <van-field left-icon="https://img.pandascore.live/static/用户@2x.png" v-model="mobile" v-if="type === 'code'" clearable
        :placeholder="t('电子邮箱')" />

      <van-field left-icon="https://img.pandascore.live/static/idCode.png" @click-right-icon="clickRightIcon"
        :right-icon="showPassword ? 'https://img.pandascore.live/static/EyesOpen.png' : 'https://img.pandascore.live/static/EyesClosed.png'"
        v-if="passwordValue === 1 || passwordValue === 2" v-model="password" :type="showPassword ? 'text' : 'password'"
        :placeholder="t('密码')" />

      <van-field left-icon="https://img.pandascore.live/static/验证码@2x.png" v-if="type === 'phone' && passwordValue !== 1"
        v-model="checkCode" :placeholder="t('验证码')">
        <template #button>
          <div class="f14 send_verification" :style="{ color: btnTitle === t('发送验证码') ? '#550CEC' : '#B1B1B1' }"
            @click="handleSend(2)">{{
              btnTitle
            }}</div>
        </template>
      </van-field>
      <van-field left-icon="https://img.pandascore.live/static/验证码@2x.png" v-if="type === 'code' && passwordValue !== 2"
        v-model="checkCode" :placeholder="t('验证码')">
        <template #button>
          <div class="f14 send_verification" :style="{ color: btnTitle === t('发送验证码') ? '#550CEC' : '#B1B1B1' }"
            @click="handleSend(1)">{{
              btnTitle
            }}</div>
        </template>
      </van-field>
      <div class="flex-x-between switch_bottom">
        <div class="flex-y-center">
          <div class="switch_login" @click="passwordLogo">{{ passwordValue === 1 || passwordValue === 2 ? $t('验证码登录')
            :
            $t('密码登录') }}</div>
          <span class="switch_login_span" v-if="type !== 'code'"></span>
          <div class="switch_login" @click="typeClick('code')" v-if="type !== 'code'">{{ $t('邮箱登录') }}</div>
          <span class="switch_login_span" v-if="type !== 'phone' && CHANNEL != 'fifa48'"></span>
          <div class="switch_login" @click="typeClick('phone')" v-if="type !== 'phone' && CHANNEL != 'fifa48'">
            {{ $t('手机号登录') }}</div>
        </div>
        <!-- loginType = 3 -->
        <div class="forgot_password" @click="forgot">{{ t('忘记密码？') }}</div>
      </div>
      <div @click="handleLogin"
        :class="(checkCode && mobile) || (mobile && password) || (phone && password) || (phone && checkCode) ? 'login_btn_active' : ''"
        class="login_btn flex-center">{{ $t('登录') }}</div>
      <div class="login_p f12">
        {{ $t('我已阅读并同意') }}<a href="/protocol/1">{{ $t('《用户服务协议》') }}</a>{{ $t('与') }}<a href="/protocol/2">{{
          $t('《隐私政策》') }}</a>
      </div>
    </div>
    <!-- 判断首次登录 -->
    <div v-if="loginType === 2" class="first">
      <div class="first_title">{{ $t('用户名称') }}</div>
      <van-field v-model="uname" type="text" :placeholder="t('用户名仅能由字母、数字组成')" />
      <div class="first_text">{{ $t('之后您随时可更改此项。') }}</div>
      <div class="first_title">{{ $t('初次设置密码') }}</div>
      <van-field v-model="password" :type="showPassword ? 'text' : 'password'" :placeholder="t('密码')"
        @click-right-icon="clickRightIcon"
        :right-icon="showPassword ? 'https://img.pandascore.live/static/EyesOpen.png' : 'https://img.pandascore.live/static/EyesClosed.png'" />
      <div class="first_text">{{ $t('设置后可通过密码登录手机/邮箱/用户名') }}</div>
      <div @click="handleModifyUser" class="login_btn login_btn_active flex-center">{{ $t('注册') }}</div>
      <div @click="onClickLeft" class="first_skip">{{ $t('跳过') }}</div>
    </div>
    <!-- 邮箱忘记密码 -->
    <div v-if="loginType === 3">
      <van-field left-icon="https://img.pandascore.live/static/用户@2x.png" v-model="mobile" :placeholder="t('电子邮箱')" />
      <van-field left-icon="https://img.pandascore.live/static/验证码@2x.png" v-model="checkCode" :placeholder="t('验证码')">
        <template #button>
          <div class="f14 send_verification" :style="{ color: btnTitle === t('发送验证码') ? '#550CEC' : '#949494' }"
            @click="handleSend(1)">{{
              btnTitle
            }}</div>
        </template>
      </van-field>
      <van-field left-icon="https://img.pandascore.live/static/idCode.png" v-model="forgotPassword"
        @click-right-icon="clickRightIcon" :type="showPassword ? 'text' : 'password'"
        :right-icon="showPassword ? 'https://img.pandascore.live/static/EyesOpen.png' : 'https://img.pandascore.live/static/EyesClosed.png'"
        :placeholder="t('密码')" />
      <div class="resetting" @click="loginType = 4, showPassword = false">{{ $t('使用手机号重置') }}</div>

      <div @click="handleLoginByEmailCheckCode" class="login_btn login_btn_active flex-center">{{ $t('确定重置') }}</div>
    </div>
    <!-- 手机号忘记密码 -->
    <div v-if="loginType === 4">
      <van-field v-model="phone" :placeholder="t('手机号')">
        <template #label>
          <span @click="handleLabelClick">{{ regionObj.countryAbbr || 'CN' }} + {{ areaCode || '86' }}</span>
        </template>
      </van-field>
      <van-field left-icon="https://img.pandascore.live/static/验证码@2x.png" v-model="checkCode" :placeholder="t('验证码')">
        <template #button>
          <div class="f14 send_verification" :style="{ color: btnTitle === t('发送验证码') ? '550CEC' : '#949494' }"
            @click="handleSend(2)">{{
              btnTitle
            }}</div>
        </template>
      </van-field>
      <van-field left-icon="https://img.pandascore.live/static/idCode.png"
        :right-icon="showPassword ? 'https://img.pandascore.live/static/EyesOpen.png' : 'https://img.pandascore.live/static/EyesClosed.png'"
        v-model="forgotPassword" @click-right-icon="clickRightIcon" :type="showPassword ? 'text' : 'password'"
        :placeholder="t('密码')" />
      <div class="resetting" @click="loginType = 3, showPassword = false">{{ $t('使用邮箱重置') }}</div>
      <div @click="handleLoginByEmailCheckCode" class="login_btn login_btn_active flex-center">{{ $t('确定重置') }}</div>
    </div>
    <!--选择国家(手机号)  -->
    <van-popup :show="isRegion" :overlay="false" closeable close-icon-position="top-left" position="left"
      custom-style="height: 100%;width:100%" @close="onCloseRegion">
      <div class="region">
        <div class="region_title flex-center">{{ $t('选择国家/地区') }}</div>
        <div class=" flex-y-center flex-x-between region_conet" @click="areaCodeRegion(item)"
          v-for="(item, index) in regionList" :key="index">
          <div class="region_left flex-y-center">
            <img :src="item.countryAvatar" alt="" srcset="">
            {{ item.countryName }}
          </div>
          <div class="region_right"> {{ item.countryArea }}</div>
        </div>
      </div>
    </van-popup>

    <div class="cf-turnstile-bg" v-show="turnstileShow && SITEKEY">
      <div
        class="cf-turnstile"
        ref="turnstileRef"
      ></div>
    </div>
    
  </div>
</template>
<script lang="ts" setup>
const { t } = useI18n();
const config = useRuntimeConfig();
const CHANNEL = config.public.NUXT_CHANNEL as any
const SITEKEY = config.public.NUXT_SITEKEY as any
console.log(SITEKEY, 'SITEKEY')
useHead({
  title: `${config.public.NUXT_TITLE}-登录`,
});

// 登录后跳转
const { redirectAfterLogin } = useSafeRedirect();

const route = useRoute();
const router = useRouter();
const token = useCookie("token");
const userInfo = useCookie("userInfo");
const type = ref("code");
const mobile = ref("");
const password = ref("");
const checkCode = ref("");
const timer = ref();
const btnTitle = ref(t("发送验证码"));
const areaCode = ref("86");
const isDisabled = ref(false);
const uname = ref("");
const name = ref("");
const phone = ref("");
const forgotPassword = ref("");
const isRegion = ref(false); // 地区
const regionList = ref([]);
const regionObj = ref({});
const passwordValue = ref();
const loginType = ref(1) // 1 是登录 2是首次登录 3邮箱忘记密码 4手机忘记密码
const showPassword = ref(false);
const promotionChannelId = ref('') as any;
const turnstileShow = ref(true);
const turnstileRef = ref();

// 加载 Cloudflare Turnstile 脚本
const loadTurnstileScript = () => {
  return new Promise((resolve, reject) => {
    if (document.getElementById('turnstile-script')) {
      resolve(); // 如果脚本已加载，直接返回
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    script.async = true;
    script.defer = true;
    script.id = 'turnstile-script';
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });
};

// 定义 onSuccess 回调函数
const onSuccess = async (token:any) => {
  const { result, status } = await useRequest.get("/java/user/checkCFToken", {
    token: token,
  });
  if (!result === true) {
    if (window.turnstile) {
      window.turnstile.reset(turnstileRef.value);
    }
  }else{
    turnstileShow.value = false;
  }
};

const onError = (errorCode:any) => {
  console.log('Challenge Error:', errorCode);
}
const onExpired = () => {
  console.log('Token expired');
}
const onTimeout = () => {
  console.log('Challenge timed out');
}

onMounted(async () => {
  if(SITEKEY){
     await loadTurnstileScript();
  }

  promotionChannelId.value = localStorage.getItem('promotionChannelId')
   
  // 确保 Turnstile 渲染
  if (window.turnstile) {
    window.turnstile.render(turnstileRef.value, {
      sitekey: SITEKEY,
      callback: onSuccess,
      'error-callback': onError,
      'expired-callback': onExpired,
      'timeout-callback': onTimeout,
    });
  }
});


onBeforeUnmount(() => {

  if (window.turnstile) {
    window.turnstile.reset(turnstileRef.value);
  }
});


const clickRightIcon = () => {
  showPassword.value = !showPassword.value;
}
const forgot = () => {
  showPassword.value = false;
  if (type.value === 'phone') {
    loginType.value = 4
  } else {
    loginType.value = 3
  }
}
const typeClick = (parameter: any) => {
  type.value = parameter;
  passwordValue.value = '';
}
const passwordLogo = () => {
  // isPassword.value = !isPassword.value
  if (type.value === 'phone') {
    passwordValue.value = passwordValue.value === 1 ? 3 : 1;
  } else {
    passwordValue.value = passwordValue.value === 2 ? 4 : 2;
  }
}
const onClickLeft = (back: any) => {
  if (back === 'pash') {
    router.push("/login");
    return
  }
  if (back === 'back') {
    history.back();
    return
  }
  if (loginType.value === 3) {
    showPassword.value = false;
    loginType.value = 1
    return
  }
  // 这里确保在返回时显示 Turnstile
  turnstileShow.value = true; // 确保在返回时显示
  if (window.turnstile) {
    window.turnstile.reset(turnstileRef.value);
  }
  history.back();
}
if (route.query.newUser) {
  showPassword.value = false;
  loginType.value = route.query.newUser ? 2 : 1;
}
// 发送验证码
const handleSend = async (type: any) => {
  if (isDisabled.value) return;
  if (!mobile.value && type === 1) {
    showToast(t("请输入邮箱"));
    return;
  }
  if (!phone.value && type === 2) {
    showToast(t("请输入手机号"));
    return;
  }
  isDisabled.value = true;
  const api = type === 1 ? "/java/login/V2/sendEmailcheckCode" : "/java/login/V2/sendMobilecheckCode"
  const { result, status } = await useRequest.post(api,
    {
      areaCode: type === 2 ? areaCode.value : '',
      mobileOrEmail: mobile.value || phone.value,
      promotionChannelId: promotionChannelId.value,
      channelFromtype: promotionChannelId.value ? '1' : '',
      type
    }
  );
  if (status === 'fail') {
    isDisabled.value = false;
  }
  if (status === "success") {
    showToast(t("发送成功"));
    countdown();
  }
};
const handleLoginByEmailCheckCode = async () => {
  if (!mobile.value && loginType.value === 3) {
    showToast(t("请输入邮箱"));
    return;
  }
  if (!phone.value && loginType.value === 4) {
    showToast(t("请输入手机号"));
    return;
  }
  if (!checkCode.value) {
    showToast(t("请输入验证码"));

    return;
  }
  if (!forgotPassword.value) {
    showToast(t("请输入密码"));
    return;
  }
  const { result, status } = await useRequest.post("/java/login/V2/getLoginByEmailCheckCode", {
    mobileOrEmail: mobile.value || phone.value,
    checkCode: checkCode.value,
    password: forgotPassword.value,
    promotionChannelId: promotionChannelId.value,
    channelFromtype: promotionChannelId.value ? '1' : '',
    areaCode: loginType.value === 4 ? areaCode.value : '',
    type: loginType.value === 4 ? 2 : 1,
    inviteUserId: sessionStorage.getItem('inviteUserId') || '',
  });
  if (status === "success") {
    token.value = result.token;
    userInfo.value = result.user;
    showToast(t("登录成功"));
    setTimeout(() => {
      router.push("/");
    }, 1500);
  }

}
const handleLogin = async () => {
  if (!mobile.value && type.value === "code") {
    showToast(t("请输入邮箱"));
    return;
  }
  if (type.value === "phone" && !phone.value) {
    showToast(t("请输入手机号"));
    return;
  }
  if (type.value === "phone" && !checkCode.value && passwordValue.value !== 1) {
    showToast(t("请输入验证码"));
    return;
  }
  if (type.value === "code" && !checkCode.value && passwordValue.value !== 2) {
    showToast(t("请输入验证码"));
    return;
  }
  if (!password.value && (passwordValue.value === 1 || passwordValue.value === 2)) {
    showToast(t("请输入密码"));
    return;
  }
  if (passwordValue.value === 1 || passwordValue.value === 2) {
    loginByPw();
    return
  }
  if (type.value === "code") {
    loginByCode();
  } else if (type.value === "phone") {
    loginByPh();
  } else {
    loginByPw();
  }
};
const areaCodeRegion = (item: any) => {
  areaCode.value = item.countryArea.substring(1);
  regionObj.value = item;
  isRegion.value = false;

}
const onCloseRegion = () => {
  isRegion.value = false;
}
const handleLabelClick = async () => {
  const { result, status } = await useRequest.get("/java/login/loginCountryList");
  if (status === "success") {
    // console.log(result)
    regionList.value = result;
    isRegion.value = true;
  }
}
const loginByPh = async () => {
  const { result, status } = await useRequest.post("/java/login/V2/getLoginByEmailCheckCode", {
    areaCode: areaCode.value,
    mobileOrEmail: phone.value,
    promotionChannelId: promotionChannelId.value,
    channelFromtype: promotionChannelId.value ? '1' : '',
    type: 2,
    checkCode: checkCode.value,
    inviteUserId: sessionStorage.getItem('inviteUserId') || '',
  });
  if (status === "success") {
    token.value = result.token;

    userInfo.value = result.user;
    loginType.value = result.newUser ? 2 : 1;
    if (loginType.value === 2) {
      showPassword.value = false;
      showToast(t("可设置密码"));
      // fbq('track', 'CompleteRegistration');
      return
    }
    showToast(t("登录成功"));
    setTimeout(() => {
      router.push("/");
    }, 1500);
  }
};
const isEmail = (input:any) => {
  // 使用正则表达式判断是否是邮箱
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(input);
}
const loginByPw = async () => {
  // 用户名或邮箱登录
  var isEmailState = false
  if(type.value == 'code'){
    if (isEmail(mobile.value)) {
      isEmailState = true
    } else {
      isEmailState = false
    }
  }
  var mobileOrEmail;

  if (type.value === 'phone') {
      mobileOrEmail = phone.value;
  } else {
      if (isEmailState) {
        mobileOrEmail = mobile.value;
      }
  }

  console.log(isEmailState)
  console.log(type.value)
  const { result, status } = await useRequest.post("/java/login/V2/mobileOrNameToLogin", {
    name: isEmailState ? '' : mobile.value,
    mobileOrEmail: mobileOrEmail,
    promotionChannelId: promotionChannelId.value,
    password: password.value,
    areaCode: areaCode.value,
    channelFromtype: promotionChannelId.value ? '1' : '',
  });
  mobile.value = ''
  if (status === "success") {
    token.value = result.token;

    userInfo.value = result.user;
    loginType.value = result.newUser ? 2 : 1;
    if (loginType.value === 2) {
      showPassword.value = false;
      showToast(t("可设置密码"));
      // fbq('track', 'CompleteRegistration');
      return
    }
    showToast(t("登录成功"));
    setTimeout(() => {
      router.push("/");
    }, 1500);
  }
};
const handleModifyUser = async () => {
  const { result, status } = await useRequest.post("/java/user/V2/modifyUser", {
    uname: uname.value,
    promotionChannelId: promotionChannelId.value,
    password: password.value,
    channelFromtype: promotionChannelId.value ? '1' : '',

  });
  if (status === "success") {
    userInfo.value = result.user;
    token.value = result.token;
    // userInfo.value.name = uname.value;
    showToast(t("设置成功"));
    setTimeout(() => {
      router.push("/");
    }, 1500);
  }
};

const loginByCode = async () => {
  const { result, status } = await useRequest.post("/java/login/V2/getLoginByEmailCheckCode", {
    mobileOrEmail: mobile.value || phone.value,
    checkCode: checkCode.value,
    promotionChannelId: promotionChannelId.value,
    channelFromtype: promotionChannelId.value ? '1' : '',
    type: 1,
    inviteUserId: sessionStorage.getItem('inviteUserId') || '',
  });
  if (status === "success") {
    token.value = result.token;
    userInfo.value = result.user;
    loginType.value = result.newUser ? 2 : 1;
    if (loginType.value === 2) {
      showPassword.value = false;
      showToast(t("可设置密码"));
      // fbq('track', 'CompleteRegistration');
      return
    }
    showToast(t("登录成功"));
    setTimeout(() => {
      router.push("/");
    }, 1500);
  }
};

const countdown = () => {
  let time = 60;
  timer.value = setInterval(() => {
    if (time === 0) {
      clearInterval(timer.value);
      btnTitle.value = t("获取验证码");
      isDisabled.value = false;
    } else {
      btnTitle.value = time + "s";
      time--;
    }
  }, 1000);
};
</script>
<style lang="less" scoped>
:deep(.van-popup) {
  width: 100%;
  height: 100%;
}

.resetting {
  font-weight: 400;
  font-size: .12rem;
  color: #161821;
  line-height: .17rem;
  text-align: left;
  font-style: normal;
  margin-bottom: .4rem
}

.region {
  padding: 0 .2rem;



  .region_conet {
    margin-top: .28rem;
  }

  .region_title {
    margin-top: .17rem;
    font-weight: 600;
    font-size: 16px;
    color: #000000;
    line-height: 22px;
    text-align: right;
    font-style: normal;
  }

  font-weight: 400;
  font-size: .14rem;
  color: #000000;
  line-height: .20rem;
  font-style: normal;

  .region_right {}

  .region_left {


    img {
      width: .24rem;
      height: .16rem;
      margin-right: .11rem;
    }
  }
}

.forgot_password {
  font-weight: 400;
  font-size: .12rem;
  color: #161821;
  font-style: normal;
}

.first {
  .login_btn {
    margin-top: .08rem !important;
  }

  .first_skip {
    font-weight: 600;
    font-size: .14rem;
    color: #000000;
    line-height: .20rem;
    text-align: center;
    font-style: normal;
    margin-top: .22rem;
  }

  .van-cell {
    margin-bottom: 0 !important;
  }

  .first_text {
    font-weight: 400;
    font-size: .12rem;
    color: #949494;
    line-height: .17rem;
    text-align: left;
    font-style: normal;
    margin: .06rem 0 .16rem 0;


  }

  .first_title {
    font-weight: 600;
    font-size: .12rem;
    color: #000000;
    line-height: .17rem;
    text-align: left;
    font-style: normal;
    margin-bottom: .08rem;
  }
}

.home_conent_title {
  font-weight: 500;
  font-size: .12rem;
  color: #000000;
  line-height: .17rem;
  text-align: left;
  font-style: normal;

  .new_cloe {
    width: .3rem;
    height: .3rem;
  }

  img {
    width: .16rem;
    height: .14rem;
    margin-right: .06rem;
  }
}

:deep(.van-cell) {
  background: transparent !important;
}

:deep(.van-field__label) {
  width: .6rem !important;
  font-weight: 600;
  font-size: 14px;
  color: #550CEC;
  line-height: 20px;
  text-align: left;
  font-style: normal;
  position: relative;
}

:deep(.van-field__label::after) {
  width: 0.01rem;
  height: 0.24rem;
  background: #E6E6E6;
  content: "";
  position: absolute;
  top: 0;
  right: -0.03rem;
}

.login {
  padding: .25rem 0.32rem 0 0.32rem;

  .switch_bottom {
    margin-bottom: .44rem;
  }

  .switch_login_span {
    width: .01rem;
    height: .10rem;
    background: #949494;
    margin: 0 .18rem
  }

  .switch_login {
    font-weight: 400;
    font-size: .12rem;
    color: #161821;
    text-align: left;
    font-style: normal;
    text-decoration-line: underline;
  }

  .send_verification {
    font-weight: 400;
    font-size: .14rem;
    // color: #550CEC !important;
    text-align: left;
    font-style: normal;
    position: relative;

    &::after {
      width: .01rem;
      height: .24rem;
      background: #E6E6E6;
      content: "";
      position: absolute;
      top: 0;
      left: -.12rem;
    }
  }

  .login_conent {
    margin-top: .28rem;

    .login_img {
      width: .7rem;
      height: .74rem;
    }
  }

  .login_title {
    font-family: AlimamaShuHeiTi;
    font-size: .48rem;
    color: #000000;
    line-height: .68rem;
    text-align: left;
    font-style: normal;

    img {
      width: .2rem;
      height: .16rem;
      margin-right: .06rem;
    }

    // padding-top: 0.6rem;
  }

  .login_title2 {
    color: #606266;
    margin-bottom: 0.35rem;
  }

  .login_btn {
    height: 0.46rem;
    background: #949494;
    // border-radius: 0.3rem;
    color: #fff;
    font-size: 0.16rem;
    border-radius: .08rem;
    // margin: 1.25px auto 0.26rem auto;
  }

  .login_btn_active {
    background: #550CEC !important;
  }



  .van-cell {
    padding: 0;
    height: 0.44rem;
    display: flex;
    align-items: center;
    margin-bottom: 0.21rem;
    border-bottom: none !important;
    border: .01rem solid #E6E6E6;
    border-radius: .08rem;
    padding: 0 .12rem 0 .19rem;

    :deep(.van-icon__image) {
      width: .18rem;
      height: .18rem;
      margin-right: .14rem
    }



    &:after {
      left: 0;
      width: 100%;
    }
  }

  .login_p {
    margin-top: .24rem;
    color: #919191;
    text-align: center;

    a {
      color: #550CEC;
      font-weight: bold;
    }
  }
}
.cf-turnstile-bg{
  position: fixed;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, .5);
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
