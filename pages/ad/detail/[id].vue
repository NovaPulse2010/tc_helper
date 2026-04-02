<template>
  <div class="ad-detail">
    <!-- 顶部导航栏 -->
    <van-nav-bar fixed placeholder class="nav" :border="false" :z-index="99" @click-left="handleBackClick">
      <template #left>
        <img src="https://img.pandascore.live/static/hQ-DWKqcCZ9iXt2d5biEF_120_120.png" alt="" class="nav_left">
      </template>
      <template #title>
        <span>{{ $t('广告详情') }}</span>
      </template>
    </van-nav-bar>

    <!-- 加载状态 -->
    <van-loading type="spinner" class="loading flex-center" v-if="loading" />

    <!-- 广告详情内容 -->
    <div class="container" v-else>
      <!-- 广告图片 -->
      <div class="ad-image-container">
        <img :src="adDetail.imageUrl" alt="{{ adDetail.title }}" class="ad-image" />
      </div>

      <!-- 广告标题 -->
      <div class="ad-title">
        {{ adDetail.title }}
      </div>

      <!-- 广告描述 -->
      <div class="ad-description">
        {{ adDetail.description }}
      </div>

      <!-- 广告链接按钮 -->
      <div v-if="adDetail.jumpUrl" class="ad-action">
        <van-button type="primary" size="large" @click="handleJump" class="action-button">
          {{ $t('立即查看') }}
        </van-button>
      </div>

      <!-- 广告发布时间 -->
      <div class="ad-time">
        {{ formatDate(adDetail.createTime) }}
      </div>

      <!-- 广告来源信息 -->
      <div class="ad-source">
        {{ $t('广告来源') }}: {{ adDetail.source || $t('官方') }}
      </div>

      <!-- 提示信息 -->
      <div class="ad-note">
        {{ $t('温馨提示：本广告内容仅供参考，投资需谨慎') }}
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useI18n } from 'vue-i18n';
// import { showToast } from 'vant';
import dayjs from 'dayjs';

const route = useRoute();
const router = useRouter();
const { t } = useI18n();

// 获取广告ID
const adId = ref(route.params.id);

// 广告详情数据
const adDetail = ref({
  id: '',
  title: '',
  description: '',
  imageUrl: '',
  jumpUrl: '',
  createTime: '',
  source: ''
});

// 加载状态
const loading = ref(true);

// 格式化日期
const formatDate = (timestamp: number | string) => {
  if (!timestamp) return '';
  return dayjs(timestamp).format('YYYY-MM-DD HH:mm:ss');
};

// 返回按钮处理
const handleBackClick = () => {
  router.back();
};

// 处理广告跳转
const handleJump = () => {
  if (adDetail.value.jumpUrl) {
    // 检查是否为外部链接
    if (adDetail.value.jumpUrl.startsWith('http')) {
      window.open(adDetail.value.jumpUrl, '_blank');
    } else {
      // 内部链接使用路由跳转
      router.push(adDetail.value.jumpUrl);
    }
  } else {
    showToast(t('暂无跳转链接'));
  }
};

// 获取广告详情
const getAdDetail = async () => {
  try {
    loading.value = true;
    const { result, status } = await useRequest.get('/java/advertise/getAdvertiseDetail', {
      id: adId.value
    });
    
    if (status === 'success' && result) {
      adDetail.value = result;
      // 更新页面标题
      useHead({ title: result.title || t('广告详情') });
    } else {
      showToast(t('获取广告详情失败'));
    }
  } catch (error) {
    console.error('获取广告详情失败:', error);
    showToast(t('网络异常，请稍后重试'));
  } finally {
    loading.value = false;
  }
};

// 初始化页面
onMounted(() => {
//   getAdDetail();
});
</script>

<style scoped lang="less">
.ad-detail {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.nav {
  background-color: #fff;
  .nav_left {
    width: 0.24rem;
    height: 0.24rem;
  }
}

.loading {
  height: 100vh;
}

.container {
  padding: 0.16rem;
  padding-top: 0.8rem;
}

.ad-image-container {
  background-color: #fff;
  border-radius: 0.1rem;
  padding: 0.16rem;
  margin-bottom: 0.16rem;
  .ad-image {
    width: 100%;
    height: auto;
    border-radius: 0.08rem;
  }
}

.ad-title {
  background-color: #fff;
  border-radius: 0.1rem;
  padding: 0.16rem;
  margin-bottom: 0.16rem;
  font-size: 0.18rem;
  font-weight: bold;
  color: #303133;
}

.ad-description {
  background-color: #fff;
  border-radius: 0.1rem;
  padding: 0.16rem;
  margin-bottom: 0.16rem;
  font-size: 0.14rem;
  color: #606266;
  line-height: 1.6;
}

.ad-action {
  background-color: #fff;
  border-radius: 0.1rem;
  padding: 0.16rem;
  margin-bottom: 0.16rem;
  .action-button {
    width: 100%;
    background-color: #1989fa;
    border: none;
  }
}

.ad-time {
  background-color: #fff;
  border-radius: 0.1rem;
  padding: 0.16rem;
  margin-bottom: 0.16rem;
  font-size: 0.12rem;
  color: #909399;
}

.ad-source {
  background-color: #fff;
  border-radius: 0.1rem;
  padding: 0.16rem;
  margin-bottom: 0.16rem;
  font-size: 0.12rem;
  color: #909399;
}

.ad-note {
  background-color: #fef0f0;
  border-radius: 0.1rem;
  padding: 0.16rem;
  font-size: 0.12rem;
  color: #e6a23c;
  text-align: center;
}
</style>