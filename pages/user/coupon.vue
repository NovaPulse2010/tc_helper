<template>
  <!-- 顶部导航栏 -->
  <!-- <NavBar title="我的优惠券">
    <img
      class="nav_left"
      src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
      alt=""
    />
  </NavBar> -->

  <div class="coupon-page">
    <div class="e_navbar">
      <img
        src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
        alt=""
        @click="onClickLeft"
      />
      <span class="">我的优惠券</span>
    </div>
    <!-- 标签栏 -->
    <div class="tab-bar">
      <div
        v-for="(tab, index) in tabs"
        :key="index"
        :class="['tab-item', { active: currentTab === index }]"
        @click="currentTab = index"
      >
        <span>{{ tab.name }}({{ tab.count }})</span>
        <!-- <div v-if="index === 1" class="arrow-down"></div> -->
      </div>
    </div>

    <!-- 优惠券列表 -->
    <div class="coupon-list">
      <div v-if="currentTab === 0" class="coupon-item available">
        <div class="coupon-left">
          <div class="discount">3折券</div>
          <div class="tag">无门槛</div>
        </div>
        <div class="coupon-right">
          <div class="coupon-info">
            <div class="coupon-name">大V号专家方案优惠券</div>
            <div class="coupon-desc">有效期至2025-11-25</div>
          </div>
          <button class="use-btn">立即使用</button>
        </div>
      </div>
      <div v-if="currentTab === 0" class="coupon-item available">
        <div class="coupon-left">
          <div class="discount">5折券</div>
          <div class="tag">无门槛</div>
        </div>
        <div class="coupon-right">
          <div class="coupon-info">
            <div class="coupon-name">大V号专家方案优惠券</div>
            <div class="coupon-desc">有效期至2025-11-25</div>
          </div>
          <button class="use-btn">立即使用</button>
        </div>
      </div>
      <div v-if="currentTab === 2" class="coupon-item expired">
        <div class="coupon-left">
          <div class="discount">7折券</div>
          <div class="tag">无门槛</div>
        </div>
        <div class="coupon-right">
          <div class="coupon-info">
            <div class="coupon-name">大V号专家方案优惠券</div>
            <div class="coupon-desc">有效期至2025-11-25</div>
          </div>
          <!-- <div class="status">已过期</div> -->
          <img
            class="status"
            src="https://file.okayscore.com/icon/UI_mine_coupon_icon1.png"
            alt=""
          />
        </div>
      </div>
      <div v-if="currentTab === 1" class="coupon-item used">
        <div class="coupon-left">
          <div class="discount">7折券</div>
          <div class="tag">无门槛</div>
        </div>
        <div class="coupon-right">
          <div class="coupon-info">
            <div class="coupon-name">大V号专家方案优惠券</div>
            <div class="coupon-desc">有效期至2025-11-25</div>
          </div>
          <!-- <div class="status">已使用</div> -->
          <img
            class="status"
            src="https://file.okayscore.com/icon/UI_mine_coupon_icon1.png"
            alt=""
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const router = useRouter();

// 标签页数据
const tabs = ref([
  { name: "可用", count: 1 },
  { name: "已使用", count: 0 },
  { name: "已过期", count: 1 },
]);
const currentTab = ref(0);

// 返回上一页
const onClickLeft = () => {
  router.back();
};
</script>

<style lang="less" scoped>
.coupon-page {
  min-height: calc(100vh - 0.44rem);
  background-color: #f4f4f4;
}
.e_navbar {
  display: flex;
  // 背景从上至下渐变
  background: linear-gradient(180deg, #9fbfff 0%, #b4ccfd 70%, #c7d8fa 100%);
  align-items: center;
  padding: 0.1rem 0.14rem 0 0;
  img {
    width: 0.35rem;
    height: 0.36rem;
  }

  span {
    flex: 1;
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    text-align: center;
  }
}
.tab-bar {
  display: flex;
  background-color: #c7d8fa;
  // padding: 0.1rem 0;

  .tab-item {
    flex: 1;
    text-align: center;
    padding: 0.1rem 0;
    position: relative;

    &.active {
      color: #409eff;
    }

    .arrow-down {
      position: absolute;
      bottom: -6px;
      left: 50%;
      transform: translateX(-50%);
      width: 0;
      height: 0;
      border-left: 6px solid transparent;
      border-right: 6px solid transparent;
      border-top: 6px solid #409eff;
    }
  }
}

.coupon-list {
  padding: 10px;
}

.coupon-item {
  display: flex;
  background-color: #fff;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 10px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

  .coupon-left {
    width: 1rem;
    height: 1rem;
    background: url("https://file.okayscore.com/icon/UI_mine_coupon_bg1.png")
      no-repeat center center;
    background-size: 100% 100%;
    color: #fff;
    padding: 0.12rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;

    .discount {
      font-size: 0.24rem;
      font-weight: bold;
    }

    .tag {
      font-size: 0.12rem;
      background-color: rgba(255, 255, 255, 0.3);
      padding: 0.01rem;
      border-radius: 4px;
      // margin-top: 4px;
    }
  }

  .coupon-right {
    flex: 1;
    padding: 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    .coupon-info {
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .use-btn {
      background-color: #3a7dff;
      color: #fff;
      padding: 0.04rem 0.12rem;
      border-radius: 25px;
      font-size: 0.12rem;
    }
    .coupon-name {
      font-size: 0.16rem;
      font-weight: 500;
    }

    .coupon-desc {
      font-size: 12px;
      color: #999;
      margin-top: 4px;
    }

    .status {
      width: 0.72rem;
      height: 0.32rem;
    }
  }
}

// 不同状态优惠券样式
// .coupon-item.available .coupon-left {
//   background: linear-gradient(90deg, #409eff, #66b1ff);
// }

// .coupon-item.expired .coupon-left {
//   background: linear-gradient(90deg, #ccc, #eee);
// }

// .coupon-item.used .coupon-left {
//   background: linear-gradient(90deg, #ccc, #eee);
// }

.coupon-item.expired,
.coupon-item.used {
  opacity: 0.7;
}
</style>
