<template>
	<div class="community flex-col">

		<div class="top">
			<!-- <van-sticky style="background-color: #fff;"> -->
			<div class="top_tab">
				<span>
					<NuxtLink to="/expert">
						{{ $t('专家') }}
					</NuxtLink>
				</span>
				<span class="on">
					{{ $t('圈子') }}
				</span>
			</div>

			<!-- </van-sticky> -->
			<div class="community_list">
				<div class="talk_title flex-y-center f16">
					<img src="https://img.pandascore.live/static/5n-4WSBtDzBh7QwG2TZ0H_32_32.png" alt="" srcset="">{{ $t('推荐话题')
					}}
				</div>
				<div class="talk_list">
					<NuxtLink class="talk" v-for="(item, index) in recommendTopicList" :key="index"
						:to="`/expert/subject?gameId=${item.gameId}&topicId=${item.topicId}`">
						<!-- <div v-for="(items,indexs) in gameList" :key="indexs"> -->
						<img class="bg" :src="item.image" alt="" srcset="">
						<!-- </div> -->
						<div class="talk_pos">
							<div class="title f14">{{ item.title }}</div>
							<div class="text flex-y-center">
								<img src="https://img.pandascore.live/default/171075038883707333.jpg" alt="" srcset="">{{
									item.participateCount }}{{ $t('次参与') }}
							</div>
						</div>
					</NuxtLink>
				</div>
				<van-list v-model:loading="fetchLoading" :immediate-check="false" :loading-text="$t('加载中')" :finished="isEnd"
					:finished-text="$t('没有更多了')" @load="onLoad">
					<comment :plansList="plansList" />
				</van-list>
			</div>
			<div class="join">
				<div class="join_active flex-center f14" @click="toTopic">
					<div class="join_user">
						<img v-if="config.public.NUXT_CHANNEL == 'ty121'" src="https://img.pandascore.live/config/pcIcon.png" alt="">
						<img v-else-if="config.public.NUXT_CHANNEL == 'ty122'" src="https://img.pandascore.live/static/logo1.png" alt="">
						<img v-else src="https://img.pandascore.live/config/pcIcon.png" alt="">
					</div>
					{{ $t('立即参与') }}
				</div>
			</div>
		</div>
		<Footer />

	</div>

</template>
<script lang="ts" setup>
const config = useRuntimeConfig();
import comment from '../../components/comment.vue'
const { t } = useI18n();
const recommendTopicList = ref([]) as any;
const token = useCookie("token");
const router = useRouter();
const plansList = ref([]) as any;
const fetchLoading = ref(true);
const isEnd = ref(false);
const pageIndex = ref(0);
const gameList = ref([
	{
		gameId: 1,
		title: "#英雄联盟",
		imgUrl: 'https://img.pandascore.live/default/169951600228088464.jpg'
	},
	{
		gameId: 4,
		title: "#DOTA2",
		imgUrl: 'https://img.pandascore.live/default/169951647937094473.jpg'
	},
	{
		gameId: 3,
		title: "#王者荣耀",
		imgUrl: 'https://img.pandascore.live/default/169951604169345432.jpg'
	},
	{
		gameId: 2,
		title: "#CS:GO",
		imgUrl: 'https://img.pandascore.live/default/169951650400332565.jpg'
	},
	{
		gameId: 102,
		title: "#足球",
		imgUrl: 'https://img.pandascore.live/default/169951602255400964.jpg'
	},
	{
		gameId: 101,
		title: "#篮球",
		imgUrl: 'https://img.pandascore.live/default/169951606261850830.jpg'
	},
	{
		gameId: 7,
		title: "#英雄联盟手游",
		imgUrl: 'https://img.pandascore.live/default/169951735414319810.jpg'
	},
	{
		gameId: 6,
		title: "#和平精英",
		imgUrl: 'https://img.pandascore.live/default/169951610772849370.jpg'
	},
	{
		gameId: 5,
		title: "#绝地求生",
		imgUrl: 'https://img.pandascore.live/default/169951608527564883.jpg'
	},

])

