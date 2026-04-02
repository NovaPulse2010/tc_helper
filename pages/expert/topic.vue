<template>
  <div class="topic">
    <div class="feeb_navbar">
      <span @click="onClickLeft">{{ $t('取消') }}</span>
      <div :style="{ opacity: message ? 1 : 0.5 }" @click="goPublish">{{ $t('发布') }}</div>
    </div>
    <div class="container">
      <!-- <div class="title">反馈内容</div> -->
      <div class="input_content">
        <img src="../../assets/img/wh_edit.png" alt />
        <van-cell-group inset>
          <van-field v-model="message" rows="6" type="textarea" :placeholder="$t('我也来说两句…')" />
        </van-cell-group>
      </div>
      <div class="content">
        <div class="img">
          <van-uploader v-model="fileList" :after-read="CompressPictures" :before-delete="beforeDelete"
            preview-size="1rem">
            <div class="btn">
              <img src="../../assets/img/add.png" alt />
            </div>
            <template #preview-cover="{ file }">
              <!-- <div class="preview-cover van-ellipsis">{{ file.name }}</div> -->
            </template>
          </van-uploader>
        </div>
        <div class="topic_alert">
          <div class="tc_tle">
            <img src="../../assets/img/topic_icon.png" alt />
            <span>{{ $t('话题') }}</span>
          </div>
          <div class="tc_rht" @click="openTopic">
            <span>{{ $t('合适的话题能增加热度哦') }}~</span>
            <img src="../../assets/img/back.png" alt />
          </div>
        </div>
        <div class="topic_list" v-if="isShow">
          <van-swipe :loop="false" :width="138" :show-indicators="false">
            <van-swipe-item v-for="(item, index) in topicList" :key="index" @click="seletored(item, index)">
              <div class="item">
                <img :src="item.logo" alt />
                <span>{{ item.title }}</span>
              </div>
            </van-swipe-item>
          </van-swipe>
        </div>
        <div class="seletored" v-if="!isShow">
          <div class="item">
            <img :src="topicList[topicIndex].logo" alt />
            <span>{{ topicList[topicIndex].title }}</span>
          </div>
        </div>
        <div class="alert">
          <van-action-sheet v-model:show="show" :title="$t('#话题')" @cancel="onCancel">
            <div class="content_lsit">
              <div class="al_item" :style="{ backgroundImage: 'url(' + item.releaseImage + ')' }"
                v-for="(item, index) in topicList" :key="index" @click="onSelect(item, index)">
                <div class="item_top">
                  <img :src="item.logo" alt />
                  <span>{{ item.title }}</span>
                </div>
                <div class="item_bt">{{ item.postCount }}{{ $t('条帖子·') }}{{ item.participateCount }}{{ $t('亿次参与') }}
                </div>
              </div>
            </div>
          </van-action-sheet>
        </div>
      </div>
      <!-- <div class="subumit_text" @click="subumitText">提交反馈</div> -->
    </div>
  </div>
</template>
<script lang="ts" setup>
const img = ref(
  "https://img.pandascore.live/userAvatar/169933759333673038.jpg"
);
const router = useRouter();
const fileList = ref();
const textarea = ref("");
const feedbackImg = ref();
const topicList = ref();
const show = ref(false);
const topicIndex = ref(0);
const isShow = ref(true);
const message = ref("");
const file_url = ref([]);
const { t } = useI18n();
const topicId = ref("");
const file_index = ref()

const afterRead = async file => {
  // 此时可以自行将文件上传至服务器
  console.log(file.file.lastModified);

  feedbackImg.value = file.file
  let formData = new FormData();
  formData.append("files", feedbackImg.value);
  formData.append("flag", "1");
  const { result, status } = await useRequest.post(
    `/java/app/uploadFile`,
    formData
  );
  if (status === "success") {
    file_url.value.push(result.toString());
    console.log(file_url.value);
  }
};


/**
* 压缩图片
*
*/
const uploadFile = async (base64: any) => {

  let formData = new FormData();
  formData.append("files", base64);
  formData.append("flag", "1");
  const { result, status } = await useRequest.post(
    `/java/app/uploadFile`,
    formData
  );
  if (status === "success") {

    file_url.value.push(result.toString());
    console.log(file_url.value);


  }
};

