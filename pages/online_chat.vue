<template> 
  <div class="customer-service-container">    
    <NavBar 
      :title="$t('客服中心')"
      :custom-back="true"
      @click-left="onClickLeft"
    >
      <img
        class="nav_left"
        src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
        alt=""
      />
    </NavBar>
    <!-- <van-loading type="spinner" color="#DC3223" class="loading flex-center" v-if="loadingState.loading">
      {{ loadingState.text }}
    </van-loading>   -->
    <div class="skeleton-screen" v-show="loadingState.loading">
      <div class="skeleton-header"></div>
      <div class="skeleton-messages">
        <div class="skeleton-message" v-for="i in 8" :key="i"></div>
      </div>
      <div class="skeleton-input"></div>
    </div>
    
    <!-- 只有当SDK加载完成后才渲染客服聊天组件 -->
    <ClientOnly>
      <CustomerServiceChat 
        v-if="sdkLoaded"
        :key="chatKey"
        :style="{ width: '100%', height: '100%', margin: 'auto' }"
        :toolbarButtonList="toolbarButtonList"
        :enableUnifiedMemberProfile="0"
        :showQueuePage="1"
        :showNickName="0"
        :showAvatar="0"
      />
    </ClientOnly>
       
  </div>
</template>

<script setup lang="ts">
import { showToast } from 'vant';
import { ref, reactive, onMounted, onBeforeUnmount, onErrorCaptured, onBeforeMount } from 'vue'
import { useRouter } from 'vue-router'
import { useCookie } from 'nuxt/app'
import useRequest from '~/composables/useRequest';

// 声明动态加载的 SDK 变量
let useLoginState: any = null;
let useConversationListState: any = null;
let TUICustomerServer: any = null;
let CustomerServiceChat: any = null;

// SDK 加载状态
const sdkLoaded = ref(false);
// 客服组件key，用于强制重新渲染确保会话正确调起
const chatKey = ref(0);


const router = useRouter();
const userInfo = useCookie("userInfo");
const loadingState = reactive({
    loading: true,
    text: '正在连接客服...',
});

const toolbarButtonList = [
  {"title":"转人工","icon":"https://tccc-im-agent-avatar-1258344699.cos.ap-nanjing.myqcloud.com/toolbar_button_1.png","type":1,"content":"","isPreset":1,"presetId":"humanService","isEnabled":1}, 
  {"title":"结束对话","icon":"https://tccc-im-agent-avatar-sg-1258344699.cos.ap-singapore.myqcloud.com/toolbar_button_3.png","type":1,"content":"","isPreset":1,"presetId":"endHumanService","isEnabled":1},
];

// 用户信息状态 - 只保留uid用于登录检查，不再同步头像和昵称
const userState = reactive({
    uid: String((userInfo.value ? (userInfo.value as any)?.uid : '') || ''),
});

// 客服会话ID（从后端获取或配置）
const customerServiceId = ref('');

// 超时处理函数
const withTimeout = <T,>(promise: Promise<T>, timeoutMs: number, errorMessage: string): Promise<T> => {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(errorMessage)), timeoutMs)
    )
  ]);
};

// 动态加载 SDK 函数
const loadSDKs = async () => {
  try {
    loadingState.text = '正在加载客服系统...';  
    
    // 时间如果已经超过了30分钟，重新加载SDK
    // 并行动态加载两个 SDK
    const [chatUikitModule, customerModule] = await Promise.all([
      import(/* webpackChunkName: "tencent-chat-uikit" */ '@tencentcloud/chat-uikit-vue3'),
      import(/* webpackChunkName: "tencent-customer-server" */ '~/src/ai-desk-customer-vue')
    ]);

    // 提取所需的功能
    useLoginState = chatUikitModule.useLoginState;
    useConversationListState = chatUikitModule.useConversationListState;
    TUICustomerServer = customerModule.default;
    CustomerServiceChat = customerModule.CustomerServiceChat;
    
    sdkLoaded.value = true;
    return true;
  } catch (error) {
    console.error('SDK 加载失败:', error);    
    throw new Error('客服系统加载失败');
  }
};

