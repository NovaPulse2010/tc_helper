<template>
  <div class="feedback-page common_new_bg">
    
    <!-- 顶部导航栏 -->
    <NavBar :title="$t('投诉与建议')">
      <img
        class="nav_left"
        src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
        alt=""
      />
    </NavBar>
    <div class="complaint-suggestion-page common_new_bg">
      <!-- 表单容器 -->
      <!-- <div class="form-container">
        
      </div> -->
      <!-- 建议输入区域 -->
        <div class="suggestion-section">
          <p class="form-label">建议与反馈</p>
          <div class="suggestion-input-container">
            <van-field
              v-model="suggestion"
              type="textarea"
              rows="8"
              placeholder="对于此软件有什么建议请写这里"
              :maxlength="500"
              @input="handleSuggestionInput"
            />
            <div class="img_title">添加图片</div>
            <!-- <img v-if="imageUrl" :src="imageUrl" alt="" class="idcard-preview" /> -->
            <div v-if="imageUrl" class="image-preview-container">
              <img :src="imageUrl" alt="" class="thumbnail-preview" />
              <div class="delete-button" @click="removeImage">×</div>
            </div>
          </div>
        </div>

        <div class="form-container-upload">
          <div class="form-group">
            <!-- <div class="form-row">
            <div class="form-label">上传截图（选填）</div>
          </div> -->
            <div class="idcard-upload">
              <div class="upload-item" @click="handleImageClick">
                <div v-if="!imageUrl" class="upload-placeholder">
                  <img
                    src="https://file.okayscore.com/icon/UI_mine_complaint_icon01.png"
                    alt=""
                    class="idcard-preview idcard-preview-l"
                  />
                </div>
              </div>
              <div class="word-count">{{ suggestion.length }}/500</div>
            </div>
          </div>

          <!-- 操作按钮 -->
          <!-- <div class="action-buttons">
            <button @click="handleSubmit" :loading="isSubmitting">发布</button>
          </div> -->
        </div>

    <!-- 联系方式 -->
    <van-cell-group class="contact-section">
      <van-field
        v-model="qq"
        label="QQ"
        class="custom-field list_item"
        placeholder="请填写"
      />
      <van-field
        v-model="wechat"
        label="微信"
        class="custom-field"
        placeholder="请填写"
      />
      <van-field
        v-model="phone"
        label="电话号码"
        placeholder="请填写"
        type="tel"
        class="custom-field list_item"
      />
    </van-cell-group>

    <!-- 联系开关 -->
    <van-cell class="contact-switch-cell list_item">
      <template #title> 愿意接受产品团队联系 </template>
      <van-switch active-color="#DC3223" v-model="allowContact" size=".2rem" />
    </van-cell>
    
  
      <van-button
        class="confirm_updata_btn"
        type="danger"          
        @click="handleSubmit"
      >
        {{ $t("确认发布") }}
      </van-button>
    </div>

    <!-- 图片上传弹窗 - 按照apply.vue样式实现 -->
    <div v-if="isShowUploadPopup" class="custom-popup">
      <div class="popup-overlay" @click="isShowUploadPopup = false"></div>
      <div class="popup-content">
        <div class="recommend">
          <div class="confirm flex-x-between">
            <div class="title">选择图片</div>
            <div class="cancel" @click="isShowUploadPopup = false">取消</div>
          </div>
          <div class="custom_avatar flex-center" @click="handleTakePhoto">
            <img src="https://img.pandascore.live/static/edit02.png" />相机
          </div>
          <div class="custom_avatar flex-center">
            <img src="https://img.pandascore.live/static/edit03.png" />
            <input
              type="file"
              accept="image/*"
              class="file-input"
              @change="handleFileInputChange"
            />
            <span class="upload-text">相册</span>
          </div>
          <CameraUploader ref="cameraRef" @uploaded="handleUploaded" />
        </div>      
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
const router = useRouter();

// 表单数据
const suggestion = ref("");
const qq = ref("");
const wechat = ref("");
const phone = ref("");
const allowContact = ref(true);
const isSubmitting = ref(false);

