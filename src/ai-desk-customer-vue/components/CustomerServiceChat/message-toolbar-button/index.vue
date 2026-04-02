<template>
  <div class="toolbar-button-container">
    <template v-for="(item, index) in props.toolbarButtonList">
      <ToolbarButtonHumanService v-if="item.presetId === TOOLBAR_BUTTON_TYPE.HUMAN_SERVICE && shouldRender(item) && !isInHumanService" :title="item.title" :icon="item.icon"/>
      <ToolbarButtonServiceRating v-else-if="item.presetId === TOOLBAR_BUTTON_TYPE.SERVICE_RATING && shouldRender(item) && isInHumanService" :title="item.title" :icon="item.icon"/>
      <ToolbarButtonEndHumanService v-else-if="item.presetId === TOOLBAR_BUTTON_TYPE.END_HUMAN_SERVICE && shouldRender(item) && ((item.displayFlag === 1 && canEndConversation) || isInHumanService)" :title="item.title" :icon="item.icon"/>
      <div v-else-if="shouldRender(item) && !item.presetId" :key="index"
        :class="['toolbar-button', isH5 ? 'toolbar-button-h5' : '']" @click="onClick(item, index)">
        <Icon v-if="item.icon" class="toolbar-button-icon" :file="item.icon" width="18px" height="18px"/>
        <div class="toolbar-button-text">
            {{ item.title }}
        </div>
      </div>
    </template>
  </div>
</template>
<script lang="ts" setup>
import vue from '../../../adapter-vue';
const { ref, onMounted, onUnmounted } = vue;
import {
  TUIChatService,
  TUIStore,
  StoreName,
  IConversationModel
} from '@tencentcloud/chat-uikit-engine';
import { isH5 } from '../../../utils/env';
import { ToolbarButtonModel } from '../../../interface';
import Icon from '../../common/Icon.vue';
import { TOOLBAR_BUTTON_TYPE } from '../../../constant';
import { isEnabledMessageReadReceiptGlobal, openSafeUrl, getTo, isNonEmptyObject, transferToTaskFlow, transferToHuman, debounce } from '../../../utils/utils';
import ToolbarButtonHumanService from './toolbar-button-human-service.vue';
import ToolbarButtonServiceRating from './toolbar-button-service-rating.vue';
import ToolbarButtonEndHumanService from './toolbar-button-end-human-service.vue';
interface IProps {
  toolbarButtonList?: ToolbarButtonModel[] | undefined;
}

const props = withDefaults(defineProps<IProps>(), {});

const isInHumanService = ref(false);
const currentConversation = ref<IConversationModel>();
const canEndConversation = ref(false);

onMounted(() => {
  TUIStore.watch(StoreName.CONV, {
    currentConversation: onCurrentConversationUpdate,
  });
  TUIStore.watch(StoreName.CUSTOM, {
    isInHumanService: onInHumanServiceUpdate,
    canEndConversation: onCanEndConversationUpdate
  });
});

onUnmounted(() => {
  TUIStore.unwatch(StoreName.CONV, {
    currentConversation: onCurrentConversationUpdate,
  });
  TUIStore.unwatch(StoreName.CUSTOM, {
    isInHumanService: onInHumanServiceUpdate,
    canEndConversation: onCanEndConversationUpdate
  });
});

const onCurrentConversationUpdate = (conversation: IConversationModel) => {
  currentConversation.value = conversation;
}

const onInHumanServiceUpdate = (data: {conversationID: string, value: boolean}) => {
  if (data && data.conversationID === currentConversation.value.conversationID) {
    isInHumanService.value = data.value;
  }
};

const onCanEndConversationUpdate = (data: {conversationID: string, value: boolean}) => {
  if (data && data.conversationID === currentConversation.value.conversationID) {
    canEndConversation.value = data.value;
  }
}

const onClick = debounce((item:ToolbarButtonModel, index: number) => {
  if (!currentConversation.value) {
    return;
  }
  if (item.type === 1 && item.content) {
    TUIChatService.sendTextMessage({
      to: getTo(currentConversation.value),
      conversationType: currentConversation.value.type,
      payload: {
        text: item.content
      },
      needReadReceipt: isEnabledMessageReadReceiptGlobal(),
    });
  } else if (item.type === 2  && item.content) {
    openSafeUrl(item.content);
  } else if (item.type === 3 && isNonEmptyObject(item.content)) {
    transferToTaskFlow(getTo(currentConversation.value), item.content.taskFlowID, item.content.description);
  } else if (item.type === 4 && isNonEmptyObject(item.content)) {
    transferToHuman(getTo(currentConversation.value), item.content.groupID, item.content.specificMemberList, item.content.description);
  } else if (props.toolbarButtonList !== undefined && typeof props.toolbarButtonList[index].clickEvent === 'function') {
    props.toolbarButtonList[index].clickEvent();
  }
}, 300);

const shouldRender = (item: ToolbarButtonModel) => {
  if (item.isEnabled === 1) {
    return true;
  } else if (item.isEnabled === 0) {
    return false;
  } else if (item.renderCondition) {
    return typeof item.renderCondition === 'function' ? item.renderCondition() : false;
  }
  return false;
}

</script>
<style>
.toolbar-button-container {
  display: flex;
  flex-direction: row !important;
  margin: 5px !important;
  align-items: center ;
  overflow-x: auto; /* 允许横向滚动 */
  scrollbar-width: none; /* Firefox 隐藏滚动条 */
  -ms-overflow-style: none; /* IE/Edge 隐藏滚动条 */
  min-height: 28px;
  &::-webkit-scrollbar {
    display: none; /* Chrome 隐藏滚动条 */
  }
}

.toolbar-button {
  border: 1px solid #E7EAEF;
  padding: 5px 10px;
  border-radius: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  margin-left: 10px;
  white-space: nowrap;
  user-select: none;
}

.toolbar-button:first-child {
  margin-left: 5px;
}

.toolbar-button-h5 {
  border: none;
  background-color: #fff;
  box-shadow: 0px 2px 2px 0px rgba(70, 98, 140, 0.06);
}

.toolbar-button-icon {
  margin-right: 3px;
}
.toolbar-button-text {
  font-size: 12px;
  text-overflow: ellipsis;
  max-width: 100px;
  overflow: hidden;
  min-width: 25px;
  text-align: center;
}
</style>