const CompressPictures = (file: any) => {
  let reader = new FileReader();
  reader.readAsDataURL(file.file);
  reader.onloadend = async function () {
    let result = this.result;
    let img = new Image();
    img.src = result;
    if (this.result.length <= 500 * 1024) {
      uploadFile(file.file)
    } else {
      let base64 = compress(img, file.file.name);
      uploadFile(base64)
    }
  }
}

const compress = (img: any, nameOfFile: any) => {

  let canvas = document.createElement("canvas");

  let ctx = canvas.getContext("2d");

  //瓦片canvas

  let tCanvas = document.createElement("canvas");

  let tctx = tCanvas.getContext("2d");

  let width = img.width;

  let height = img.height;

  //若是图片大于四百万像素，计算压缩比并将大小压至400万如下

  let ratio;

  if ((ratio = (width * height) / 4000000) > 1) {

    ratio = Math.sqrt(ratio);

    width /= ratio;

    height /= ratio;

  } else {

    ratio = 1;

  }

  canvas.width = width;

  canvas.height = height;

  //铺底色

  ctx.fillStyle = "#fff";

  ctx.fillRect(0, 0, canvas.width, canvas.height);

  //若是图片像素大于100万则使用瓦片绘制

  let count;

  if ((count = (width * height) / 1000000) > 1) {

    // console.log("超过100W像素"); ~~ 是利于符号转换成数字类型

    count = ~~(Math.sqrt(count) + 1); //计算要分红多少块瓦片

    //      计算每块瓦片的宽和高

    let nw = ~~(width / count);

    let nh = ~~(height / count);

    tCanvas.width = nw;

    tCanvas.height = nh;

    for (let i = 0; i < count; i++) {

      for (let j = 0; j < count; j++) {

        tctx.drawImage(

          img,

          i * nw * ratio,

          j * nh * ratio,

          nw * ratio,

          nh * ratio,

          0,

          0,

          nw,

          nh

        );

        ctx.drawImage(tCanvas, i * nw, j * nh, nw, nh);

      }

    }

  } else {

    ctx.drawImage(img, 0, 0, width, height);

  }

  //进行最小压缩

  let ndata = canvas.toDataURL("image/jpeg", 0.3);

  tCanvas.width = tCanvas.height = canvas.width = canvas.height = 0;

  let tempBOB = dataURLtoBlob(ndata);

  let tempfile = blobToFile(tempBOB, nameOfFile);

  return tempfile;

}

const dataURLtoBlob = (dataurl: any) => {

  var arr = dataurl.split(","),

    mime = arr[0].match(/:(.*?);/)[1],

    bstr = atob(arr[1]),

    n = bstr.length,

    u8arr = new Uint8Array(n);

  while (n--) {

    u8arr[n] = bstr.charCodeAt(n);

  }

  return new Blob([u8arr], { type: mime });

}

const blobToFile = (theBlob: any, fileName: any) => {

  theBlob.lastModifiedDate = new Date(); // 文件最后的修改日期

  theBlob.name = fileName; // 文件名

  return new File([theBlob], fileName, {

    type: theBlob.type,

    lastModified: Date.now(),

  });

}


const beforeDelete = (file: any, detail: any) => {
  file_index.value = detail.index;
  let file_img = file_url.value.filter((item, index) => {
    return file_index.value != index
  })
  file_url.value = file_img
  return true
};

const onCancel = async () => {

};

const openTopic = () => {
  show.value = true;
};
const seletored = (item, index) => {
  topicId.value = item.topicId;
  topicIndex.value = index;
  isShow.value = false;
};
const onSelect = (item, index) => {
  topicId.value = item.topicId;
  topicIndex.value = index;
  show.value = false;
  isShow.value = false;
};
const onClickLeft = () => history.back();

