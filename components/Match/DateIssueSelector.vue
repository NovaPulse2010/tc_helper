<template>
  <!-- 选择器区域 - 可通过hideSelector控制显示 -->
  <div 
    v-if="!hideSelector"
    class="selector-area" 
    :class="{ 'scrolled': isScrolled }"
    :style="{top: `${offsetTop}rem`,backgroundPositionY: isScrolled ? `-${offsetTop}rem` : '0'}"
  >
    <!-- 左侧：显示选中值 -->
    <div class="selector-display" @click="openPopup">
      <span class="selector-current">{{ displayText }}</span>
    </div>
    
    <!-- 右侧：筛选图标 -->
    <div class="selector-icon flex-y-center" @click="openPopup">
      <img src="https://file.jiezuscores.com/icon/icon_shaixuan.svg" alt="">
    </div>
  </div>

  <!-- 选择弹窗 -->
  <van-popup v-model:show="showPopup" round>
    <div class="selector-popup">
      <!-- 1. 头部固定 -->
      <div class="selector-popup-header">{{ popupTitle }}</div>

      <!-- 2. 中间部分可滚动 -->
      <div class="selector-scroll-container" ref="scrollContainer">
        <div class="selector-item-container">
          <div
            v-for="(item, index) in itemList"
            :key="index"
            class="selector-item"
            :class="{ active: tempSelected === item.value }"
            @click="tempSelected = item.value"
          >
            <div class="selector-item-text">
              {{ item.label }}
            </div>
          </div>
        </div>
      </div>

      <!-- 3. 底部固定 -->
      <div class="selector-popup-footer">
        <button class="selector-btn cancel" @click="closePopup">
          取消
        </button>
        <button class="selector-btn confirm" @click="confirmSelection">
          确定
        </button>
      </div>
    </div>
  </van-popup>
</template>

<script lang="ts" setup>
import { ref, computed, watch, onMounted, onUnmounted } from "vue";

const dayjs = useDayjs();

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  selectorType: {
    type: String, // 'date' | 'beidan' | '14chang'
    required: true,
    validator: (value: string) => ['date', 'beidan', '14chang', 'month'].includes(value),
  },
  offsetTop: {
    type: Number,
    default: 1.28,
  },
  hideSelector: {
    type: Boolean,
    default: false,
  },
});

// Emits
const emit = defineEmits(['update:modelValue', 'confirm', 'reset']);

// 数据
const currentValue = ref<any>(""); // 当前选中的值
const itemList = ref<any[]>([]); // 选项列表
const showPopup = ref(false); // 弹窗显示状态
const tempSelected = ref<any>(""); // 弹窗中临时选中的值
const needReset = ref(false); // 是否需要显示重置按钮
const scrollContainer = ref(null);
const defaultValue = ref<any>(""); // 默认值（用于重置）

// 滚动相关状态
const isScrolled = ref(false); // 是否已滚动

// 计算属性
const popupTitle = computed(() => {
  if (props.selectorType === 'date') return '选择日期';
  if (props.selectorType === 'beidan') return '选择期数';
  if (props.selectorType === '14chang') return '选择期数';
  if (props.selectorType === 'month') return '选择月份';
  return '请选择';
});

const displayText = computed(() => {
  if (props.selectorType === 'date' && currentValue.value) {
    return dayjs.unix(currentValue.value).format('YYYY-MM-DD');
  }
  if (props.selectorType === 'month' && (currentValue.value !== "" && currentValue.value !== undefined)) {
    return dayjs().add(currentValue.value, 'month').format('YYYY-MM');
  }
  return currentValue.value || '请选择';
});

// 获取日期列表（3天）
const fetchDateList = () => {
  const dates = [];
  const today = dayjs();
  
  for (let i = 0; i < 3; i++) {
    const date = today.add(i, 'day');
    const timestamp = date.unix();
    dates.push({
      value: timestamp,
      label: date.format('YYYY-MM-DD'),
      isCurrent: i === 0,
    });
  }
  
  itemList.value = dates;
  
  // 默认选择今天
  if (!currentValue.value) {
    currentValue.value = dates[0].value;
    defaultValue.value = dates[0].value;
  }
};



