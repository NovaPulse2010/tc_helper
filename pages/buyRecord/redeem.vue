<template>
  <div class="user-redemption-page">
    <!-- 顶部渐变背景 -->
    <div class="top-gradient-bg">
      <NavBar title="用户兑奖">
        <img class="nav_left" src="~/assets/h5/icon_back_24_inwhite.svg" alt="" />
      </NavBar>
      <!-- 主统计卡片 -->
      <div class="summary-card">
        <div class="main-amount">
          <div class="value">{{ formatMoney(summary.totalAmount) }}</div>
          <div class="label">实得金额(元)</div>
        </div>

        <div class="stats-row">
          <div class="stat-item">
            <div class="val">{{ summary.orderCount }}</div>
            <div class="lab">可兑奖订单</div>
          </div>
          <div class="stat-item">
            <div class="val">{{ formatMoney(summary.winningAmount) }}</div>
            <div class="lab">中奖金额</div>
          </div>
          <div class="stat-item">
            <div class="val">{{ formatMoney(summary.taxAmount) }}</div>
            <div class="lab">交税金额</div>
          </div>
        </div>

        <!-- <div class="action-section">
          <van-button 
            class="redeem-btn" 
            round 
            block 
            :loading="redeeming"
            @click="handleRedeem"
          >
            兑奖
          </van-button>
        </div> -->
      </div>
    </div>

    <!-- 订单列表部分 -->
    <div class="list-section">
      <div class="section-title">
        <span class="title-tag">可兑奖订单</span>
      </div>

      <van-list v-model:loading="loading" :finished="finished" finished-text="没有更多订单了" @load="onLoad">
        <div class="order-item" v-for="item in redeemList" :key="item.operationId">
          <div class="order-header flex-x-between">
            <div class="order-no">订单号：{{ item.operationId }}</div>
            <van-button class="item-redeem-btn" size="small" round :loading="item._redeeming"
              @click.stop="handleSingleRedeem(item)">去兑奖</van-button>
          </div>

          <div class="order-details-grid">
            <div class="detail-cell">
              <div class="val">{{ formatMoney(item.win_price) }}</div>
              <div class="lab">中奖金额</div>
            </div>
            <div class="detail-cell divider">
              <div class="val">{{ formatMoney(item.fee) }}</div>
              <div class="lab">税款</div>
            </div>
            <div class="detail-cell">
              <div class="val highlight">{{ formatMoney(Number(item.exchangeAmount) - (Number(item.fee) || 0)) }}</div>
              <div class="lab red-text">实得金额</div>
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <template #finished v-if="redeemList.length === 0 && !loading">
          <div class="empty-list">
            <img src="https://testaide.jiezuscores.com/_nuxt/404.DgZUe4r7.png" />
            <p>暂无待兑奖订单</p>
          </div>
        </template>
      </van-list>
    </div>

    <!-- 兑奖信息输入弹窗 -->
    <van-popup v-model:show="showInputPopup" round position="bottom" class="redeem-input-popup">
      <div class="popup-header">
        <div class="close-icon" @click="showInputPopup = false">
          <van-icon name="cross" />
        </div>
        <div class="popup-title">兑奖金额</div>
        <div class="amount-card">
          <span class="currency">￥</span>
          <span class="num">{{ formatMoney(currentRedeemItem ? (Number(currentRedeemItem.exchangeAmount) -
            (Number(currentRedeemItem.fee) || 0)) : summary.totalAmount) }}</span>
        </div>
      </div>

      <div class="form-container">
        <div class="form-title">银行账户</div>
        <div class="input-group">
          <van-field v-model="bankForm.subbranch" placeholder="开户行名称" class="custom-field" />
          <van-field v-model="bankForm.cardNumber" type="digit" placeholder="银行卡号" class="custom-field" />
          <van-field v-model="bankForm.name" placeholder="开户人" class="custom-field" />
        </div>

        <van-button class="confirm-btn" round block :loading="redeeming" @click="submitRedeem">
          确认兑奖
        </van-button>
      </div>
    </van-popup>

    <!-- 兑奖成功弹窗 -->
    <van-dialog v-model:show="showSuccessPopup" :show-confirm-button="false" class="success-dialog-custom">
      <div class="success-popup-content">
        <div class="success-icon-wrap">
          <div class="title">兑奖成功</div>
        </div>

        <div class="summary-box">
          本次共兑奖：<span class="red-text">{{ formatMoney(currentRedeemItem ? (Number(currentRedeemItem.exchangeAmount) -
            (Number(currentRedeemItem.fee) || 0)) : summary.totalAmount) }}</span>
        </div>

        <div class="info-list">
          <div class="info-row">
            <span class="label">银行名称：</span>
            <span class="value">{{ bankForm.subbranch }}</span>
          </div>
          <div class="info-row">
            <span class="label">银行卡号：</span>
            <span class="value">{{ maskCardNumber(bankForm.cardNumber) }}</span>
          </div>
        </div>

        <div class="tip-text">7个工作日内转账到该银行卡，请注意查收</div>

        <div class="footer-btn" @click="closeSuccessAndRefresh">确定</div>
      </div>
    </van-dialog>

    <!-- 兑奖失败弹窗 -->
    <van-dialog v-model:show="showFailPopup" :show-confirm-button="false" class="success-dialog-custom">
      <div class="success-popup-content">
        <div class="success-icon-wrap">
          <div class="title" style="color: #F9412D;">兑奖失败</div>
        </div>
        <div class="tip-text" style="margin-top: 0.16rem; color: #333;">{{ showFailReason }}</div>
        <div class="footer-btn" @click="showFailPopup = false">确定</div>
      </div>
    </van-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { showToast, showConfirmDialog } from 'vant';
