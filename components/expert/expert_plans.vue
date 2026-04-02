<template>
  <ExpertPlansList
    :plansList="plansList"
    :loading="fetchLoading"
    :finished="isEnd"
    :immediateCheck="false"
    @load="loadMore"
    @plan-click="handlePlanClick"
    :showBuyList="false"
    :enableMultiMatches="true"
  />
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import ExpertPlansList from "./ExpertPlansList.vue";

const plansList = ref<any[]>([]);
const fetchLoading = ref(true);
const isEnd = ref(false);
const pageIndex = ref(0);

// 点击方案跳转
const handlePlanClick = (expertPlanId: string | number) => {
  navigateTo(`/plan/${expertPlanId}`);
};

const getPlans = async () => {
  const { result, status } = await useRequest.get(
    "/java/tc_plan_match_expert/getPlans",
    {
      pageIndex: pageIndex.value,
      type: 4,
      gameId: 202,
    }
  );
  if (status === "success") {
    fetchLoading.value = false;
    
    // 检查result是否有效，并且是否包含records字段
    const hasNewData = result && Array.isArray(result.records) && result.records.length > 0;
    
    // 使用records数组作为实际数据
    const newData = hasNewData ? result.records : [];
    
    if (pageIndex.value === 0) {
      plansList.value = newData;
    } else if (hasNewData) {
      plansList.value = plansList.value.concat(newData);
    }
    
    const totalDataCount = plansList.value.length;
    const expectedTotal = result?.total || 0;
    
    if (!hasNewData || totalDataCount >= expectedTotal || newData.length < 10) {
      isEnd.value = true;
    }
  } else {
    // 确保请求失败时也停止加载
    fetchLoading.value = false;
  }
};

// 加载更多
const loadMore = () => {
  if (!isEnd.value && !fetchLoading.value) {
    pageIndex.value++;
    getPlans();
  }
};

// 初始加载 - 使用 onMounted 确保只在客户端执行一次
onMounted(() => {
  getPlans();
});
</script>