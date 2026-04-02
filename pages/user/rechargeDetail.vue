<template>
  <!-- 顶部导航栏 -->
  <NavBar :title="$t('充值')">
    <img
      class="nav_left"
      src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
      alt=""
    />
  </NavBar>
  <div class="recharge-page">
    <!-- 我的钻石 & 我的优惠券 -->
    <div class="info-cards">
      <div class="card card_diamond">
        <div class="card_title">我的钻石</div>
        <div class="card_desc">{{ diamondCount }}钻</div>
      </div>
      <div class="card card_coupon" @click="handleJump('/user/coupon')">
        <div class="card_title">我的优惠券</div>
        <div class="card_desc">{{ couponCount }}张</div>
      </div>
    </div>

    <!-- 提示信息 -->
    <div class="tip-box">
      <van-icon name="warning-o" color="#ff976a" />
      <span
        >钻石不支持利用第三方代充的形式获取市场，如有类似行为我们将保留采取包括不限于冻结账户、封禁等措施的权利！</span
      >
    </div>

    <!-- 钻石充值区域 -->
    <div class="recharge-section">
      <div class="section-header">
        <h3 class="section-title">钻石充值</h3>
        <p class="detail-btn" @click="handleDetail">明细</p>
      </div>
      <div class="recharge-input-area">
        <van-field
          v-model="customAmount"
          name="customAmount"
          label=""
          placeholder="充值金额不低于6个钻石"
          type="number"
          @input="handleCustomAmountInput"
        />
        <van-button type="primary" @click="handleCustomRecharge"
          >充值</van-button
        >
      </div>

      <!-- 充值套餐 -->
      <div class="recharge-packages">
        <div
          v-for="(item, index) in rechargePackages"
          :key="index"
          class="package-item"
          :class="{ active: selectedPackage === index }"
          @click="handlePackageSelect(index)"
        >
          <div class="package-diamond">{{ item.diamond }}钻</div>
          <div class="package-price">¥{{ item.price }}</div>
        </div>
      </div>
    </div>

    <!-- 广告横幅 -->
    <img
      src="https://img.jiezu28.com/advertise/UI_ad_home01.png"
      class="ad-banner"
    />

    <!-- 协议提示 -->
    <div class="agreement-tip">
      充值即代表同意 <span class="agreement-link">《用户充值协议》</span>
      <ul class="agreement-list">
        <li>1. 充值1元=1钻，钻石只能用于消费。</li>
        <li>2. 若充值未到账或其它充值问题，请联系客服进行反馈。</li>
        <li>3. 最终解释权归我方所有。</li>
      </ul>
      <!-- <div class="customer-service">客服微信：jiezu888</div> -->
    </div>
  </div>
</template>

<script setup lang="ts">
const router = useRouter();

const userInfo = (useCookie("userInfo") as any) || {};
// 钻石、优惠券数量
const diamondCount = ref(0);
const couponCount = ref(50);
// 自定义充值金额
const customAmount = ref("");
const selectedPackage = ref(-1);

// 充值套餐
const rechargePackages = ref([
  { diamond: 12, price: 12 },
  { diamond: 30, price: 30 },
  { diamond: 68, price: 68 },
  { diamond: 128, price: 128 },
  { diamond: 288, price: 288 },
  { diamond: 518, price: 518 },
  { diamond: 698, price: 698 },
  { diamond: 998, price: 998 },
  { diamond: 1280, price: 1280 },
]);

const handleJump = (url: string) => {
  router.push(url);
};
// 处理自定义金额输入
const handleCustomAmountInput = (value: string) => {
  // 限制输入为数字且不低于6
  if (value && parseInt(value) < 6) {
    showToast("充值金额不低于6个钻石");
    customAmount.value = "6";
  }
};

// 自定义充值
const handleCustomRecharge = () => {
  if (!customAmount.value) {
    showToast("请输入充值金额");
    return;
  }
  const amount = parseInt(customAmount.value);
  if (amount < 6) {
    showToast("充值金额不低于6个钻石");
    return;
  }
  showToast(`自定义充值${amount}钻，支付¥${amount}`);
  // TODO调用支付接口
};

// 套餐选择
const handlePackageSelect = (index: number) => {
  selectedPackage.value = index;
  const packageInfo = rechargePackages.value[index];
  // showToast(`选择充值${packageInfo.diamond}钻，支付¥${packageInfo.price}`);
  //可在此处触发支付流程
};

// 明细
const handleDetail = () => {};

// 返回上一页
const handleGoBack = () => {
  router.back();
};

// 获取列表
const handleUserGold = async () => {
  const { result, status } = await useRequest.get("/java/user/userGold", {
    userId: userInfo.value.uid,
  });
  if (status === "success") {
    diamondCount.value = result;
  }
};
handleUserGold;
</script>

<style lang="less" scoped>
:deep(.van-button) {
  font-size: 0.14rem;
  background-color: #3a7dff;
  color: #fff;
  height: 0.35rem;
  line-height: 0.35rem;
}
.recharge-page {
  min-height: calc(100vh - 0.44rem);
  background-color: #fff;
  padding: 0.12rem;
  border-top: 1px solid #e0e0e0;
}

.info-cards {
  display: flex;
  gap: 0.16rem;

  .card {
    color: #fff;
    font-size: 0.18rem;
  }
  .card_diamond,
  .card_coupon {
    width: calc(50% - 0.08rem);
    height: 1rem;
    padding: 0.08rem 0.12rem;
  }

  .card_diamond {
    background: url("https://file.okayscore.com/icon/UI_mine_recharg_bg1.png")
      no-repeat;
    background-size: 100% 100%;
  }

  .card_coupon {
    background: url("https://file.okayscore.com/icon/UI_mine_recharg_bg2.png")
      no-repeat;
    background-size: 100% 100%;
  }
}

.tip-box {
  display: flex;
  margin: 0.05rem 0;
  padding: 0.12rem 0.16rem;
  background-color: #ffebd9;
  color: #d66846;
  font-size: 0.12rem;
  border-radius: 0.04rem;

  .van-icon {
    margin-right: 0.08rem;
  }
}

.recharge-section {
  // padding: 0 0.16rem 0.16rem;
  margin-bottom: 0.16rem;
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    .detail-btn {
      font-size: 0.14rem;
      color: #1c69ff;
    }
  }
  .section-title {
    color: #2d2d2d;
    font-size: 0.18rem;
    font-weight: 600;
  }

  .recharge-input-area {
    display: flex;
    align-items: center;
    margin-bottom: 0.16rem;

    .van-field {
      flex: 1;
      margin-right: 0.08rem;
    }

    .van-button {
      // margin-right: 0.08rem;
    }
  }

  .recharge-packages {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;

    .package-item {
      width: calc(33.333% - 5.333px);
      border: 1px solid #eee;
      border-radius: 4px;
      padding: 8px;
      text-align: center;
      cursor: pointer;

      .package-diamond {
        font-size: 0.16rem;
        font-weight: 500;
      }

      .package-price {
        font-size: 0.12rem;
        color: #999;
      }
    }

    .package-item.active {
      border-color: #409eff;
      color: #409eff;
    }
  }
}

.ad-banner {
  width: 100%;
  height: 100px;
  object-fit: cover;
  margin-bottom: 0.16rem;
}

.agreement-tip {
  font-size: 0.14rem;
  color: #8f8f8f;
  .agreement-link {
    color: #1c69ff;
  }
  .agreement-list {
    margin-top: 0.08rem;
  }
}
</style>
