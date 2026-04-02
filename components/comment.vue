<template>
    <div>
        <div class="community" v-for="(item, index) in plansList" :key="index">
            <div @click="toDetail(item)">
                <div class="user flex-x-between">

                    <div class="flex-y-center" style="flex: 1;">
                        <img class="user_img" :src="item.userAvatar" alt="" srcset="">
                        <div class="user_left">
                            <div class="title f14">{{ item.userName }}</div>
                            <div class="text text_over">{{ item.userDescription }}</div>
                        </div>
                    </div>
                    <div class="care flex-y-center f12" v-if="!item.hasFollow" @click.stop="followUser(item)">
                        <img src="https://img.pandascore.live/static/F6REC4CBJrsK9uSsX5N6l_28_30.png" alt="" srcset="">
                        {{ $t('关注') }}
                    </div>
                </div>
                <div class="conent f14">{{ item.title }}</div>
                <div class="user_img flex-y-center" v-if="item.pics">
                    <img @click.stop="showImagePreview(item.pics)" :src="items" v-for="(items, indexs) in item.pics"
                        :key="indexs" alt="" srcset="">
                </div>
            </div>
            <div class="comment flex-x-end">
                <!-- <div class="comment_game f12 flex-y-center">
                    <img :src="item.topicLogo" alt="" srcset="">
                    {{ item.topicTitle }}
                </div> -->
                <div class="comment_like flex-y-center">
                    <div class="flex-y-center f12">
                        <img src="https://img.pandascore.live/static/T7SQKEal-Cs9ARoAdk0bj_48_50.png" alt="" srcset="">{{
                            $t('评论') }}
                    </div>
                    <div class="flex-y-center f12" @click="like(item)">
                        <img v-if="!item.isLike"
                            src="https://img.pandascore.live/images/df84d53c-f654-47fc-b73b-3a79f08c1d31_48_48.png" alt=""
                            srcset="">
                        <img v-else src="https://img.pandascore.live/static/edGlcK-c916n97OIL6sJ4_48_50.png" alt=""
                            srcset="">
                        {{ item.likeCount }}
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
<script lang="ts" setup>
import { showImagePreview } from 'vant';
const { t } = useI18n();

const onClickLeft = () => history.back();
const props = defineProps({
    plansList: Array as any,
});
const userInfo = (useCookie("userInfo") as any) || {};
const token = useCookie("token");
const router = useRouter();
// 关注
const followUser = async (item: any) => {
    if (!token.value) {
        showToast(t("请先登录, 再进行操作"));
        router.push("/login");
    } else {
        const {
            result,
            status
        } = await useRequest.get("/java/user/followUser", {
            isFollow: true,
            userId: item.authorId
        });
        if (status === "success") {
            showToast(t("关注成功"));
        }
    }
}
// 点赞
const like = async (item: any) => {
    if (!token.value) {
        showToast(t("请先登录, 再进行点赞"));
        router.push("/login");
    } else {
        const {
            result,
            status
        } = await useRequest.get("/java/news/userLike", {
            flag: 1,
            isLike: !item.isLike,
            typeId: item.newsId
        });
        if (status === "success") {
            showToast(t("操作成功"));
            item.isLike = !item.isLike

        }
    }
}
const toDetail = (item: any) => {
    router.push(`/news/${item.newsId}`);
    // &nid=${item.nid}&newsType=${item.newsType}
}
</script>

<style lang="less" scoped>
.community {
    padding: .14rem;
    align-items: center;

    .comment_like {
        font-weight: 500;
        color: #14191E;
        line-height: .17rem;

        img {
            width: .24rem;
            height: .24rem;
        }

    }

    .comment {
        margin-top: .02rem;

        .comment_game {
            padding: .02rem .08rem .03rem .06rem;
            background: #FFFFFF;
            border: 1px solid #909399;
            font-weight: 400;
            border-radius: .12rem;
            color: #14191E;

            img {
                width: .2rem;
                height: .2rem;
            }
        }
    }

    .user_left {
        flex: 1;
    }

    .user_img {
        // margin-top: .1rem;
        flex-wrap: wrap;

        img:nth-child(3n) {
            margin-right: 0;
        }

        img {
            background: #ccc;
            width: 1.10rem;
            height: 1.10rem;
            border-radius: .06rem;
            margin-right: .08rem;
            margin-bottom: .08rem;
            object-fit: cover;
        }
    }

    .conent {
        font-weight: 500;
        color: #303133;
        line-height: .20rem;
        margin-top: .06rem;
    }

    .user {
        align-items: center;

        .care {
            padding: .04rem .13rem;
            border: .01rem solid #29C979;
            background: #fff;
            border-radius: 12px;
            font-weight: 500;
            color: #29C979;

            img {
                width: .14rem;
                height: .15rem;
                margin-right: .02rem;
            }
        }

        .text {
            font-size: .1rem;
            font-weight: 500;
            color: #BFC2CC;
            line-height: .14rem;
        }

        .title {

            font-weight: 500;
            color: #303133;
            line-height: .2rem;
        }

        .user_img {
            width: .4rem;
            height: .4rem;
            border-radius: 50%;
            margin-right: .08rem;
        }
    }
}
</style>
