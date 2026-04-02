<template>
  <div
    v-if="isScrollButtonVisible"
    :class="['scroll-button', isPC ? 'scroll-button-pc' : '']"
    @click="scrollToMessageListBottom"
  >
    <Icon
      width="15px"
      height="15px"
      :file="isPC ? arrowDownIconWhite : arrowDownIcon"
    />
    <div v-if="scrollButtonContent" :class="isPC ? 'scroll-button-text-pc' : 'scroll-button-text'">
      {{ scrollButtonContent }}
    </div>
  </div>
</template>

<script lang="ts" setup>
import vue from '../../../../adapter-vue';
const { ref, onMounted, onUnmounted, computed, watch } = vue;
import {
  TUIStore,
  StoreName,
  IMessageModel,
  IConversationModel,
  TUITranslateService,
} from '@tencentcloud/chat-uikit-engine';
import Icon from '../../../common/Icon.vue';
import arrowDownIcon from '../../../../assets/arrow_down_icon.svg';
import arrowDownIconWhite from '../../../../assets/arrow_down_icon_white.svg';
import { getBoundingClientRect } from '@tencentcloud/universal-api';
import { JSONToObject } from '../../../../utils';
import { isPC } from '../../../../utils/env';

interface IEmits {
  (key: 'scrollToLatestMessage'): void;
  (key: 'scrollNearToBottom'): void;
}
const emits = defineEmits<IEmits>();

const messageList = ref<IMessageModel[]>([]);
const currentConversationID = ref<string>('');
const currentLastMessageTime = ref<number>(0);
const newMessageCount = ref<number>(0);
const isScrollOverOneScreen = ref<boolean>(false);
const isExistLastMessage = ref<boolean>(false);
const isScrollButtonVisible = ref<boolean>(false);
const scrollButtonContent = computed(() =>
  newMessageCount.value
    ? `${newMessageCount.value}${TUITranslateService.t('TUIChat.条新消息')}`
    : TUITranslateService.t('TUIChat.回到最新位置'),
);

watch(
  () => [isScrollOverOneScreen.value, isExistLastMessage.value],
  () => {
    isScrollButtonVisible.value
      = isScrollOverOneScreen.value || isExistLastMessage.value;
    if (!isScrollButtonVisible.value) {
      resetNewMessageCount();
    }
  },
  { immediate: true },
);

onMounted(() => {
  TUIStore.watch(StoreName.CHAT, {
    messageList: onMessageListUpdated,
    newMessageList: onNewMessageList,
  });
  TUIStore.watch(StoreName.CONV, {
    currentConversation: onCurrentConversationUpdated,
  });
});

onUnmounted(() => {
  TUIStore.unwatch(StoreName.CHAT, {
    messageList: onMessageListUpdated,
    newMessageList: onNewMessageList,
  });
  TUIStore.unwatch(StoreName.CONV, {
    currentConversation: onCurrentConversationUpdated,
  });
});

function isTypingMessage(message: IMessageModel): boolean {
  return (
    JSONToObject(message.payload?.data)?.businessID === 'user_typing_status'
  );
}

function onMessageListUpdated(newMessageList: IMessageModel[]) {
  messageList.value = newMessageList || [];
  const lastMessage = messageList.value[messageList.value.length - 1];
  isExistLastMessage.value = !!(
      // 过滤在线消息
      // @ts-ignore
      lastMessage && !lastMessage._onlineOnlyFlag && lastMessage.time < currentLastMessageTime.value
  );
}

function onNewMessageList(newMessageList: IMessageModel[]) {
  if (Array.isArray(newMessageList) && isScrollButtonVisible.value) {
    newMessageList.forEach((message: IMessageModel) => {
      if (
        message
        && message.conversationID === currentConversationID.value
        && !message.isDeleted
        && !message.isRevoked
        && !isTypingMessage(message)
        // 过滤在线消息
        // @ts-ignore
        && !message._onlineOnlyFlag
      ) {
        newMessageCount.value += 1;
      }
    });
  }
}

function onCurrentConversationUpdated(
  conversation: IConversationModel | undefined,
) {
  if (conversation?.conversationID !== currentConversationID.value) {
    resetNewMessageCount();
  }
  currentConversationID.value = conversation?.conversationID || '';
  currentLastMessageTime.value = conversation?.lastMessage?.lastTime || 0;
}

// When the scroll height of the message list upwards is greater than one screen, show scrolling to the latest tips.
async function judgeScrollOverOneScreen(e: Event) {
  if (e.target) {
    try {
      const { height }
        = (await getBoundingClientRect(
          `#${(e.target as HTMLElement)?.id}`,
          'messageList',
        )) || {};
      const scrollHeight
        = (e.target as HTMLElement)?.scrollHeight
        || (e.detail as HTMLElement)?.scrollHeight;
      const scrollTop
        = (e.target as HTMLElement)?.scrollTop
        || (e.detail as HTMLElement)?.scrollTop
        || 0;
      // while scroll over one screen show this scroll button.
      if (scrollHeight - scrollTop > 2 * height) {
        isScrollOverOneScreen.value = true;
        return;
      }
      if (scrollHeight - scrollTop < height + 20) {
        // 滚动接近底部，通知 message-list
        emits('scrollNearToBottom');
      }
      isScrollOverOneScreen.value = false;
    } catch (error) {
      isScrollOverOneScreen.value = false;
    }
  }
}

// reset messageSource
function resetMessageSource() {
  if (TUIStore.getData(StoreName.CHAT, 'messageSource') !== undefined) {
    TUIStore.update(StoreName.CHAT, 'messageSource', undefined);
  }
}

// reset newMessageCount
function resetNewMessageCount() {
  newMessageCount.value = 0;
}

function scrollToMessageListBottom() {
  resetMessageSource();
  resetNewMessageCount();
  emits('scrollToLatestMessage');
}

function hideScrollButton() {
  if (isScrollButtonVisible.value) {
    isScrollButtonVisible.value = false;
    resetNewMessageCount();
  }
}

defineExpose({
  judgeScrollOverOneScreen,
  isScrollButtonVisible,
  hideScrollButton,
});
</script>

<style scoped lang="scss">
.scroll-button {
  position: absolute;
  bottom: 10px;
  right: 10px;
  width: auto;
  background: #fff;
  border: 1px solid #e0e0e0;
  box-shadow: 0 4px 12px -5px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  border-radius: 20px;
  padding: 8px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &-text {
    font-size: 10px;
    color: #147aff;
    margin-left: 3px;
    margin-right: 3px;
  }
}
.scroll-button-pc {
  background: #1c66e5;
}
.scroll-button-text-pc {
  color: #ffffff;
  font-size: 10px;
}
</style>
