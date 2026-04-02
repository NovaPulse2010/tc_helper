<template>
  <div class="account_settion common_new_bg">
    <NavBar :title="$t('密码重置')">
      <img
        class="nav_left"
        src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
        alt=""
      />
    </NavBar>
    <!-- 密码重置 -->
    <div class="login">
      <!-- 手机号重置密码 -->
      <div>
        <van-field
          v-model="mobile"
          :placeholder="t('手机号')"
          autocomplete="tel"
          disabled
        >
          <template #label>
            <span @click="handleLabelClick"
              >{{ regionObj.countryAbbr || "CN" }} +
              {{ areaCode || "86" }}</span
            >
          </template>
        </van-field>
        <van-field
          left-icon="https://img.pandascore.live/static/验证码@2x.png"
          v-model="checkCode"
          :placeholder="t('验证码')"
          autocomplete="one-time-code"
        >
          <template #button>
            <div
              class="f14 send_verification"
              :style="{
                color: btnTitle === t('发送验证码') ? '#000' : '#B1B1B1',
              }"
              @click="handleSend()"
            >
              {{ btnTitle }}
            </div>
          </template>
        </van-field>
        <van-field
          left-icon="https://img.pandascore.live/static/idCode.png"
          v-model="password"
          :type="showPassword ? 'text' : 'password'"
          @click-right-icon="clickRightIcon"
          :right-icon="
            showPassword
              ? 'https://img.pandascore.live/static/EyesOpen.png'
              : 'https://img.pandascore.live/static/EyesClosed.png'
          "
          :placeholder="t('密码')"
        />
        
      </div>
    </div>

    <!--选择国家(手机号)  -->
    <van-popup
      :show="isRegion"
      :overlay="false"
      closeable
      close-icon-position="top-left"
      position="left"
      custom-style="height: 100%;width:100%"
      @close="onCloseRegion"
    >
      <div class="region">
        <div class="region_title flex-center">{{ $t("选择国家/地区") }}</div>
        <div
          class="flex-y-center flex-x-between region_conet"
          @click="areaCodeRegion(item)"
          v-for="(item, index) in regionList"
          :key="index"
        >
          <div class="region_left flex-y-center">
            <img :src="item.countryAvatar" alt="" srcset="" />
            {{ item.countryName }}
          </div>
          <div class="region_right">{{ item.countryArea }}</div>
        </div>
      </div>
    </van-popup>
    
    <van-button type="danger" class="confirm_updata_btn" @click="handlePasswordReset">确定重置</van-button>    
  </div>
</template>
<script lang="ts" setup>
const { t } = useI18n();
const config = useRuntimeConfig();
const email = ref("");
const checkCode = ref("");
const btnTitle = ref(t("发送验证码"));
const isDisabled = ref(false);
const mobile = ref("");
const regionList = ref([]);
const isRegion = ref(false);
const regionObj = ref({});
const timer = ref();
const areaCode = ref("86");
const userInfo = (useCookie("userInfo") as any) || {};
const route = useRoute();
const router = useRouter();
const password = ref("");
const showPassword = ref(false);
const useEmailReset = ref(false); // 控制使用邮箱还是手机号重置

onMounted(() => {
  console.log("route.query", route.query);
  // 确保验证码和密码字段初始化为空
  checkCode.value = "";
  password.value = "";

  // 从 userInfo 中获取手机号
  const userInfoValue = userInfo.value;
  if (userInfoValue && userInfoValue.mobile) {
    mobile.value = userInfoValue.mobile;
  }
  
  // 如果 userInfo 中有区号，也设置区号
  if (userInfoValue && userInfoValue.areaCode) {
    areaCode.value = userInfoValue.areaCode;
  }

  // 添加一个短暂的延迟后再处理参数，避免浏览器自动填充覆盖
  setTimeout(() => {
    // 如果是从login页面来的，并且有传入mobile参数，则填充到mobile字段
    if (route.query.from === "login" && route.query.mobile) {
      mobile.value = route.query.mobile as string;
    }
    // 从setting页面来的逻辑，注意这里没有传递mobile参数
    if (route.query.from === "setting") {
    }
  }, 100);
});
const clickRightIcon = () => {
  showPassword.value = !showPassword.value;
};

// 切换重置方式
const toggleResetMethod = () => {
  useEmailReset.value = !useEmailReset.value;
};

