<template>
  <div class="container">
    <NavBar :title="$t('我的关注')" />
    <van-list v-model:loading="fetchLoading" :loading-text="$t('加载中')" :immediate-check="false" :finished="isEnd"
      :finished-text="$t('没有更多了')" @load="init">
      <div class="focus_record flex-x-between flex-y-center" v-for="(item, index) in list" :key="index"
        @click="goHOme(item.uid)">
        <div class=" flex">
          <img class="focus_img" :src="item.avatar" alt="">
          <div class="flex-col flex-x-center">
            <div class="focus_cate">{{ item.name }}</div>
            <div class="focus_time">{{ item.description }}</div>
          </div>
        </div>
        <div class="flex-y-center">
          <div class="flex-center focus_btn on">
            <!-- 关注 -->
            {{ $t('已关注') }}

          </div>
        </div>
      </div>
    </van-list>
  </div>
</template>
<script lang="ts" setup>
const { t } = useI18n();
const pageIndex = ref(0);
const fetchLoading = ref(true);
const isEnd = ref(false);
const list = ref([]) as any;
const router = useRouter();
const userInfo = (useCookie("userInfo") as any) || {};
// const onLoad = () => {
//   // pageIndex.value = pageIndex.value + 1;
//   init();
// };
// 关注
const followUser = async (item: any, index: any) => {
  const { result, status } = await useRequest.get(`/java/user/followUser`, {
    isFollow: !item.hasFollow,
    userId: item.uid
  });
  if (status === "success") {
    showToast(t("操作成功"));
    init();
  }
}
// // 请求关注列表
// const hasFollowUser = async () => {
//   const { result, status } = await useRequest.get(`/java/user/hasFollowUser`);
//   if (status == 'success') {
//     init();
//   } else {
//     fetchLoading.value = true;
//     isEnd.value = true
//   }

// };
const goHOme = (userId: any) => {
  router.push({ path: '/user/homepage', query: { userId } })

}
// 请求关注列表
const init = async () => {
  fetchLoading.value = false;
  const { result, status } = await useRequest.get(
    `/java/user/getFollowOrFans`,
    {
      pageIndex: pageIndex.value,
      mark: 2,
      userId: userInfo.value.uid
    }
  );
  if (status === "success") {
    list.value = list.value.concat(result);
    isEnd.value = false;
  }
};
init();

// hasFollowUser()
</script>
<style lang="less" scoped>
.container {
  .focus_record {
    width: 100%;
    height: 0.68rem;
    padding: 0 0.24rem 0 0.18rem;
    border-bottom: solid 1px #f6f6f6;

    .focus_img {
      width: .54rem;
      height: .54rem;
      border-radius: 100%;
      margin-right: .1rem;
    }

    .focus_cate {
      font-size: 0.14rem;
      font-weight: 500;
      color: #303133;
    }

    .focus_time {
      font-size: 0.12rem;
      font-weight: 400;
      color: #909399;
      line-height: 0.17rem;
      margin-top: 0.02rem;
    }

    .focus_icon {
      width: 0.11rem;
      height: 0.11rem;
      margin-right: 0.03rem;
    }

    .focus_num {
      font-size: 0.16rem;
      font-weight: bold;
      color: #ffa635;

      &.black {
        color: #303133;
      }
    }
  }

  .focus_btn {
    width: .68rem;
    height: .27rem;
    background: #F3F3F3;
    color: #000000;
    border-radius: 3px;
    font-size: .12rem;
  }

  .focus_btn.on {
    background: #E5E5E5;
    color: #838383;
  }
}
</style>