<template>
  <div class="cashback-page">
    <!-- 头部导航 -->
    <div class="nav-header">
      <NavBar title="">
        <img
          class="nav_left"
          src="~/assets/h5/icon_back_24_inwhite.svg"
          alt=""
        />
      </NavBar>
    </div>
    <!-- 活动时间：基于视口定位 -->
    <div class="activity-badge">
      <span class="activity-badge-text">{{ summary.activityTime }}</span>
    </div>
    <!-- 背景图 -->
    <img
      class="bg-image"
      src="https://file.okayscore.com/uicon/fanli2.png"
      alt="background"
    />

    <!-- 内容区域 -->
    <div class="content">
      <!-- 每日返利汇总卡片 -->
      <div class="daily-card">
        <div class="daily-col">
          <div class="daily-item">
            <span class="label">昨日下单金额(元)</span>
            <span class="value">{{ summary.yesterdayAmount }}</span>
          </div>
          <!-- <div class="daily-item">
            <span class="label">今日下单金额(元)</span>
            <span class="value">{{ summary.todayAmount }}</span>
          </div> -->
        </div>
        <div class="daily-col">
          <div class="daily-item">
            <span class="label">昨日返利(元)</span>
            <span class="value">{{ summary.yesterdayRebate }}</span>
          </div>
          <!-- <div class="daily-item">
            <span class="label">今日返利(元)</span>
            <span class="value">{{ summary.todayRebate }}</span>
          </div> -->
        </div>
      </div>

      <!-- 返利说明 + 累计返利 统一卡片 -->
      <div class="explain-claim-box">
        <div class="explain-card">返利说明: 下单返利 = 下单金额 * {{ summary.rebateDesc }}%</div>
        <div class="claim-card">
        <div class="claim-left">
          <div class="claim-label">历史总返利(元)</div>
          <div class="claim-value">{{ summary.totalRebate }}</div>
        </div>
        <div class="claim-middle">
          <div class="claim-label">可领取返利(元)</div>
          <div class="claim-value">{{ summary.claimable }}</div>
        </div>
        <div class="claim-btn" v-if="summary.claimable > 0"  @click="handleClaim">领取返利</div>
        </div>
      </div>

      <!-- 标签切换 + 表格（固定区） -->
      <div class="content-fixed">
        <div class="tab-bar">
          <div
            :class="['tab-item', { active: activeTab === 'stats' }]"
            @click="activeTab = 'stats'"
          >
            <img
              v-if="activeTab !== 'stats'"
              class="tab-bg-img"
              src="https://file.okayscore.com/uicon/qiehuan2.png"
              alt=""
            />
            <span class="tab-text">返利统计</span>
            <img
              v-if="activeTab === 'stats'"
              class="tab-underline"
              src="https://file.okayscore.com/uicon/uimg-01.png"
              alt=""
            />
          </div>
          <div
            :class="['tab-item', { active: activeTab === 'record' }]"
            @click="activeTab = 'record'"
          >
            <img
              v-if="activeTab !== 'record'"
              class="tab-bg-img"
              src="https://file.okayscore.com/uicon/btn_qiehuanfanli@2x.png"
              alt=""
            />
            <span class="tab-text">领取记录</span>
            <img
              v-if="activeTab === 'record'"
              class="tab-underline"
              src="https://file.okayscore.com/uicon/uimg-01.png"
              alt=""
            />
          </div>
        </div>

        <!-- 固定表头 -->
        <div v-if="activeTab === 'stats' && statsList.length" class="table-header">
          <span>下单日期</span>
          <span>当日下单金额</span>
          <span>当日返利</span>
        </div>
        <div v-else-if="activeTab === 'record' && claimRecordList.length" class="table-header">
          <span>领取日期</span>
          <span>领取返利</span>
          <span>状态</span>
        </div>

        <!-- 返利统计列表 / 领取记录（仅此处滚动） -->
        <div class="content-scroll">
      <div v-if="activeTab === 'stats'" class="stats-table">
        <template v-if="statsList.length">
          <div class="table-row" v-for="(row, idx) in statsList" :key="idx">
            <span>{{ row.cdt?.substring(0, 10) }}</span>
            <span>{{ row.placeOrderAmount }}</span>
            <span>{{ row.rebateAmount }}</span>
          </div>
        </template>
        <div v-else class="empty-state">
          <img src="https://file.okayscore.com/uicon/kong_jilufanli@2x.png" alt="" />
          <span>暂无返利统计</span>
        </div>
      </div>

      <!-- 领取记录 -->
      <div v-else class="record-list">
        <template v-if="claimRecordList.length">
          <div class="table-row" v-for="(item, idx) in claimRecordList" :key="idx">
            <span>{{ item?.cdt?.substring(0, 10) }}</span>
            <span>{{ item.amount }}</span>
            <span class="state">已领取</span>
          </div>
        </template>
        <div v-else class="empty-state">
          <img src="https://file.okayscore.com/uicon/kong_jilufanli@2x.png" alt="" />
          <span>暂无领取记录</span>
        </div>
      </div>
        </div>
      </div>
    </div>
    <!-- 领取返利弹窗 -->
    <UserRedeemInputPopup
      v-model="showRedeemPopup"
      :amount="claimableAmount"
      :loading="redeeming"
      :bank-info="bankForm"
      @submit="handleRedeemSubmit"
      popup-title="领取返利"
      labelText="可领取返利金额"
    />

    <!-- 领取成功弹窗 -->
    <UserRedeemSuccessPopup
      v-model="showSuccessPopup"
      :amount="claimableAmount"
      :bank-info="bankForm"
      @confirm="handleSuccessConfirm"
    />
    <!-- 领取失败弹窗发 -->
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
import UserRedeemInputPopup from '~/components/User/RedeemInputPopup.vue';
import UserRedeemSuccessPopup from '~/components/User/RedeemSuccessPopup.vue';