// 获取月份列表（3个月）
const fetchMonthList = () => {
  const months = [];
  const today = dayjs();
  
  for (let i = 0; i < 3; i++) {
    const month = today.add(i, 'month');
    months.push({
      value: i,
      label: month.format('YYYY年MM月'),
      isCurrent: i === 0,
    });
  }
  
  itemList.value = months;
  
  // 默认选中当前月
  if (currentValue.value === "" || currentValue.value === undefined) {
    currentValue.value = 0;
    defaultValue.value = 0;
  }
};

// 获取期数列表
const fetchIssueList = async () => {
  try {
    const issueTypeMap = {
      'beidan': 2,
      '14chang': 3,
    };

    const { result, status } = await useRequest.get(
      "/java/tc-issue/getZcIssue",
      {
        issueType: issueTypeMap[props.selectorType],
      }
    );

    if (status === "success" && result && result.length > 0) {
      // 转换为统一格式
      itemList.value = result.map((item: any, index: number) => ({
        value: item.issue,
        label: item.issue,
        isCurrent: index === 0, // 第一个为当前期数
        rawData: item,
      }));
      
      // 根据不同类型选择默认期数
      if (props.selectorType === 'beidan') {
        selectDefaultBeidanIssue(result);
      } else if (props.selectorType === '14chang') {
        selectDefault14ChangIssue(result);
      }
      
      // 初始化完成后，通知父组件已选择默认期数
      if (currentValue.value) {
        emit('confirm', currentValue.value);
      }
    }
  } catch (error) {
    console.error(`获取${props.selectorType}期数失败`, error);
  }
};

// 选择北单默认期数
const selectDefaultBeidanIssue = (issues: any[]) => {
  const zeroValueIssues = issues.filter((item) => item.isOpenDraw === 0);

  if (zeroValueIssues.length > 1) {
    const minIssue = zeroValueIssues.reduce((min, current) => {
      return parseInt(current.issue) < parseInt(min.issue) ? current : min;
    }, zeroValueIssues[0]);
    currentValue.value = minIssue.issue;
    defaultValue.value = minIssue.issue;
  } else if (zeroValueIssues.length === 1) {
    currentValue.value = zeroValueIssues[0].issue;
    defaultValue.value = zeroValueIssues[0].issue;
  } else {
    currentValue.value = issues[0].issue;
    defaultValue.value = issues[0].issue;
  }
};

// 选择14场默认期数
const selectDefault14ChangIssue = (issues: any[]) => {
  // 筛选所有 isOpenDraw 为 0 的期数（未开奖的期数）
  const unopenedIssues = issues.filter((item) => item.isOpenDraw === 0);

  if (unopenedIssues.length > 0) {
    // 从未开奖的期数中找到 issue 值最小的
    const minIssue = unopenedIssues.reduce((min, current) => {
      return parseInt(current.issue) < parseInt(min.issue) ? current : min;
    }, unopenedIssues[0]);
    
    currentValue.value = minIssue.issue;
    defaultValue.value = minIssue.issue;
    console.log('[14场] 选择默认期数:', minIssue.issue, '(未开奖期数中最小值)');
  } else {
    // 如果没有未开奖的期数，则选择第一个
    currentValue.value = issues[0].issue;
    defaultValue.value = issues[0].issue;
    console.log('[14场] 无未开奖期数，选择第一个:', issues[0].issue);
  }
};

// 打开弹窗
const openPopup = () => {
  tempSelected.value = currentValue.value;
  showPopup.value = true;
};

// 关闭弹窗
const closePopup = () => {
  showPopup.value = false;
};

// 确定选择
const confirmSelection = () => {
  if (tempSelected.value !== currentValue.value) {
    needReset.value = true;
  }
  currentValue.value = tempSelected.value;
  showPopup.value = false;
  
  // 通知父组件
  emit('confirm', currentValue.value);
};