const goPublish = async () => {
  if (!message.value) {
    return;
  }
  if (isShow.value) {
    showToast(t("请选择话题"));
    return;
  }

  const { result, status } = await useRequest.post(`/java/news/publishPost`, {
    content: message.value,
    coverUrl: "",
    pictureList: file_url.value,
    topicId: topicId.value,
    videoUrl: ""
  });
  if (status == "success") {
    router.go(-1);
    setTimeout(() => {
      showToast(t("发布成功"));
    }, 1000);
  }
};
const getRecommendTopic = async () => {
  const { result, status } = await useRequest.get(
    `/java/topic/getRecommendTopic`
  );
  if (status == "success") {
    console.log(result);
    topicList.value = result;
  }
};
onMounted(() => {
  getRecommendTopic();
});
getRecommendTopic();
</script>
<style lang="less" scoped>
.topic {
  font-size: 0.16rem;

  .feeb_navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 0.4rem;
    margin: 0.16rem 0.14rem 0 0.18rem;
    font-size: 0.14rem;
    font-weight: 500;
    color: #909399;

    div {
      width: 0.68rem;
      height: 0.32rem;
      background: #29c979;
      border-radius: 0.14rem;
      // opacity: 0.5;
      font-size: 0.14rem;
      font-weight: 500;
      color: #ffffff;
      line-height: 0.32rem;
      text-align: center;
    }
  }

  .container {
    width: 100%;
    padding: 0 0.16rem;

    .input_content {
      display: flex;
      // align-items: center;
      margin-top: 0.13rem;

      // height: 1.4rem;
      img {
        width: 0.13rem;
        height: 0.13rem;
        margin-top: 0.06rem;
      }

      .van-cell-group--inset {
        margin: 0;
        width: 100%;

        .van-cell {
          padding: 0 0 0 0.06rem;
        }
      }
    }
  }

  .content {
    margin-top: 0.3rem;

    .img {
      .img_title {
        color: var(--van-nav-bar-title-text-color);
        font-weight: var(--van-font-bold);
        font-size: var(--van-nav-bar-title-font-size);
        margin-bottom: 0.13rem;

        span {
          font-size: 0.12rem;
        }
      }

      .btn {
        width: 1.1rem;
        height: 1.1rem;

        img {
          width: 100%;
          height: 100%;
        }

        .van-uploader__preview {
          width: 1.1rem;
          height: 1.1rem;
        }
      }
    }

    .topic_alert {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 0.2rem;

      div {
        display: flex;
        align-items: center;
      }

      .tc_tle {
        img {
          width: 0.16rem;
          height: 0.16rem;
        }

        span {
          font-size: 0.16rem;
          font-weight: 500;
          color: #303133;
          padding-left: 0.04rem;
        }
      }

      .tc_rht {
        span {
          font-size: 0.12rem;
          font-weight: 400;
          color: #bfc2cc;
          padding-right: 0.04rem;
        }

        img {
          width: 0.1rem;
          height: 0.1rem;
        }
      }
    }

    .topic_list {
      margin-top: 0.16rem;

      .item {
        background: #ffffff;
        border-radius: 0.12rem;
        border: 1px solid #f5f7fa;
        margin-right: 0.1rem;
        padding: 0.07rem 0.12rem;
        display: flex;
        align-items: center;
        justify-content: center;
        white-space: nowrap;

        img {
          width: 0.13rem;
          height: 0.13rem;
          margin-right: 0.06rem;
        }
      }
    }

    .seletored {
      width: 1.2rem;
      margin-top: 0.16rem;

      .item {
        background: #ffffff;
        border-radius: 0.12rem;
        border: 1px solid #f5f7fa;
        margin-right: 0.1rem;
        padding: 0.07rem 0.12rem;
        display: flex;
        align-items: center;
        justify-content: center;
        white-space: nowrap;

        img {
          width: 0.13rem;
          height: 0.13rem;
          margin-right: 0.06rem;
        }
      }
    }

    .alert {
      .content_lsit {
        padding: 0 0.13rem 0.5rem 0.15rem;

        .al_item {
          background-size: 100%;
          object-fit: cover;
          background-repeat: no-repeat;
          border-radius: 0.1rem;
          height: 0.66rem;
          margin-bottom: 0.12rem;
          padding-left: 0.16rem;
          display: flex;
          flex-direction: column;
          //   align-items: center;
          justify-content: center;

          .item_top {
            display: flex;
            align-items: center;

            img {
              width: 0.2rem;
              height: 0.2rem;
            }

            span {
              padding-left: 0.06rem;
              font-size: 0.14rem;
              font-weight: 600;
              color: #303133;
            }
          }

          .item_bt {
            font-size: 0.12rem;
            font-weight: 500;
            color: #909399;
            padding-top: 0.04rem;
          }
        }
      }
    }
  }
}
</style>