const activeTab = ref<'stats' | 'record'>('stats');
// 领取失败

const showFailPopup = ref(false);
const showFailReason = ref('');

// 接口数据
const promotionData = ref<any>(null);
const statsList = ref<any[]>([]);
const claimRecordList = ref<any[]>([]);

// 弹窗状态
const showRedeemPopup = ref(false);
const showSuccessPopup = ref(false);
const redeeming = ref(false);
const claimableAmount = ref(0);

const bankForm = reactive({
  name: '',
  cardNumber: '',
  subbranch: '',
});

// 汇总数据
const summary = reactive({
  yesterdayAmount: '0.00',
  todayAmount: '0.00',
  yesterdayRebate: '0.00',
  todayRebate: '0.00',
  totalRebate: '0.00',
  claimable: 0,
  rebateDesc: '',
  activityTime: '活动时间: 3月15日 - 6月15日',
});

// 获取返利数据
const fetchPromotion = async () => {
  try {
    const { result, status } = await useRequest.get('/java/user-rebate/statistics');
    if (status === 'success' && result) {
      promotionData.value = result;
      // 汇总数据
      summary.yesterdayAmount = result.yesterdayOrderAmount ?? '0.00';
      summary.todayAmount = result.todayOrderAmount ?? '0.00';
      summary.yesterdayRebate = result.yesterdayRebateAmount ?? '0.00';
      summary.todayRebate = result.todayRebateAmount ?? '0.00';
      summary.totalRebate = result.totalHistoryAmount ?? '0.00';
      summary.rebateDesc = result.value || '';
      summary.claimable = Number(result.getAmount) > 0 ? Number(result.getAmount) : 0;

      // 活动时间
      if (result.startTime && result.endTime) {
        const start = result.startTime.substring(0, 10);
        const end = result.endTime.substring(0, 10);
        summary.activityTime = `活动时间: ${start} - ${end}`;
      }

      claimableAmount.value = Number(result.getAmount) > 0 ? Number(result.getAmount) : 0;

      // 返利统计列表
      if (result.userRebateStatistics) {
        statsList.value = result.userRebateStatistics;
      }
      // 领取记录列表
      if (result.userBalancePays) {
        claimRecordList.value = result.userBalancePays;
      }
    }
  } catch (error) {
    console.error('获取返利数据失败:', error);
  }
};

const router = useRouter();

const handleClaim = async () => {
  if (claimableAmount.value <= 0) {
    showToast('暂无可领取返利');
    return;
  }

  try {
    const { result, status } = await useRequest.get('/java/user-third-huifu/get-user-card');
    if (status === 'success' && result) {
      const card =   result;
      if (card && card.cardNo) {
        // 有银行卡，赋值到 bankForm
        bankForm.name = card.cardName || '';
        bankForm.cardNumber = card.cardNo || '';
        bankForm.subbranch = card.bankName || '';
        showRedeemPopup.value = true;
      } else {
        // showToast('请先添加银行卡');
        router.push('/bank');
      }
    } else {
      // showToast('请先添加银行卡');
      router.push('/bank');
    }
  } catch (e) {
    // showToast('请先添加银行卡');
    router.push('/bank');
  }
};

