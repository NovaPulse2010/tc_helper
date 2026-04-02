<template>
  <div class="mail-detail-page">
    <NavBar :title="'\u6211\u7684\u90ae\u4ef6'" @click-left="handleBack">
      <img
        class="nav_left"
        src="https://file.okayscore.com/uicon/icon_back_24_inwhite@2x.png"
        alt=""
        @click="handleBack"
      />
    </NavBar>

    <div class="mail-detail-body" v-if="mailDetail">
      <div class="mail-detail-title">{{ mailDetail.title }}</div>
      <div class="mail-detail-time">{{ formatDetailTime(mailDetail.createTime) }}</div>

      <div class="mail-detail-card">
        <p class="mail-detail-content">{{ formatContent(mailDetail.content) }}</p>
      </div>

      <div class="mail-detail-footer">
        <button class="delete-btn" type="button" @click="handleDelete">{{ '\u5220\u9664\u90ae\u4ef6' }}</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { showToast } from 'vant';
import useRequest from '~/composables/useRequest';

const route = useRoute();
const router = useRouter();

const mailDetail = ref<any>(null);

const loadMailDetail = () => {
  if (!process.client) return;
  const id = String(route.query.id || '');
  const cache = sessionStorage.getItem(`mail-detail-${id}`);
  if (cache) {
    try {
      mailDetail.value = JSON.parse(cache);
      handleChangEmailState(id)

    } catch (e) {
      // ignore
    }
  }
};

const handleBack = () => {
router.push('/user/mail');
};

const handleDelete = async () => {
  if (!mailDetail.value) return;

  try {
    await useRequest.post('/java/api/internalemail/user/batch-delete', [mailDetail.value.id]);
  } catch (e) {
    // ignore
  }

  if (process.client) {
    sessionStorage.removeItem(`mail-detail-${mailDetail.value.id}`);
  }

  showToast('\u5220\u9664\u6210\u529f');
  router.push('/user/mail');
};

const formatDetailTime = (time: string) => {
  if (!time) return '';
  const date = new Date(time);
  return `${date.getFullYear()}\u5e74${date.getMonth() + 1}\u6708${date.getDate()}\u65e5 ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

const formatContent = (content: string) => {
  if (!content) return '';
  if (content.includes('\n')) {
    return content.replace(/\s*\n\s*/g, '\n\n');
  }
  return content.replace(new RegExp('\\u3002', 'g'), '\u3002\n\n').trim();
};
// 改变邮件状态  /user/read-one 
const handleChangEmailState = async(id) => {
    await useRequest.post(`/java/api/internalemail/user/read-one?id=${id}`);

}
onMounted(() => {
  loadMailDetail();
});
</script>

<style lang="less" scoped>
.mail-detail-page {
  min-height: 100vh;
  background: url('~/assets/img/emailbg.png');

  :deep(.van-nav-bar) {
    background: transparent !important;
  }

  .nav_left {
    width: 0.24rem;
    height: 0.24rem;
  }

  .mail-detail-body {
    padding: 0.16rem 0.12rem 0.3rem;
  }

  .mail-detail-title {
    margin-top: 0.08rem;
    font-size: 0.2rem;
    line-height: 0.28rem;
    font-weight: 700;
    color: #292929;
  }

  .mail-detail-time {
    margin-top: 0.14rem;
    font-size: 0.14rem;
    color: #969696;
  }

  .mail-detail-card {
    margin-top: 0.16rem;
    min-height: 4.3rem;
    padding: 0.2rem;
    border-radius: 0.12rem;
    background: #fff;
    box-sizing: border-box;
  }

  .mail-detail-content {
    margin: 0;
    white-space: pre-wrap;
    font-size: 0.15rem;
    line-height: 0.34rem;
    color: #4e5d78;
  }

  .mail-detail-footer {
    display: flex;
    justify-content: center;
    margin-top: 0.42rem;
  }

  .delete-btn {
    width: 1.8rem;
    height: 0.44rem;
    border: 0;
    border-radius: 0.12rem;
    background: #DC3223;
    color: #fff;
    font-size: 0.16rem;
    line-height: 0.44rem;
    text-align: center;
  }
}
</style>
