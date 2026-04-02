<template>
  <div class="edit common_new_bg">
    <NavBar
      :title="$t('编辑个人资料')"
      :custom-back="true"
      @click-left="onClickLeft"
    >
      <img
        class="nav_left"
        src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
        alt=""
      />
    </NavBar>
    <div class="e_avatar">
      <div class="btn_avatar" v-if="selectedAvatar" @click="isShow = true">
        <img class="user_avatar" :src="selectedAvatar" alt="" />
        <!-- <img
          class="e_avatar_icon"
          src="https://file.okayscore.com/h5_help/edit01.png"
        /> -->
      </div>
      <div class="flex-center plus_container" v-else @click="isShow = true">
        <van-icon name="plus" color="#550CEC" size=".2rem" />
      </div>

    
      <span class="notice_note">点击头像可修改</span>
    </div>
    <div class="input">
      <div class="e_nik">
        <label class="field-label">{{ $t('昵称') }}</label>
        <div class="field-input-wrapper">
          <input
            v-model="uname"
            class="custom-input"
            maxlength="16"
            :placeholder="$t('请输入昵称')"
          />
          <span class="word-limit">{{ uname.length }}/16</span>
        </div>
      </div>
      <!-- <div class="e_nik">
        <van-cell-group inset>
          <van-field
            v-model="userInfo.description"
            rows="1"
            autosize
            :label="$t('简介')"
            type="textarea"
            maxlength="40"
            :placeholder="$t('一句话介绍自己')"
            show-word-limit
          />
        </van-cell-group>
      </div> -->
    </div>   

    <van-popup :show="isShow" round position="bottom">
      <div class="recommend">
        <div class="confirm flex-x-between">
          <div class="title">推荐头像</div>
          <div class="btn-group">
            <div class="cancel" @click="isShow = false">确认</div>
            <div class="close-btn" @click="isShow = false">关闭</div>
          </div>
        </div>
        <div class="avatar_contain">
          <div
            class="avatar_list"
            :class="avatarActive === index ? 'avatar_active' : ''"
            v-for="(item, index) in avatarList"
            :key="index"
            @click="onChooseAvatar(index)"
          >
            <img :src="item" />
            <img
              v-show="avatarActive === index"
              class="avatar_active_img"
              src="https://img.pandascore.live/static/edit09.jpg"
            />
          </div>
        </div>
        
        <div class="title">自定义头像</div>
        <!-- <div class="custom_avatar flex-center" @click="handleTakePhoto">
          <img src="https://img.pandascore.live/static/edit02.png" />相机
        </div> -->
        <van-uploader :after-read="CompressPictures" max-count="1">
          <div class="custom_avatar flex-center">
            <img src="https://img.pandascore.live/static/edit03.png" />相册
          </div>
        </van-uploader>

        <CameraUploader ref="cameraRef" @uploaded="handleUploaded" />
      </div>
    </van-popup>

    <van-button type="danger" v-bind:loading="confirmLoading" class="confirm_updata_btn"  @click="saveInfo">确认修改</van-button>    
  </div>
</template>
<script lang="ts" setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter, useRoute, useCookie } from '#app';
import { useI18n } from 'vue-i18n';
import { showToast } from 'vant';
import { confirmDialog } from '~/composables/confirmdialog';

const { t } = useI18n();
const uname = ref("");
const avatarList = ref([
  "https://img.pandascore.live/static/edit04.png",
  "https://img.pandascore.live/static/edit05.png",
  "https://img.pandascore.live/static/edit06.png",
  "https://img.pandascore.live/static/edit07.png",
  "https://img.pandascore.live/static/edit08.png",
]);
const avatarActive = ref<number | null>(null);
const fileList = ref();
const isPictures = ref(false);
const isShow = ref(false);
const route = useRoute();
const router = useRouter();
const userInfo = (useCookie("userInfo") as any) || {};
const file_url = ref("");
const userId = ref(route.query.userId);
const croppedImage = ref(route.query.croppedImage);
const cameraRef = ref<any>(null);
// 新增上传加载状态
const isUploading = ref(false);
// 当前选中的头像（用于显示）
const selectedAvatar = ref("");
// 存储初始简介，用于检测更改
const initialDescription = ref("");

