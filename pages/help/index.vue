<template>
 <div class="common_new_bg help">
  <NavBar :title="$t('帮助中心')">
    <img
      class="nav_left"
      src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
      alt=""
    />
  </NavBar>
  <!-- 帮助中心-->
    <div class="menu_section">
      <div
        class="list_item flex-x-between flex-y-center"
        v-for="(item, index) in helpMenuList"
        :key="index"
        @click="handleJump(item.url)"
      >
        <div class="flex-y-center">
          <img class="icon" :src="item.icon" alt="" />
          <div class="name">
            {{item.name}}
          </div>
        </div>
        <img
          class="left"
          src="https://img.pandascore.live/static/diamondsleft.png"
        />
      </div>
    </div>
 </div>
</template>
import { useI18n } from "vue-i18n";
import {helpList} from "@/composables/help";
<script setup lang="ts">
const router = useRouter();

const helpMenuList = ref(helpList);
const handleJump = (url:any) => {
  router.push(url);
}


onMounted(() => {
  // 组件初始化时加载数据
  
});
</script>
<style lang="less" scoped>
.help {
  min-height: 100vh;
  padding-bottom: 0.6rem;  
}

.list_item {  
  margin: 0 auto 20px;
  .name {
    margin-left: 12px;
  }
  
}
.menu_section {
    margin: 34px auto 0;
    width: 100%;
}

</style>
