<template>
  <van-nav-bar
    fixed
    placeholder
    class="nav"
    :class="{
      transparent: type === 1,
      bg: type === 2,
      'keep-bg': keepBackground,
    }"
    :border="false"
    :z-index="99"
    :title="title"
    @click-left="onClickLeft"
  >
    <template #left>
      <!-- <img src="https://img.pandascore.live/static/hQ-DWKqcCZ9iXt2d5biEF_120_120.png" alt="" class="nav_left"> -->
      <!-- <img src="https://file.okayscore.com/icon/UI_icon_expert_3.png" alt=""> -->
      <slot></slot>
    </template>
    <!-- <template #right>
      <slot></slot>
    </template> -->
  </van-nav-bar>
</template>
<script lang="ts" setup>
const router = useRouter()
const route = useRoute()

const { safeGoBack } = useSafeRedirect()

const props = defineProps({
  title: String,
  type: Number,
  routePash: String,
  customBack: Boolean, // 是否使用自定义返回逻辑
  keepBackground: Boolean, // 是否保持自定义背景
})

const emit = defineEmits(['click-left'])

const onClickLeft = () => {
  // 如果启用了自定义返回，触发父组件事件
  if (props.customBack) {
    emit('click-left')
  } else {
    // 否则使用默认的 safeGoBack
    safeGoBack()
  }
}
</script>

<style lang="less">
.nav {
  height: 88px !important;
  line-height: 88px;
  font-size: 36px;
  color: #1e1e1e;
  background-color: transparent;
  .nav_left {
    width: 0.34rem;
    height: 0.34rem;
  }

  &.transparent {
    .van-nav-bar {
      background: transparent;
    }
  }

  &.bg {
    .van-nav-bar {
      background: url('https://img.pandascore.live/static/quest.png') no-repeat;
      background-size: 100% 100%;
    }
  }

  .van-nav-bar__left {
    padding: 24px;
  }
  .van-nav-bar {
    background-color: transparent;
  }

  &.keep-bg {
    .van-nav-bar {
      background-color: inherit !important;
    }
  }
  .van-nav-bar__content {
    height: 88px;
  }
  .van-nav-bar__title {
    height: 88px;
    line-height: 88px;
    font-size: 36px;
    color: #1e1e1e;
    font-weight: 400;
    letter-spacing: 0.1vw;
  }
}
</style>