const confirmLoading = ref(false);

if (croppedImage.value) {
  selectedAvatar.value = croppedImage.value as string;
}

onMounted(() => {
  uname.value = userInfo.value.name;
  // 初始化临时头像为当前头像（只在没有裁剪图片时）
  if (!croppedImage.value) {
    selectedAvatar.value = userInfo.value.avatar || '';
  }
  // 初始化简介
  initialDescription.value = userInfo.value.description || '';
});

// 检测是否有未保存的更改
const hasUnsavedChanges = computed(() => {
  // 检查昵称是否改变（处理 undefined/null 情况）
  const initialName = userInfo.value?.name || '';
  const currentName = uname.value || '';
  const nicknameChanged = currentName !== initialName;

  // 检查头像是否改变
  const initialAvatar = userInfo.value?.avatar || '';
  const currentAvatar = selectedAvatar.value || '';
  const avatarChanged = currentAvatar !== initialAvatar;

  // 检查简介是否改变
  const currentDescription = userInfo.value?.description || '';
  const descriptionChanged = currentDescription !== initialDescription.value;

  return nicknameChanged || avatarChanged || descriptionChanged;
});

const onClickLeft = async () => {
  // 如果有未保存的更改，弹出确认对话框
  if (hasUnsavedChanges.value) {
    const confirmed = await confirmDialog({
      title: '提示',
      message: '您有未保存的更改，是否保存后退出？',
      confirmButtonText: '保存并退出',
      cancelButtonText: '放弃更改',
      showCancelButton: true,
    });

    if (confirmed) {
      // 用户选择保存
      await saveInfo();
      // saveInfo 成功后会自动跳转
    } else {
      // 用户选择放弃更改，直接退出
      router.push('/user');
    }
  } else {
    // 没有更改，直接退出
    router.push('/user');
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

/**
 * 将图片传递给裁剪页面（优化版本，支持APK）
 */
const uploadFile = async (file: File) => {
  // 设置加载状态
  isUploading.value = true;
  isPictures.value = true;
  
  try {
    // 1. 检查文件大小（限制在3MB以内以适配sessionStorage）
    const maxSize = 3 * 1024 * 1024; // 3MB
    if (file.size > maxSize) {
      // 如果文件太大，先压缩
      console.log('文件较大，进行压缩:', file.size);
      
      const compressedFile = await compressImage(file, 0.8); // 压缩到80%质量
      
      if (compressedFile.size > maxSize) {
        showToast("图片过大，请选择小于3MB的图片");
        isUploading.value = false;
        isPictures.value = false;
        return;
      }
      
      file = compressedFile;
    }
    
    // 2. 将文件转换为base64以便通过sessionStorage传递
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const base64 = e.target?.result;
      
      if (base64) {
        try {
          // 3. 存储到sessionStorage（带异常处理）
          const data = JSON.stringify({
            base64: base64,
            name: file.name,
            type: file.type,
            size: file.size
          });
          
          // 检查存储大小
          if (data.length > 5 * 1024 * 1024) { // 5MB限制
            showToast("图片过大，请选择更小的图片");
            isUploading.value = false;
            isPictures.value = false;
            return;
          }
          
          sessionStorage.setItem('pendingAvatarFile', data);
          
          showToast("图片准备就绪，正在跳转裁剪页...");
          
          // 4. 跳转到裁剪页面
          setTimeout(() => {
            router.replace({
              path: "/user/modifyAvatar",
              query: { userId: userId.value },
            });
          }, 300);
        } catch (storageError) {
          console.error('存储失败:', storageError);
          showToast("图片过大，无法处理");
          isUploading.value = false;
          isPictures.value = false;
        }
      }
    };
    
    reader.onerror = () => {
      showToast("文件读取失败，请重试");
      isUploading.value = false;
      isPictures.value = false;
    };
    
    // 读取文件为DataURL
    reader.readAsDataURL(file);
    
  } catch (error) {
    showToast("处理失败，请重试");
    console.error("文件处理失败:", error);
    isUploading.value = false;
    isPictures.value = false;
  }
};

/**
 * 压缩图片
 */
const compressImage = (file: File, quality: number = 0.8): Promise<File> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        
        // 如果图片太大，进行缩放（最大边不超过1920px）
        const maxDimension = 1920;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = (height / width) * maxDimension;
            width = maxDimension;
          } else {
            width = (width / height) * maxDimension;
            height = maxDimension;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        console.log('blob', canvas.toBlob);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name, {
                type: 'image/jpeg',
                lastModified: Date.now()
              });
              resolve(compressedFile);
            } else {
              reject(new Error('压缩失败'));
            }
          },
          'image/jpeg',
          quality
        );
      };
      
      img.onerror = () => reject(new Error('图片加载失败'));
      img.src = e.target?.result as string;
    };
    
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsDataURL(file);
  });
};

