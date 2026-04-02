<template>
  <div class="download-page">
    <!-- 头部导航 -->
    <div class="nav-header">
      <NavBar title="推广分享">
        <img
          class="nav_left"
          src="https://file.okayscore.com/uicon/icon_back_24_inwhite@2x.png"
          alt=""
        />
      </NavBar>
    </div>
    <!-- 背景图 -->
    <img
      class="bg-image"
      src="https://file.okayscore.com/uicon/bg_no_bar@2x.png"
      alt="background"
    />

    <!-- 内容区域 -->
    <div class="content">
      <!-- 二维码卡片 -->
      <div class="qrcode-card">
        <div class="qrcode-label">扫码下载</div>
        <div class="qrcode-box">
          <canvas ref="qrcodeCanvas" class="qrcode"></canvas>
        </div>
      </div>

      <!-- 复制链接按钮 -->
      <div class="copy-btn" @click="handleCopyLink">复制下载推广</div>
        <!-- <div class="copy-btn" @click="handleDown">下载</div> -->
      <div class="copy-tip">复制链接到默认浏览器打开下载足彩助手</div>

      <!-- 活动说明 -->
      <div class="activity-desc">
        <div class="desc-title">活动说明：</div>
        <div class="desc-item">1、建议使用手机默认浏览器下载</div>
        <div class="desc-item">2、用户通过分享二维码下载助手，成为被推广者</div>
        <div class="desc-item">3、被推广者成为用户的团队成员</div>
        <div class="desc-item">4、被推广者下单出票的金额计入团队业绩</div>
        <div class="desc-item">5、根据团队业绩，每日计算用户的返利佣金</div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { showToast } from 'vant';
import useRequest from '~/composables/useRequest';
import QRCode from 'qrcode';

const config = useRuntimeConfig();
const userInfo = (useCookie('userInfo') as any) || {};
const qrcodeCanvas = ref<HTMLCanvasElement | null>(null);

const downloadLink = computed(() => {
  const baseUrl = config.public.NUXT_JAVA;
  const uid = userInfo.value?.uid;
  return uid
    ? `${baseUrl}/user-rebate/bind-user?userId=${uid}`
    : '';
});

const generateQrcode = async () => {
  if (!qrcodeCanvas.value || !downloadLink.value) return;
  try {
    await QRCode.toCanvas(qrcodeCanvas.value, downloadLink.value, {
      width: 130,
      margin: 1,
    });
  } catch (e) {
    console.error('生成二维码失败:', e);
  }
};

onMounted(() => {
  generateQrcode();
});

// 复制下载链接
const handleCopyLink = async () => {
  try {
      const input = document.createElement('input');
      input.value = downloadLink.value;
      console.log('复制的内容',downloadLink.value);
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      showToast('复制成功');
  } catch (error) {
    showToast('复制失败，请手动复制');
  }
};
</script>

<style lang="less" scoped>
.download-page {
  min-height: 100vh;
  overflow: hidden;

  .nav-header {
    position: relative;
    z-index: 10;
    background: transparent;
  }

  .nav_left {
    width: 0.24rem;
    height: 0.24rem;
  }

  .bg-image {
    position: fixed;
    top: 0.44rem;
    left: 0;
    width: 100%;
    height: calc(100vh - 0.44rem);
    object-fit: fill;
    z-index: 0;
  }
  .content {
    position: relative;
    z-index: 1;
    padding: 52px 50px;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding-top: 344px;
    .qrcode-card {
      background: linear-gradient(#ffffff, #fff6d5);
      border-radius: 0.08rem;
      padding: 0.16rem;
      margin-bottom: 0.16rem;
      padding-top: 0rem;

      .qrcode-label {
        text-align: center;
        font-size: 0.13rem;
        color: #e65d31;
        font-weight: 500;
        margin-bottom: 0.12rem;
        padding: 0.06rem 0;
        background: url("https://file.okayscore.com/uicon/bg_zhongjiang_btn@2x.png")
          no-repeat center;
        background-size: contain;
      }

      .qrcode-box {
        display: flex;
        justify-content: center;
        align-items: center;

        .qrcode {
          width: 0.13rem;
          height:0.13rem;
        }
      }
    }

    .copy-btn {
      width: 2.8rem;
      height: 0.44rem;
      background: linear-gradient(135deg, #e86c6c 0%, #e85c5c 100%);
      border-radius: 0.22rem;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.14rem;
      font-weight: 500;
      color: #fff;
      cursor: pointer;
      margin-bottom: 0.08rem;

      &:active {
        opacity: 0.9;
      }
    }

    .copy-tip {
      font-size: 0.11rem;
      color: rgba(139, 69, 69, 0.8);
      text-align: center;
      margin-bottom: 0.3rem;
    }

    .activity-desc {
      width: 100%;
      padding: 0 0.08rem;

      .desc-title {
        font-size: 0.13rem;
        font-weight: 500;
        color: rgba(0, 0, 0, 0.8);
        margin-bottom: 0.12rem;
      }

      .desc-item {
        font-size: 0.12rem;
        color: rgba(0, 0, 0, 0.7);
        line-height: 0.22rem;
        margin-bottom: 0.08rem;

        &:last-child {
          margin-bottom: 0;
        }
      }
    }
  }
}
</style>
