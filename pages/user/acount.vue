<template>
  <div class="promotion-task-page">
    <!-- 头部导航 -->
    <div class="nav-header">
      <NavBar title="">
        <img class="nav_left" src="~/assets/h5/icon_back_24_inwhite.svg" alt="" />
      </NavBar>
    </div>
    <!-- 活动时间 -->
    <div class="activity-badge">
      <span class="activity-badge-text">{{ activityTime }}</span>
    </div>
    <!-- 背景图 -->
    <div class="bg-image"></div>

    <!-- 内容区域 -->
    <div class="content">
      <!-- 任务描述卡片 -->
      <div class="task-desc-card">
        <p>被推广者每一笔<span class="highlight">出票金额</span>计入团队业绩中，推广者的团队业绩达到任务额度后，即可领取<span class="highlight">推广任务奖励</span>！</p>
      </div>

      <!-- 团队数据卡片 -->
      <div class="team-stats-card">
        <div class="team-stat">
          <div class="stat-label">团队人数</div>
          <div class="stat-value">{{ teamCount }}</div>
        </div>
        <div class="team-stat">
          <div class="stat-label">团队业绩(元)</div>
          <div class="stat-value">{{ teamAmount }}</div>
        </div>
      </div>

      <!-- 奖励说明标签 -->
      <div class="reward-section">
        <div class="reward-tag">奖励说明</div>
        
        <!-- 表头固定 -->
        <div class="table-header">
          <span>团队业绩</span>
          <span>奖励金额</span>
          <span>状态</span>
        </div>

        <!-- 表格内容滚动 -->
        <div class="table-scroll">
          <div class="table-row" v-for="(row, idx) in rewardList" :key="idx">
            <span>{{ row.indicator }}</span>
            <span>{{ row.value }}</span>
            <span>
              <span v-if="row.status === 1" class="status-claimed">已领取</span>
              <span v-else-if="row.status === 0 && row.type" class="status-claim-btn" @click="handleClaim(row)">领取</span>
              <span v-else class="status-empty">—</span>
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部分享按钮 -->
    <div class="share-btn-wrap">
      <div class="share-btn" @click="handleShare">分享</div>
    </div>

    <!-- 弹窗组件 -->
    <UserRedeemInputPopup
      v-model="showInputPopup"
      :amount="Number(currentRow?.value) || 0"
      :loading="claiming"
      :bank-info="bankForm"
      popup-title="领取奖励"
      label-text="奖励金额:"
      @submit="handleRedeemSubmit"
    />
    <UserRedeemSuccessPopup
      v-model="showSuccessPopup"
      :amount="Number(currentRow?.value) || 0"
      :bank-info="bankForm"
      @confirm="handleSuccessConfirm"
    />
     <van-dialog v-model:show="showFailPopup" :show-confirm-button="false" class="success-dialog-custom">
      <div class="success-popup-content">
        <div class="success-icon-wrap">
          <div class="title" style="color: #F9412D;">领取失败</div>
        </div>
        <div class="tip-text" style="margin-top: 0.16rem; color: #333;">{{ showFailReason }}</div>
        <div class="footer-btn" @click="showFailPopup = false">确定</div>
      </div>
    </van-dialog>
  </div>
</template>

<script lang="ts" setup>
import { showToast } from 'vant';
import useRequest from '~/composables/useRequest';
const showFailPopup = ref(false)
const showFailReason = ref('')
const showInputPopup = ref(false);
const showSuccessPopup = ref(false);
const claiming = ref(false);
const currentRow = ref<any>(null);
const activityTime = ref('活动时间: 3月15日 - 6月15日');
const router = useRouter();

const rewardList = ref<any[]>([]);
const teamCount = ref(0);
const teamAmount = ref('0.00');

const bankForm = reactive({
  name: '',
  cardNumber: '',
  subbranch: '',
});

// 获取推广数据
const fetchPromotion = async () => {
  try {
    const { result, status } = await useRequest.get('/java/user-rebate/get-promotion');
    if (status === 'success' && result) {
      // 活动时间
      if (result.startTime && result.endTime) {
        const start = result.startTime.substring(0, 10);
        const end = result.endTime.substring(0, 10);
        activityTime.value = `活动时间: ${start} - ${end}`;
      }
      // 奖励列表
      if (result.configs) {
        rewardList.value = result.configs;
      }
      // 团队数据
      teamCount.value = result.num ?? 0;
      teamAmount.value = result.sumPrice ?? '0.00';
    }
  } catch (error) {
    console.error('获取推广数据失败:', error);
  }
};

