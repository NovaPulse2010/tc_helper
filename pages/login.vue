<template>

  <!-- 邮箱直接登录 -->
   
  <div
    class="threeparty_login"
    v-if="
      CHANNEL == 'baxi' ||
      CHANNEL == 'xiongmao' ||
      CHANNEL == 'fifa48' ||
      CHANNEL == 'ty121' ||
      CHANNEL == 'ty122' ||
      CHANNEL == 'dayan001' ||
      CHANNEL == 'tv9'
    "
  >
    <div class="threeparty_container">
      <div class="home_conent flex-x-between">
        <div class="flex-y-center home_conent_title">
          <img
            v-if="config.public.NUXT_CHANNEL == 'ty121'"
            class="login_img"
            src="https://img.pandascore.live/config/pcIcon.png"
            alt=""
            srcset=""
          />
          <img
            v-else-if="config.public.NUXT_CHANNEL == 'ty122'"
            class="login_img"
            src="https://img.pandascore.live/static/logo1.png"
            alt=""
            srcset=""
          />
          <img
            v-else
            class="login_img"
            src="https://img.pandascore.live/config/pcIcon.png"
            alt=""
            srcset=""
          />
          {{ $t(config.public.NUXT_TITLE) }}
        </div>
        <div class="flex-y-center home_conent_title" @click="onClickLeft">
          <img
            class="new_cloe"
            src="https://img.pandascore.live/static/new_cloe.png"
            alt=""
            srcset=""
          />
        </div>
      </div>
      <div class="home_title">{{ $t("Sign up.") }}</div>
      <div
        @click="handleLoginEstrangeiro('emailLogin')"
        :class="checked ? '' : 'we_chat_active'"
        class="we_chat flex"
      >
        <img
          src="https://img.pandascore.live/static/用户@2x.png"
          alt=""
          srcset=""
        />
        <div>{{ $t("使用手机/电子邮件/用户名") }}</div>
      </div>

      <div
        v-if="CHANNEL != 'fifa48'"
        id="google-login-button"
        :class="checked ? ' ' : 'we_chat_active'"
        class="we_chat_google flex"
      ></div>
      <div
        v-if="CHANNEL != 'fifa48' && CHANNEL != 'ty121' && CHANNEL != 'ty122'"
        @click="handleLoginEstrangeiro('apply')"
        :class="checked ? '' : 'we_chat_active'"
        class="we_chat flex"
      >
        <img
          src="https://img.pandascore.live/static/apple.png"
          alt=""
          srcset=""
        />
        <div>{{ $t("苹果") }}</div>
      </div>
      <div
        v-if="CHANNEL != 'fifa48'"
        @click="handleLoginEstrangeiro('twitter')"
        :class="checked ? '' : 'we_chat_active'"
        class="we_chat flex"
      >
        <img src="https://img.pandascore.live/static/x.png" alt="" srcset="" />
        <div>{{ $t("X登录") }}</div>
      </div>
      <div
        @click="handleLoginEstrangeiro('line')"
        :class="checked ? '' : 'we_chat_active'"
        class="we_chat flex we_chat_blak"
      >
        <img
          src="https://img.pandascore.live/static/line.png"
          alt=""
          srcset=""
        />
        <div>{{ $t("Line登录") }}</div>
      </div>
      <van-divider contentPosition="center">or</van-divider>
      <div @click="onClickLeft" class="we_chat_blak">
        <div>{{ $t("以游客继续身份") }}</div>
      </div>
      <div class="privacy flex">
        <div>
          By signing in, you agree to our
          <a href="/protocol/1">Terms& Conditions</a> and
          <a href="/protocol/2">Privacy Policy</a>
        </div>
      </div>
    </div>
  </div>
  <div class="login" :class="{ 'bg-loaded': bgLoaded }" v-else>
    <!-- <NavBar :type="1" /> -->
    <NavBar
        title=""
      >
      <img
        class="nav_left"
        src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
        alt=""
      />
    </NavBar>
    <div class="header-login">
      <div class="f24 fw login_title">
        <img
          src="https://file.okayscore.com/h5_help/slogin_top.png"
          alt=""
        />
      </div>
      <div class="f24 login_title2"></div>
    </div>
    <div class="login_input_wrap">
      <!-- <p class="f14 input-label">手机号</p> -->
      <van-field v-model="mobile" type="tel" placeholder="请输入手机号">
        <template #label>
            <span>+86</span >
          </template>
        <template #right-icon>
          <img
            class="del"
            src="https://file.okayscore.com/icon/UI_mine_login_btn01.png"
            alt=""
            @click="clearMobile"
          />
        </template>
      </van-field>
      <!-- <p class="f14 input-label">
        {{ type === "password" ? "密码" : "短信验证码" }}
      </p> -->
      <div class="password-text" v-if="type === 'password'">
        <van-field
          v-model="password"
          :type="showPassword ? 'text' : 'password'"
          placeholder="请输入密码"
        >
          <template #right-icon>
            <div class="field-right-container">
              <img
                class="password-icon"
                :src="
                  showPassword
                    ? 'https://file.okayscore.com/icon/look_icon_01.png'
                    : 'https://file.okayscore.com/icon/look_icon_02.png'
                "
                @click="clickRightIcon"
                alt="密码可见切换"
              />
              <!-- 忘记密码文本 -->
              
            </div>
          </template>
        </van-field>       
         
      </div>
      <van-field
        v-else
        v-model="checkCode"
        type="number"
        placeholder="请输入验证码"
      >
        <template #button>
          <div
            class="f14"
            :style="{
              color: isDisabled ? '#999' : '#DC3223',
              pointerEvents: isDisabled ? 'none' : 'auto',
            }"
            @click="handleSend"
          >
            {{ btnTitle }}
          </div>
        </template>
      </van-field>
      <div class="password-forget" v-if="type === 'password'">
        <span @click="handleForgetPassword">{{ "忘记密码？" }}</span>
      </div> 

      <van-button type="danger" :loading="loginBtnState.loading" :loading-text="loginBtnState.text" @click="handleLogin" class="login_btn flex-center">
        {{ type == 'code' ? $t("登录 / 注册") : $t("登录") }}
      </van-button>
      
      <div
        class="flex-center f14 fw witch_btn"
        v-if="type === 'code'"
        @click="type = 'password'"
      >
        {{ $t("密码登录") }}
      </div>
      <div class="flex-center f14 fw witch_btn" v-else @click="type = 'code'">
        {{ $t("验证码登录") }}
      </div>
     
    </div>
     <div class="login_p f12">
        <van-checkbox v-model="checked">
          {{ $t("我已阅读并同意")
          }}<a @click.stop="() => {}" href="/protocol/1">{{ $t("《用户服务协议》") }}</a
          >{{ $t("与") }}<a @click.stop="() => {}" href="/protocol/2">{{ $t("《隐私政策》") }}</a>
        </van-checkbox>
      </div>
  </div>
