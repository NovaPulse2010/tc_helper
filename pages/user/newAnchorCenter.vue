<template>
  <div class="anchor_center">
    <div class="anchor_profit flex-x-between flex-y-center">
      <img @click="onClickLeft" src="https://img.pandascore.live/static/hQ-DWKqcCZ9iXt2d5biEF_120_120.png" alt=""
        class="nav_left">
      <div class="profit" v-if="isAnchor === 1" @click.stop="handleJumpClick">{{ $t('收益明细') }}</div>
    </div>
    <div class="anchor_title">{{ $t('欢迎来到主播中心') }}</div>
    <div class="anchor_desc">
      {{ $t('成为主播，将获得解说比赛权限') }}；
      {{ $t('优秀的主播，将获得平台流量扶持') }}~
    </div>
  </div>
  <div v-if="isAnchor === 1" class="certification_passed">
    <div class="title">{{ $t('直播地址') }}</div>
    <div class="text">{{ $t('(主播认证已通过，前往电脑网页端[主播中心]即可开播)') }}</div>
    <div class="certification flex-x-between flex-y-center">
      <div class="certification_text">{{ config.public.NUXT_LINK }}</div>
      <div class="code flex-y-center" @click="codeClick">
        <img src="https://img.pandascore.live/static/anchor_code.png" />
        <span>{{ $t('复制') }}</span>
      </div>
    </div>
    <div class="passed">
      <p>{{ $t('主播的权利') }}</p>
      <p>1.{{ $t('成为主播，将有权限对比赛进行直播解说。') }}</p>
      <p>2.{{ $t('优秀的主播，系统会将其推荐给体育粉和可能感兴趣的用户群体。') }}</p>
    </div>
  </div>
  <div class="anchor_box" v-else>
    <div class="input_text"><span class="xing_hao">*</span>{{ $t('姓名') }}</div>
    <van-field v-model="anchorObj.userName" :border="false" :placeholder="$t('未填写')" />
    <div class="input_text"><span class="xing_hao">*</span>{{ $t('手机号') }}</div>
    <van-field v-model="anchorObj.mobile" :border="false" :placeholder="$t('未填写')" type="tel" />
    <div class="input_text"><span class="xing_hao">*</span>{{ $t('身份证号') }}</div>
    <van-field v-model="anchorObj.idCard" :border="false" :placeholder="$t('未填写')" />
    <div class="input_text">{{ $t('个人简介') }}</div>
    <van-field v-model="anchorObj.description" :border="false" :placeholder="$t('未填写')" rows="2" autosize
      type="textarea" maxlength="50" show-word-limit />
    <div class="input_text">{{ $t('直播内容') }}</div>
    <div class="flex-wrap flex-y-center game_tags">
      <div :class="gameIdsLIst.includes(item) ? 'flex-center game game_active' : 'flex-center game'"
        v-for="(item, index) in gameIdsAllList" :key="index" @click="idsClick(item, 'gameIds')">
        <van-image width=".16rem" height=".16rem" :src="handleGameIdList(item)?.logo" />
        <span>{{ $t(handleGameIdList(item)?.name) }}</span>
      </div>
      <div :class="customTagsLIst.includes(item.id) ? 'flex-center game game_active' : 'flex-center game'"
        v-for="(item, index) in getList" :key="index" @click="idsClick(item.id, 'customTags')">
        {{ item.name }}
      </div>
    </div>
    <div class="input_text input_top"><span class="xing_hao">*</span>{{ $t('身份证') }}<span>({{ $t('上传身份证正面、反面、手持身份证照片')
        }})</span></div>
    <div class="flex-x-between anchor_uploader">
      <van-uploader :after-read="CompressPicturesIdCardFront" v-model="idCardFrontList" reupload max-count="1"
        upload-icon="plus" :upload-text="t('身份证正面')" />
      <van-uploader :after-read="CompressPicturesIdCardOpposite" v-model="idCardOppositeList" reupload max-count="1"
        upload-icon="plus" :upload-text="t('身份证反面')" />
      <van-uploader :after-read="CompressPicturesHandIdCard" v-model="handIdCardList" reupload max-count="1"
        upload-icon="plus" :upload-text="t('手持身份证')" />
    </div>
    <div class="anchor_btn_ma flex-center">
      <van-button class="anchor_btn" type="primary" @click="anchorUser">{{ $t('申请主播') }}</van-button>
    </div>
  </div>
