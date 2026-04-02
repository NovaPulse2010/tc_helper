<template>
  <NavBar :title="$t('发布方案')" />
  <van-loading type="spinner" class="loading flex-center" v-if="loading" />
  <div class="container" v-else>
    <van-form @submit="onSubmit" label-align="top">
      <van-cell-group>
        <van-field v-model="requestParam.game" is-link readonly :label="$t('游戏')" :placeholder="$t('点击选择游戏')"
          @click="showGamePicker = true" />
        <van-popup v-model:show="showGamePicker" position="bottom">
          <van-picker :columns="gameColumns" @confirm="onConfirm('game_id', $event)" @cancel="showGamePicker = false" />
        </van-popup>
      </van-cell-group>

      <van-cell-group>
        <van-field v-model="result" is-link readonly :label="$t('比赛时间')" :placeholder="$t('开始日期 至 结束日期')"
          @click="showTimePicker = true" />
        <van-popup v-model:show="showTimePicker" position="bottom">
          <van-picker-group :title="$t('比赛时间')" :tabs="[$t('开始日期'), $t('结束日期')]" @confirm="onConfirm"
            @cancel="onCancel">
            <van-date-picker v-model="startDate" />
            <van-date-picker v-model="endDate" />
          </van-picker-group>
        </van-popup>
      </van-cell-group>

      <van-cell-group>
        <van-field v-model="result" is-link readonly :label="$t('比赛')" :placeholder="$t('选择比赛')"
          @click="showMatchPicker = true" />
        <van-popup v-model:show="showMatchPicker" position="bottom">
          <van-picker :columns="matchColumns" @confirm="onConfirm" @cancel="showMatchPicker = false" />
        </van-popup>
      </van-cell-group>

      <van-cell-group :title="$t('预测结果(左滑删除预测)')">
        <van-swipe-cell>
          <van-cell-group inset>
            <van-field v-model="result" is-link readonly :label="$t('玩法层级')" label-align="left"
              :placeholder="$t('点击选择玩法层级')" @click="showLevelPicker = true" />

            <van-field v-model="result" is-link readonly :label="$t('玩法')" label-align="left"
              :placeholder="$t('点击选择玩法')" @click="showPlayPicker = true" />

            <van-field v-model="result" is-link readonly :label="$t('预测结果')" label-align="left"
              :placeholder="$t('点击选择预测结果')" @click="showResultPicker = true" />
          </van-cell-group>
          <template #right>
            <van-button square :text="$t('删除')" type="danger" class="delete-button" />
          </template>
        </van-swipe-cell>
        <van-button icon="plus" type="default" class="prediction_but">{{ $t('添加新预测') }}</van-button>
      </van-cell-group>

      <van-cell-group>
        <div class="flex-row">
          <van-field v-model="value" :label="$t('方案价格(金币)')" right-icon="warning-o" :placeholder="$t('请输入相应金币数额')" />
          <van-field name="checkbox" :label="$t('不中包退')" label-align="left" label-width="0.6rem"
            style="width: 46%; padding-top: 0.4rem">
            <template #input>
              <van-checkbox v-model="checked" shape="square" />
            </template>
          </van-field>
        </div>
      </van-cell-group>
      <van-cell-group>
        <van-field v-model="value" :label="$t('方案标题（5-30个字）')" maxlength="30" show-word-limit
          :placeholder="$t('请输入方案标题')" />
      </van-cell-group>

      <van-cell-group>
        <van-field v-model="message" rows="4" autosize :label="$t('方案内容')" type="textarea"
          :placeholder="$t('请描述你的方案')" />
      </van-cell-group>
    </van-form>

    <van-popup v-model:show="showLevelPicker" position="bottom">
      <van-picker :columns="gameColumns" @confirm="onConfirm" @cancel="showLevelPicker = false" />
    </van-popup>
    <van-popup v-model:show="showPlayPicker" position="bottom">
      <van-picker :columns="gameColumns" @confirm="onConfirm" @cancel="showPlayPicker = false" />
    </van-popup>
    <van-popup v-model:show="showResultPicker" position="bottom">
      <van-picker :columns="gameColumns" @confirm="onConfirm" @cancel="showResultPicker = false" />
    </van-popup>

    <!-- <div class="apply_but flex-center" v-if="appluStatus === 2" @click="handleSubmit">申请开通专家号</div> -->
  </div>