</template>
<script lang="ts" setup>
import { useI18n } from 'vue-i18n';
import { useCheckAndroid } from '@/composables/checkAndroid';
import {confirmDialog} from '@/composables/confirmdialog';
const { t } = useI18n();
const config = useRuntimeConfig();
const CHANNEL = config.public.NUXT_CHANNEL as any;

// 预加载背景图片
useHead({
  title: `${config.public.NUXT_TITLE}-登录`,
  link: [
    {
      rel: 'preload',
      as: 'image',
      href: 'https://file.okayscore.com/h5_help/bg_login.jpg',
    }
  ]
});
// 登录后跳转
const { redirectAfterLogin, safeGoBack } = useSafeRedirect();

const route = useRoute();
const router = useRouter();
const token = useCookie("token");
const loginMethod = useCookie("loginMethod");
const userInfo = useCookie("userInfo");
const type = ref("code");
const mobile = ref("");
const password = ref("");
const checkCode = ref("");
const timer = ref();
const btnTitle = ref(t("获取验证码"));
const loginBtnState = reactive({
  loading: false,
  text: ''
})
const areaCode = ref("+86");
const isDisabled = ref(false);
const checked = ref(false);
const newUser = ref(false);
const oauth_token = ref("");
const showPassword = ref(false);
const promotionChannelId = ref("") as any;
const isAndroid = useCheckAndroid();