// 图片相关状态
const imageUrl = ref("");
const isShowUploadPopup = ref(false);
const isPictures = ref(false);
const cameraRef = ref(null);

const removeImage = () => {
  imageUrl.value = "";
  showToast("图片已移除");
};
// 字数统计触发
const handleSuggestionInput = () => {
  if (suggestion.value.length > 500) {
    suggestion.value = suggestion.value.slice(0, 500);
    showToast("建议内容最多500字");
  }
};

// 图片上传前校验
const beforeReadImage = (file: File) => {
  if (file.type !== "image/jpeg" && file.type !== "image/png") {
    showToast("请上传 JPG/PNG 格式的图片");
    return false;
  }
  if (file.size / 1024 / 1024 > 5) {
    showToast("图片大小不能超过 5MB");
    return false;
  }
  return true;
};

// 拿到子组件传回来的照片
const handleUploaded = ({ file, base64 }) => {
  isPictures.value = true;
  uploadFile(file);
};

// 图片上传函数
const uploadFile = async (file: File) => {
  isPictures.value = true;
  try {
    let formData = new FormData();
    formData.append("files", file);
    formData.append("flag", "2");

    const { result, status } = await useRequest.post(
      `/java/app/uploadFile`,
      formData
    );

    if (status === "success") {
      const fileUrl = result[0];
      isPictures.value = false;
      isShowUploadPopup.value = false;

      // 设置图片URL
      imageUrl.value = fileUrl;
      showToast("图片上传成功");
    } else {
      showToast("上传失败，请重试");
      isPictures.value = false;
      isShowUploadPopup.value = false;
    }
  } catch (error) {
    showToast("上传失败，请重试");
    console.error("上传失败:", error);
    isPictures.value = false;
    isShowUploadPopup.value = false;
  }
};

// 处理文件上传
const handleFileInputChange = (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (target.files && target.files[0]) {
    const file = target.files[0];
    if (beforeReadImage(file)) {
      uploadFile(file);
    }
    // 重置input，以便再次选择同一文件时能触发change事件
    target.value = "";
  }
};

// 点击按钮，打开相机
const handleTakePhoto = () => {
  cameraRef.value?.openCamera();
};

// 打开上传弹窗
const handleImageClick = () => {
  isShowUploadPopup.value = true;
};

// 取消按钮事件
const handleCancel = () => {
  router.back();
};

