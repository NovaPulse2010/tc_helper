<template>
 <div class="common_new_bg tel_box">
   <NavBar :title="$t('联系我们')">
    <img
      class="nav_left"
      src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
      alt=""
    />
  </NavBar>
  
  <van-loading class="contact-page" v-if="onlineState.loading" size="24px">
    加载中...
  </van-loading>
  <div class="contact-page" v-else>
    <div class="contact-list">
      <!-- <van-cell class="list_item" title="商务合作" value="010-56786789" /> -->
      <van-cell class="list_item" title="客服电话" :value="onlineState.phone" />
      <!-- <van-cell
        class="list_item"
        title="客服微信号"
        value="jiezu888"
        is-link
        @click="handleCopyWechat"
      /> -->
      <van-cell class="list_item" title="客服时间" value="周一至周日 10:00-19:00" />
    </div>

    <!-- 二维码区域 -->
    <div class="qrcode-section ">
      <img
        :src="onlineState.qrcodeUrl"
        alt="客服微信二维码"
        class="qrcode-img"
      />
      <p class="qrcode-desc">客服微信二维码</p>
    </div>
  </div>
 </div>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";

const router = useRouter();
// 联系
const onlineState = reactive({
  qrcodeUrl: '', //生成的二维码图片
  phone: '',
  loading: ref(true),
})

// 将手机号复制到粘贴板
const copyToClipboard = () => {  
  const input = document.createElement('input');
  input.value = onlineState.phone;
  document.body.appendChild(input);
  input.select();
  document.execCommand('copy');
  document.body.removeChild(input);
  showToast('手机号已复制到剪贴板');
};


// 联系方式获取
const getContact = async () => {  
  try {
    const {status, result} = await useRequest.get("/java/conf_operator_cs/getQrCode");
    if(status === 'success'){
      onlineState.loading = false;
      // 二维码地址   
      onlineState.qrcodeUrl =  result?.qrcodeUrl    
        
      onlineState.phone = result?.phone || "";
    }
  } catch (error) {
    console.error("获取联系方式失败:", error);
    onlineState.loading = false;
  }
};
onMounted(() => {
  getContact();
});
</script>

<style lang="less" scoped>
.tel_box {
  min-height: 100vh;
  
}
.contact-page {
  min-height: 100vh;
}

.contact-list {
  padding: 16px;
  :deep(.van-cell__value)  {
      flex: unset;
      
    }
  :nth-child(3) {
    :deep(.van-cell__value)  {
     position: absolute;
      right: 92px;
      
    }
    
  }
  .van-cell {
    display: flex;
    justify-content: space-between;
    font-weight: 500;
    font-size: 30px;
    color: #363636;
    margin-bottom: 20px;
    line-height: 80px;
    align-items: center;
  }
}

.qrcode-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 32px;

  .qrcode-img {
    width: 200px;
    height: 200px;
    border: 1px solid #eee;
    border-radius: 8px;
  }

  .qrcode-desc {
    margin-top: 8px;
    font-size: 14px;
    color: #666;
  }
}
</style>