const handleClaim = async (row: any) => {
  currentRow.value = row;
  try {
    const { result, status } = await useRequest.get('/java/user-third-huifu/get-user-card');
    if (status === 'success' && result) {
      const card = Array.isArray(result) ? result[0] : result;
      if (card && card.cardNo) {
        bankForm.name = card.cardName || '';
        bankForm.cardNumber = card.cardNo || '';
        bankForm.subbranch = card.bankName || '';
        showInputPopup.value = true;
      } else {
        showToast('请先添加银行卡');
        router.push('/bank');
      }
    } else {
      showToast('请先添加银行卡');
      router.push('/bank');
    }
  } catch (e) {
    showToast('请先添加银行卡');
    router.push('/bank');
  }
};

const handleShare = () => {
  router.push('/user/promotionShare');
};

const handleRedeemSubmit = async (form: { name: string; cardNumber: string; subbranch: string }) => {
  claiming.value = true;
  try {
    const bankInfo = {
      name: form.name,
      cardNumber: form.cardNumber,
      subbranch: form.subbranch,
    };
    const res = await useRequest.post('/java/user-rebate/balance-pay', {
      amount: Number(currentRow.value?.value) || 0,
      bankInfo,
      type: 'promotion',
      indicator: currentRow.value?.indicator,
    });
    if (res?.result || res?.status === 'success' || res === true) {
      Object.assign(bankForm, form);
      
      showSuccessPopup.value = true;
    } else {
      showFailPopup.value = true;
      showFailReason.value = res?.errorMsg || '领取失败，请重试';

    }
    showInputPopup.value = false;
  } catch (error) {
    // showToast('领取失败，请重试');
  } finally {
    claiming.value = false;
  }
};

const handleSuccessConfirm = () => {
  fetchPromotion();
};

onMounted(() => {
  fetchPromotion();
});
</script>