import useRequest from '~/composables/useRequest';

// 初始化时获取统计信息
onMounted(() => {
  fetchSummaryData();
});

const loading = ref(false);
const finished = ref(false);
const redeeming = ref(false);
const page = ref(1);
const pageSize = 10;

const summary = reactive({
  totalAmount: 0,
  winningAmount: 0,
  taxAmount: 0,
  orderCount: 0
});

const redeemList = ref<any[]>([]);

// 弹窗状态
const showInputPopup = ref(false);
const showSuccessPopup = ref(false);
const showFailPopup = ref(false);
const showFailReason = ref('');

const bankForm = reactive({
  name: '',
  cardNumber: '',
  subbranch: ''
});

const currentRedeemItem = ref<any>(null);

const onLoad = async () => {
  if (finished.value) return;

  loading.value = true;
  try {
    // 筛选条件：已中奖且状态为等待用户确认兑奖
    const params = {
      page: page.value,
      size: pageSize,
      status: 3,
      win: 1,
      hasExchange: true,
      exchangeStatus: 2
    };

    const { result } = await useRequest.post("/java/api/plan-order/auth/list", params);

    // 修正：接口返回的是 result.records，不是 result.list
    const records = result.records || [];

    // 转换字段名，兼容下划线命名法
    const normalizedRecords = records.map((item: any) => ({
      ...item,
      operationId: item.operation_id || item.operationId,
      orderCdt: item.ordertime || item.orderCdt,
      win_price: item.exchangeAmount || item.win_price || '0',
      tax_price: item.taxAmount || item.tax_price || '0'
    }));

    if (page.value === 1) {
      redeemList.value = normalizedRecords;
    } else {
      redeemList.value.push(...normalizedRecords);
    }

    if (redeemList.value.length >= (result.total || 0)) {
      finished.value = true;
    } else {
      page.value++;
    }
  } catch (error) {
    console.error("加载兑奖订单失败:", error);
    finished.value = true; // 出错时停止加载
  } finally {
    loading.value = false;
  }
};

// 移除旧的 updateSummary 函数，因为不再从列表接口更新摘要
// const updateSummary = (records: any[], totalCount: number) => { ... }

const fetchSummaryData = async () => {
  try {
    // 使用新的统计接口：/java/api/plan-order/auth/winstatistics
    const { result, status } = await useRequest.get("/java/api/plan-order/auth/winstatistics");
    if (status === 'success' && result) {
      summary.orderCount = result.count || 0;
      summary.winningAmount = result.amount || 0; // 中奖金额
      summary.taxAmount = result.fee || 0;       // 税额
      summary.totalAmount = (Number(result.amount) || 0) - (Number(result.fee) || 0); // 实得金额
    }
  } catch (e) {
    console.log('统计接口请求失败');
  }
};

const router = useRouter();

