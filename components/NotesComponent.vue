<template>
  <div class="notes-container">
    <van-loading type="spinner" class="loading flex-center" v-if="loading" />
    <div v-else>
      <!-- 笔记列表 -->
      <div class="notes-list-section">
        <div class="section-title">赛事笔记</div>
        <div class="notes-list">
          <div class="note-item" v-for="note in notesList" :key="note.id">
            <div class="note-content" :class="{ 'expanded': expandedNotes.includes(note.id) }">
              {{ note.content }}
            </div>
            <div class="note-edit-btn" @click="editNote(note)">
              <van-icon name="records-o" />
            </div>
          </div>
          
          <!-- 暂无笔记提示和创建按钮 -->
          <div class="no-notes" v-if="notesList.length === 0">
            <van-icon name="edit" class="no-notes-icon" />
            <div class="no-notes-text">暂无笔记内容</div>
            <van-button type="primary" size="normal" class="create-note-btn" @click="createNote">
              创建笔记
            </van-button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 编辑/创建笔记弹窗 -->
     <NoteNew
      v-model:showNoteDialog="editSheetShow"
      :editingNote="editingNote"
      :noteContent="editNoteContent"
      @closeDialog="closeEditSheet"
      @confirm="saveNote"
    />
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, defineProps } from 'vue';
import { showToast } from 'vant';

// 定义组件属性
const props = defineProps({
  matchId: {
    type: String,
    required: true
  },
  gameId: {
    type: String,
    required: true
  }
});

const loading = ref(true);
const notesList = ref<any[]>([]);
const expandedNotes = ref<string[]>([]); // 用于存储已展开的笔记ID
const editSheetShow = ref(false);
const editNoteContent = ref('');
const editingNote = ref<any>(null);
const router = useRouter();
const token = useCookie("token");

// 获取笔记列表
const fetchNotesList = async () => {
  try {
    const { result, status } = await useRequest.get(`/java/match-note/getMacthNote`, {
      matchId: props.matchId
    });
    if (status === 'success') {
      if (result && result.note) {
        notesList.value = [{
          id: result.id || `note_${Date.now()}`,
          content: result.note
        }];
      } else {
        notesList.value = [];
      }
    }
  } catch (error) {
    console.error('获取笔记失败:', error);
    notesList.value = [];
  } finally {
    loading.value = false;
  }
};

// 编辑笔记
const editNote = (note: any) => {
  editingNote.value = note;
  editNoteContent.value = note.content;
  editSheetShow.value = true;
};

// 创建笔记
const createNote = () => {
  editingNote.value = null;
  editNoteContent.value = '';
  editSheetShow.value = true;
};

// 关闭编辑弹窗
const closeEditSheet = () => {
  editSheetShow.value = false;
  editNoteContent.value = '';
  editingNote.value = null;
};

// 保存笔记
const saveNote = async (localNoteContent: string) => {
  if (!localNoteContent.trim()) {
    showToast('笔记内容不能为空');
    return;
  }
  editNoteContent.value = localNoteContent.trim();
  
  try {
    const params = {
      matchId: props.matchId,
      content: editNoteContent.value.trim()
    };
    
    if (editingNote.value) {
      // 编辑现有笔记
      await useRequest.get('/java/match-note/modify', params);
      showToast('笔记更新成功');
    } else {
      // 创建新笔记
      await useRequest.get('/java/match-note/modify', params);
      showToast('笔记创建成功');
    }
    
    // 关闭弹窗并刷新列表
    closeEditSheet();
    await fetchNotesList();
  } catch (error) {
    console.error('保存笔记失败:', error);
    showToast('保存失败，请重试');
  }
};

// 组件挂载时获取数据
onMounted(async () => {
  // 未登录用户不显示笔记
 if (!token.value) {
    showToast("请先登录");
    router.push("/login");
    return;
  }
  await fetchNotesList();
});
</script>

<style lang="less" scoped>
.notes-container {
  min-height: calc(100vh - 200px);
  // background-color: #f5f5f5;
}

.notes-list-section {
  background-color: #fff;
  padding: .16rem;
  
  .section-title {
    font-size: .16rem;
    font-weight: 500;
    margin-bottom: .16rem;
    padding-bottom: .08rem;
    border-bottom: 1px solid #e5e5e5;
  }
  
  .notes-list {
    
    .note-item {
      padding: .12rem 0;
      border-bottom: 1px solid #f0f0f0;
      // display: flex;
      
      &:last-child {
        border-bottom: none;
      }
      .note-edit-btn {
        display: flex;
        align-items: center;
        justify-content: flex-end;
      }
      .note-content {
        font-size: .14rem;
        line-height: 1.6;
        color: #333;
        margin-bottom: .08rem;
      }
    }
    
    .no-notes {
      text-align: center;
      padding: .4rem 0;
      
      .no-notes-icon {
        font-size: .48rem;
        color: #e5e5e5;
      }
      
      .no-notes-text {
        font-size: .14rem;
        color: #999;
        margin-top: .12rem;
      }
      
      .create-note-btn {
        margin-top: .16rem;
        // width: .6rem;
      }
    }
  }
}

.edit-content {
  padding: 0 .16rem;
}

.edit-actions {
  padding: 0 .6rem 0.1rem;
  display: flex;
  justify-content: space-between;
}

.loading {
  height: .6rem;
}
:deep(.van-button--normal) {
  height: .4rem;
  line-height: .4rem;
  padding: 0 .24rem;
}
:deep(.van-icon) {
  font-size: .24rem;
}

</style>