// 点击按钮，打开相机
const handleTakePhoto = async () => {
  // 如果正在上传中，不处理
  if (isUploading.value) return;
  
  // 检查是否在 Flutter App 环境中
  const appInterface = (window as any).AppInterface;
  if (appInterface && typeof appInterface.openCamera === 'function') {
    try {
      isUploading.value = true;
      showToast("正在打开相机...");
      
      // 调用 Flutter App 的相机接口
      const result = await appInterface.openCamera();
      
      if (result && result.success && result.path) {
        // 成功获取图片路径
        showToast("照片获取成功");
        
        // 将路径转换为可用的图片 URL
        // 如果 App 返回的是本地路径，需要转换为 blob URL 或上传到服务器
        await handleAppCameraResult(result.path);
      } else {
        showToast("未获取到照片");
        isUploading.value = false;
      }
    } catch (error) {
      console.error("调用相机失败:", error);
      showToast("打开相机失败，请重试");
      isUploading.value = false;
    }
  } else {
    // Web 环境，使用原有的 CameraUploader 组件
    cameraRef.value?.openCamera();
  }
};

// 处理 App 相机返回的图片路径
const handleAppCameraResult = async (imagePath: string) => {
  try {
    // App 返回的图片路径需要先转换为可用格式，然后跳转到裁剪页面
    
    // 如果路径是 base64 格式
    if (imagePath.startsWith('data:image')) {
      // 存储到 sessionStorage，跳转到裁剪页面
      const data = JSON.stringify({
        base64: imagePath,
        name: 'camera_photo.jpg',
        type: 'image/jpeg',
        size: 0
      });
      
      sessionStorage.setItem('pendingAvatarFile', data);
      
      showToast("图片准备就绪，正在跳转裁剪页...");
      
      // 跳转到裁剪页面
      setTimeout(() => {
        router.replace({
          path: "/user/modifyAvatar",
          query: { userId: userId.value },
        });
      }, 300);
      return;
    }
    
    // 如果是文件路径，需要先读取为 base64
    // 这里需要根据 App 实际返回的格式处理
    // 假设 App 返回的是可访问的 URL
    try {
      const response = await fetch(imagePath);
      const blob = await response.blob();
      
      // 转换为 base64
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result;
        if (base64) {
          const data = JSON.stringify({
            base64: base64,
            name: 'camera_photo.jpg',
            type: blob.type || 'image/jpeg',
            size: blob.size
          });
          
          sessionStorage.setItem('pendingAvatarFile', data);
          
          showToast("图片准备就绪，正在跳转裁剪页...");
          
          // 跳转到裁剪页面
          setTimeout(() => {
            router.replace({
              path: "/user/modifyAvatar",
              query: { userId: userId.value },
            });
          }, 300);
        }
      };
      reader.readAsDataURL(blob);
    } catch (fetchError) {
      console.error("读取图片失败:", fetchError);
      showToast("读取图片失败，请重试");
      isUploading.value = false;
      isPictures.value = false;
    }
  } catch (error) {
    console.error("处理照片失败:", error);
    showToast("处理照片失败");
    isUploading.value = false;
    isPictures.value = false;
  }
};

