<template>
  <van-loading type="spinner" class="loading flex-center" v-if="loading" />
  <div class="pool flex-col" v-else>
    <!-- <NavBar :title="$t('专家库')" /> -->
    <div class="pool_top">
      <div class="pool-title">
        <nuxt-link to="/expert">
          <img
            src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
            alt=""
          />
        </nuxt-link>
        <p>专家库</p>
        <!-- <NavBar :title="$t('专家库')" >
            <img src="https://file.okayscore.com/icon/UI_icon_expert_3.png" alt=""></img>
          </NavBar> -->
      </div>
      <div class="pool_tab">
        <span @click="changeCurrentTab(1)" :class="type == 1 ? 'on' : ''">{{
          $t("准确榜")
        }}</span>
        <span @click="changeCurrentTab(2)" :class="type == 2 ? 'on' : ''">{{
          $t("连红榜")
        }}</span>
        <span @click="changeCurrentTab(0)" :class="type == 0 ? 'on' : ''">{{
          $t("全部专家")
        }}</span>
      </div>
    </div>

    <div class="pool_con">
      <van-list
        v-model:loading="fetchLoading"
        :immediate-check="false"
        :finished="isEnd"
        :loading-text="$t('加载中')"
        :finished-text="$t('没有更多了')"
        @load="onLoad"
      >
        <div
          class="expert_card flex-col"
          v-for="(item, index) in expertLibraryList"
          :key="index"
        >
          <NuxtLink :to="`/expert/info/${item.userId}`">
            <div class="expert_library flex-x-between flex-y-center">
              <div class="expert_info flex-y-center">
                <div class="expert_img flex-center">
                  <img
                    v-if="index == 0"
                    src="https://img.pandascore.live/default/16992658283293@2x (1).png"
                    alt=""
                  />
                  <img
                    v-else-if="index == 1"
                    src="https://img.pandascore.live/default/16992657962382@2x (1).png"
                    alt=""
                  />
                  <img
                    v-else-if="index == 2"
                    src="https://img.pandascore.live/default/16992589645491@2x (2).png"
                    alt=""
                  />
                  <span v-else class="font_din">
                    {{ index + 1 }}
                  </span>
                </div>
                <div class="expert_info_box flex-y-center">
                  <div class="expert_userAvatar">
                    <img :src="item.userAvatar" alt="" />
                  </div>
                  <div class="expert_info_wrap">
                    <div class="expert_name">
                      {{ item.userName }}
                    </div>
                    <div class="expert_desc">
                      {{ item.description }}
                    </div>
                  </div>
                </div>
              </div>
              <div class="expert_accuracy" v-if="type == 1">
                准确率<span class="font_din">{{
                  Math.round(item.accuracy * 10) / 10
                }}</span
                >%
              </div>
              <div class="expert_accuracy" v-if="type == 2">
                <span class="font_din">{{ item.continuousNum }}</span
                >连红
              </div>
            </div>
          </NuxtLink>
        </div>
      </van-list>
    </div>
  </div>
</template>
<script lang="ts" setup>
const expertLibraryList = ref([]) as any;
const loading = ref(true);
const fetchLoading = ref(false);
const isEnd = ref(false);
const pageIndex = ref(0);
const type = ref(1); //0：全部；1：按准确率；2：按连红

// 专家方案列表
const init = async () => {
  // if (isEnd.value || fetchLoading.value) return;
  const { result, status } = await useRequest.get(
    "/java/expert_plan/expertLibrary",
    {
      pageIndex: pageIndex.value,
      type: type.value,
    }
  );
  fetchLoading.value = false;
  if (status === "success") {
    if (result && result.length > 0) {
      expertLibraryList.value =
        pageIndex.value === 0 ? result : expertLibraryList.value.concat(result);
    } else {
      isEnd.value = true;
    }
    fetchLoading.value = false;
    loading.value = false;
  }
};
const changeCurrentTab = (tabNumber: any) => {
  type.value = tabNumber;
  expertLibraryList.value = [];
  pageIndex.value = 0;
  fetchLoading.value = true;
  // isEnd.value = true;
  init();
};
const onLoad = () => {
  pageIndex.value = pageIndex.value + 1;
  init();
};
init();
</script>
<style lang="less" scoped>
.pool {
  min-height: 100vh;

  .pool_top {
    // 背景从上到下渐变
    background: linear-gradient(180deg, #9fbfff 0%, #c7d8fa 100%);
    .pool-title {
      display: flex;
      align-items: center;
      // justify-content: center;
      padding: 0.1rem 0;
      img {
        width: 0.32rem;
        height: 0.32rem;
      }
      p {
        width: 90%;
        text-align: center;
        font-size: 0.16rem;
        color: #fff;
      }
    }
  }
  .pool_tab {
    width: 100%;
    margin: 0 auto;
    display: flex;
    border-radius: 0.04rem;
    // border: 1px solid #000;
    overflow: hidden;
    font-size: 0.12rem;

    span {
      // color: #000000;
      // background: #fff;
      flex: 1;
      height: 0.36rem;
      line-height: 0.36rem;
      text-align: center;
      color: #8ea0c4;
    }

    span.on {
      color: #1c69ff;
    }
  }

  .pool_con {
    .expert_card:nth-child(2n) {
      background: #f8f9fb;
    }

    .expert_card {
      .expert_library {
        height: 0.6rem;
        // margin-left: 0.16rem;
        // margin-right: 0.2rem;
        padding: 0 0.16rem;

        .expert_info {
          .expert_img {
            width: 0.24rem;
            height: 0.24rem;
            margin-right: 0.1rem;

            img {
              width: 100%;
              height: 100%;
            }

            span {
              font-size: 0.12rem;
              color: #909399;
            }
          }

          .expert_info_box {
            .expert_userAvatar {
              border-radius: 100%;
              width: 0.32rem;
              height: 0.32rem;
              overflow: hidden;
              margin-right: 0.06rem;

              img {
                width: 100%;
                height: 100%;
              }
            }
            .expert_info_wrap {
              display: flex;
              flex-direction: column;
              .expert_name {
                font-size: 0.12rem;
                color: #303133;
              }
              .expert_desc {
                font-size: 0.12rem;
                color: #909399;
                // 超出隐藏
                width: 1.6rem;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
              }
            }
          }
        }

        .expert_accuracy {
          font-size: 0.16rem;
          color: #d7372e;
          text-align: right;

          .font_din {
            padding: 0 0.02rem;
            font-family: "AlibabaPuHuiTi-2-55-Regular";
          }
        }
      }
    }
  }
}
</style>