</template>
<script lang="ts" setup>
const loading = ref(false);
const contactInformation = ref("");
const appluStatus = ref("");
const showGamePicker = ref(false);
const gameColumns = ref([]);
const showMatchPicker = ref(false);
const matchColumns = ref([]);
const showTimePicker = ref(false);
const showResultPicker = ref(false);
const showPlayPicker = ref(false);
const showLevelPicker = ref(false);
const { t } = useI18n();
const requestParam = ref({});
// 游戏列表
const getGameList = async () => {
  const { result, status } = await useRequest.get(`/java/game/v3/getPCGameSource`);
  if (status === "success") {
    const mergedArray = result.gameIds.concat(result.sportIds);
    gameSourceList.map(res => {
      mergedArray.map(ress => {
        if (res.gameId === ress) {
          gameColumns.value.push(res)
        }
      })
    })
  }
};
// 比赛列表
const getMatchList = async (game_id) => {
  const { result, status } = await useRequest.get(`/go/mars/predict/matches`, { game_id: game_id });
  if (status === "success") {
    console.log(result, 'result')
    // gameColumns.value = result?.map((v) => {
    //   return {
    //     ...v,
    //     text: v.name,
    //     value: v.gameId,
    //   };
    // });
  }
};

const handleSubmit = async () => {
  if (!contactInformation.value) {
    showToast(t("请输入联系方式"));

    return;
  }
  const { status } = await useRequest.post(`/java/user/expertApply`, {
    contactInformation: contactInformation.value,
  });
  if (status === "success") {
    showToast(t("提交申请成功"));

    init();
  }
};
const init = async () => {
  const { result, status } = await useRequest.post(`/java/user/expertApplyStart`);
  if (status === "success") {
    appluStatus.value = result;
    loading.value = false;
  }
};
const onSubmit = () => { };
const onConfirm = (item, { selectedOptions }) => {
  console.log(selectedOptions, item, "selectedOptionsselectedOptions");
  if (item === "game_id") {
    requestParam.value = {
      ...requestParam.value,
      [item]: selectedOptions[0].gameId,
      game: selectedOptions[0].name
    };
    getMatchList(selectedOptions[0].gameId)
  }
  showGamePicker.value = false;
};
const onCancel = () => { };
// init();
getGameList();
</script>
<style lang="less" scoped>
.container {
  width: 100%;
  min-height: 100vh;
  background: #f9f9f9;

  .apply_but {
    width: 3.23rem;
    height: 0.48rem;
    background: #000000;
    border-radius: 0.24rem;
    position: absolute;
    bottom: 0.18rem;
    left: 0.26rem;
    color: #fff;
    font-size: 0.16rem;
    font-weight: 500;
    color: #ffffff;

    &.inreview {
      background: rgba(0, 0, 0, 0.2);
    }
  }

  .forecast_title {
    font-size: 0.14rem;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #8c8c8c;
    line-height: 0.2rem;
  }
}

.goods-card {
  margin: 0;
  background-color: #fff;
}

.delete-button {
  height: 100%;
}

.prediction_but {
  width: 3.55rem;
  margin: 0.16rem 0.1rem;
}

:deep(.van-cell-group__title) {
  background: #fff !important;
}

:deep(.van-cell-group--inset) {
  border: solid 1px #eaeaea;
  margin-top: 0.12rem;
  margin-bottom: 0.12rem;
}

:deep(.van-button--default) {
  border: 1px #eaeaea dashed;
}
</style>