// 发送验证码
const handleSend = async () => {
  if (isDisabled.value) return;
  if (!mobile.value) {
    showToast(t("请输入手机号"));
    return;
  }
  isDisabled.value = true;
  const api = "/java/login/V2/sendMobilecheckCode";
  const { result, status } = await useRequest.post(api, {
    areaCode: areaCode.value,
    mobileOrEmail: email.value || mobile.value,
    type: 2,
  });
  if (status === "fail") {
    isDisabled.value = false;
  }
  if (status === "success") {
    showToast(t("发送成功"));
    countdown();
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

// 处理密码重置
const handlePasswordReset = async () => {
  if (!password.value) {
    showToast({message: t("请输入新密码"),position:'top'});
    return;
  }
  if (!checkCode.value) {
    showToast({message: t("请输入验证码"),position:'top'});
    return;
  }
  
  // 校验mobileOrEmail字段：需包含英文和数字，长度为6-16字符
  if (!mobile.value) {
    showToast({message: t("请输入手机号"),position:'top'});
    return;
  }
  
  // 检查密码是否同时包含英文和数字，长度为6-16字符
  const isPasswordValid = /^(?=.*[a-zA-Z])(?=.*\d).{6,16}$/.test(password.value);
  
  if (!isPasswordValid) {
    showToast({message: t("密码需同时包含英文和数字，长度为6-16字符"),position:'top'});
    return;
  }
  
  const { result, status } = await useRequest.post(
    "/java/login/V2/getLoginByEmailCheckCode",
    {
      areaCode: areaCode.value,
      mobileOrEmail: mobile.value,
      checkCode: checkCode.value,
      password: password.value,
    }
  );
  if (status === "success") {
    showToast(t("设置成功"));
    setTimeout(() => {
      // 如果是从login页面来的，成功后返回login页面
      if (route.query.from === "login") {
        router.replace("/login");
      } else {
        // 否则按原逻辑返回用户主页
        router.replace({
          path: "/user",
          query: { userId: route.query.userId },
        });
      }
    }, 1500);
  }
};

// 国家/地区选择相关方法
const areaCodeRegion = (item: any) => {
  areaCode.value = item.countryArea.substring(1);
  regionObj.value = item;
  isRegion.value = false;
};

const onCloseRegion = () => {
  isRegion.value = false;
};

const handleLabelClick = async () => {
  const { result, status } = await useRequest.get(
    "/java/login/loginCountryList"
  );
  if (status === "success") {
    regionList.value = result;
    isRegion.value = true;
  }
};
</script>
<style lang="less" scoped>
.account_settion {
  min-height: 100vh;
}
// 保留原有的样式，但删除与账号设置、邮箱换绑、手机绑定相关的特定样式
:deep(.van-popup) {
  width: 100%;
  height: 100%;
}

.resetting {
  font-weight: 400;
  font-size: 0.12rem;
  color: #161821;
  line-height: 0.17rem;
  text-align: left;
  font-style: normal;
  margin-bottom: 0.4rem;
}

.region {
  padding: 0 0.2rem;

  .region_conet {
    margin-top: 0.28rem;
  }

  .region_title {
    margin-top: 0.17rem;
    font-weight: 600;
    font-size: 16px;
    color: #000000;
    line-height: 22px;
    text-align: right;
    font-style: normal;
  }

  font-weight: 400;
  font-size: 0.14rem;
  color: #000000;
  line-height: 0.2rem;
  font-style: normal;

  .region_left {
    img {
      width: 0.24rem;
      height: 0.16rem;
      margin-right: 0.11rem;
    }
  }
}

.login {
  padding: 0.31rem 0.32rem 0 0.32rem;

  .send_verification {
    font-weight: 400;
    font-size: 0.14rem;
    color: #DC3223 !important;
    text-align: left;
    font-style: normal;
    position: relative;

    &::after {
      width: 0.01rem;
      height: 0.24rem;
      background: #e6e6e6;
      content: "";
      position: absolute;
      top: 0;
      left: -0.12rem;
    }
  }

  .login_btn {
    height: 0.46rem;
    background: #949494;
    color: #fff;
    font-size: 0.16rem;
    border-radius: 0.08rem;
  }

  .login_btn_active {
    background: #DC3223 !important;
  }

  .van-cell {
    padding: 0;
    height: 0.44rem;
    display: flex;
    align-items: center;
    margin-bottom: 0.21rem;
    border-bottom: none !important;
    border: 0.01rem solid #e6e6e6;
    border-radius: 0.08rem;
    padding: 0 0.12rem 0 0.19rem;

    :deep(.van-icon__image) {
      width: 0.18rem;
      height: 0.18rem;
      margin-right: 0.14rem;
    }

    &:after {
      left: 0;
      width: 100%;
    }
  }
}

:deep(.van-field__label) {
  width: auto !important;  
  font-size: 32px;
  color: #969696;
  height: 44px;
  line-height: 44px;
  border-right: 1px solid #e6e6e6;
  padding-right: 12px;
  text-align: left;
  font-style: normal;
}


.confirm_updata_btn {  
    bottom: 180px;        
    position: absolute !important;
}
</style>