</template>
<script lang='ts' setup>
const text = ref()
const fileList = ref()
const router = useRouter();
const gameIdsAllList = ref([]) as any
const getList = ref([]) as any
const idCardFrontList = ref([]) as any
const idCardOppositeList = ref([]) as any
const handIdCardList = ref([]) as any
const anchorObj = ref({}) as any
const isAnchor = ref(null)
const config = useRuntimeConfig();

const { t } = useI18n();
const codeClick = () => {
  navigator.clipboard.writeText(config.public.NUXT_LINK).then(() => {
    showToast(t('复制成功'))
  }).catch(err => {
  });
}
const onClickLeft = () => {
  history.back();
}
const handleJumpClick = () => {
  console.log(1111111)
  router.push('/user/incomeDetails');
}
const gameIdsAll = async () => {
  const { result, status } = await useRequest.get("/java/getHotGameIdsAll");
  if (status === "success") {
    gameIdsAllList.value = result;
  }
}
const anchorUser = async () => {
  if (!anchorObj.value.userName) {
    showToast(t('请输入姓名'))
    return
  }
  if (!anchorObj.value.mobile) {
    showToast(t('请输入手机号'))
    return
  }
  if (!anchorObj.value.idCard) {
    showToast(t('请输入身份证号'))
    return
  }
  if (!anchorObj.value.idCardFront) {
    showToast(t('请上传身份证正面'))
    return
  }
  if (!anchorObj.value.idCardOpposite) {
    showToast(t('请上传身份证反面'))
    return
  }
  if (!anchorObj.value.handIdCard) {
    showToast(t('请上传手持身份证'))
    return
  }
  const { result, status } = await useRequest.post(`/java/V2/anchor/user`, anchorObj.value)
  if (status === 'success') {
    showToast(t('已收到申请，后台会尽快处理'))
    history.back();
  }
}
const customTags = async () => {
  const { result, status } = await useRequest.get("/java/customTags/getList");
  if (status === "success") {
    getList.value = result;
  }
}
// 0:审核中 1:通过 2:拒绝
const whether = async () => {
  const { result, status } = await useRequest.get("/java/anchor/whether");
  if (status === "success") {
    isAnchor.value = result
    if (isAnchor.value === 1) {

    } else {
      gameIdsAll()
      customTags()
    }
  }
}
const gameIdsLIst = ref([]) as any
const customTagsLIst = ref([]) as any
const idsClick = (id: any, type: any) => {
  if (type === 'gameIds') {
    const index = gameIdsLIst.value.indexOf(id);
    if (index !== -1) {
      // 如果找到了，删除该元素
      gameIdsLIst.value.splice(index, 1);
    } else {
      // 如果没有找到，添加该元素
      gameIdsLIst.value.push(id);
    }
    anchorObj.value.gameIds = gameIdsLIst.value.join(',')
  } else {
    const index = customTagsLIst.value.indexOf(id);
    if (index !== -1) {
      // 如果找到了，删除该元素
      customTagsLIst.value.splice(index, 1);
    } else {
      // 如果没有找到，添加该元素
      customTagsLIst.value.push(id);
    }
    anchorObj.value.customTags = customTagsLIst.value.join(',')
  }
  console.log(anchorObj.value)
}
const CompressPicturesIdCardFront = async (file: any) => {
  let formData = new FormData();
  formData.append("files", file.file);
  formData.append("flag", "2");
  const { result, status } = await useRequest.post(
    `/java/app/uploadFile`,
    formData
  );
  if (status === "success") {
    anchorObj.value.idCardFront = result[0]
  }
}
const CompressPicturesIdCardOpposite = async (file: any) => {
  let formData = new FormData();
  formData.append("files", file.file);
  formData.append("flag", "2");
  const { result, status } = await useRequest.post(
    `/java/app/uploadFile`,
    formData
  );
  if (status === "success") {
    anchorObj.value.idCardOpposite = result[0]
  }
}
const CompressPicturesHandIdCard = async (file: any) => {
  let formData = new FormData();
  formData.append("files", file.file);
  formData.append("flag", "2");
  const { result, status } = await useRequest.post(
    `/java/app/uploadFile`,
    formData
  );
  if (status === "success") {
    anchorObj.value.handIdCard = result[0]
  }
}

