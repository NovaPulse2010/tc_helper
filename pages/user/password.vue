<template>
  <div class="login">
    <NavBar :title="$t('修改密码')" />
    <van-field v-model="mobile" type="tel" disabled :placeholder="$t('请输入手机号')" />
    <van-field v-model="checkCode" type="number" :placeholder="$t('请输入验证码')">
      <template #button>
        <div class="f14" :style="{ color: btnTitle === $t('获取验证码') ? '#000' : '#B1B1B1' }" @click="handleSend">{{
      btnTitle
    }}</div>
      </template>
    </van-field>
    <van-field v-model="password" type="password" :placeholder="$t('请输入密码')" />

    <div @click="handleLogin" class="login_btn f16 flex-center">{{ $t('确认重置') }}</div>
  </div>
</template>
<script lang="ts" setup>
const { t } = useI18n();

const runtimeConfig = useRuntimeConfig();
useHead({
  title: `${runtimeConfig.public.NUXT_TITLE}-修改密码`,
});
const router = useRouter();
const token = useCookie("token");
const userInfo = useCookie("userInfo") as any;
const mobile = ref(userInfo.value.mobile);
const password = ref("");
const checkCode = ref("");
const timer = ref();
const btnTitle = ref(t("获取验证码"));
const areaCode = ref("+86");
const isDisabled = ref(false);
const checked = ref(false);
// 发送验证码
const handleSend = async () => {
  if (isDisabled.value) return;
  isDisabled.value = true;
  const { result, status } = await useRequest.post(
    "/java/login/sendVerificationCode",
    {
      mobile: mobile.value,
      areaCode: areaCode.value,
    }
  );
  if (status === "success") {
    showToast(result);
    countdown();
  } else {
    isDisabled.value = false;
  }
};

const handleLogin = async () => {
  if (!checkCode.value) {
    showToast(t("请输入验证码"));
    return;
  }
  if (!password.value) {
    showToast(t("请输入新密码"));
    return;
  }
  modifyPassword();
};

const modifyPassword = async () => {
  const { status } = await useRequest.post("/java/login/modifyPassword", {
    mobile: mobile.value,
    checkCode: checkCode.value,
    areaCode: areaCode.value,
    password: password.value,
  });
  if (status === "success") {
    token.value = "";
    userInfo.value = "";
    showToast(t("修改成功"));
    setTimeout(() => {
      router.replace("/login");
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
.login {
  min-height: 100vh;
  padding: 0 0.36rem;

  .login_title {
    padding-top: 0.6rem;
  }

  .login_title2 {
    color: #606266;
    margin-bottom: 0.35rem;
  }

  .login_btn {
    width: 2.42rem;
    height: 0.46rem;
    background: #000;
    border-radius: 0.285rem;
    color: #fff;
    margin: 1.25rem auto 0.26rem auto;
  }

  .van-cell {
    padding: 0;
    height: 0.48rem;
    display: flex;
    align-items: center;
    margin-bottom: 0.21rem;

    &:after {
      left: 0;
      width: 100%;
    }
  }
}
</style>