const handleRedeem = async () => {
  if (summary.orderCount === 0) {
    showToast('当前没有可兑奖的订单');
    return;
  }

  try {
    const { result, status } = await useRequest.get('/java/user-third-huifu/get-user-card');
    if (status === 'success' && result) {
      const card = Array.isArray(result) ? result[0] : result;
      if (card && card.cardNo) {
        // 有银行卡信息，赋值到 bankForm
        bankForm.subbranch = card.bankName || '';
        bankForm.cardNumber = card.cardNo || '';
        bankForm.name = card.cardName || '';
        showInputPopup.value = true;
      } else {
        // 没有银行卡，跳转银行卡页面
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

const handleSingleRedeem = async (item: any) => {
  currentRedeemItem.value = item;
  try {
    const { result, status } = await useRequest.get('/java/user-third-huifu/get-user-card');
    if (status === 'success' && result) {
      const card = Array.isArray(result) ? result[0] : result;
      if (card && card.cardNo) {
        bankForm.subbranch = card.bankName || '';
        bankForm.cardNumber = card.cardNo || '';
        bankForm.name = card.cardName || '';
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

const submitRedeem = async () => {
  if (!bankForm.subbranch) return showToast('请输入开户行名称');
  if (!bankForm.cardNumber) return showToast('请输入银行卡号');
  if (!bankForm.name) return showToast('请输入开户人');

  const item = currentRedeemItem.value;
  if (!item) {
    showToast('未找到兑奖订单');
    return;
  }

  redeeming.value = true;
  try {
    const res = await useRequest.put(`/java/api/plan-order/auth/exchange/${item.operationId}`, {
      name: bankForm.name,
      cardNumber: bankForm.cardNumber,
      subbranch: bankForm.subbranch
    });
    if (res.status === 'success') {
      showSuccessPopup.value = true;
      fetchSummaryData()
    } else {
      // showFailReason.value = res.result || res.errorMsg || '兑奖失败，请重试';
      showFailReason.value =  '请联系在线客服';  // 后端返回提示规范  前端统一写死
      showFailPopup.value = true;
      showSuccessPopup.value = false;
    }
    showInputPopup.value = false;

  } catch (error: any) {
    showFailReason.value = error?.message || '网络异常，请重试';
    showFailPopup.value = true;
  } finally {
    redeeming.value = false;
  }
};

const closeSuccessAndRefresh = () => {
  showSuccessPopup.value = false;
  // 从列表中移除已兑奖的订单
  if (currentRedeemItem.value) {
    redeemList.value = redeemList.value.filter(
      item => item.operationId !== currentRedeemItem.value.operationId
    );
    currentRedeemItem.value = null;
  }
  // 刷新统计数据
  fetchSummaryData();
};

const maskCardNumber = (num: string) => {
  if (!num) return '';
  if (num.length <= 8) return num;
  return num.slice(0, 4) + ' **** **** ' + num.slice(-4);
};

const formatMoney = (val: number | string) => {
  const num = Number(val);
  if (isNaN(num)) return '0.00';
  return num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const formatTime = (t: string) => {
  if (!t) return "";
  const d = new Date(t);
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
</script>

<style lang="less" scoped>
.user-redemption-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #FDF5F5;
  overflow: hidden;
}

.top-gradient-bg {
  flex-shrink: 0;
  // height: 2.8rem; // 让内容撑开高度，不再固定
  background: linear-gradient(180deg, #FF5E4D 0%, #FF9E94 100%);
  /* Vivid Salmon to lighter Pink */
  padding: 0 0.16rem 1rem; // 增加底部padding，为list的marginTop留出重叠空间
  border-bottom-left-radius: 0.24rem;
  border-bottom-right-radius: 0.24rem;
  position: relative;

  :deep(.van-nav-bar) {
    background: transparent !important;

    .van-nav-bar__title {
      color: #fff !important;
      font-weight: 500;
      font-size: 0.18rem;
    }

    .van-icon {
      color: #fff !important;
    }

    &::after {
      border: none;
    }
  }
}

.summary-card {
  background: #fff;
  border-radius: 0.2rem;
  margin-top: 0.1rem;
  padding: 0.24rem 0.16rem;
  // box-shadow: 0 8px 24px rgba(249, 65, 45, 0.12);
  text-align: center;
  position: relative;
  z-index: 10;

  .main-amount {
    margin-bottom: 0.2rem;

    .value {
      font-size: 0.24rem;
      font-weight: normal;
      color: #DC3223;
      line-height: 1;
    }

    .label {
      font-size: 0.13rem;
      color: #F9412D;
      margin-top: 0.08rem;
      font-weight: 500;
    }
  }

  .stats-row {
    display: flex;
    justify-content: space-between;
    padding: 0.12rem 0.1rem;
    margin-bottom: 0.24rem;
    background: #FAFAFA;
    border-radius: 0.12rem;

    .stat-item {
      flex: 1;
      position: relative;

      &:not(:last-child)::after {
        content: '';
        position: absolute;
        right: 0;
        top: 25%;
        height: 50%;
        width: 1px;
        background: #E8E8E8;
      }

      .val {
        font-size: 0.18rem;
        font-weight: bold;
        color: #363636;
      }

      .lab {
        font-size: 0.12rem;
        color: #363636;
        margin-top: 0.05rem;
      }
    }
  }

  .redeem-btn {
    height: 0.5rem;
    background: #DE3224;
    border: none;
    font-size: 0.18rem;
    font-weight: 500;
    color: #fff;
    border-radius: 0.12rem;
    // box-shadow: 0 4px 12px rgba(222, 50, 36, 0.3);
    // margin-bottom: 0.2rem;
  }
}

.list-section {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  margin: -0.6rem 0 0;
  padding: 0 0.16rem 0.3rem;
  background: #FFF;
  border-radius: 0.24rem 0.24rem 0 0;
  position: relative;
  z-index: 5;
  box-shadow: 0 -5px 20px rgba(0, 0, 0, 0.05);

  .section-title {
    position: sticky;
    top: 0;
    z-index: 100;
    background: #fff;
    display: flex;
    justify-content: center;

    .title-tag {
      background: #FF5E4D;
      color: #fff;
      padding: 0.05rem 0.3rem;
      border-radius: 0.06rem 0.06rem 0.18rem 0.18rem;
      font-size: 0.14rem;
      font-weight: 500;
      letter-spacing: 1px;
    }
  }
}

.order-item {
  background: #fff;
  border-radius: 0.16rem;
  padding: 0.16rem;
  margin-bottom: 0.12rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.02);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0.2rem;
    height: 0.16rem;
    width: 4px;
    background: #FF5E4D;
    border-radius: 0 2px 2px 0;
  }

  .order-header {
    margin-bottom: 0.12rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 0.04rem;

    .order-no {
      font-size: 0.14rem;
      color: #999;
    }

    .order-time {
      font-size: 0.14rem;
      color: #999;
    }

    .item-redeem-btn {
      height: 0.3rem;
      padding: 0 0.16rem;
      font-size: 0.13rem;
      border-radius: 0.15rem;
      background: linear-gradient(135deg, #FE6857 0%, #FF3D28 100%);
      border: none;
      color: #fff;
    }
  }

  .order-details-grid {
    display: flex;
    background: #F8F9FB;
    /* Clean gray tray */
    border-radius: 0.12rem;
    padding: 0.14rem 0;

    .detail-cell {
      flex: 1;
      text-align: center;
      position: relative;

      &.divider::after {
        content: '';
        position: absolute;
        right: 0;
        top: 20%;
        height: 60%;
        width: 1px;
        background: #ECECEC;
      }

      &.divider:last-child::after {
        display: none;
      }

      /* Just in case */

      /* Explicit dividers based on screenshot, might just be between */
      &:not(:last-child)::after {
        content: '';
        position: absolute;
        right: 0;
        top: 25%;
        height: 50%;
        width: 1px;
        background: #E8E8E8;
      }

      .val {
        font-size: 0.16rem;
        font-weight: 600;
        color: #333;
        margin-bottom: 0.06rem;

        &.highlight {
          color: #FF5E4D;
          font-size: 0.17rem;
          font-weight: bold;
        }
      }

      .lab {
        font-size: 0.12rem;
        color: #999;

        &.red-text {
          color: #FF5E4D;
        }
      }
    }
  }
}

.empty-list {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 0.16rem;

  img {
    width: 1.1rem;
    opacity: 0.7;
  }

  p {
    color: #bbb;
    margin-top: 0.14rem;
    font-size: 0.13rem;
  }
}

.redeem-input-popup {
  .popup-header {
    padding: 0.2rem;
    text-align: center;
    position: relative;
    background: #fff;

    .close-icon {
      position: absolute;
      right: 0.2rem;
      top: 0.2rem;
      font-size: 0.24rem;
      color: #999;
    }

    .popup-title {
      font-size: 0.18rem;
      font-weight: 500;
      color: #333;
    }

    .amount-card {
      display: inline-flex;
      align-items: baseline;
      justify-content: center;
      border-radius: 0.08rem;
      color: #F9412D;

      .currency {
        font-size: 0.2rem;
        font-weight: 600;
        margin-right: 0.04rem;
      }

      .num {
        font-size: 0.18rem;
        font-weight: bold;
      }
    }
  }

  .form-container {
    padding: 0 0.2rem 0.2rem;

    .form-title {
      font-size: 0.15rem;
      color: #999;
      margin-bottom: 0.16rem;
    }

    .input-group {
      // margin-bottom: 0.4rem;

      .custom-field {
        background: #F4F5F7;
        margin-bottom: 0.16rem;
        border-radius: 0.12rem;
        padding: 0.12rem 0.16rem;

        :deep(.van-field__control) {
          font-size: 0.16rem;
          color: #333;
        }

      }
    }

    .confirm-btn {
      height: 0.48rem;
      // background: #F28C81; 
      background: #DC3223;
      border: none;
      font-size: 0.18rem;
      font-weight: 500;
      color: #fff;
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

:deep(.van-button--round) {
  border-radius: 0.12rem;
}
</style>
