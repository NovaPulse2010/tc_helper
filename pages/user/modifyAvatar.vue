<template>
  <div class="modify_avatar">
    <NavBar :title="$t('裁剪')" />

    <!-- 加载提示 -->
    <div v-if="isLoadingImage" class="loading-container">
      <van-loading size="32px" color="#1989fa">加载图片中...</van-loading>
    </div>

    <!-- 图片裁剪区 -->
    <div class="cropper-container flex-center" :class="{ 'cropper-hidden': isLoadingImage }">
      <img v-if="imageSrc" ref="image" :src="imageSrc" alt="图片" />
    </div>

    <!-- 操作按钮 -->
    <div class="cropped_image">
      <van-button 
        type="primary" 
        @click="getCroppedImage" 
        :loading="isUploading"
        :disabled="isLoadingImage || !imageSrc"
      >
        {{ isUploading ? '上传中...' : $t('裁剪并获取头像') }}
      </van-button>
      
      <!-- 上传指示器 -->
      <div v-if="isUploading" class="loading-indicator">
        <div class="loading-spinner"></div>
        <span>图片上传中，请稍候...</span>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>

import { showToast } from 'vant';
const { $cropper } = useNuxtApp();
const route = useRoute();
const router = useRouter();

// 从路由获取文件（作为query参数传递的base64或直接来自上传）
const imageFile = ref<File | null>(null);
const imageSrc = ref('');  // 用于显示的blob URL
const userId = ref(route.query.userId);

// 定义变量
const croppedImage = ref(null);  // 裁剪后的图片
const image = ref(null);  // 用于存放裁剪图片的 img 元素
let cropper = null;  // 用于存放 Cropper 实例
const isUploading = ref(false);
const isLoadingImage = ref(true);

// 从sessionStorage或路由参数获取图片文件
const loadImageFile = () => {
  const fileData = sessionStorage.getItem('pendingAvatarFile');
  
  if (fileData) {
    try {
      const data = JSON.parse(fileData);
      // 将base64转换回blob
      const byteString = atob(data.base64.split(',')[1]);
      const mimeString = data.base64.split(',')[0].split(':')[1].split(';')[0];
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
      }
      const blob = new Blob([ab], { type: mimeString });
      imageFile.value = new File([blob], data.name || 'avatar.jpg', { type: mimeString });
      
      // 创建本地blob URL
      const blobUrl = URL.createObjectURL(imageFile.value);
      return blobUrl;
    } catch (error) {
      console.error('解析图片数据失败:', error);
      return null;
    }
  }
  
  return null;
};

// 初始化 Cropper 实例
onMounted(async () => {
  console.log('初始化裁剪器');

  // 初始化Cropper的函数
  const initCropper = () => {
    try {
      console.log('创建Cropper实例');
      cropper = new $cropper(image.value, {
        aspectRatio: 1,  // 1:1 比例裁剪
        viewMode: 1,
        autoCropArea: 1,
        responsive: true,
        ready() {
          console.log('Cropper已就绪');
          isLoadingImage.value = false;
        }
      });
    } catch (error) {
      console.error('Cropper初始化失败:', error);
      showToast('裁剪器初始化失败');
      isLoadingImage.value = false;
    }
  };

  // 加载图片
  try {
    const blobUrl = loadImageFile();
    
    if (!blobUrl) {
      showToast('未找到待裁剪的图片');
      isLoadingImage.value = false;
      setTimeout(() => {
        router.back();
      }, 1500);
      return;
    }
    
    console.log('本地Blob URL创建成功:', blobUrl);
    
    // 设置图片源（这会触发v-if渲染img元素）
    imageSrc.value = blobUrl;
    
    // 等待DOM更新，确保img元素已经渲染
    await nextTick();
    
    console.log('DOM已更新，检查image.value:', !!image.value);
    
    // 现在img元素应该已经渲染了
    if (!image.value) {
      console.error('图片元素未渲染');
      showToast('图片加载失败，请刷新重试');
      isLoadingImage.value = false;
      return;
    }
    
    // 设置图片加载事件监听器
    image.value.onload = () => {
      console.log('✅ 图片元素加载成功，准备初始化Cropper');
      initCropper();
    };
    
    image.value.onerror = (error) => {
      console.error('❌ 图片元素加载失败:', error);
      showToast('图片显示失败，请重试');
      isLoadingImage.value = false;
    };

    // 检查图片是否已经加载完成（缓存情况）
    if (image.value.complete && image.value.naturalWidth !== 0) {
      console.log('图片已从缓存加载，直接初始化Cropper');
      initCropper();
    } else {
      console.log('等待图片加载完成...');
    }
    
  } catch (error: any) {
    console.error('初始化失败:', error);
    showToast(error?.message || '初始化失败');
    isLoadingImage.value = false;
    return;
  }
});