// 获取腾讯云IM信息
const getTencentIMInfo = async() => {
  try {
    loadingState.text = '正在获取客服信息...';
    
    // 获取当前用户ID
    const currentUid = userState.uid;
    
    // 1. 先尝试使用缓存的数据
    const cachedData = sessionStorage.getItem('customerServiceIMInfo');
    const cachedTime = sessionStorage.getItem('customerServiceIMInfoTime');
    const cachedUid = sessionStorage.getItem('customerServiceIMInfoUid');
    
    let imData = null;
    
    // 检查缓存是否有效：未过期 且 用户ID匹配
    if (cachedData && cachedTime && cachedUid === currentUid) {
      const cacheAge = Date.now() - parseInt(cachedTime);
      // 如果缓存未超过30分钟，直接使用
      if (cacheAge < 30 * 60 * 1000) {
        console.log('[客服组件] 使用缓存的IM信息');
        imData = JSON.parse(cachedData);
        loadingState.text = '正在初始化...';
      }
    } else if (cachedUid && cachedUid !== currentUid) {
      // 用户ID变化，清除旧缓存
      console.log('[客服组件] 用户ID变化，清除旧缓存');
      sessionStorage.removeItem('customerServiceIMInfo');
      sessionStorage.removeItem('customerServiceIMInfoTime');
      sessionStorage.removeItem('customerServiceIMInfoUid');
    }
    
    // 2. 如果没有缓存或缓存过期，从接口获取
    if (!imData) {
      console.log('[客服组件] 缓存不可用，从接口获取IM信息');
      // 添加15秒超时
      const { result, status } = await withTimeout(
        useRequest.post(`/java/api/open/tencent/im/info`),
        15000,
        '获取客服信息超时，请检查网络连接'
      );
      
      if (status === 'success' && result) {
        imData = result;
        // 更新缓存，包括用户ID
        sessionStorage.setItem('customerServiceIMInfo', JSON.stringify(result));
        sessionStorage.setItem('customerServiceIMInfoTime', Date.now().toString());
        sessionStorage.setItem('customerServiceIMInfoUid', currentUid);
      } else {
        throw new Error(result?.message || '获取客服信息失败');
      }
    }
    
    console.log("[客服组件] 获取IM信息成功:", imData);
    
    // 如果后端返回了客服ID，验证并使用它
    // 有效的会话ID不应该是URL格式
    if (imData.IM_SERVICE_USERID && 
        typeof imData.IM_SERVICE_USERID === 'string' &&
        !imData.IM_SERVICE_USERID.startsWith('http')) {
      customerServiceId.value = imData.IM_SERVICE_USERID;
      console.log('[客服组件] 使用后端返回的客服ID:', customerServiceId.value);
    } else {
      console.log('[客服组件] 后端返回的客服ID无效，使用默认值');
    }
    
    // IM SDK 初始化配置，不可以作为项目参考依据
    let getChatStatus = localStorage.getItem('chat_engine_displayMessageReadReceipt')
    
    console.log('[客服组件] 获取IM信息成功:', getChatStatus);
   
    // 使用全局单例初始化客服SDK并登录
    await initializeCustomerService(imData);
    
  } catch (error: any) {
    console.error("[客服组件] 获取IM信息异常:", error);
    loadingState.loading = false;
  }
};

// 初始化客服服务（使用全局单例）
const initializeCustomerService = async (imData: any) => {
  const { imManager } = await import('~/utils/imManager');
  try {
    loadingState.text = '正在初始化客服系统...';
    
    // 确保在客户端环境
    if (typeof window === 'undefined') {
      console.warn('[客服组件] 服务器端渲染环境，跳过IM初始化');
      loadingState.loading = false;
      return;
    }
    
    const SDKAppID = imData.IM_APPID;
    const userID = String(imData.IM_USERID);
    const userSig = imData.IM_SIG;
    
    if (!SDKAppID || !userID || !userSig) {
      throw new Error('客服配置信息不完整');
    }
    
    console.log("[客服组件] 开始初始化，用户ID:", userID);
    
    // 检查是否已经登录同一用户
    if (imManager.isSameUser(userID, SDKAppID) && imManager.isReady()) {
      console.log('[客服组件] 检测到已登录同一用户，直接复用');
      loadingState.text = '正在连接客服...';
    } else {
      loadingState.text = '正在登录...';
    }
    
    // 使用全局单例进行初始化和登录（内部会自动判断是否需要重复登录）
    // 不再使用用户的头像和昵称，避免用户编辑资料后导致状态不一致
    await withTimeout(
      imManager.initAndLogin({
        SDKAppID,
        userID,
        userSig,
        nickName: '',  // 不显示昵称
        avatar: '',    // 不显示头像
      }),
      10000,
      '客服系统初始化超时'
    );
    
    console.log('[客服组件] IM初始化和登录完成');
    
    // TUICustomerServer.initWithProfile 内部已经处理了会话切换
    // 不需要再手动调用 openConversation
    
    // 完成加载
    loadingState.loading = false;
    
    // 更新 chatKey 强制重新渲染客服组件，确保会话窗口正确显示
    chatKey.value++;
    console.log('[客服组件] 更新chatKey强制重新渲染:', chatKey.value);
    
    // 通知父组件加载完成
    console.log('[客服组件] 加载完成');
    // emit('loaded');
    
  } catch (error: any) {
    console.error('[客服组件] 初始化或登录失败:', error);
    loadingState.loading = false;
  }
};

