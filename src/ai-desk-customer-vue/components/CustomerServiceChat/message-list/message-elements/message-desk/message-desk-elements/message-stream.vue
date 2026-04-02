<template>
  <div>
    <div class="message-stream">
      <span v-if="isCursorBlinking" class="blinking-cursor">|</span>
      <pre ref="preRef" :class="['message-marked']" v-html="displayedContent" />
    </div>
    <div v-if="image" class="rich-image-previewer" @click="closeImage">
      <img
          class="rich-image-preview"
          :src="imageSrc"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
import vue from '../../../../../../adapter-vue';
import { customerServicePayloadType } from '../../../../../../interface';
import { parseMarkdown } from './marked'
import { TypeWriter } from "./type-writer";
import { JSONToObject } from "../../../../../../utils";

const { ref, computed, withDefaults, defineProps, watch, onMounted, onUnmounted } = vue;

interface Props {
  payload: customerServicePayloadType;
}

const props = withDefaults(defineProps<Props>(), {
  payload: () => '',
});

const isCursorBlinking = ref<boolean>(true);
const isStreaming = ref<boolean>(false);
const image = ref(false);
const imageSrc = ref('');
const chunks = ref<string>('');
const isFinished = ref<boolean>(true);
const prevChunksLength = ref<number>(0);
const streamContent = ref<string>('');
const displayedContent = computed(() => {
  // @ts-ignore
  window.onMarkdownImageClicked = function(href:string) {
    image.value = !image.value;
    imageSrc.value = decodeURIComponent(href);
  }
  // @ts-ignore
  window.onMarkdownImageLoad = function() {
    // empty implementation
    // 已经用 ResizeObserver 观测高度，这里不用重复通知高度变化
  }
  return parseMarkdown(streamContent.value);
});
const preRef = ref();
const emits = defineEmits(['heightChanged']);
// 不支持 ResizeObserver 的浏览器太老旧，默认不处理了
const canIUseResizeObserver = typeof ResizeObserver === 'undefined' ? false : true;

let observer;
let prevHeight;

const typeWriter = new TypeWriter({
  onTyping: (item: string) => {
    streamContent.value += item;
    // emits('onStreaming', item, streamContent.value);
  },
  onComplete() {
    isStreaming.value = false;
  },
});

function startStreaming(content: string[]) {
  if (!isStreaming.value) {
    isStreaming.value = true;
    typeWriter.add(content);
    typeWriter.start();
  } else {
    typeWriter.add(content);
  }
}

watch(() => props.payload, (newValue: string, oldValue: string) => {
      if (newValue === oldValue) {
        return;
      }

      const _payloadObject = JSONToObject(props.payload);
      chunks.value = Array.isArray(_payloadObject.chunks) ? _payloadObject.chunks.join('') : _payloadObject.chunks;
      isFinished.value = _payloadObject.isFinished === 1;

      // hide blinking cursor
      if (chunks.value.length > 0) {
        isCursorBlinking.value = false;
      }

      if (newValue && !oldValue && isFinished.value) {
        // disable typeWriter style or history message first load
        streamContent.value = chunks.value;
        prevChunksLength.value = chunks.value.length;
      } else {
        // 判断长度是为了防御编辑的内容回退和内容重复的异常 case
        if (chunks.value.length > prevChunksLength.value) {
          const _newChunksToAdd = chunks.value?.slice(prevChunksLength.value);
          prevChunksLength.value = chunks.value.length;
          startStreaming([_newChunksToAdd]);
        }
      }
    }, {
      deep: true,
      immediate: true,
    },
);

onMounted(() => {
  if (canIUseResizeObserver) {
    observer = new ResizeObserver(entries => {
      for (let entry of entries) {
        observeHeightChanged(entry.contentRect.height);
      }
    });
    // 开始观察
    observer.observe(preRef.value);
  }
});

onUnmounted(() => {
  if (canIUseResizeObserver) {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }
});

const observeHeightChanged = (newHeight) => {
  if (prevHeight !== newHeight) {
    prevHeight = newHeight;
    emits('heightChanged');
  }
};

const closeImage = () => {
  image.value = !image.value;
  imageSrc.value = '';
};

</script>
<style lang="scss" scoped>
@import "../../../../style/common.scss";
.message-stream {
  overflow-wrap: break-word;
  word-break: break-all;
  // white-space: normal;
  white-space: pre-wrap;
  font-size: 24px;
  user-select: text;
}

.blinking-cursor {
  animation: blink 0.8s step-end infinite;
  color: #000;
}

@keyframes blink {
  from, to { opacity: 1; }
  50% { opacity: 0; }
}
</style>