oauth_token.value = route.query.oauth_token;

// const checkedClick = () => {
//   checked.value = !checked.value;
// }
// 清空手机号
const clearMobile = () => {
  mobile.value = "";
};
const clickRightIcon = () => {
  showPassword.value = !showPassword.value;
};
// 谷歌登录
const handleGoogleLogin = async () => {
  const { result, status } = await useRequest.get(
    `/java/login/GoogleUserInfo`,
    {
      code: route.query.code,
      isFrom: "h5",
    }
  );
  if (status === "success") {
    // 判断 是否返回邮箱
    if (result.user.email) {
      showToast(t("登录成功"));
      token.value = result.token;
      userInfo.value = result.user;
      router.replace("/");
    } else {
      showToast(t("请使用邮箱登录"));
      router.replace("/user/emailLogin");
    }
  }
};
// Twitter 登录
const handleTwitterLogin = async () => {
  const { result, status, errorMsg, errorCode } = await useRequest.get(
    `/java/login/V2/getLoginInfo`,
    {
      token: oauth_token.value,
      verifier: route.query.oauth_verifier,
      isFrom: "h5",
      promotionChannelId: promotionChannelId.value,
      channelFromtype: promotionChannelId.value ? "1" : "",
      type: 6,
    }
  );
  // if (errorCode === 2010) {
  //   showToast(t("请使用邮箱登录"));
  //   router.push(`/user/emailLogin?twitterId=${errorMsg}`);
  //   result
  // }

  if (status === "success") {
    newUser.value = result.newUser;
    token.value = result.token;

    if (newUser.value) {
      showToast(t("可设置密码"));
      router.push(`/emailLogin?newUser=${newUser.value}`);
      return;
    }
    // 判断 是否返回邮箱
    // if (result.user.email) {
    showToast(t("登录成功"));
    userInfo.value = result.user;
    router.replace("/");
    // } else {
    //   showToast(t("请使用邮箱登录"));
    //   router.replace('/user/emailLogin');
    // }
  }
};
// line 登录
const handleLineLogin = async () => {
  const { result, status } = await useRequest.get(
    `/java/login/V2/getLoginInfo`,
    {
      isFrom: "h5",
      token: route.query.code,
      type: 5,
      promotionChannelId: promotionChannelId.value,
      channelFromtype: promotionChannelId.value ? "1" : "",
    }
  );
  if (status === "success") {
    // 判断 是否返回邮箱
    // if (result.user.email) {
    //   showToast(t("登录成功"));
    //   token.value = result.token;
    //   userInfo.value = result.user;
    //   router.replace('/');
    // } else {
    //   showToast(t("请使用邮箱登录"));
    //   router.replace('/user/emailLogin');
    // }
    newUser.value = result.newUser;
    token.value = result.token;

    if (newUser.value) {
      showToast(t("可设置密码"));
      router.push(`/emailLogin?newUser=${newUser.value}`);
      return;
    }
    // 判断 是否返回邮箱
    // if (result.user.email) {
    showToast(t("登录成功"));
    userInfo.value = result.user;
    router.replace("/");
  }
};
if (route.query.oauth_token) {
  handleTwitterLogin();
} else if (route.query.code && route.query.scope && route.query.authuser) {
  // handleGoogleLogin();
} else if (route.query.code) {
  handleLineLogin();
}
const handleLoginEstrangeiro = async (type: any) => {
  // if (!checked.value) {
  //   showToast(t("请勾选协议"));
  //   return;
  // }
  loginMethod.value = type;
  if (type === "line") {
    handleLineGetUrl();
  } else if (type === "google") {
    // handleGoogle();
  } else if (type === "twitter") {
    handleTwitter();
  } else if (type === "facebook") {
    handleFacebook();
  } else if (type === "apply") {
    handleApply();
  } else if (type === "emailLogin") {
    router.replace("/emailLogin");
  }
};