// 销毁 cropper 实例
onBeforeUnmount(() => {
  if (cropper) {
    cropper.destroy();
    cropper = null;
  }
  
  // 清理blob URL，防止内存泄漏
  if (imageSrc.value && imageSrc.value.indexOf('blob:') === 0) {
    URL.revokeObjectURL(imageSrc.value);
    console.log('清理blob URL');
  }
  
  // 清理sessionStorage
  sessionStorage.removeItem('pendingAvatarFile');
});

// 获取裁剪后的图片
const getCroppedImage = async () => {
  console.log('开始裁剪:', {
    cropperExists: !!cropper,
    isUploading: isUploading.value
  });

  if (!cropper) {
    showToast("裁剪器未初始化，请刷新页面重试");
    return;
  }

  if (isUploading.value) {
    console.log('正在上传中，忽略重复请求');
    return;
  }

  isUploading.value = true;
  
  try {
    console.log('获取裁剪画布...');
    const canvas = cropper.getCroppedCanvas({
      width: 150,  // 设定裁剪后的宽度
      height: 150,  // 设定裁剪后的高度
    });
    
    if (!canvas) {
      throw new Error('无法获取裁剪画布');
    }
    
    console.log('裁剪画布创建成功:', {
      width: canvas.width,
      height: canvas.height
    });
    
    canvas.toBlob(async (blob) => {
      try {
        if (!blob) {
          showToast("图片处理失败，请重试");
          isUploading.value = false;
          return;
        }
        
        console.log('Blob创建成功:', {
          size: blob.size,
          type: blob.type
        });
        
        // 创建 File 对象
        const file = new File([blob], "avatar.jpg", { type: blob.type });

        let formData = new FormData();
        formData.append("files", file);
        formData.append("flag", "2");
        
        console.log('开始上传文件...');
        
        const data = await useRequest.post(
          `/java/app/uploadFile`,
          formData
        );
        
        console.log('上传响应:', data);
        
        if (data.status === "success") {
          croppedImage.value = data.result[0];
          showToast("头像上传成功");
          console.log('上传成功，准备跳转');
          // 延迟跳转，让用户看到成功提示
          setTimeout(() => {
            router.replace({ path: '/user/edit', query: { croppedImage: croppedImage.value, userId: userId.value } });
          }, 500);
        } else {
          console.error('上传失败:', data);
          showToast("上传失败，请重试");
        }
      } catch (error) {
        console.error('上传处理失败:', error);
        showToast("上传失败，请检查网络连接后重试");
      } finally {
        isUploading.value = false;
      }
    }, 'image/jpeg', 0.9);  // 添加图片质量参数
  } catch (error) {
    console.error('裁剪过程失败:', error);
    showToast("裁剪失败，请重试");
    isUploading.value = false;
  }
}
</script>

<style scoped lang="less">
.loading-container {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.cropper-hidden {
  opacity: 0;
  pointer-events: none;
}

.cropped_image {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  height: .8rem;
  line-height: .5rem;
  background: #fff;
  text-align: right;
  padding-right: .3rem;
  padding-top: .1rem;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

// 加载指示器样式
.loading-indicator {
  display: flex;
  align-items: center;
  gap: 0.05rem;
  font-size: 0.12rem;
  color: #666;
  margin-top: 0.05rem;
  
  .loading-spinner {
    width: 0.16rem;
    height: 0.16rem;
    border: 1px solid #f3f3f3;
    border-top: 1px solid #1989fa;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.modify_avatar {
  width: 100%;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
}

.cropper-container {
  position: relative;
  width: 100%;
  height: 100%;
}

.cropper-container img {
  width: 100%;
  height: auto;
}

.avatar {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  /* 圆形图片 */
  overflow: hidden;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 自定义裁剪框样式为圆形 */
.cropper-container :deep .cropper-crop-box,
.cropper-container :deep .cropper-view-box,
.cropper-container :deep .cropper-face {
  border-radius: 50%;
  /* 使裁剪框圆形 */
}

.cropper-container :deep .cropper-crop-box {
  background-color: transparent !important;
  /* 去掉裁剪框的背景色 */
}

.cropper-container :deep .cropper-view-box {
  outline: none;
  /* 去掉视图框的外轮廓 */
}
</style>