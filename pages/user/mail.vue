<template>
  <div class="mail-page">
    <NavBar title="我的邮件">
      <img class="nav_left" src="https://file.okayscore.com/uicon/icon_back_24_inwhite@2x.png" alt="" />
    </NavBar>

    <!-- 操作栏 -->
    <div class="action-bar">
      <span class="action-item" @click="markAllRead">
        <img :src="allRead ? yiduIcon : defaultYiduIcon" class="action-icon" alt="" />
        全部已读
      </span>
      <span class="divider">|</span>
      <span class="action-item" @click="deleteRead">
        <img :src="!allRead || unreadCount === 0 ? deleteEmailIcon : defaultDeleteIcon" class="action-icon" alt="" />
        删除已读
      </span>
    </div>

    <!-- 邮件列表 -->
    <div class="mail-list">
      <van-list
        v-model:loading="loading"
        :finished="finished"
        finished-text="没有更多邮件了"
        @load="onLoad"
      >
        <div
          class="mail-item"
          v-for="item in mailList"
          :key="item.id"
          @click="handleMailClick(item)"
        >
          <img
            v-if="!item.isRead"
            class="unread-dot"
            src="~/assets/img/weidu.png"
            alt=""
          />
          <!-- 删除已读  已读的数据  全部被删除了    删除 已读  结束  再掉一次接口    "total": 1,
        "unreadCount": 1,
        "readCount": 0    -->
        <!-- 如果已读数量 等于总数量       删除已读  un-->
          <div class="mail-header">
            <div class="mail-title-row">
              <span class="mail-title" :class="{ read: item.isRead }">{{ item.title }}</span>
            </div>
            <span class="mail-time">{{ formatTime(item.createTime) }}</span>
          </div>
          <div class="mail-content">{{ item.content }}</div>
        </div>

        <template #finished v-if="mailList.length === 0 && !loading">
          <div class="empty-state">
            <img class="empty-image" src="~/assets/img/kong_email@2x.png" alt="" />
            <p class="empty-text">暂无邮件消息</p>
          </div>
        </template>
      </van-list>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { showToast } from 'vant';
import useRequest from '~/composables/useRequest';
import defaultYiduIcon from '~/assets/img/icon_yidu@2x.png';
import yiduIcon from '~/assets/img/yidu.png';
import defaultDeleteIcon from '~/assets/img/delete.png';
import deleteEmailIcon from '~/assets/img/delete_email.png';

const router = useRouter();
const loading = ref(false);
const finished = ref(false);
const page = ref(1);
const pageSize = 10;
const mailList = ref<any[]>([]);
const allRead = ref(false);
const unreadCount = ref(0)

const fetchMailCount = async () => {
  try {
    const { result, status } = await useRequest.get('/java/api/internalemail/user/count');
    if (status === 'success' && result) {
      allRead.value = result.readCount === result.total && result.unreadCount === 0;
      unreadCount.value = result.unreadCount;
    }
  } catch (e) {
    // ignore
  }
};

const onLoad = async () => {
  if (finished.value) return;
  loading.value = true;
  try {
    // isRead   筛选状态：0-未读，1-已读，不传则全部
    const { result, status } = await useRequest.get('/java/api/internalemail/user/list', {
      pageIndex: page.value,
      pageSize: pageSize,
      // isRead:""
    });
    if (status === 'success' && result) {
      const records = result.records || result.list || (Array.isArray(result) ? result : []);
      if (page.value === 1) {
        mailList.value = records;
      } else {
        mailList.value.push(...records);
      }
      const total = result.total || records.length;
      if (mailList.value.length >= total || records.length < pageSize) {
        finished.value = true;
      } else {
        page.value++;
      }
    } else {
      finished.value = true;
    }
  } catch (e) {
    console.error('获取邮件列表失败:', e);
    finished.value = true;
  } finally {
    loading.value = false;
  }
};

const handleMailClick = (item: any) => {
  if (process.client) {
    sessionStorage.setItem(`mail-detail-${item.id}`, JSON.stringify(item));
  }
  router.push(`/user/mailDetail?id=${item.id}`);
};

const markAllRead = async () => {
  try {
    await useRequest.post('/java/api/internalemail/user/read-all');
  } catch (e) {
    // ignore
  }
  mailList.value.forEach((item) => { item.isRead = true; });
  allRead.value = true;
  showToast('已全部标记为已读');
};

const deleteRead = async () => {
  const readIds = mailList.value.filter((item) => item.isRead).map((item) => item.id);
  if (readIds.length === 0) {
    showToast('没有已读邮件');
    return;
  }
  try {
    await useRequest.post('/java/api/internalemail/user/batch-delete', readIds);
  } catch (e) {
    // ignore
  }
  mailList.value = mailList.value.filter((item) => !item.isRead);
  showToast('已删除已读邮件');
};

const formatTime = (t: string) => {
  if (!t) return '';
  const d = new Date(t);
  return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

onMounted(() => {
  fetchMailCount();
});
</script>

<style lang="less" scoped>
.mail-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #F8F8F8;

  :deep(.van-nav-bar) {
    background: #fff !important;
  }

  .nav_left {
    width: 0.24rem;
    height: 0.24rem;
  }

  .action-bar {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    padding: 0.12rem 0.16rem;
    font-size: 0.13rem;
    color: #666;

    .action-item {
      display: flex;
      align-items: center;
      gap: 0.04rem;
      cursor: pointer;

      .action-icon {
        width: 0.16rem;
        height: 0.16rem;
      }
    }

    .divider {
      margin: 0 0.12rem;
      color: #ddd;
    }
  }

  .mail-list {
    flex: 1;
    overflow-y: auto;
    padding: 0 0.16rem;
    min-height: 0;
  }

  :deep(.van-list__finished-text) {
    padding: 0;
  }

  .mail-item {
    position: relative;
    background: #fff;
    border-radius: 0.12rem;
    padding: 0.16rem;
    margin-bottom: 0.1rem;
    cursor: pointer;

    .unread-dot {
      position: absolute;
      top: 0;
      left: 0;
      width: 0.24rem;
      height: 0.24rem;
      object-fit: contain;
      pointer-events: none;
    }

    .mail-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 0.1rem;

      .mail-title-row {
        display: flex;
        flex: 1;

        .mail-title {
          font-size: 0.16rem;
          font-weight: 600;
          color: #363636;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;

          // &.read {
          //   color: #999;
          //   font-weight: 400;
          // }
        }
      }

      .mail-time {
        font-size: 0.12rem;
        color: #969696;
        flex-shrink: 0;
        margin-left: 0.1rem;
      }
    }

    .mail-content {
      font-size: 0.14rem;
      color: #969696;
      line-height: 1.6;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .empty-state {
    min-height: calc(100vh - 2.2rem);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding-bottom: 1.2rem;
    box-sizing: border-box;

    .empty-image {
      width: 2rem;
      height: 2rem;
      object-fit: contain;
    }

    .empty-text {
      margin: 0.08rem 0 0;
      font-size: 0.14rem;
      line-height: 0.2rem;
      color: #c3c3c3;
      text-align: center;
    }
  }
}
</style>