// 拿到子组件传回来的照片
const handleUploaded = ({ file, base64 }: any) => {
  if (beforeReadImage(file)) {
    uploadFile(file);
  }
};

const onChooseAvatar = (index: any) => {
  // 如果正在上传中，不处理
  if (isUploading.value) return;
  avatarActive.value = index;
  // 只更新临时选择的头像，不直接修改 userInfo
  selectedAvatar.value = avatarList.value[index];
};

const CompressPictures = (file: any) => {
  if (beforeReadImage(file.file)) {
    uploadFile(file.file);
  }
};

const saveInfo = async () => {
  confirmLoading.value = true;
  if (isUploading.value || isPictures.value) {
    showToast(t("图片更新中"));
    confirmLoading.value = false;
    return;
  }
  
  // 昵称校验：去除首尾空格后判断
  const trimmedName = uname.value?.trim() || '';
  if (!trimmedName) {
    showToast(t("请输入昵称"));
    confirmLoading.value = false;
    return;
  }
  if (trimmedName.length < 2) {
    showToast(t("昵称至少2个字符"));
    confirmLoading.value = false;
    return;
  }
  if (trimmedName.length > 16) {
    showToast(t("昵称最多16个字符"));
    confirmLoading.value = false;
    return;
  }
  // 更新为去除空格后的值
  uname.value = trimmedName;

  try {
    const { result, status } = await useRequest.post(`/java/user/modifyUser`, {
      avatar: file_url.value ? file_url.value : selectedAvatar.value,
      description: userInfo.value.description,
      uname: uname.value,
    });
    if (status == "success") {
      const { result: userResult, status: userStatus } = await useRequest.get(`/java/user/info`, {
        userId: userId.value,
      });
      if (userStatus === "success") {
        confirmLoading.value = false;
        userInfo.value = userResult;
        showToast(t("编辑成功"));
        setTimeout(() => {
          router.replace({
            path: "/user",
            query: { userId: userId.value },
          });
        }, 1500);
      } else {
        confirmLoading.value = false;
      }
    } else {
      confirmLoading.value = false;
    }
  } catch (error) {
    confirmLoading.value = false;
    showToast("保存失败，请检查网络连接后重试");
    console.error("保存失败:", error);
  }
};
</script>
<style lang="less" scoped>
.recommend {
  padding: 0.3rem 0.24rem;
  .confirm{
    margin-bottom: 0.3rem;
  }
  .custom_avatar {
    margin-top: 0.11rem;
    width: 3.26rem;
    line-height: 0.5rem;
    height: 0.5rem;
    background: #f8f8fa;
    border-radius: 0.16rem;
    font-size: 0.14rem;
    color: #000000;

    img {
      width: 0.12rem;
      height: 0.12rem;
      margin-right: 0.06rem;
    }
  }

  .avatar_active {
    border: 0.03rem solid #550cec !important;
  }
  .avatar_contain {
    display: flex;
    flex-wrap: wrap;
    justify-content: start;
    align-items: center;
    gap: 0.05rem;
    max-height: 50vh;
    overflow-y: scroll;
    overflow-x: hidden;
    margin-bottom: 0.3rem;
  }

  .avatar_list {
    position: relative;
    border: 0.03rem solid transparent;
    flex:1;
    .avatar_active_img {
      width: 0.14rem;
      height: 0.14rem;
      border-radius: 50%;
      position: absolute;
      right: -0.07rem;
      bottom: -0.07rem;
    }

    img {
      width: 0.56rem;
      height: 0.56rem;
    }
  }

  .title {
    font-weight: 600;
    font-size: 0.14rem;
    color: #000000;
    line-height: 0.2rem;
    text-align: left;
  }

  .confirm {
    .btn-group {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.1rem;
    }
    .cancel {
      font-weight: 500;
      font-size: 0.14rem;
      color: #DC3223;
      line-height: 0.2rem;
    }
    .close-btn {
      font-weight: 500;
      font-size: 0.14rem;
      color: #000000;
      line-height: 0.2rem;
    }
  }
}