const handleRedeemSubmit = async (form: { name: string; cardNumber: string; subbranch: string }) => {
  redeeming.value = true;
  try {
    const res = await useRequest.post('/java/user-rebate/balance-pay', {
      amount: claimableAmount.value,
      bankInfo: {
        name: form.name,
        cardNumber: form.cardNumber,
        subbranch: form.subbranch,
      },
      type: 'payment',
    });
    // 接口返回 result: 1 或 status: true 都算成功
    if (res?.result || res?.status === 'success' || res === true) {
      Object.assign(bankForm, form);
     
      showSuccessPopup.value = true;
    } else {
      showFailPopup.value = true;
      showFailReason.value = res?.errorMsg || '领取失败，请重试';
      // showToast(res?.errorMsg || '领取失败');
    }
     showRedeemPopup.value = false;
  } catch (error) {
    showToast('领取失败，请重试');
  } finally {
    redeeming.value = false;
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
.cashback-page {
  position: relative;
  min-height: 100vh;
  overflow-x: hidden;
  background:  #FFC5B8;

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

  .bg-image {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
    z-index: 0;
    pointer-events: none;
  }

  .content {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    height: 100vh;
    box-sizing: border-box;
    padding: 1.52rem 0.14rem 0.4rem 0.2rem;
    overflow: hidden;
  }

  .content-fixed {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }

  .content-scroll {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    display: flex;
    flex-direction: column;
    background: #FFFBF8;
    border-radius: 0 0 0.16rem 0.16rem;
  }

  .activity-badge {
    position: fixed;
    top: 28.27vw;
    left: 5.6vw;
    z-index: 11;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 0.24rem;
    padding: 0.15rem 0.16rem;
    background: url("https://file.okayscore.com/uicon/bg_time_btn@2x.png")
      no-repeat center / 100% 100%;
    font-size: 0.12rem;
    color: #DE2222;
    white-space: nowrap;

    .activity-badge-text {
      transform: rotate(-2deg);
    }
  }

  .daily-card {
    flex-shrink: 0;
    display: flex;
    gap: 0.32rem;
    background: linear-gradient(180deg, #ffffff 0%, #FFF6D5 100%);
    border-radius: 0.1rem;
    padding: 0.12rem;
    margin-bottom: 0.1rem;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);

    .daily-col {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.05rem;
    }
    .daily-item {
      display: flex;
      flex-wrap: nowrap;
      align-items: center;
      gap: 0.12rem;
      min-width: 0;

      .label {
        flex: 1 1 0;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 0.11rem;
        color: #794E3E;
        font-weight: 400;
      }
      .value {
        flex: 0 0 auto;
        white-space: nowrap;
        font-size: 0.14rem;
        font-weight: 500;
        color: #E65D31;
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
    }
  }

  .explain-claim-box {
    flex-shrink: 0;
    background: linear-gradient(180deg, #FEF6C7 0%, #FFFFFF 100%);
    border-radius: 0.16rem;
    padding: 0.16rem 0.06rem 0.06rem 0.06rem;
    margin-bottom: 0.12rem;
    overflow: hidden;
  }

  .explain-card {
    font-size: 0.12rem;
    color: #794E3E;
    padding-bottom: 0.12rem;
  }

  .claim-card {
    display: flex;
    align-items: flex-end;
    background: linear-gradient(135deg, #FF8630 0%, #FF3039 100%);
    border-radius: 0.1rem;
    padding: 0.17rem 0.12rem;

    .claim-left,
    .claim-middle {
      flex: 1;
      .claim-label {
        font-size: 0.13rem;
        color: rgba(255, 255, 255, 0.9);
        margin-bottom: 0.04rem;
      }
      .claim-value {
        font-size: 0.22rem;
        font-weight: 700;
        color: #fff;
      }
    }
    .claim-btn {
      padding: 0.05rem 0.08rem;
      background: #fff;
      border-radius: 0.08rem;
      font-size: 0.12rem;
      color: #FE595C;
      font-weight: 500;
      white-space: nowrap;
    }
  }

  .tab-bar {
    // flex-shrink: 0;
    display: flex;
    border-radius: 0.16rem 0.16rem 0 0;
    overflow: hidden;
    background: #fff;
    .tab-item {
      flex: 1;
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 0.55rem;
      background: #fff;
      cursor: pointer;

      .tab-bg-img {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        object-fit: fill;
        z-index: 0;
      }
      .tab-text {
        position: relative;
        z-index: 1;
        font-size: 0.16rem;
        color: #794E3E;
        font-weight: 500;
      }
      .tab-underline {
        position: relative;
        z-index: 1;
        width: 0.16rem;
        height: auto;
        margin-top: 0.06rem;
      }
      &.active {
        .tab-text {
          font-weight: 700;
          margin-top: 0;
        }
      }
      &:not(.active) {
        .tab-text {
          margin-top: -0.1rem;
        }
      }
    }
  }

  // 固定表头样式（在滚动区域外）
  .table-header {
    display: flex;
    padding: 0.12rem 0;
    font-size: 0.13rem;
    border-bottom: 1px solid #F0F0F0;
    color: #969696;
    font-weight: 500;
    background-color: #FAFAFA;
    flex-shrink: 0;
    span {
      flex: 1;
      text-align: center;
    }
  }

  .stats-table,.record-list {
    flex: 1;
    min-height: 100%;
    background: #FFFBF8;
    border-radius: 0 0 0.16rem 0.16rem;
    // padding: 0.16rem;
    // box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);

    .table-header,
    .table-row {
      display: flex;
      padding: 0.12rem 0;
      font-size: 0.13rem;
      border-bottom: 1px solid #F0F0F0;
      background-color: #fff;
      color: #363636;
      .state{
        color:#969696 ;
      }
    }
    .table-header {
      color: #969696;
      font-weight: 500;
      background-color: #FAFAFA;
    }
    .table-row:last-child {
      border-bottom: none;
    }
    span {
      flex: 1;
      text-align: center;
    }
  }

  .record-list {
    // 样式已与 .stats-table 合并
  }

  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 0.6rem 0;
    background: #fff;
    img {
      width: 1.2rem;
      height: auto;
      margin-bottom: 0.12rem;
    }
    span {
      font-size: 0.13rem;
      color: #999;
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