const handleApply = () => {
  const callback = async () => {
    const res = await AppleID.auth.signIn();
    if (res) {
      handleInfoLogin(4, res.authorization.code);
    }
  };

  if (window.AppleID) {
    callback();
  } else {
    const temp = document.createElement("script");
    temp.setAttribute("type", "text/javascript");
    temp.src =
      "https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/zh_CN/appleid.auth.js";
    temp.onload = () => {
      AppleID.auth.init({
        clientId: "com.pandascore.tv.services",
        scope: "name email",
        redirectURI: window.location.origin,
        usePopup: true,
      });
      callback();
    };
    document.body.appendChild(temp);
  }
};
const handleFacebook = async () => {
  (function (d, s, id) {
    var js,
      fjs = d.getElementsByTagName(s)[0];
    if (d.getElementById(id)) {
      return;
    }
    js = d.createElement(s);
    js.id = id;
    js.src = "https://connect.facebook.net/en_US/sdk.js";
    fjs.parentNode.insertBefore(js, fjs);
  })(document, "script", "facebook-jssdk");

  window.fbAsyncInit = () => {
    FB.init({
      appId: "606081068525245",
      xfbml: true,
      version: "v21.0",
    });
    FB.getLoginStatus((response) => {
      if (response.status === "connected") {
        handleInfoLogin(9, response.authResponse.accessToken);
      } else {
        FB.login((res) => {
          if (res.status === "connected")
            handleInfoLogin(9, res.authResponse.accessToken);
        });
      }
    });
  };
};
const handleInfoLogin = async (type: any, val: any) => {
  const { result, status, errorMsg, errorCode } = await useRequest.get(
    `/java/login/V2/getLoginInfo`,
    {
      token: val,
      promotionChannelId: promotionChannelId.value,
      channelFromtype: promotionChannelId.value ? "1" : "",
      type: type,
    }
  );
  if (status === "success") {
    newUser.value = result.newUser;
    token.value = result.token;

    // 清除旧的IM缓存，确保重新登录后获取新的IM信息
    sessionStorage.removeItem('customerServiceIMInfo');
    sessionStorage.removeItem('customerServiceIMInfoTime');

    // 重置IM单例状态，确保重新登录后重新初始化
    try {
      const { imManager } = await import('~/utils/imManager');
      await imManager.reset();
      console.log('IM状态重置成功');
    } catch (e) {
      console.error('重置IM状态失败:', e);
    }

    if (newUser.value) {
      showToast(t("可设置密码"));
      router.push(`/emailLogin?newUser=${newUser.value}`);
      return;
    }
    showToast(t("登录成功"));
    userInfo.value = result.user;
    router.replace("/");
  }
};
// 获取谷歌登录地址
// const handleGoogle = async () => {
// const { result, status } = await useRequest.get(`/java/login/sendRedirect`, {
//   isFrom: 'h5',
// });
// if (status === 'success') {
//   window.location.href = result
// }
// }
// 获取LINE登录 获取访问地址
const handleLineGetUrl = async () => {
  const { status, result } = await useRequest.get(
    `/java/login/V2/getLoginUrl`,
    {
      isFrom: "h5",
      type: 5,
    }
  );
  if (status === "success") {
    // 使用安全重定向，验证URL安全性
    const { isSafeInternalUrl } = await import('~/utils/safeRedirect');
    if (isSafeInternalUrl(result)) {
      window.location.href = result;
    } else {
      // 如果URL不安全，跳转到安全页面
      router.push('/');
    }
  }
};
// twitter获取访问地址
const handleTwitter = async () => {
  const { result, status } = await useRequest.get(
    `/java/login/V2/getLoginUrl`,
    {
      isFrom: "h5",
      type: 6,
      promotionChannelId: promotionChannelId.value,
      channelFromtype: promotionChannelId.value ? "1" : "",
    }
  );
  if (status === "success") {
    // 使用安全重定向，验证URL安全性
    const { isSafeInternalUrl } = await import('~/utils/safeRedirect');
    if (isSafeInternalUrl(result)) {
      window.location.href = result;
    } else {
      // 如果URL不安全，跳转到安全页面
      router.push('/');
    }
  }
};
const onClickLeft = () => {
  if (history.state.back === "/chat" || history.state.back === "/customer") {
    router.push("/");
    return;
  }
  // 使用安全返回，防止跳转到外部网站
  safeGoBack('/');
};