whether()

</script>
<style lang="less" scoped>
.certification_passed {
  padding: .13rem .16rem;

  .passed {
    margin-top: .18rem;
    background: #F2F2F2;
    border-radius: .04rem;
    padding: .14rem .16rem;
    font-weight: 500;
    font-size: .12rem;
    color: #707070;
    line-height: .17rem;
    text-align: left;

    p {
      margin-bottom: .05rem;
      word-break: break-all;
    }
  }

  .certification {
    .certification_text {
      flex: 1;
    }

    .code {
      font-weight: 500;
      font-size: .14rem;
      color: #550CEC;
      line-height: .26rem;

      img {
        width: .12rem;
        height: .12rem;
      }

      span {
        margin-left: .04rem;
      }
    }

    font-weight: 500;
    font-size: .14rem;
    color: #000000;
    width: 100%;
    height: .48rem;
    background: #F2F2F2;
    border-radius: .04rem;
    padding: 0 .12rem 0 .14rem;
    margin-top: .1rem;
  }

  .text {
    font-weight: 500;
    font-size: .12rem;
    color: #707070;
    line-height: .17rem;
    text-align: left;
    font-style: normal;
    margin-top: .02rem;
  }

  .title {
    font-weight: 600;
    font-size: .14rem;
    color: #000000;
    line-height: .20rem;
    text-align: left;
    font-style: normal;
  }
}

.anchor_btn_ma {
  margin-top: .34rem;

  .anchor_btn {
    width: 1.56rem;
    height: .40rem;
    background: #000000;
    border-radius: .20rem;
    font-weight: 500;
    font-size: .14rem;
    color: #FFFFFF;
  }
}

.anchor_uploader {
  margin-top: .26rem;

  :deep(.van-image) {
    width: 1.06rem !important;
    height: 1.06rem !important;
    border-radius: .12rem !important;
  }

  :deep(.van-uploader__upload) {
    width: 1.06rem;
    height: 1.06rem;
    background: rgba(0, 0, 0, 0.02);
    border-radius: .12rem;
    border: .01rem dashed rgba(0, 0, 0, 0.15);
  }
}

.anchor_box {
  padding: .12rem .2rem;

  .game_tags {
    .game_active {
      background: #550CEC !important;
      color: #fff !important;
    }

    .game {
      background: #EFEFEF;
      border-radius: .06rem;
      padding: .07rem .18rem .07rem .16rem;
      font-weight: 500;
      font-size: .12rem;
      color: #000000;
      line-height: .17rem;
      margin-top: .14rem;
      margin-right: .06rem;

      span {
        margin-left: .04rem;
      }
    }
  }

  :deep(.van-cell) {
    padding: .06rem 0 .28rem 0 !important;
    font-size: .16rem !important;
  }

  .input_top {
    margin-top: .34rem;
  }

  .input_text {
    font-weight: 500;
    font-size: .14rem;
    color: #8F8F8F;
    line-height: .20rem;
    text-align: left;
    font-style: normal;

    .xing_hao {
      color: red;
    }

    span {
      font-size: .12rem;
      margin-left: .04rem;
    }
  }
}

.anchor_center {
  .anchor_profit {
    width: 100%;

    .profit {
      font-weight: 400;
      font-size: .12rem;
      color: #000000;
      line-height: .17rem;
      font-style: normal;
      margin-right: .14rem;
    }
  }

  .anchor_desc {
    width: 2.14rem;
    font-weight: 400;
    font-size: .12rem;
    color: #666666;
    line-height: .17rem;
    letter-spacing: .01rem;
    text-align: left;
    font-style: normal;
    margin-top: .08rem;
    margin-left: .2rem;
  }

  .nav_left {
    width: 0.4rem;
    height: 0.4rem;
  }

  .anchor_title {
    font-weight: 500;
    font-size: .24rem;
    color: #000000;
    line-height: .33rem;
    text-align: left;
    margin-left: .2rem;
    margin-top: .51rem;
  }

  background-image: url("https://img.pandascore.live/static/anchor_bg.png");
  background-repeat: no-repeat;
  background-size: 100% 2.36rem;
  width: 100%;
  height: 2.36rem;
  padding-top: .02rem;
}
</style>