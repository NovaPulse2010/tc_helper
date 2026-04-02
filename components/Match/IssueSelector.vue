<template>
    <!-- 期数选择弹窗 -->
    <van-popup v-model:show="showIssuePopup" round>
      <!-- @scroll="handleIssueScroll" -->
      <div class="issue-popup">
        <!-- 1. 头部固定 -->
        <div class="issue-popup-header">选择期数</div>

        <!-- 2. 中间部分可滚动（设置固定高度） -->
        <div class="issue-scroll-container" ref="issueScrollContainer">
          <div class="issue-item-container">
            <div
              v-for="(issue, index) in issueLists"
              :key="index"
              class="issue-item"
              :class="{ active: tempSelectedIssue === (issue as any).issue }"
              :data-issue="(issue as any).issue"
              @click="tempSelectedIssue = (issue as any).issue"
            >
              <div class="issue-number">{{ (issue as any).issue }}</div>
            </div>
          </div>
        </div>

        <!-- 3. 底部固定 -->
        <div class="issue-popup-footer">
          <button class="issue-btn cancel" @click="closeIssuePopup">
            取消
          </button>
          <button class="issue-btn confirm" @click="confirmIssueSelection">
            确定
          </button>
        </div>
      </div>
    </van-popup>
</template>

<script lang="ts" setup>
import { ref,onMounted } from 'vue'
const dayjs = useDayjs();
const issueLists = ref([]);
const tempSelectedIssue = ref('');

// Props
const props = defineProps({
    showIssuePopup: {
        type: Boolean,
        default: false,
    },
    selectorType: {
        type: String, // 'date' | 'beidan' | '14chang'
        required: true,
        validator: (value: string) => ['date', 'beidan', '14chang', 'month'].includes(value),
    },
});
const showIssuePopup = ref(false);


onMounted(() => {
    showIssuePopup.value = props.showIssuePopup;
})
const closeIssuePopup = () => {
    showIssuePopup.value = false;
}


const getIssueList = async () => {
  try {
    const { result, status } = await useRequest.get(
      "/java/tc-issue/getZcIssue",
      {
        issueType: 3, // 2表示14场
      }
    );
    if (status === "success" && result && result.length > 0) {
      chang14IssueList.value = result;

      // 先筛选当前时间大于endTime的期数
      const currentTime = Date.now(); // 获取当前时间戳
      const validIssues = result.filter((item) => {
        // 假设endTime是时间戳，如果是字符串需要转换
        const endTime =
          typeof item.endTime === "string"
            ? new Date(item.endTime).getTime()
            : item.endTime;
        return endTime > currentTime;
      });

      if (validIssues.length > 0) {
        // 从有效期数中选择issue数值最小的
        const minIssue = validIssues.reduce((min, current) => {
          return parseInt(current.issue) < parseInt(min.issue) ? current : min;
        }, validIssues[0]);
        chang14Issue.value = minIssue.issue;
      } else {
        // 如果没有符合条件的期数，默认选择第一个
        chang14Issue.value = result[0].issue;
      }
    }
  } catch (error) {
    console.error("获取14场期数失败", error);
  }
}

</script>

<style lang="less" scoped>

</style>