// 发送验证码
const handleSend = async () => {
  if (isDisabled.value) return;
  if (!mobile.value) {
    showToast(t("请输入手机号"));
    return;
  }

  if (!checked.value) {
    confirmDialog({
      title: '提示',
      message: `注册登录需要您同意<span style="color: #363636;font-weight: bold;">《用户服务协议》</span>和<span style="color: #363636;font-weight: bold;">《隐私政策》</span>`,
      confirmButtonText: '确认',
      cancelButtonText: '取消'
    }).then( async(res) => {
      if (!res) {
        showToast(t("请勾选协议"));
        return;
      }
      checked.value = res;  
    })
    return
  }

  loginBtnState.loading = true;
  loginBtnState.text = '正在获取验证码';
  const { result, status, errorMsg } = await useRequest.post(
    "/java//login/V2/sendMobilecheckCode",
    {
      mobileOrEmail: mobile.value,
      areaCode: areaCode.value,
      promotionChannelId: promotionChannelId.value,
      channelFromtype: promotionChannelId.value ? "1" : "",
    }
  );
  if (status === "success") {
    countdown();    
    showToast('短信验证码已发送');
  } else {
    showToast(t(errorMsg || "获取验证码失败"));
  }
  loginBtnState.loading = false;
  loginBtnState.text = '';
};

const handleLogin = async () => {
  if (!mobile.value) {
    showToast(t("请输入手机号"));
    return;
  }
  if (type.value === "code" && !checkCode.value) {
    showToast(t("请输入验证码"));
    return;
  }
  if (type.value === "password" && !password.value) {
    showToast(t("请输入密码"));
    return;
  }
  if (!checked.value) {
    confirmDialog({
      title: '提示',
      message: `注册登录需要您同意<span style="color: #363636;font-weight: bold;">《用户服务协议》</span>和<span style="color: #363636;font-weight: bold;">《隐私政策》</span>`,
      confirmButtonText: '确认',
      cancelButtonText: '取消'
    }).then((res) => {
      if (!res) {
        showToast(t("请勾选协议"));
        return;
      }      
      checked.value = res;
    })
    return
  }
  if (type.value === "code" && checked.value) {
    // 验证码登录
    loginByCode();
  } else if (type.value === "password" && checked.value) {
    //密码登录
    loginByPw();
  }
  
};

const loginByPw = async () => {  
  loginBtnState.loading = true;
  loginBtnState.text = '登录中...';
  const { result, status, errorMsg } = await useRequest.post(
    "/java/login/V2/mobileOrNameToLogin",
    {
      mobileOrEmail: mobile.value,
      password: password.value,
      promotionChannelId: promotionChannelId.value,
      channelFromtype: promotionChannelId.value ? "1" : "",
      channelId: channelId.value,
    }
  );
  if (status === "success") {
    token.value = result.token;
    userInfo.value = result.user;
    
    // 清除旧的IM缓存，确保重新登录后获取新的IM信息
    sessionStorage.removeItem('customerServiceIMInfo');
    sessionStorage.removeItem('customerServiceIMInfoTime');
    
    // 重置IM单例状态，确保重新登录后重新初始化
    try {
      const { imManager } = await import('~/utils/imManager');
      await imManager.reset();
      console.log('IM状态重置成功');
    } catch (e) {
      console.error('重置IM状态失败:', e);
    }
    
    // 使用安全重定向，防止跳转到外部网站
    redirectAfterLogin(1500, '/');

    setTimeout(() => {
      showToast(t("登录成功"));
    }, 1600);
  } else {
    showToast(t(errorMsg || "登录失败"));
  } 

  setTimeout(() => {
    loginBtnState.loading = false;
    loginBtnState.text = '';
  }, 2000);
};