<style lang="less" scoped>
.promotion-task-page {
  position: relative;
  min-height: 100vh;
  overflow-x: hidden;
  background: #FFC5B8;

  .nav-header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 10;
  }

  .nav_left {
    width: 0.24rem;
    height: 0.24rem;
  }

  :deep(.van-nav-bar) {
    background: transparent !important;
    .van-nav-bar__title {
      color: #fff !important;
      font-weight: 600;
      font-size: 0.2rem;
    }
  }

  .activity-badge {
    position: fixed;
    top: 28vw;
    left: 7.68vw;
    z-index: 11;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 0.24rem;
    padding: 0 0.08rem;
    font-size: 0.12rem;
    color: #DE2222;
    white-space: nowrap;
     padding: 0.15rem 0.16rem;
    background: url("https://file.okayscore.com/uicon/bg_time_btn@2x.png")
      no-repeat center / 100% 100%;
    font-size: 0.12rem;
    color: #DE2222;

    .activity-badge-text {
      transform: rotate(-2deg);
    }
  }

  .bg-image {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: url("https://file.okayscore.com/uicon/tuiguang2.png") no-repeat top center / 100% 100%;
    background-color: #FFC5B8;
    z-index: 0;
  }

  .content {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    height: 100vh;
    box-sizing: border-box;
    padding: 1.52rem 0.14rem 0.8rem 0.14rem;
    overflow: hidden;
  }

  .task-desc-card {
    flex-shrink: 0;
    background: linear-gradient(180deg, #FFFEF5 0%, #FFF9E6 100%);
    border-radius: 0.12rem;
    padding:  0.14rem 0.19rem;
    margin-bottom: 0.1rem;
    font-size: 0.14rem;
    color: #794E3E;
    line-height: 0.22rem;

    .highlight {
      color: #E65D31;
      font-weight: 500;
    }
  }

  .team-stats-card {
    flex-shrink: 0;
    display: flex;
    background: linear-gradient(to bottom, #FEF6C7 0%, #fff 100%);
    border-radius: 0.12rem;
    padding: 0.14rem 0.19rem;
    margin-bottom: 0.1rem;

    .team-stat {
      flex: 1;

      .stat-label {
        font-size: 0.13rem;
        color: #794E3E;
        margin-bottom: 0.06rem;
      }

      .stat-value {
        font-size: 0.22rem;
        font-weight: 700;
        color: #E65D31;
      }
    }
  }

  .share-btn-wrap {
    position: fixed;
    bottom: 0.2rem;
    left: 0;
    right: 0;
    z-index: 10;
    padding: 0.2rem 0.3rem 0;

    .share-btn {
      height: 0.5rem;
      width: 2rem;
      background: linear-gradient(135deg, #FE6857 100%, #FF3D28 100%);
      border-radius: 0.22rem;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.16rem;
      font-weight: 500;
      color: #fff;
      cursor: pointer;
      border-radius: 3.6rem;
      margin: 0 auto;

      &:active {
        opacity: 0.9;
      }
    }
  }

  .reward-section {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    background: #fff;
    border-radius: 0.16rem 0.16rem ;
    overflow: hidden;
    position: relative;

    .reward-tag {
      flex-shrink: 0;
      align-self: center;
      padding: 0.06rem 0.24rem;
      // margin: 0.12rem 0;
      background: url("https://file.okayscore.com/uicon/bg_zhongjiang_btn@2x.png") no-repeat center / 100% 100%;
      font-size: 0.14rem;
      color: #794E3E;
      white-space: nowrap;
      z-index: 1;
      margin-bottom: 0.2rem;
    }

    .table-header {
      flex-shrink: 0;
      display: flex;
      padding: 0.09rem 0;
      font-size: 0.13rem;
      color: #969696;
      font-weight: 500;
      background-color: #FAFAFA;
      // border-bottom: 1px solid #FAFAFA;

      span {
        flex: 1;
        text-align: center;
      }
    }

    .table-scroll {
      flex: 1;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;

      .table-row {
        display: flex;
        padding: 0.14rem 0;
        font-size: 0.13rem;
        border-bottom: 1px solid #F0F0F0;
        background-color: #fff;
        color: #363636;

        &:last-child {
          border-bottom: none;
        }

        span {
          flex: 1;
          text-align: center;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .status-claimed {
          color: #999;
          font-size: 0.12rem;
        }

        .status-claim-btn {
          flex: none;
          width: 0.6rem;
          height: 0.28rem;
          line-height: 0.28rem;
          text-align: center;
          background: linear-gradient(90deg, #FE6857 0%, #FF3D28 100%);
          color: #fff;
          border-radius: 0.08rem;
          font-size: 0.12rem;
          font-weight: 500;
        }

        .status-empty {
          color: #ccc;
        }
      }
    }
  }
}
.success-dialog-custom {
  width: 3rem !important;
  border-radius: 0.16rem !important;
  overflow: hidden;

  .success-popup-content {
    padding: 0.3rem 0.2rem 0.2rem;
    text-align: center;

    .success-icon-wrap {
      margin-bottom: 0.2rem;

      .title {
        font-size: 0.18rem;
        font-weight: 600;
        color: #333;
      }
    }

    .summary-box {
      // border: 1px dashed #F9412D;
      border-radius: 0.08rem;
      padding: 0.12rem;
      margin-bottom: 0.2rem;
      font-size: 0.15rem;
      color: #F9412D;
      font-weight: bold;

      .red-text {
        color: #F9412D;
        font-weight: bold;
      }
    }

    .info-list {
      text-align: left;
      border-bottom: 1px solid #f0f0f0;
      padding-bottom: 0.16rem;
      margin-bottom: 0.16rem;

      .info-row {
        margin-bottom: 0.08rem;
        font-size: 0.14rem;
        display: flex;

        .label {
          color: #333;
          flex-shrink: 0;
        }

        .value {
          color: #333;
          word-break: break-all;
        }
      }
    }

    .tip-text {
      font-size: 0.13rem;
      color: #999;
      margin-bottom: 0.24rem;
    }

    .footer-btn {
      color: #F9412D;
      font-size: 0.17rem;
      font-weight: 600;
      padding: 0.1rem 0;
      cursor: pointer;
    }
  }
}
</style>