// 错误捕获
// 自定义返回处理
const onClickLeft = () => {
  console.log('[客服组件] 用户点击返回');
  
  // 清理首次加载标记，避免下次进入时刷新
  sessionStorage.removeItem('isFirstLoadIMChat');
  
  // 直接返回上一页
  router.back();
};

// 错误捕获
onErrorCaptured((error, instance, info) => {
  console.error('组件错误:', error, info);
  showToast('客服会话已强制结束，请重新进入');
   // 延迟执行，确保用户看到错误提示
  setTimeout(() => {
    onClickLeft(); // 使用统一的返回处理
  }, 1500);
  return false;
});

onBeforeMount(() => {
  // 判断用户是否登录
  if(!userInfo.value) {
    showToast('请先登录');
    router.push("/login");
    return;
  }
})

// 页面加载时执行
onMounted(async () => {  
  
  try {       

    // 1. 首先动态加载 SDK
    await loadSDKs();
    
    // 2. SDK 加载完成后，获取 IM 信息并初始化客服
    await getTencentIMInfo();
  } catch (error) {
    console.error('页面初始化失败:', error);
    loadingState.loading = false;
    showToast('客服系统初始化失败，请稍后重试');
    setTimeout(() => {
      router.back();
    }, 3000);
  }


});

// 页面卸载时清理
onBeforeUnmount(() => {
  console.log('[客服组件] 页面卸载');
});
</script>

<style scoped>
/* 加载样式 */
.loading {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(255, 255, 255, 0.8);
  z-index: 9999;
}
/* :deep(.van-nav-bar){
    background-color: #F8D7D7;
} */
.customer-service-container {  
  height: calc(100vh);
  display: flex;
  flex-direction: column;  
  padding-bottom: 20px;
  position: relative;
  /*background: linear-gradient( to top, #FAE8E8 10%, #FAFAFA,#FAFAFA);*/
  background:#F3F3F8 url("~/assets/h5/chat_bg.png") no-repeat right center /cover;  
  /*background-color: #F3F3F8;*/
}
.mobile-header {
  display: none;
  padding: 1rem;
  background-color: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
}

