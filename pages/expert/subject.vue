<template>
	<van-loading type="spinner" class="loading flex-center" v-if="loading" />
	<div v-else>
		<NavBar :title="gameData.title" />
		<div class="subject flex-col">
			<div class="top">
				<!-- <img v-for="item in data" :key="item.gameId" class="top_img"
					:src="item.gameId == gameId ? item.imgUrl : ''" alt=""> -->
				<img class="top_img" :src="gameData.backgroundImg" alt="">

				<div class="top_info">
					<div class="top_name">
						{{ gameData.title }}

					</div>
					<div class="top_desc">
						<img src="https://rbbf.oss-ap-northeast-1.aliyuncs.com/default/171075038883707333.jpg" alt="">{{
							gameData.postCount }}{{ $t('条帖子·') }}{{ gameData.participateCount }}{{ $t('次参与') }}
					</div>
				</div>
			</div>

			<div class="tab">
				<span @click="changeCurrentTab(1)" :class="type == 1 ? 'on' : ''">{{ $t('热门') }}</span>
				<span @click="changeCurrentTab(2)" :class="type == 2 ? 'on' : ''">{{ $t('最新') }}</span>
			</div>
			<van-list v-model:loading="fetchLoading" :immediate-check="false" :finished="isEnd" :loading-text="$t('加载中')"
				:finished-text="$t('没有更多了')" @load="onLoad">
				<comment :plansList="topicList" />
			</van-list>
		</div>
	</div>
</template>
<script lang="ts" setup>
import comment from '../../components/comment.vue'
const gameData = ref({}) as any;
// const recommendTopicList = ref([]) as any;
const topicList = ref([]) as any;
const fetchLoading = ref(true);
const isEnd = ref(false);
const pageIndex = ref(0);
const loading = ref(true);
const dayjs = useDayjs();
const route = useRoute();
const gameId = ref(route.query.gameId);
const topicId = ref(route.query.topicId);
const type = ref(1);
const data = ref([
	{
		gameId: 1,
		title: "#英雄联盟",
		imgUrl: 'https://img.pandascore.live/default/1699431215583英雄联盟背景备份@2x.png'
	},
	{
		gameId: 4,
		title: "#DOTA2",
		imgUrl: 'https://img.pandascore.live/default/1699430083788dota背景备份@2x.png'
	},
	{
		gameId: 3,
		title: "#王者荣耀",
		imgUrl: 'https://img.pandascore.live/default/1699413701928王者荣耀背景@3x.png'
	},
	{
		gameId: 2,
		title: "#CS:GO",
		imgUrl: 'https://img.pandascore.live/default/1699431262311csgo背景备份@2x.png'
	},
	{
		gameId: 102,
		title: "#足球",
		imgUrl: 'https://img.pandascore.live/default/1699431292919足球背景2@2x.png'
	},
	{
		gameId: 101,
		title: "#篮球",
		imgUrl: 'https://img.pandascore.live/default/1699431314601篮球背景2@2x.png'
	},
	{
		gameId: 7,
		title: "#英雄联盟手游",
		imgUrl: 'https://img.pandascore.live/default/1699431350009LOL手游2@2x.png'
	},
	{
		gameId: 6,
		title: "#和平精英",
		imgUrl: 'https://img.pandascore.live/default/1699431373121和平精英2@2x.png'
	},
	{
		gameId: 5,
		title: "#绝地求生",
		imgUrl: 'https://img.pandascore.live/default/1699431395410绝地求生2@2x.png'
	},

]) as any
// 切换tab
const changeCurrentTab = (tabNumber: any) => {
	type.value = tabNumber
	topicList.value = []
	pageIndex.value = 0
	isEnd.value = false
	fetchLoading.value = false;
	if (type.value == 1) {
		getHotPostListByTopic()
	}
	if (type.value == 2) {
		getNewestPostListByTopic()
	}
}
// 推荐话题
const getRecommendTopic = async () => {
	const {
		result,
		status
	} = await useRequest.get("/java/topic/getRecommendTopic");
	if (status === "success") {
		// recommendTopicList.value = result
		gameData.value = result.filter((item: any) => item.gameId == gameId.value)[0]
		fetchLoading.value = false;
		loading.value = false;
	}
};

// 话题热门帖子
const getHotPostListByTopic = async () => {
	const {
		result,
		status
	} = await useRequest.get("/java/news/getHotPostListByTopic", {
		pageIndex: pageIndex.value,
		topicId: topicId.value
	});
	if (status === "success") {

		if (result && result.length > 0) {
			topicList.value = topicList.value.concat(result);
		} else {
			isEnd.value = true;
			fetchLoading.value = true;
		}
	}
};
// 话题最新帖子
const getNewestPostListByTopic = async () => {
	const {
		result,
		status
	} = await useRequest.get("/java/news/getNewestPostListByTopic", {
		pageIndex: pageIndex.value,
		topicId: topicId.value
	});
	if (status === "success") {
		console.log(result)
		if (result && result.length > 0) {
			topicList.value = topicList.value.concat(result);
		} else {
			isEnd.value = true;
			fetchLoading.value = true;
		}
	}
};
const onLoad = () => {
	pageIndex.value = pageIndex.value + 1;
	if (type.value == 1) {
		getHotPostListByTopic()
	}
	if (type.value == 2) {
		getNewestPostListByTopic()
	}
};
getRecommendTopic()
getHotPostListByTopic()
</script>
<style lang="less" scoped>
.subject {
	.top {
		position: relative;

		.top_img {
			width: 100%;

		}

		.top_info {
			position: absolute;
			left: .38rem;
			top: .53rem;

			.top_name {
				font-size: .21rem;
				color: #FFFFFF;
				margin-bottom: .02rem;
				font-weight: 500;
			}

			.top_desc {
				font-size: .12rem;
				color: #FFFFFF;
				font-weight: 500;

				img {
					width: .1rem;
				}
			}
		}
	}

	.tab {
		span {
			padding: 0 .3rem;
			color: #303133;
			font-size: .14rem;
			height: .44rem;
			line-height: .44rem;
			position: relative;
			display: inline-block;
		}

		span.on::after {
			content: '';
			position: absolute;
			left: 50%;
			transform: translateX(-50%);
			bottom: 0;
			width: .22rem;
			height: .04rem;
			border-radius: 2rem;
			background: #303133;
		}
	}

}
</style>
