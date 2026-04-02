<template>
  <van-action-sheet
    v-model:show="visible"
    :title="isEditing ? '编辑笔记' : '创建笔记'"
    @close="handleClose"
  >
    <div class="note-dialog-content">
      <!-- 笔记输入框 -->
      <van-field
        v-model="noteContent"
        type="textarea"
        :rows="6"
        placeholder="记录你的分析和想法..."
        maxlength="200"
        show-word-limit
        :disabled="saving"
      />
      
      <!-- 操作按钮 -->
      <div class="note-actions">
        <van-button 
          size="large" 
          @click="handleCancel"
          :disabled="saving"
        >
          取消
        </van-button>
        <van-button 
          type="primary" 
          size="large" 
          @click="handleSave"
          :loading="saving"
        >
          确定
        </van-button>
      </div>
    </div>
  </van-action-sheet>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useMatchNote } from '@/composables/useMatchNote';

/**
 * 比赛笔记对话框组件
 * 
 * @example
 * <MatchNoteDialog
 *   v-model="showDialog"
 *   :match-id="selectedMatchId"
 *   @saved="handleSaved"
 * />
 */

// Props
interface Props {
  /** 对话框显示状态 */
  modelValue: boolean;
  /** 比赛ID */
  matchId?: string;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  matchId: '',
});

// Emits
interface Emits {
  /** 更新对话框显示状态 */
  'update:modelValue': [value: boolean];
  /** 笔记保存成功 */
  'saved': [matchId: string, content: string];
}

const emit = defineEmits<Emits>();

// 使用 composable 获取业务逻辑
const { fetchNote, saveNote } = useMatchNote();

// 组件内部状态
const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
});

const noteContent = ref('');
const isEditing = ref(false);
const saving = ref(false);

/**
 * 监听 matchId 变化，加载对应笔记
 */
watch(
  () => props.matchId,
  async (matchId) => {
    if (matchId && visible.value) {
      const content = await fetchNote(matchId);
      noteContent.value = content;
      isEditing.value = !!content; // 如果已有内容，则为编辑模式
    }
  },
  { immediate: true }
);

/**
 * 监听对话框打开，加载笔记
 */
watch(visible, async (show) => {
  if (show && props.matchId) {
    const content = await fetchNote(props.matchId);
    noteContent.value = content;
    isEditing.value = !!content;
  }
});

/**
 * 取消操作
 */
const handleCancel = () => {
  visible.value = false;
};

/**
 * 关闭时重置状态
 */
const handleClose = () => {
  noteContent.value = '';
  isEditing.value = false;
  saving.value = false;
};

/**
 * 保存笔记
 */
const handleSave = async () => {
  if (!props.matchId) {
    console.error('matchId 不能为空');
    return;
  }
  
  saving.value = true;
  
  try {
    const success = await saveNote(
      props.matchId,
      noteContent.value,
      isEditing.value
    );
    
    if (success) {
      // 触发保存成功事件
      emit('saved', props.matchId, noteContent.value);
      
      // 关闭对话框
      visible.value = false;
    }
  } finally {
    saving.value = false;
  }
};
</script>

<style scoped lang="less">
.note-dialog-content {
  padding: 0.16rem;
  
  .note-actions {
    display: flex;
    gap: 0.12rem;
    margin-top: 0.16rem;
    
    .van-button {
      flex: 1;
    }
  }
}
</style>
