<template>
  <div class="expert flex-col">
    <!-- <div class="middle">
      <ExpertSection variant="expert" />
    </div> -->
    <ExpertPlans />
  </div>
  <Footer />
</template>

<script lang="ts" setup>
import ExpertPlans from '~/components/expert/expert_plans.vue'
import ExpertSection from '~/components/expert/ExpertSection.vue'
</script>

<style lang="less" scoped>
.expert {
  width: 100%;
  min-height: 100vh;
  padding-bottom: 0.6rem;
  position: relative;
  z-index: 1;
  background: linear-gradient( 180deg, #FFF3F3 0%, #FAFAFA 100%);
  padding-top:0.16rem
}

.middle {
  padding: 0.15rem 0.15rem 0;
  position: relative;
  z-index: 9;
  background: transparent;
  border-radius: @radius-sm @radius-sm 0 0;
}
</style>
