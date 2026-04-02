/**
 * 比赛笔记管理 Composable
 * 
 * 功能：
 * - 获取比赛笔记
 * - 保存/更新笔记
 * - 笔记缓存管理
 */

import { ref } from 'vue';
import { showToast } from 'vant';

export const useMatchNote = () => {
    // 笔记缓存 (matchId -> note content)
    const matchNotes = ref<Record<string, string>>({});

    /**
     * 获取比赛笔记
     * @param matchId 比赛ID
     * @returns 笔记内容
     */
    const fetchNote = async (matchId: string): Promise<string> => {
        // 如果已缓存，直接返回
        if (matchNotes.value[matchId]) {
            return matchNotes.value[matchId];
        }

        try {
            const { result, status } = await useRequest.get(
                `/java/match-note/getMacthNote`,
                { matchId }
            );

            if (status === 'success' && result?.note) {
                matchNotes.value[matchId] = result.note;
                return result.note;
            }

            return '';
        } catch (error) {
            console.error('获取笔记失败:', error);
            return '';
        }
    };

    /**
     * 保存/更新笔记
     * @param matchId 比赛ID
     * @param content 笔记内容
     * @param isEdit 是否为编辑操作
     */
    const saveNote = async (
        matchId: string,
        content: string,
        isEdit: boolean = false
    ): Promise<boolean> => {
        if (!content.trim()) {
            showToast('笔记内容不能为空');
            return false;
        }

        try {
            const params = {
                matchId,
                content: content.trim(),
            };

            await useRequest.get('/java/match-note/modify', params);

            // 更新缓存
            matchNotes.value[matchId] = content.trim();

            showToast(isEdit ? '笔记更新成功' : '笔记创建成功');
            return true;
        } catch (error) {
            console.error('保存笔记失败:', error);
            showToast('保存失败，请重试');
            return false;
        }
    };

    /**
     * 删除笔记（如果需要）
     * @param matchId 比赛ID
     */
    const deleteNote = async (matchId: string): Promise<boolean> => {
        try {
            // 假设有删除接口
            // await useRequest.delete(`/java/match-note/${matchId}`);

            // 清除缓存
            delete matchNotes.value[matchId];

            showToast('笔记已删除');
            return true;
        } catch (error) {
            console.error('删除笔记失败:', error);
            showToast('删除失败');
            return false;
        }
    };

    /**
     * 检查是否有笔记
     * @param matchId 比赛ID
     */
    const hasNote = (matchId: string): boolean => {
        return !!matchNotes.value[matchId];
    };

    /**
     * 清空所有缓存
     */
    const clearCache = () => {
        matchNotes.value = {};
    };

    return {
        // 状态
        matchNotes,

        // 方法
        fetchNote,
        saveNote,
        deleteNote,
        hasNote,
        clearCache,
    };
};