const loginByCode = async () => {
  loginBtnState.loading = true;
  loginBtnState.text = '登录中...';
  console.log(sessionStorage.getItem('inviteUserId'))
  const { result, status, errorMsg } = await useRequest.post(
    "/java/login/V2/getLoginByEmailCheckCode",
    {
      mobileOrEmail: mobile.value,
      checkCode: checkCode.value,
      promotionChannelId: promotionChannelId.value,
      channelFromtype: promotionChannelId.value ? "1" : "",
      channelId: channelId.value,
      inviteUserId: sessionStorage.getItem('inviteUserId') || '',
    }
  );
  if (status === "success") {
    token.value = result.token;
    userInfo.value = result.user;

    // 清除旧的IM缓存，确保重新登录后获取新的IM信息
    sessionStorage.removeItem('customerServiceIMInfo');
    sessionStorage.removeItem('customerServiceIMInfoTime');

    // 重置IM单例状态，确保重新登录后重新初始化
    try {
      const { imManager } = await import('~/utils/imManager');
      await imManager.reset();
      console.log('IM状态重置成功');
    } catch (e) {
      console.error('重置IM状态失败:', e);
    }

    // 使用安全重定向，防止跳转到外部网站
    redirectAfterLogin(1500, '/');

    setTimeout(() => {
      showToast(t("登录成功"));  
    }, 1600);
  } else {
    showToast(errorMsg);
  }
  setTimeout(() => {
    loginBtnState.loading = false;
    loginBtnState.text = '';
  }, 2000);
};