// 发布按钮事件 - 实现提交接口调用
const handleSubmit = async () => {
  // 添加加载状态防止重复提交
  if (isSubmitting.value) return;
  isSubmitting.value = true;

  try {
    // 简单校验
    if (!suggestion.value) {
      showToast("请输入您的建议");
      isSubmitting.value = false;
      return;
    }

    // 调用提交申请接口
    const { status } = await useRequest.post(`/java/user/complaint`, {
      qq: qq.value,
      wx: wechat.value,
      isContact: allowContact.value ? 1 : 0,
      url: imageUrl.value,
      content: suggestion.value,
      telephone: phone.value,
    });

    if (status === "success") {
      showToast("提交成功，感谢您的反馈");
      // 成功后返回上一页
      setTimeout(() => {
        router.back();
      }, 1500);
    } else {
      showToast("提交失败，请重试");
    }
  } catch (error) {
    showToast("网络异常，请检查网络连接后重试");
    console.error("提交失败:", error);
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<style lang="less" scoped>
.feedback-page {
  min-height: 100vh;
 
}
:deep(.van-cell) {
  padding: 0 0;
}
:deep(.van-field__body) {
  .van-field__control {
    background-color: #ffffff;
    color: #8f8f8f;
    padding: 0.1rem;
    border-radius: 30px;
  }
  input[type="text"],
  input[type="tel"] {
    color: #2d2d2d;
    text-align: right !important;
    padding: 0.1rem;
    //
  }
}
:deep(.van-field__label) {
  line-height: 0.42rem;
  color: #2d2d2d;
  padding-left: 0.12rem;
  &::after {
    left: 0;
    right: 0;
  }
}

.complaint-suggestion-page {
  min-height: calc(100vh - 0.44rem);  
}

.form-container {
  // padding: 16px;
}

.form-label {
  font-weight: 500;
  font-size: 28px;
  color: #363636;
  line-height: 40px;    
  // margin-bottom: 8px;
  display: block;
}

.contact-section {
  // padding: 0 0.12rem;
}
.suggestion-section {
  padding: 0.1rem 0.12rem;
  // background-color: #f8f8f8;
}
.suggestion-input-container {
  position: relative;  
  .van-field {
    background-color: #f4f4f4;
  }
  .img_title {
    margin-top: 48px;
    font-size: 28px;
    color: #363636;
    line-height: 40px;
    text-align: left;
  }
}
.form-container-upload {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  border-bottom: 0.1rem solid #f4f4f4;
  padding: 0.12rem;
}

.form-group {
  // margin-bottom: 0.12rem;
}
.word-count {
  text-align: right;
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}
.form-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

/* 图片上传样式 - 从apply.vue复制并调整 */
.idcard-upload {
  display: flex;
  // justify-content: space-between;
  align-items: center;
  gap: 10px;
  // margin-top: 10px;
}

.upload-item {
  .upload-placeholder {
    position: relative;
  }
  .idcard-preview {
    width: 0.35rem;
    // height: 0.35rem;
    object-fit: cover;
    border-radius: 4px;
  }
  .upload-icon {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 50px;
    height: 50px;
  }
}

.upload-tip {
  font-size: 0.12rem;
  color: #999;
  margin-top: 0.04rem;
}

/* 操作按钮样式 */
.action-buttons {
  button {
    width: 0.5rem;
    height: 0.25rem;
    line-height: 0.25rem;
    text-align: center;
    color: #fff;
    font-size: 0.13rem;
    background-color: #3a7dff;
    border-radius: 6px;
  }
}

.contact-section {
  // padding: 0 0.12rem;
  border-bottom: 0.1rem solid #f4f4f4;
  .van-field {
    border-bottom: 1px solid #ebebeb;
    .van-field__label {
      padding-left: 0.12rem;
      color: #2d2d2d;
      font-size: 0.14rem;
    }
    .van-field__value {
      padding-right: 0.12rem;
    }
  }
}

.contact-switch-cell {
  padding: 0.12rem;
  .van-switch--on {
    background-color: #3a7dff;
  }
}

/* 弹窗样式 - 从apply.vue复制 */
.custom-popup {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1000;
}

.popup-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
}

.popup-content {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  background-color: #fff;
  border-top-left-radius: 12px;
  border-top-right-radius: 12px;
  padding: 16px;
  box-sizing: border-box;
}

.recommend {
  padding: 0;
}

.custom_avatar {
  margin-top: 11px;
  width: 100%;
  line-height: 50px;
  height: 50px;
  background: #f8f8fa;
  border-radius: 16px;
  font-size: 14px;
  color: #000000;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
}

.custom_avatar img {
  width: 12px;
  height: 12px;
  margin-right: 6px;
}

.file-input {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.title {
  font-weight: 600;
  font-size: 14px;
  color: #000000;
  line-height: 20px;
  text-align: left;
}

.confirm {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.cancel {
  font-weight: 500;
  font-size: 14px;
  color: #550cec;
  line-height: 20px;
  cursor: pointer;
}

/* 新增图片预览容器样式 */
.image-preview-container {
  position: relative;
  display: inline-block;
  margin-top: 0.1rem;
}

/* 缩略图样式 */
.thumbnail-preview {
  width: 1rem;
  height: 1rem;
  object-fit: cover;
  border-radius: 4px;
  border: 1px solid #eee;
}

/* 删除按钮样式 */
.delete-button {
  position: absolute;
  top: -0.05rem;
  right: -0.05rem;
  width: 0.2rem;
  height: 0.2rem;
  background-color: rgba(0, 0, 0, 0.6);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.14rem;
  line-height: 0.2rem;
  cursor: pointer;
  z-index: 10;
}
</style>
