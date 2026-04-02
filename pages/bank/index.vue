<template>
    <div class="bank-page">
        <NavBar title="银行卡配置">
            <img class="nav_left" src="https://file.okayscore.com/uicon/icon_back_24_inwhite@2x.png" alt="" />
        </NavBar>

        <div class="bank-list">
            <!-- 银行卡列表 -->
            <div class="bank-card" v-for="(card, idx) in bankList" :key="idx">
                <div class="card-top">
                    <div class="card-info">
                        <!-- <img class="bank-logo" :src="getBankLogo(card.bankName )" alt="" /> -->
                        <div class="bank-detail">
                            <span class="bank-name">{{ card.bankName }}</span>
                            <span class="card-holder">{{ card.cardName }}</span>
                        </div>
                    </div>
                    <!-- <span class="delete-btn" @click="handleDelete(card)">删除</span> -->
                       <span class="delete-btn" @click="handleEdit(card)">编辑</span>
                </div>
                <div class="card-number">{{ formatCardNumber(card.cardNo) }}</div>
            </div>
            <!-- 新增银行卡 -->
            <div class="add-card" @click="handleAdd" v-if="bankList.length < 1">
                <span class="add-icon">+</span>
                <span class="add-text">新增银行卡</span>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { showToast, showConfirmDialog } from 'vant';
import useRequest from '~/composables/useRequest';
// import { getBankLogo } from '~/composables/useBankLogo';

const bankList = ref<any[]>([]);

// 格式化卡号：每4位加空格
const formatCardNumber = (num: string) => {
    if (!num) return '';
    return num.replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim();
};

// 获取银行卡列表
const fetchBankList = async () => {
    try {
        const { result, status } = await useRequest.get('/java/user-third-huifu/get-user-card');
        if (status === 'success' && result) {
            bankList.value = Array.isArray(result) ? result : [result];
        }
    } catch (e) {
        console.error('获取银行卡列表失败:', e);
    }
};

// 删除银行卡
const handleDelete = async (card: any) => {
    try {
        await showConfirmDialog({
            title: '提示',
            message: '确定删除该银行卡？',
        });
        const res = await useRequest.post('/java/user-rebate/bank-delete', {
            id: card.id,
        });
        if (res?.result || res?.status === 'success' || res === true) {
            showToast('删除成功');
            fetchBankList();
        }
    } catch (e) {
        // 用户取消或请求失败
    }
};

// 新增银行卡
const router = useRouter();
const handleAdd = () => {
    router.push('/bank/add');
};

// 编辑银行卡 - 跳转到add页面并带上id
const handleEdit = (card: any) => {
    router.push({ path: '/bank/add', query: { id: card.huifuId } });
};

onMounted(() => {
    fetchBankList();
});
</script>

<style lang="less" scoped>
.bank-page {
    min-height: 100vh;
    background: #F5F5F5;

    :deep(.van-nav-bar) {
        background: #fff !important;
    }

    .nav_left {
        width: 0.24rem;
        height: 0.24rem;
    }

    .bank-list {
        padding: 0.1rem 0.16rem;
    }

    .bank-card {
        background: #fff;
        border-radius: 0.12rem;
        padding: 0.16rem;
        margin-bottom: 0.12rem;

        .card-top {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 0.16rem;
        }

        .card-info {
            display: flex;
            align-items: center;
            gap: 0.1rem;
        }

        .bank-logo {
            width: 0.44rem;
            height: 0.44rem;
            border-radius: 0.06rem;
            border: 1px dashed #ccc;
            object-fit: contain;
            padding: 0.04rem;
        }

        .bank-detail {
            display: flex;
            flex-direction: column;

            .bank-name {
                font-size: 0.15rem;
                color: #333;
                font-weight: 500;
            }

            .card-holder {
                font-size: 0.12rem;
                color: #999;
                margin-top: 0.02rem;
            }
        }

        .delete-btn {
            font-size: 0.13rem;
            color: #999;
        }

        .card-number {
            font-size: 0.18rem;
            color: #333;
            font-weight: 500;
            letter-spacing: 0.02rem;
        }
    }

    .add-card {
        background: #fff;
        border-radius: 0.12rem;
        padding: 0.15rem;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.06rem;
        cursor: pointer;

        .add-icon {
            font-size: 0.16rem;
            color: #FF3D28;
            margin-right: 0.06rem;
            width: 0.3rem;
            height: 0.3rem;
            line-height: 0.3rem;
            text-align: center;
            border-radius: 50%;
            background: #FFF6F6;
            display: inline-block;
        }

        .add-text {
            font-size: 0.16rem;
            color: #8C8C91;
        }
    }
}
</style>