.loading_pictures {
  width: 100%;
  height: 100%;
}

.edit {
  height: 100vh;
  .plus_container {
    margin-top: 0.3rem;
  }

  .e_navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.1rem 0.14rem 0.1rem 0;
    border-bottom: 1px solid #e0e0e0;
    img {
      width: 0.35rem;
      height: 0.36rem;
    }

    span {
      font-weight: 400;
      font-size: 36px;
      color: #1E1E1E;
    }

    .nav_right {
      width: 0.55rem;
      height: 0.25rem;
      border: 1px solid #2d2d2d;
      border-radius: 25px;
      font-size: 0.14rem;
      color: #2d2d2d;
      line-height: 0.25rem;
      text-align: center;
    }
  }

  .e_avatar {
    width: 240px;
    height: 240px;
    border-radius: 80px;
    // border: .02rem solid #ccc;
    // border: 2px solid rgba(85, 12, 236, 0.1);
    margin: 92px auto 112px;
    position: relative;

    
    .notice_note {
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      bottom: -62px;    
      display: block;
      width: 100%;
      text-align: center;
    }


    .van-uploader {
      height: 0.8rem;
      overflow: hidden;
    }

    .van-uploader__preview-image {
      border-radius: 0.5rem;
    }

    :deep(.van-image) {
      border-radius: 0.5rem;
    }

    .btn_avatar {
      width: 240px;
      height: 240px;
      position: relative;
      
      .user_avatar {        
        width: 240px;
        height: 240px;
        border-radius: 80px;
        object-fit: contain;
      }
      .e_avatar_icon {
        position: absolute;
        width: 72px;
        height: 72px;
        right: 0;
        bottom: 0;
      }
    }
  }

  .input {
    margin: 60px auto;
    .e_nik {
      border-bottom: 1px solid #e2e6e9;
      margin: 0 0.14rem;
      padding: 0.12rem 0.1rem;
    }
    
    .field-label {
      display: block;
      font-size: 0.14rem;
      color: #909399;
      margin-bottom: 0.08rem;
    }
    
    .field-input-wrapper {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    
    .custom-input {
      flex: 1;
      border: none;
      outline: none;
      font-size: 0.14rem;
      color: #2d2d2d;
      background: transparent;
      padding: 0;
      
      &::placeholder {
        color: #c0c4cc;
      }
    }
    
    .word-limit {
      font-size: 0.12rem;
      color: #1c69ff;
      margin-left: 0.1rem;
      white-space: nowrap;
    }
  }
}

:deep(.van-cell__value) {
  display: flex;
  width: 3rem;
  justify-content: space-between;
}

:deep(.van-field__label) {
  // width: 0.3rem;
}

:deep(.van-cell) {
  padding: 0.12rem 0.1rem;
}

:deep(.van-field__label) {
  color: #909399;
}

:deep(.van-field__body) {
  width: 2.6rem;
}

:deep(.van-field__word-num) {
  color: #1c69ff;
}
:deep(.van-field__control) {
  color: #2d2d2d;
}
:deep(.van-cell-group--inset) {
  margin: 0;
}
.confirm_updata_btn {  
    bottom: 0.18rem;        
    position: fixed !important;
}
</style>