// 滚动事件处理
const handleScroll = () => {
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop;
  // 根据offsetTop动态计算触发阈值
  const threshold = (props.offsetTop-0.5) * 100; // 转换为像素
  isScrolled.value = scrollTop > threshold;
  console.log("isScrolled.value", isScrolled.value);
};

// 组件挂载时添加滚动监听
onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true });
});

// 组件卸载时移除滚动监听
onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});

// 初始化数据
const initData = () => {
  if (props.selectorType === 'date') {
    fetchDateList();
  } else if (props.selectorType === 'month') {
    fetchMonthList();
  } else {
    fetchIssueList();
  }
};

// 监听类型变化
watch(() => props.selectorType, () => {
  initData();
}, { immediate: true });

// 暴露方法和属性给父组件
defineExpose({
  currentValue,
  openPopup, // 暴露openPopup方法
});
</script>

<style lang="less" scoped>
/* 选择器区域样式 */
.selector-area {
  // height: 0.4rem;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 96;
  background-color: transparent;
  // border-bottom: 1px solid #eee;
  padding: 0 0.12rem;
  font-size: 0.14rem;
  color: #333;
  justify-content: space-between;
  transition: background-color 0.3s ease;
  height: 0.41rem;
  .flex(row, end, center)
}

.selector-area.scrolled {
  background: #F5F5F8 url("https://file.jiezuscores.com/web/bg_bisa_bar.png") no-repeat;
  background-size: 100% 3.45rem; /* 与页面背景尺寸一致 */
  /* background-position-y 由 :style 动态设置 */
  min-height: 0.41rem;
  transition: all 0.3s ease;
}

.selector-display {
  padding: 0.08rem 0;
  
  .selector-label {
    font-size: 0.12rem;
    color: #8f8f8f;
  }
  
  .selector-current {
    font-size: 0.14rem;
    color: var(--text-secondary);
    font-weight: 500;
  }
}

.selector-icon {
  width: 0.24rem;
  height: 0.24rem;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  
  img {
    width: 100%;
    height: 100%;
  }
}

.selector-reset-btn {
  padding: 0.04rem 0.1rem;
  font-size: 0.12rem;
  color: #1c69ff;
  border-radius: 0.04rem;
  cursor: pointer;
  margin-left: 0.08rem;
}

/* 弹窗样式 */
.selector-popup {
  display: flex;
  flex-direction: column;
  width: 2.4rem;
  height: 3rem;
  background: white;

  .selector-popup-header {
    padding: 0.16rem;
    text-align: center;
    font-size: 0.16rem;
    font-weight: 500;
    border-bottom: 1px solid #eee;
  }

  .selector-scroll-container {
    flex: 1;
    overflow-y: auto;
    padding: 0.1rem 0;
  }

  .selector-item {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 0.44rem;
    margin: 0.04rem 0;
    padding: 0.08rem 0.16rem;
    font-size: 0.16rem;
    color: #333;
    cursor: pointer;
    transition: background-color 0.2s;

    &:active {
      background-color: #f0f0f0;
    }
  }

  .selector-item.active {
    background-color: #f8f8f8;
    color: #585858;
  }

  .selector-item-text {
    font-size: 0.14rem;
    display: flex;
    align-items: center;
    gap: 0.08rem;
  }

  .current-tag {
    font-size: 0.12rem;
    color: #1c69ff;
    padding: 0.02rem 0.06rem;
    background: #e8f3ff;
    border-radius: 0.02rem;
  }

  .selector-popup-footer {
    padding: 0.1rem 0;
    display: flex;
    border-top: 1px solid #eee;
  }

  .selector-btn {
    flex: 1;
    font-size: 0.14rem;
    padding: 0.1rem;
    border: none;
    background: none;
    cursor: pointer;
    transition: all 0.2s;

    &:active {
      opacity: 0.7;
    }
  }

  .selector-btn.cancel {
    margin-right: 0.1rem;
    color: #666;
  }

  .selector-btn.confirm {
    color: #1c69ff;
    font-weight: 500;
  }
}
</style>
