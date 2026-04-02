<template>
  <div class="empty-state">
    <div class="empty-state-content">
      <!-- 插槽：自定义图标 -->
      <div class="empty-icon">
        <slot name="icon">
          <!-- 默认图标：用户上传的设计图样式 -->
         <img src="https://file.jiezubifen.com/model/empty_model.png" alt="">
        </slot>
      </div>

      <!-- 插槽：自定义描述文本 -->
      <div class="empty-description">
        <slot name="description">
          <p>{{ description }}</p>
        </slot>
      </div>

      <!-- 插槽：自定义操作按钮或额外内容 -->
      <div v-if="$slots.action" class="empty-action">
        <slot name="action"></slot>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  description?: string;
  iconSize?: string;
}

const props = withDefaults(defineProps<Props>(), {
  description: "暂无数据",
  iconSize: "1.2rem",
});
</script>

<style lang="less" scoped>
.empty-state {
  width: 100%;
  min-height: 4rem;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.32rem 0;
}

.empty-state-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.2rem;
}

.empty-icon {
  width: v-bind(iconSize);
  height: v-bind(iconSize);
  display: flex;
  align-items: center;
  justify-content: center;
  
  svg {
    width: 100%;
    height: 100%;
    display: block;
  }
}

.empty-description {
  text-align: center;
  color: #787878;
  font-size: 0.16rem;
  line-height: 1.5;
  
  p {
    margin: 0;
    padding: 0;
  }
}

.empty-action {
  margin-top: 0.12rem;
}
</style>