const countdown = () => {
  isDisabled.value = true;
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
// laf添加自动
const channelId = ref<any>('')

// Google login configuration
const clientId =
  "1039501607684-5oq5v92lgbri31rvhe75lv1cc4sc8fkl.apps.googleusercontent.com";

// Handle successful Google sign-in
const handleGoogleSignIn = async (response: any) => {
  handleInfoLogin(3, response.credential);
  // console.log('Google登录成功', response);
};

// Handle Google sign-in cancellation
const handleGoogleSignInCancel = () => {
  // console.log('Google登录被取消');
};

// Initialize Google Sign-In
const initializeGoogleSignIn = (client_id: any) => {
  window.google.accounts.id.initialize({
    client_id,
    auto_select: false,
    callback: handleGoogleSignIn,
    cancel: handleGoogleSignInCancel,
  });

  // Render the "Sign in with Google" button
  window.google.accounts.id.renderButton(
    document.getElementById("google-login-button"),
    {
      theme: "outline",
      size: "large",
      text: "login_with", // 这里可以改为 'Google登录' 直接设置
      shape: "rectangular",
      width: "311",
    }
  );
  document
    .getElementById("google-login-button")
    .style.setProperty("width", "31.1rem", "important");
  setTimeout(() => {
    const textSpan = document.querySelector(
      `#google-login-button .nsm7Bb-HzV7m-LgbsSe-BPrWId`
    );
    if (textSpan) {
      textSpan.textContent = t("Google登录");
    }
  }, 100); // 延迟100毫秒
};

// Function to load Google Sign-In script
const loadGoogleScript = () => {
  if (!window.google) {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = () => initializeGoogleSignIn(clientId);
    document.head.appendChild(script);
  } else {
    nextTick(() => {
      initializeGoogleSignIn(clientId);
    });
  }
};
const handleForgetPassword = () => {
  router.push(`/user/accountSettings?from=login&mobile=${mobile.value}`);
};

// 背景图片加载状态
const bgLoaded = ref(false);

// Initialize when component is mounted
onMounted(() => {
  // 预加载背景图片，加载完成后淡入显示
  const img = new Image();
  img.onload = () => {
    bgLoaded.value = true;
  };
  img.src = 'https://file.okayscore.com/h5_help/bg_login.jpg';

  loadGoogleScript();
  promotionChannelId.value = localStorage.getItem("promotionChannelId");

  try {
    const attributionData = localStorage.getItem("attributionParams");
    if (attributionData) {
      const attribution = JSON.parse(attributionData);
      // 检查是否过期
      if (attribution.expiryTime && attribution.expiryTime > Date.now()) {
        channelId.value = attribution.channelID || 8888;
      }
    }
  } catch (e) {
    console.error("获取归因信息失败：", e);
  }
  channelId.value = localStorage.getItem("channelId") || 8888;
});


</script>
<style lang="less" scoped>
:deep(.haAclf) {
  width: 3.11rem;
  height: 0.44rem;
  border-radius: 0.08rem;
}

:deep(.nsm7Bb-HzV7m-LgbsSe) {
  width: 3.11rem;
  height: 0.44rem;
  border-radius: 0.08rem;
}

:deep(.nsm7Bb-HzV7m-LgbsSe-BPrWId) {
  font-weight: 600;
  font-size: 0.14rem;
  color: #000000;
}
:deep(.van-field__control) {
  color: #2d2d2d;
}
.threeparty_login {
  .threeparty_container {
    .home_title {
      font-family: AlimamaShuHeiTi;
      font-size: 0.24rem;
      color: #000000;
      line-height: 0.34rem;
      font-weight: bold;
      text-align: left;
      font-style: normal;
    }

    .home_conent {
      .home_conent_title {
        .new_cloe {
          width: 0.3rem;
          height: 0.3rem;
        }

        .login_img {
          width: 0.16rem;
          height: 0.14rem;
        }

        img {
          width: 0.14rem;
          height: 0.14rem;
          margin-right: 0.06rem;
        }
      }

      margin-bottom: 0.76rem;
    }

    width: 100%;
    height: 100%;
    border-radius: 0.16rem 0.16rem 0 0;
    background: #fff;
    // margin-top: -.27rem;
    position: relative;
    padding: 0.25rem 0.32rem 0 0.32rem;
  }

  .threeparty_bg {
    width: 100%;
    height: 2.2rem;
  }

  .privacy {
    width: 2.44rem;
    margin: 0.24rem auto 0;
    font-family: PingFangSC, PingFang SC;
    font-weight: 600;
    font-size: 0.12rem;
    color: #919191;
    line-height: 0.17rem;
    text-align: center;
    font-style: normal;
    word-break: normal;
    word-break: break-all;
    word-break: keep-all;
    word-break: break-word;
    text-align: center;
    justify-content: center;
    // text-align: center;
    // word-wrap: break-word;
    // word-break: break-all;
    // text-align: center;
    // justify-content: center;
    // overflow-wrap: break-word;

    span,
    a {
      color: #550cec;
    }

    img {
      width: 0.16rem;
      height: 0.16rem;
      margin-right: 0.06rem;
    }
  }

  .we_chat_blak {
    width: 3.11rem;
    height: 0.44rem;
    background: #550cec;
    border-radius: 0.08rem;
    text-align: center;
    font-weight: 600;
    font-size: 0.14rem;
    color: #ffffff;
    line-height: 0.44rem;
    text-align: center;
    font-style: normal;
  }

  // .we_chat_blak {
  //   background: black !important;

  //   div {
  //     color: #fff !important;
  //   }
  // }

  // .we_chat_active {
  //   opacity: 0.55;
  // }
  .we_chat_google {
    width: 3.11rem;
    height: 0.44rem;
    background: #fff;
    border-radius: 0.08rem;
    margin: 0.22rem auto 0;
    position: relative;

    div {
      font-family: PingFangSC, PingFang SC;
      font-weight: 600;
      font-size: 0.14rem;
      color: #000000;
      line-height: 0.44rem;
      font-style: normal;
      flex: 1;
      text-align: center;
    }

    img {
      margin-top: 0.13rem;
      margin-left: 0.18rem;
      width: 0.18rem;
      height: 0.18rem;
      position: absolute;
    }
  }

  .we_chat {
    width: 3.11rem;
    height: 0.44rem;
    background: #fff;
    border-radius: 0.08rem;
    margin: 0.22rem auto 0;
    border: 1px solid #e6e6e6;
    position: relative;

    div {
      font-family: PingFangSC, PingFang SC;
      font-weight: 600;
      font-size: 0.14rem;
      color: #000000;
      line-height: 0.44rem;
      font-style: normal;
      flex: 1;
      text-align: center;
      padding-left: 0.36rem;
      padding-right: 0.36rem;
      text-overflow: ellipsis;
      overflow: hidden;
      white-space: nowrap;
    }

    img {
      margin-top: 0.13rem;
      margin-left: 0.18rem;
      width: 0.18rem;
      height: 0.18rem;
      position: absolute;
    }
  }

  .title {
    font-family: AlimamaShuHeiTi;
    font-weight: bold;
    font-size: 0.24rem;
    color: #000000;
    line-height: 0.36rem;
    text-align: left;
    // font-style: normal;
    // text-align: center;
    // margin-bottom: .62rem;

    img {
      width: 0.4rem;
      height: 0.4rem;
    }
  }

  // padding-top: 3rem;
  // min-height: 100vh;
}

:deep(.van-cell) {
  &:after {
    border-bottom: 0;
  }
}

.login {
  min-height: 100vh;
  width: 100%;
  background-color: #FEF3F3;
  position: relative;
  
  // 背景图片使用伪元素，实现淡入效果
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-image: url("https://file.okayscore.com/h5_help/bg_login.jpg");
    background-position: right bottom;
    background-repeat: no-repeat;
    background-size: 100% 100%;
    opacity: 0;
    transition: opacity 0.5s ease-in-out;
    z-index: 0;
  }
  
  // 图片加载完成后淡入
  &.bg-loaded::before {
    opacity: 1;
  }
  
  // 确保内容在背景之上
  > * {
    position: relative;
    z-index: 1;
  }
  
  .login_title {
    width: 200px;
    margin: auto;
    padding-top: 168px;
  }

  .login_title2 {
    width: 406px;
    height: 44px;
    margin: 34px auto 0;
    background-image: url("https://file.okayscore.com/h5_help/slogin.png");
    background-position: center;
    background-repeat: no-repeat;
    background-size: 100% 100%;
  }

  .login_input_wrap {
    margin-top: 88px;
    .input-label {
      font-size: 0.14rem;
      color: #2d2d2d;
    }
    .del {
      width: 0.2rem;
      height: 0.2rem;
    }
    .password-text {
      display: flex;
      .field-right-container {
        display: flex;
        align-items: center;
        gap: 0.08rem;
        padding-left: 0.012rem;
      }

      /* 密码图标：控制大小 */
      .password-icon {
        width: 0.2rem;
        height: 0.2rem;
      }

      /* 忘记密码文本：控制样式（如颜色、字体大小） */
     
    }    
  }
   .password-forget {
      display: block;
      width: 600px;
      margin: 20px auto 0;
      font-size: 24px;
      color: #DC3223;
      text-align: right;
    }
  .login_btn {
    width: 600px;
    height: 100px;
    line-height: 100px;
    background: #DC3223;
    border-radius: 24px;
    color: #fff;
    font-size: 36px;
    color: #FFFFFF;
    margin: 0.75rem auto 0.26rem auto;
    display: block;
  }
  .password-text .van-cell {
    margin-bottom: 0;
  }
  .van-cell {
    display: flex;
    width: 600px;
    height: 100px;
    font-size: 32px;
    background: #FFFFFF;
    border-radius: 24px;
    margin: 0 auto 28PX;
    padding: 28px 40px;
    
    :deep(.van-cell__title) {
      width: 100px;
      height: 44px;
      line-height: 44px;
      color: #969696 ;
      border-right: 2px solid #E6E6E6;
      padding:0 10px;
      flex: unset !important;
    }

    &:after {
      left: 0;
      width: 100%;
    }
  }
  .fw {
    color: #8f8f8f;
  }
  .login_p {
    display: flex;
    justify-content: center;
    color: #8f8f8f;

    position: absolute;
    left: 0;
    right: 0;
    bottom: 0.25rem;
    a {
      color: #2d2d2d;
      font-weight: bold;
    }
  }

  .witch_btn {
    font-size: 28px;
    color: #DC3223;
    text-align: center;
  }
  :deep(.van-checkbox__icon--checked .van-icon) {
    background-color: #DC3223;
    border-color: #DC3223;
  }
}
</style>
