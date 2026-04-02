<template>
  <div class="header">
    <NavBar title="神单" >
      <img class="nav_left" src="https://file.okayscore.com/icon/qietu_back.png" alt="">
    </NavBar>
    <!-- 顶部 banner -->
      <van-sticky z-index="98" :offset-top="46">
        <div class="ticket-banner">
          <img 
            src="https://file.okayscore.com/icon/UI_home_list_ad01.png" 
            alt="冰火之歌" 
            class="banner-img"
          >
        </div>
    </van-sticky>
  
  </div>

  <!-- 功能按钮区域 - 替换标签栏 -->
  <div class="tabs-container">
    <div class="function-buttons">
      <div class="tab-title tab-title-L" @click="handleMyTickets">
        <p>我的发单</p>
        <div class="tab-icon">
          <img src="https://file.okayscore.com/icon/UI_home_list_btnicon1.png" alt=""></img>
        </div>
      </div>
      <div class="tab-title tab-title-R" @click="handlePurchasedTickets">
        <p>已购神单</p>
        <div class="tab-icon">
          <img src="https://file.okayscore.com/icon/UI_home_list_btnicon3-12.png" alt=""></img>
        </div>
      </div>
    </div>
  </div>
  
  <!-- 内容区域 - 直接显示所有神单 -->
  <div class="content-container">
    <TicketTabContent 
      tabId="allTickets" 
      @navigate="navigateToDetail" 
    />
  </div>

  <!-- 底部发单按钮 -->
  <div class="submit-btn-container">
    <div class="submit-btn" @click="handleCreateTicket">
      <img src="https://file.okayscore.com/icon/UI_home_list_btnicon3.png" alt="">
      <p>我要发单</p>
    </div>
  </div>
</template>

<script lang="ts" setup>
import NavBar from '@/components/NavBar.vue';
import TicketTabContent from '@/components/TicketTabContent.vue';

const router = useRouter()

// 导航到详情页
const navigateToDetail = (ticket: any) => {
  router.push({ path: `/tactical-board/${ticket.id}`, query: { from: 'civilian-picks' } });
}

// 我的发单点击事件
const handleMyTickets = () => {
  // 跳转到我的神单列表页面
  router.push({ path: '/civilian-picks/myOrders' });
}

// 已购神单点击事件
const handlePurchasedTickets = () => {
  showToast("敬请期待");
}

// 发单按钮点击事件
const handleCreateTicket = () => {
 router.push({ path: '/tactical-board' });
}
</script>

<style scoped lang="less">
.header {
  background: #3e7fff;
}
/* 标签容器样式 */
.tabs-container {
  background-color: #f4f4f4;
  padding: 0.1rem;
}

.function-buttons {
  display: flex;
  gap: 0.1rem;
  justify-content: center;
}

.tab-title {
  display: flex;
  justify-content: space-between;
  width: 1.6rem;
  height: .48rem;
  padding: 0 0.12rem;
  border-radius: .034rem;
  cursor: pointer;
  p {
    font-size: .2rem;
    padding-top: .04rem;
    font-weight: normal;
  }
  &-L {
    background: #ffefd8;
    p {
      color: #b87036;
    }
  }
  &-R {
    background: #e6e6fe;
    p {
      color: #656abe;
    }
  }
  
  .tab-icon {
    height: .48rem;
    display: flex;
    align-items: center;
    img {
      width: .4rem;
      height: .4rem;
      vertical-align: middle;
    }
  }
}

/* 顶部 banner */
.ticket-banner {
  position: relative;
  width: 100%;
  padding: 0 .1rem .16rem;
  overflow: hidden;
  background-color: #3e7fff;
}

.banner-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 内容区域容器 */
// .content-container {
//   background-color: #f4f4f4;
// }

/* 底部发单按钮 */
.submit-btn-container {
  padding: .16rem;
  background-color: white;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
  z-index: 2;
  .submit-btn {
    width: 100%;
    height: .5rem;
    font-size: .16rem;
    background-color: #f06c2c;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    color: #fff;
    img{
      width: .3rem;
      height: .3rem;
      vertical-align: middle;
    }
  }
}
:deep(.van-nav-bar) {
  background: #3e7fff;
}
:deep(.van-nav-bar__title) {
  color: #fff;
  font-size: .16rem;
}
:deep(.van-cell__title) {
  display: flex;
  justify-content: space-between;
}
:deep(.van-cell-group) {
  &.van-cell-group--inset{
    margin: 0 .1rem .1rem;
  }
}
:deep(.van-cell) {
  &::after {
    border: 0;
  }
}

</style>