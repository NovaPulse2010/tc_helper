<template>
    <div class="feeback">
        <NavBar :title="t('我要反馈')" />
        <div class="container">
            <div class="title">{{ $t("反馈内容") }}</div>
            <div class="content">
                <div class="text">
                    <textarea name="" id="" cols="43" rows="10"
                        v-model="textarea">{{ $t("请详细描述您的问题和建议，以便我们提供更好的帮助") }}</textarea>
                </div>
                <div class="img">
                    <div class="img_title">{{ $t("图片") }}<span>{{ $t("(选填)") }}</span></div>
                    <van-uploader v-model="fileList" :after-read="CompressPictures" preview-size='1rem'
                        :before-delete="beforeDelete">
                        <div class="btn">
                            <img src="../../assets/img/add.png" alt="">
                        </div>
                        <template #preview-cover="{ file }">
                            <!-- <div class="preview-cover van-ellipsis">{{ file.name }}</div> -->
                        </template>
                    </van-uploader>
                </div>
            </div>
            <div class="subumit_text" @click="subumitText">{{ $t("提交反馈") }}</div>
        </div>
    </div>
</template>
<script lang="ts" setup>
const router = useRouter();
const fileList = ref();
const textarea = ref("");
const feedbackImg = ref()
const file_url = ref([]);
const file_index = ref()
const { t } = useI18n();


const afterRead = async file => {
    // 此时可以自行将文件上传至服务器
    feedbackImg.value = file.file
    let formData = new FormData();
    formData.append("files", feedbackImg.value);
    formData.append("flag", "3");
    const { result, status } = await useRequest.post(
        `/java/app/uploadFile`,
        formData
    );
    if (status === "success") {

        file_url.value.push(result.toString());
    }
};

/**
* 压缩图片
*
*/
const uploadFile = async (base64: any) => {

    let formData = new FormData();
    formData.append("files", base64);
    formData.append("flag", "3");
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

const subumitText = async () => {
    console.log(textarea.value)
    if (!textarea.value) {
        showToast(t("请输入反馈内容"));
        return
    }
    const { status } = await useRequest.post(`/java/app/submitFeedback`, {
        context: textarea.value,
        feedbackImg: file_url.value,
    });
    if (status === 'success') {
        router.go(-1)
        setTimeout(() => {
            showToast(t("提交成功，感谢您的反馈"));
        }, 1000);
    }
}

</script>
<style lang="less" scoped>
.container {
    width: 100%;
    padding: 0 0.16rem;

    .title {
        margin-top: 0.11rem;
        color: var(--van-nav-bar-title-text-color);
        font-weight: var(--van-font-bold);
        font-size: var(--van-nav-bar-title-font-size);

    }

    .content {
        margin-top: 0.13rem;

        .text {
            textarea {
                border: 0;
                font-size: 0.16rem;
                font-weight: 500;
                color: #BFC2CC;
            }
        }

        .img {
            .img_title {

                color: var(--van-nav-bar-title-text-color);
                font-weight: var(--van-font-bold);
                font-size: var(--van-nav-bar-title-font-size);
                margin-bottom: .13rem;

                span {
                    font-size: 0.12rem;
                }

            }

            .btn {
                width: 1.1rem;
                height: 1.1rem;

                // background: #F5F7FA;
                // border-radius: 0.06rem;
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
    }

    .subumit_text {
        width: 3.23rem;
        height: 0.48rem;
        background: #000000;
        border-radius: 0.24rem;
        margin: 0.38rem auto;
        font-size: .16rem;
        font-weight: 500;
        color: #FFFFFF;
        line-height: 0.48rem;
        text-align: center;

    }



}
</style>