.service-wrapper {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.conversation-list {
  width: 360px;
  background-color: #fff;
  border-right: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.conversation-header {
  padding: 1rem;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.new-conversation-btn {
  padding: 0.5rem 1rem;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.conversation-items {
  flex: 1;
  overflow-y: auto;
}

.conversation-item {
  padding: 1rem;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  display: flex;
  align-items: flex-start;
  position: relative;
  transition: background-color 0.2s;
}

.conversation-item:hover {
  background-color: #f9f9f9;
}

.conversation-item.active {
  background-color: #e6f7ff;
}

.avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 1rem;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.conversation-info {
  flex: 1;
  min-width: 0;
}

.conversation-header-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.25rem;
}

.conversation-header-info h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #333;
}

.time {
  font-size: 0.75rem;
  color: #999;
}

.last-message {
  margin: 0;
  font-size: 0.875rem;
  color: #666;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.unread-count {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background-color: #ff4d4f;
  color: white;
  font-size: 0.75rem;
  padding: 0.125rem 0.375rem;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
}

.chat-window {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.chat-header {
  padding: 1rem;
  background-color: #fff;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.service-info {
  display: flex;
  align-items: center;
}

.service-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-right: 0.75rem;
}

.service-details h2 {
  margin: 0 0 0.25rem 0;
  font-size: 1.125rem;
  font-weight: 600;
}

.service-status {
  margin: 0;
  font-size: 0.875rem;
  color: #666;
  display: flex;
  align-items: center;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #999;
  margin-right: 0.25rem;
}

.status-indicator.online {
  background-color: #52c41a;
}

.chat-actions {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  padding: 0.5rem 1rem;
  background-color: #f0f0f0;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
}

.faq-panel {
  background-color: #f9f9f9;
  padding: 1rem;
  border-bottom: 1px solid #e0e0e0;
  max-height: 200px;
  overflow-y: auto;
}

.faq-panel h3 {
  margin: 0 0 0.75rem 0;
  font-size: 1rem;
  color: #333;
}

.faq-panel ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.faq-panel li {
  padding: 0.5rem;
  background-color: #fff;
  border-radius: 4px;
  margin-bottom: 0.5rem;
  cursor: pointer;
  transition: background-color 0.2s;
}

.faq-panel li:hover {
  background-color: #e6f7ff;
}

.message-list {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  background-color: #f5f5f5;
}

.message-wrapper {
  margin-bottom: 1rem;
}

.message {
  display: flex;
  align-items: flex-end;
  gap: 0.5rem;
  max-width: 70%;
}

.user-message {
  flex-direction: row-reverse;
  margin-left: auto;
}

.service-message {
  margin-right: auto;
}

.avatar-small {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  overflow: hidden;
}

.avatar-small img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.message-content {
  background-color: #fff;
  padding: 0.75rem;
  border-radius: 8px;
  position: relative;
}

.user-message .message-content {
  background-color: #007bff;
  color: white;
}

.message-content p {
  margin: 0 0 0.25rem 0;
  word-wrap: break-word;
}

.message-time {
  font-size: 0.75rem;
  color: #999;
}

.user-message .message-time {
  color: rgba(255, 255, 255, 0.7);
}

.load-more {
  text-align: center;
  padding: 1rem;
}

.load-more-btn {
  padding: 0.5rem 1rem;
  background-color: #f0f0f0;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
}

.input-area {
  background-color: #fff;
  border-top: 1px solid #e0e0e0;
  padding: 1rem;
}

.quick-reply {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.quick-reply button {
  padding: 0.5rem 1rem;
  background-color: #f0f0f0;
  border: none;
  border-radius: 16px;
  cursor: pointer;
  font-size: 0.875rem;
  white-space: nowrap;
}

.input-wrapper {
  display: flex;
  gap: 0.75rem;
  align-items: flex-end;
}

.message-input {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid #d9d9d9;
  border-radius: 20px;
  font-size: 1rem;
  resize: none;
  min-height: 24px;
  max-height: 120px;
  overflow-y: auto;
}

.send-btn {
  padding: 0.75rem 1.5rem;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 1rem;
  white-space: nowrap;
}

.send-btn:disabled {
  background-color: #d9d9d9;
  cursor: not-allowed;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .mobile-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .service-wrapper {
    margin-top: 3.5rem;
  }

  .conversation-list {
    position: fixed;
    top: 3.5rem;
    left: -360px;
    height: calc(100vh - 3.5rem);
    transition: left 0.3s;
    z-index: 99;
  }

  .conversation-list.show {
    left: 0;
  }

  .message {
    max-width: 85%;
  }

  .quick-reply button {
    font-size: 0.75rem;
    padding: 0.375rem 0.75rem;
  }
}


/* 骨架屏样式 */
.skeleton-screen {
  width: 100%;
  height: 100%;
  background: #f5f5f5;
  padding: 0.16rem;
}

.skeleton-header {
  height: 0.6rem;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s ease-in-out infinite;
  border-radius: 0.08rem;
  margin-bottom: 0.16rem;
}

.skeleton-messages {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.12rem;
}

.skeleton-message {
  height: 0.8rem;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s ease-in-out infinite;
  border-radius: 0.08rem;
  
  &:nth-child(2) {
    width: 80%;
    animation-delay: 0.2s;
  }
  
  &:nth-child(3) {
    width: 60%;
    animation-delay: 0.4s;
  }
}

.skeleton-input {
  height: 0.5rem;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s ease-in-out infinite;
  border-radius: 0.08rem;
  margin-top: 0.16rem;
}

</style>

