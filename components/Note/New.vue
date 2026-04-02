<template>
    <van-action-sheet
      v-model:show="localShowNoteDialog"
      :title="editingNote ? '编辑笔记' : '创建笔记'"
    >
      <div class="edit-content">
        <van-field
          v-model="localNoteContent"
          type="textarea"
          :rows="6"
          placeholder="请输入笔记内容"
          maxlength="200"
          show-word-limit
        />
      </div>
      <div class="edit-actions">
        <van-button type="default" size="normal" @click="closeDialog"
          >取消</van-button
        >
        <van-button type="primary" size="normal" @click="confirm"
          >确定</van-button
        >
      </div>
    </van-action-sheet>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";

const emit = defineEmits(['closeDialog', 'confirm', 'update:showNoteDialog']);
const props = defineProps({
  showNoteDialog: {
    type: Boolean,
    default: false,
  },
  editingNote: {
    type: Boolean,
    default: false,
  },
  noteContent: {
    type: String,
    default: "",
  },
});

// 本地响应式变量
const localShowNoteDialog = ref(props.showNoteDialog);
const localNoteContent = ref(props.noteContent);

// 监听props变化，更新本地变量
watch(() => props.showNoteDialog, (newVal) => {
  localShowNoteDialog.value = newVal;  
});

watch(() => props.noteContent, (newVal) => {
  localNoteContent.value = newVal;
});

// 监听本地变量变化，更新父组件
watch(localShowNoteDialog, (newVal) => {
  emit('update:showNoteDialog', newVal);
});

const closeDialog = () => {
  localShowNoteDialog.value = false;
  emit('closeDialog', false);
}

const confirm = () => {
  emit('confirm', localNoteContent.value);
  localShowNoteDialog.value = false;
}
</script>

<style lang="scss" scoped>
.edit-actions {
  padding: 0 0.6rem 0.25rem;
  display: flex;
  justify-content: space-between;
  font-size: 32px;
  font-weight: bold;
}
:deep(.van-button--normal) {
  width: 180px;
  height: 80px;
  line-height: 0.8rem;
  padding: 0 0.24rem;
  border-radius: 20px;
}
:deep(.van-button--default ) {
  background: #F5F5F5;
  color: #969696;
  border: unset;
}
:deep(.van-popup--bottom.van-popup--round) {
  border-radius: 30px 30px 0 0;
}
</style>