// 推荐话题
const getRecommendTopic = async () => {
	const {
		result,
		status
	} = await useRequest.get("/java/topic/getRecommendTopic");
	if (status === "success") {
		recommendTopicList.value = result
		// console.log(recommendTopicList.value)
	}
};
// 社区帖子
const getPlans = async () => {
	const {
		result,
		status
	} = await useRequest.get("/java/news/getPostList", {
		pageIndex: pageIndex.value,
	});
	fetchLoading.value = false;
	if (status === "success") {
		if (result && result.length > 0) {
			plansList.value = plansList.value.concat(result);
		} else {
			isEnd.value = true;
		}
	}
};
const toTopic = () => {
	if (!token.value) {
		// router.push("/login");;
		showToast(t("请先登录, 再进行参与"));
		router.push("/login");;
	} else {
		router.push("/expert/topic");
	}
}
const onLoad = () => {
	pageIndex.value = pageIndex.value + 1;
	getPlans();
};
getRecommendTopic()
getPlans()
</script>
<style lang="less" scoped>
.join {
	position: fixed;
	left: 0;
	right: 0;
	margin: 0 auto;
	bottom: .8rem;
	width: 118px;
	height: 40px;
	background: linear-gradient(270deg, #FFA176 0%, #FF234A 100%);
	border-radius: 20px;

	.join_active {
		position: relative;
		width: 100%;
		height: 100%;
		font-weight: 500;
		color: #FFFFFF;
		line-height: .20rem;

		.join_user {
			width: .30rem;
			height: .30rem;
			border: .02rem solid #FFFFFF;
			border-radius: 50%;
			margin-right: 0.08rem;

			img {
				width: 100%;
				height: 100%;
				border-radius: 50%;
			}
		}

		.bg {
			width: 100%;
			height: 100%;
			position: absolute;
			top: 0;
			z-index: -1;
		}
	}

}

.community_list {
	font-family: PingFangSC-Medium, PingFang SC;

	.talk_list {
		display: flex;
		align-items: center;
		width: auto;
		overflow-x: scroll;
		margin-top: .17rem;
		margin-left: .14rem;

		.talk {
			// width: 1.36rem;
			// height: 1.50rem;
			position: relative;

			.talk_pos {
				position: absolute;
				color: #FFFFFF;
				left: .14rem;
				top: .16rem;

				.title {
					font-weight: 500;
					color: #FFFFFF;
					line-height: .20rem;
				}

				.text {
					margin-top: .02rem;
					font-size: .10rem;
					font-weight: 500;
					color: #FFFFFF;
					line-height: .14rem;

					img {
						width: .1rem;
						height: .11rem;
						margin-right: .02rem;
					}
				}
			}

			.bg {
				max-width: none !important;
				width: 1.36rem !important;
				height: 1.50rem !important;
			}
		}
	}

	.talk_title {
		img {
			width: .16rem;
			height: .16rem;
			margin-right: .03rem;
		}

		margin-left: .14rem;
		font-weight: 500;
		color: #303133;
		line-height: .22rem;
	}
}

.top {
	height: .88rem;
	// padding: 0 .18rem;
	// padding-top: .44rem;
	position: relative;
	background: #fff;

	.recommend_icon {
		width: 1.04rem;
		height: .22rem;
		margin-left: .04rem;
	}

	.top_tab {
		// position: absolute;
		// top: .05rem;
		// left: 50%;
		// transform: translateX(-50%);
		text-align: center;
		line-height: .45rem;

		span {
			font-size: .18rem;
			color: #303133;
			position: relative;
		}

		a {
			font-size: .14rem;
			color: #303133;
			position: relative;
		}

		span:first-child {
			margin-right: .25rem;
		}

		span.on::after {
			content: '';
			position: absolute;
			bottom: -.1rem;
			left: 50%;
			transform: translateX(-50%);
			width: .2rem;
			height: .11rem;
			background: url('https://img.pandascore.live/default/170132737276240228.jpg') center center no-repeat;
			background-size: 100% 100%;
		}
	}
}
</style>
