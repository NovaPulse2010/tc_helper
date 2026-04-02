<template>
  <div class="login">
    <NavBar :title="$t('资讯详情')" />
    <div class="home" v-if="bbs_details.newsId">

      <div class="content">
        <div v-if="newsType != 2" class="tit">
          {{ bbs_details.title }}
        </div>
        <!-- 用户详情 -->
        <div class="user-box flex-row">
          <img class="user-icon" :src="bbs_details.userAvatar" alt="">
          <div class="user-info flex-1">
            <div class="user-name">
              <p class="user-name-txt">{{ ellipsis(bbs_details.userName) }}</p>
              <span v-if="newsType != 1" class="user-level">
                <i v-show="bbs_details.grade == 1"></i>
                <i v-show="bbs_details.grade == 2"></i>
                <i v-show="bbs_details.grade == 3"></i>
                <i v-show="bbs_details.grade == 4"></i>
                <i v-show="bbs_details.grade == 5"></i>
              </span>
            </div>
            <div class="flex-row flex-y-center flex-x-between">
              <p class="user-time">
                {{ newFormatDate(dayjs(bbs_details.publishTime).valueOf()) }}
                <span v-if="bbs_details.userDescription">·{{ bbs_details.userDescription }}</span>
              </p>
              <div v-if="userInfo ? userInfo.uid : '' != bbs_details.authorId" @click="getFollowUser">
                <div :class="`user-btn ${bbs_details.hasFollow ? '' : 'on'} flex-row flex-y-center`">
                  <!-- <img class="user-btn-icon" v-if="!bbs_details.hasFollow" :src="config.public.NUXT_CHANNEL === 'hongkong' ?
      'https://img.pandascore.live/static/attention_hongkongg.png' : '../../assets/img/icon-follow-active.png'" alt=""
                    srcset=""> -->
                  <img class="user-btn-icon" v-if="!bbs_details.hasFollow" src="../../assets/img/icon-follow-active.png"
                    alt="">
                  <!-- <img class="user-btn-icon" v-else src="../../assets/img/icon-follow-no.png" alt="" srcset=""> -->
                  {{ bbs_details.hasFollow ? $t('已关注') : $t('关注') }}
                </div>
              </div>
            </div>
          </div>

        </div>
        <!-- 内容 -->
        <div class="bbs-box">

          <!-- 视频内容 -->
          <video v-if="newsType == 3" :poster="bbs_details.coverUrl" preload="auto" controls="controls" loop
            webkit-playsinline="true" x5-playsinline="true" mediatype="video" class="video" :src="bbs_details.videoUrl">
          </video>
          <!-- 资讯内容 -->
          <div v-else class="details_content" v-html="bbs_details.content">
          </div>

          <img class="pics" v-for="(item, index) in bbs_details.pics" :src="item" alt="" :key="index">

          <div class="source">

            <span v-if="bbs_details.source == 1"> {{ $t('来源') }}：{{ $t('后台') }}</span>
            <span v-if="bbs_details.source == 2"> {{ $t('来源') }}：bilibili</span>
            <span v-if="bbs_details.source == 3"> {{ $t('来源') }}：douyin</span>
            <span v-if="bbs_details.source == 4"> {{ $t('来源') }}：kuaishou</span>
            <span v-if="bbs_details.source == 5"> {{ $t('来源') }}：toutiao</span>
            <span v-if="bbs_details.source == 6"> {{ $t('来源') }}：weibo</span>

          </div>
        </div>
        <!-- 评论 -->
        <div class="comment-box" id="targetBox">
          <div class="comment-tit">
            {{ $t('评论') }}({{ bbs_details.commentCount }})
          </div>
          <!-- 有评论 -->
          <ul v-show="commentShow" class="comment-ul">
            <!-- data-num=0 是为了查看更多分页记录分页数值 -->
            <li class="comment-li" v-for="(item, index) in bbs_comment" :key="index" ref="moreNum" :data-num="0">
              <div class="comment-info">
                <img class="comment-img" :src="item.avatar" alt="">
                <p class="comment-name">
                  <span>{{ item.userName }}</span>
                  <span>·{{ newFormatDate(dayjs(item.publishTime).valueOf()) }}
                  </span>
                </p>
                <div @click="giveLike(2, item)" :class="item.isLike == true ? 'comment-zan on' : 'comment-zan'">
                  <i></i> <span>{{ item.likeCount }}</span>
                </div>
              </div>
              <div class="comment-txt">
                <!-- 一级评论 -->
                <div v-html="item.content" @click="openReplyPop(2, item)"></div>
                <!-- 二级评论 -->
                <div v-if="item.children" class="comment-sublist">

                  <div v-for="(childrenComment, index) in item.children" :key="index">
                    <div class="comment-sublist-info">
                      <img class="comment-sublist-img" :src="childrenComment.avatar" alt="">
                      <p class="comment-sublist-name">
                        <span>{{ childrenComment.userName }}</span>
                        <span>·{{ newFormatDate(childrenComment.publishTime) }}</span>
                      </p>
                    </div>
                    <div @click="openReplyPop(3, childrenComment)" class="comment-sublist-txt">
                      <div v-if="childrenComment.replyUserName">{{ $t('回复') }}
                        <span>{{ childrenComment.replyUserName }}：</span>
                        <i v-html="childrenComment.content"></i>
                      </div>

                    </div>
                  </div>
                  <!-- 查看更多 -->
                  <div @click="commentMore(item, index)" class="comment-subtip"
                    v-if="item.childrenCount > 2 && item.children.length < item.childrenCount">
                    <!-- 总数-数组数大于5条的时候，显示展开5条 -->
                    <div v-if="item.childrenCount - item.children.length >= 5">
                      {{ $t('展开5条回复') }}<i></i>
                    </div>
                    <!-- 总数-数组数小于5条的时候，显示展开剩余条 -->
                    <div v-else-if="item.childrenCount - item.children.length < 5">
                      {{ $t('展开') }}{{ item.childrenCount - item.children.length }}{{ $t('回复') }}<i></i>
                    </div>
                  </div>
                  <!-- 收起评论 -->
                  <!-- {{item.children.length}}
              {{item.childrenCount}} -->
                  <div v-if="item.children.length > 2 && item.children.length == item.childrenCount"
                    @click="stopMore(item, index)" class="comment-subtip on">
                    <div>
                      {{ $t('收起评论') }}<i></i>

                    </div>
                  </div>
                </div>
              </div>
            </li>
            <!-- loading加载 -->
            <div class="loading" v-show="loadingShow">
              <van-loading type="spinner" />
              <span>{{ $t('加载中') }}...</span>

            </div>
            <!-- 底线 -->
            <div class="loading" v-show="!loadingLock">
              <span>---{{ $t('我是有底线的') }}---</span>

            </div>
          </ul>
          <!-- 无评论 -->
          <div v-show="!commentShow" class="no-comment-box">
            <img class="no-comment" src="../../assets/img/no-comment.png" alt="">
            <p class="no-comment-txt">{{ $t('还没有评论哦') }}～</p>

          </div>
        </div>

        <!-- 底部框 -->
        <div class="footer" v-show="!replyShow">
          <div class="footer-inp" @click="openReplyPop(1, '')">
            <i></i>
            <div id="chat-textarea" class="reply">{{ $t('我也来说两句…') }}…</div>

          </div>
          <div class="footer-pl" @click="openReplyPop(1, ''); topReplyPos()">
            <i></i>
            <span v-if="commentShow">{{ bbs_details.commentCount }}</span>
            <span v-if="!commentShow">{{ $t('评论') }}</span>

          </div>
          <!-- <div @click="giveLike(1)" ref="detailsLike" v-if="config.public.NUXT_CHANNEL === 'hongkong'"
            :class="bbs_details.isLike == true ? 'footer-zan_hongkong on' : 'footer-zan_hongkong'">
            <i></i>
            <span v-if="bbs_details.likeCount == 0">{{ $t('点赞') }}</span>
            <span v-else>{{ bbs_details.likeCount }}</span>
          </div> -->
          <div @click="giveLike(1)" ref="detailsLike"
            :class="bbs_details.isLike == true ? 'footer-zan on' : 'footer-zan'">
            <i></i>
            <span v-if="bbs_details.likeCount == 0">{{ $t('点赞') }}</span>
            <span v-else>{{ bbs_details.likeCount }}</span>
          </div>
        </div>
      </div>

      <!-- 回复输入框 -->
      <!-- :class="textInpShow == true ?'reply-pop on':'reply-pop'" -->
      <div class="reply-con" v-show="replyShow">
        <div class="bg" @click="replyShow = false"></div>
        <div class="reply-pop">
          <div class="textarea-box">
            <!-- <textarea name="" v-model="textInp" ref="textInp" 
        id="textInp" cols="30" rows="10"
        :placeholder="$t('写评论')"></textarea> -->
            <van-field v-model="textInp" rows="10" cols="30" autosize type="textarea" :placeholder="$t('写评论')" />
          </div>
          <div class="btn-con">
            <div class="btn-reply" @click="replyBtn">
              {{ $t('发表') }}

            </div>
          </div>
        </div>
      </div>

      <!-- 回复-删除展示框 -->
      <div class="delete-con" v-show="deleteShow">
        <div class="bg" @click="deleteShow = false"></div>
        <div class="delete-box">
          <div class="delete-top">
            <div class="delete-tit" v-html="reply_user_item.content">
            </div>
            <div class="delete-item" @click="replyShow = true, deleteShow = false">
              {{ $t('回复') }}

            </div>
            <div class="delete-item" @click="tipShow = true">
              {{ $t('删除') }}

            </div>
          </div>
          <div class="delete-item2" @click="deleteShow = false">
            {{ $t('取消') }}

          </div>
        </div>
      </div>

      <!-- 确认删除提示框 -->
      <div class="tip" v-show="tipShow">
        <div class="tip-box">
          <p class="tip-tit">{{ $t('提示') }}</p>
          <p class="tip-txt">{{ $t('确认删除此评论') }}</p>
          <div class="tip-item">
            <div class="tip-btn" @click="closeTip"> {{ $t('取消') }}</div>
            <div class="tip-btn" @click="deleteComment">{{ $t('确认') }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
const { t } = useI18n();
const route = useRoute();
const dayjs = useDayjs();
const newsId = ref(route.params.id);
const nid = ref('');
const token = useCookie("token");
const userInfo = (useCookie("userInfo") as any) || {};

const pageIndex = ref(0);
const newsType = ref('') as any; // 文章类型，1是资讯，2是帖子，3是视频
const deleteShow = ref(false);
const tipShow = ref(false);
const commentShow = ref(false);
const replyShow = ref(false);
const bbs_details = ref([]) as any;// 帖子内容详情
const bbs_comment = ref([]) as any; // 帖子评论详情

const textInp = ref('');// 输入框内容
const textInpShow = ref(false);
const reply_user_item = ref("") as any;
const loadingShow = ref(true);
const loadingLock = ref(false);
const commentMoreLock = ref(true);
const config = useRuntimeConfig();
const reply_level = ref('') as any;

// 防抖函数
const debounce = (fn: any, wait: any) => {
  let timer,
    timeStamp = 0;
  let context, args;

  let run = () => {
    timer = setTimeout(() => {
      fn.apply(context, args);
    }, wait);
  };
  let clean = () => {
    clearTimeout(timer);
  };

  return function () {
    context = this;
    args = arguments;
    let now = new Date().getTime();

    if (now - timeStamp < wait) {
      // console.log('reset');
      clean(); // clear running timer
      run(); // reset new timer from current time
    } else {
      // console.log('set');
      run(); // last timer alreay executed, set a new timer
    }
    timeStamp = now;
  };
}

// 上拉加载
//滚动条在Y轴上的滚动距离
const getScrollTop = () => {
  var scrollTop = 0,
    bodyScrollTop = 0,
    documentScrollTop = 0;
  if (document.body) {
    bodyScrollTop = document.body.scrollTop;
  }
  if (document.documentElement) {
    documentScrollTop = document.documentElement.scrollTop;
  }
  scrollTop =
    bodyScrollTop - documentScrollTop > 0 ? bodyScrollTop : documentScrollTop;
  return scrollTop;
}

//文档的总高度
const getScrollHeight = () => {
  var scrollHeight = 0,
    bodyScrollHeight = 0,
    documentScrollHeight = 0;
  if (document.body) {
    bodyScrollHeight = document.body.scrollHeight;
  }
  if (document.documentElement) {
    documentScrollHeight = document.documentElement.scrollHeight;
  }
  scrollHeight =
    bodyScrollHeight - documentScrollHeight > 0
      ? bodyScrollHeight
      : documentScrollHeight;
  return scrollHeight;
}

//浏览器视口的高度
const getWindowHeight = () => {
  var windowHeight = 0;
  if (document.compatMode == "CSS1Compat") {
    windowHeight = document.documentElement.clientHeight;
  } else {
    windowHeight = document.body.clientHeight;
  }
  return windowHeight;
}

const getHomeVideos = async () => {
  const { result, status } = await useRequest.get("/java/news/homeVideos", {
    newsId: newsId.value,
    pageIndex: 0,
    userId: userInfo.value ? userInfo.value.uid : '',
  });
  if (status === "success") {
    bbs_details.value = result.videoPos[0];
  }
};
const emit = defineEmits(['newsArticle']);

const getNewsArticle = async () => {
  const { result, status } = await useRequest.get("/java/news/newsArticle", {
    loginUserId: userInfo.value ? userInfo.value.uid : '',
    newsId: newsId.value,
  });
  if (status === "success") {
    bbs_details.value = result;
    useHead({
      title: result.title,
      meta: [
        { name: "description", content: result.summary },
      ]
    });
  }
};
// 获取评论详情
const getRemarkDetails = async (type: any) => {
  const { result, status } = await useRequest.get("/java/news/newsComment", {
    loginUserId: userInfo.value ? userInfo.value.uid : '',
    newsId: newsId.value,
    pageIndex: pageIndex.value,
  });
  if (status === "success") {
    // 没有评论返回并且之前评论为空的时候，改状态
    if (result == '' && bbs_comment.value == '') {
      commentShow.value = false;
      return;
    } else {
      commentShow.value = true;
    }
    // 重新刷新数组
    if (type == "refresh") {
      document.getElementById('targetBox').scrollIntoView();
      bbs_comment.value = result;
    } else {
      // 最后一页的时候
      if (result == "") {
        loadingLock.value = false;
        loadingShow.value = false;
        return
      }
      // 上拉加载，链接数组
      bbs_comment.value = bbs_comment.value.concat(result);
      // 更新数组
      // $forceUpdate();
      loadingShow.value = false;
    }
  }
};
if (newsType.value === 3) {
  // 视频详情
  getHomeVideos();
} else {
  // 帖子详情
  getNewsArticle();
}
getRemarkDetails();
const load = () => {
  if (getScrollTop() + getWindowHeight() + 60 >= getScrollHeight()) {
    if (loadingLock.value) {
      pageIndex.value++;
      loadingShow.value = true;
      getRemarkDetails();
    }

  }
}
// 在组件挂载后执行的代码
onMounted(() => {
  window.addEventListener('scroll', debounce(load, 200));
});
onBeforeUnmount(() => {
  // 执行清理操作，比如取消事件监听等
  window.removeEventListener('scroll', load, false);
});
// 评论按钮-弹出输入框，回到评论顶部
const topReplyPos = () => {
  document.getElementById('targetBox').scrollIntoView();
}
const openReplyPop = (num: any, item: any) => {
  reply_level.value = num;
  reply_user_item.value = item;

  if (!token.value) navigateTo('/login')

  // 判断是否是回复文章，如果是回复文章是没有这个参数传入
  if (reply_user_item.value) {
    // 判断点击的是,是否是自己回复的内容，是自己的弹出回复-删除框
    if (reply_user_item.value.operatorId == userInfo.value ? userInfo.value.uid : '') {
      deleteShow.value = true;
    } else {
      replyShow.value = true;
    }
  } else {
    replyShow.value = true;
  }
  // 更改输入框默认内容
  // if (num != 1) {
  //   $refs.textInp.setAttribute("placeholder",  $t('other.reply') + item.userName + " :");
  // } else {
  //   $refs.textInp.setAttribute("placeholder",  $t('other.write-a') + "…");
  // }
}
// 关闭弹窗
const closeTip = () => {
  tipShow.value = false
}
// 删除评论
const deleteComment = async () => {
  const { result, status } = await useRequest.get("/java/news/removeComment", {
    commentId: Number(reply_user_item.value.ncid),
  });
  if (status === "success") {
    showToast(t("删除"));

    tipShow.value = false;
    deleteShow.value = false;
    getRemarkDetails('refresh');
    getNewsArticle()
  }
}
// 回复按钮
const replyBtn = () => {
  if (textInp.value == '') {
    // Toast($t('other.Please-comment'));
    showToast(t("请发表评论"));


    return false;
  }
  // 回复文章
  if (reply_level.value == 1) {
    replyNews();
    // 回复一级评论
  } else if (reply_level.value == 2) {
    firstLevelReply()
    // 回复二级评论
  } else if (reply_level.value == 3) {
    multilevelReply()
  }
}
// 回复文章
const replyNews = async () => {
  const { result, status } = await useRequest.post("/java/news/commentNews", {
    commentType: bbs_details.value.newsType,
    content: textInp.value,
    mainNewsId: Number(newsId.value),
    topFloorId: 0,
    userSourceId: userInfo.value ? userInfo.value.uid : '',
  });
  if (status === "success") {
    // Toast($t('other.Comentario'));
    showToast(t("评论成功"));


    replyShow.value = false;
    // 请求成功后刷新数据
    textInp.value = '';
    pageIndex.value = 0;
    getRemarkDetails('refresh');
    getNewsArticle()
  }
}
// 一级回复
const firstLevelReply = async () => {
  const { result, status } = await useRequest.post("/java/news/commentNews", {
    commentType: bbs_details.value.newsType,
    content: textInp.value,
    mainNewsId: Number(newsId.value),
    topFloorId: reply_user_item.value.ncid,
    userSourceId: userInfo.value ? userInfo.value.uid : '',
    replyToCommentId: reply_user_item.value.ncid,
    replyToUserSourceId: reply_user_item.value.userSourceId
  });
  if (status === "success") {
    showToast(t("评论成功"));


    replyShow.value = false;
    // 请求成功后刷新数据
    textInp.value = '';
    pageIndex.value = 0;
    getRemarkDetails('refresh');
    getNewsArticle()
  }
}
// 多级回复
const multilevelReply = async () => {
  const { result, status } = await useRequest.post("/java/news/commentNews", {
    commentType: bbs_details.value.newsType,
    content: textInp.value,
    mainNewsId: Number(newsId.value),
    topFloorId: reply_user_item.value.ncid,
    userSourceId: userInfo.value ? userInfo.value.uid : '',
    replyToCommentId: reply_user_item.value.ncid,
    replyToUserSourceId: reply_user_item.value.userSourceId
  });
  if (status === "success") {
    showToast(t("评论成功"));


    replyShow.value = false;
    // 请求成功后刷新数据
    textInp.value = '';
    pageIndex.value = 0;
    // 获取所有具有 comment-li 类的元素
    const commentLiElements = document.querySelectorAll('.comment-li');
    // 遍历元素列表，并设置 dataset.num 为 0
    commentLiElements.forEach(element => {
      element.dataset.num = 0;
    });
    getRemarkDetails('refresh');
    getNewsArticle()
  }
}
const moreNum = ref<Element[]>([])

const commentMore = async (item: any, index: any) => {

  // var num = Number($refs.moreNum[index].dataset.num);
  var num = document.querySelectorAll('.comment-li')[index].dataset.num;

  // 加载时已经有两条数据，需要过滤前两条的id
  var filter_id = [item.children[0].ncid, item.children[1].ncid];

  if (commentMoreLock.value) {
    commentMoreLock.value = false;
    const { result, status } = await useRequest.get("/java/news/commentReply", {
      loginUserId: userInfo.value ? userInfo.value.uid : '',
      pageIndex: num,
      topFloorId: item.ncid,
      replyIds: filter_id
    });
    if (status === "success") {
      // 连接两个数组，连接回来的数据，在加入cildren中
      let treeData = bbs_comment.value[index].children.concat(result);
      bbs_comment.value[index].children = treeData;
      //  bbs_comment[index].children
      // console.log(treeData);
      // 更新数组
      // $forceUpdate();
      // 分页下标 +1 并赋值回去
      document.querySelectorAll('.comment-li')[index].dataset.num = ++num;
      commentMoreLock.value = true;
    }
  }
}
const stopMore = (item: any, index: any) => {
  let data = bbs_comment.value[index].children.slice(0, 2);
  bbs_comment.value[index].children = data;
  // $refs.moreNum[index].dataset.num = 0;
  document.querySelectorAll('.comment-li')[index].dataset.num = 0;
  // $forceUpdate();
}
const giveLike = async (index: any, item: any) => {
  if (!token.value) navigateTo('/login')

  // 文章点赞
  if (index == 1) {
    var isLike = !bbs_details.value.isLike;
    var nid = newsId.value
  } else {
    // 评论点赞
    var isLike = !item.isLike;
    var nid = item.ncid
  }
  const { result, status } = await useRequest.get("/java/news/userLike", {
    flag: index,
    isLike: isLike,
    loginUserId: userInfo.value ? userInfo.value.uid : '',
    typeId: nid
  });
  if (status === "success") {
    // 文章点赞
    if (index == 1) {
      if (!bbs_details.value.isLike) {
        bbs_details.value.isLike = true
        bbs_details.value.likeCount++;
      } else {
        bbs_details.value.isLike = false
        bbs_details.value.likeCount--;
      }
      // 评论点赞
    } else if (index == 2) {
      if (!item.isLike) {
        item.isLike = true
        item.likeCount++;
      } else {
        item.isLike = false
        item.likeCount--;
      }
    }
  }
}
// 关注文章
const getFollowUser = async () => {
  if (!token.value) navigateTo('/login')
  const { result, status } = await useRequest.get("/java/user/followUser", {
    isFollow: !bbs_details.value.hasFollow,
    loginUserId: userInfo.value ? userInfo.value.uid : '',
    userId: bbs_details.value.authorId,
  });
  if (status === "success") {
    bbs_details.value.hasFollow = !bbs_details.value.hasFollow
    if (bbs_details.value.hasFollow) {
      userInfo.value.followingCount++
    } else {
      if (userInfo.value.followingCount > 0) {
        userInfo.value.followingCount--
      }
    }
  }
}
// 处理时间函数
const newFormatDate = (time: any) => {
  return formatDate(time);
}
const ellipsis = (value: any) => {
  if (!value) return ''
  if (value.length > 10) {
    return value.slice(0, 10) + '...';
  }
  return value;
}
</script>
<style lang="less" scoped>
.content {
  margin: 0 0.14rem;
  padding-bottom: 1.34rem;
}

:deep(.details_content) {
  img {
    width: 100% !important;
  }
}

.tit {
  font-size: 0.21rem;
  margin-top: 0.18rem;
  color: #303133;
  font-weight: bold;
  word-break: break-all;
}

.user-box {
  margin-top: 0.12rem;
  display: flex;
  align-items: center;
  position: relative;

  .user-icon {
    width: 0.4rem;
    height: 0.4rem;
    border-radius: 100%;
    margin-right: 0.06rem;
  }

  .user-name {
    color: #303133;
    font-size: 0.12rem;
    line-height: 0.2rem;
    display: flex;
    align-items: center;

    .user-name-txt {
      // overflow: hidden;
      // text-overflow: ellipsis;
      // white-space: nowrap;
      // width: 3rem;
    }

    .user-level {
      display: inline-block;
      vertical-align: middle;
      width: .5rem;
      height: 0.2rem;
    }

    i {
      width: .5rem;
      height: 0.13rem;
      display: inline-block;
      vertical-align: middle;
      margin-left: 0.04rem;
    }

    i:nth-child(1) {
      background: url(https://img.pandascore.live/static/biqzGAb_G0gfsXd17QeWg_112_28.png) center center no-repeat;
      background-size: 100% 100%;
    }

    i:nth-child(2) {
      background: url(https://img.pandascore.live/static/mibll2JcwsfQOOQg-5V9-_112_28.png) center center no-repeat;
      background-size: 100% 100%;
    }

    i:nth-child(3) {
      background: url(https://img.pandascore.live/static/xjKZXwFoq6HJDcF6vLDJM_112_28.png) center center no-repeat;
      background-size: 100% 100%;
    }

    i:nth-child(4) {
      background: url(https://img.pandascore.live/static/HF9QACEBcRFHFlY7mGtXt_112_28.png) center center no-repeat;
      background-size: 100% 100%;
    }

    i:nth-child(5) {
      background: url(https://img.pandascore.live/static/5EJi_tTg1TiEM_WeZugEV_112_28.png) center center no-repeat;
      background-size: 100% 100%;
    }
  }

  .user-time {
    color: #bfc2cc;
    font-size: 0.12rem;
    max-width: 2.2rem;
  }

  .user-btn-icon {
    width: 0.14rem;
    height: 0.14rem;
    margin-right: .05rem;
  }

  .user-btn {
    background: #E5E5E5;
    border-radius: 10rem;
    // width: .4rem;/
    // height: 0.14rem;
    // line-height: 0.24rem;
    // background-image: url("../../assets/img/icon-follow.png");
    // background-size: 0.14rem;
    // background-repeat: no-repeat;
    // background-position: 0.13rem center;
    color: #838383;
    padding: .03rem 0.12rem;
    box-sizing: border-box;
    cursor: pointer;
    font-size: .12rem;
    // position: absolute;
    // right: 0;
    // top: 0.12rem;
  }

  .user-btn.on {
    background: #E5E5E5;
    font-size: 0.12rem;
    color: #000;
    text-align: center;
    // padding-left: 0;
  }
}

.bbs-box {
  margin-top: 0.12rem;
  color: #303133;
  font-size: 0.16rem;
  line-height: 0.24rem;
  position: relative;
  padding-bottom: 0.32rem;
  word-break: break-all;
  // 文字两端对齐
  text-align: justify;

  .video {
    width: 100%;
    height: 1.6rem;
  }

  img {
    margin-top: 0.12rem;
    width: 3.4rem;
    border-radius: 0.06rem;
  }

  .source {
    position: absolute;
    right: 0;
    bottom: 0.11rem;
    font-size: 0.12rem;
    color: #bfc2cc;
    line-height: 0.17rem;
  }
}

.comment-tit {
  font-size: 0.16rem;
  color: #303133;
  line-height: 0.22rem;
  height: 0.4rem;
  line-height: 0.4rem;
}

.comment-li {
  margin-bottom: 0.12rem;

  .comment-info {
    display: flex;
    align-items: center;
    position: relative;

    .comment-img {
      width: 0.3rem;
      height: 0.3rem;
      border-radius: 100%;
    }

    .comment-name {
      margin-left: 0.05rem;
      margin-right: 0.04rem;
    }

    .comment-name span:first-child {
      font-size: 0.12rem;
      color: #606266;
    }

    .comment-name span:last-child {
      font-size: 0.1rem;
      color: #bfc2cc;
    }

    .comment-zan {
      font-size: 0.12rem;
      color: #909399;
      display: flex;
      align-items: center;
      position: absolute;
      right: 0;
      top: 50%;
      transform: translateY(-50%);

      i {
        display: inline-block;
        vertical-align: middle;
        width: 0.24rem;
        height: 0.24rem;
        background: url(../../assets/img/icon-zan1.png) center center no-repeat;
        background-size: 100% 100%;
      }
    }

    .comment-zan.on {
      color: #29c979;

      i {
        background: url(../../assets/img/icon-zan2.png) center center no-repeat;
        background-size: 100% 100%;
      }
    }
  }

  .comment-txt {
    font-size: 0.14rem;
    color: #303133;
    margin-left: 0.3rem;
    line-height: 0.2rem;
    padding-top: 0.06rem;
  }

  .comment-sublist {
    .comment-sublist-info {
      display: flex;
      align-items: center;
      width: 100%;
      margin-top: 0.12rem;

      .comment-sublist-img {
        width: 0.2rem;
        height: 0.2rem;
        border-radius: 100%;
      }

      .comment-sublist-name {
        margin-left: 0.05rem;
        margin-right: 0.04rem;
      }

      .comment-sublist-name span:first-child {
        font-size: 0.12rem;
        color: #606266;
      }

      .comment-sublist-name span:last-child {
        font-size: 0.1rem;
        color: #bfc2cc;
      }
    }

    .comment-sublist-txt {
      font-size: 0.14rem;
      color: #303133;
      line-height: 0.2rem;
      margin-top: 0.02rem;
      display: flex;

      span {
        color: #bec2cd;
      }
    }

    .comment-subtip {
      margin-top: 0.12rem;
      font-size: 0.12rem;
      color: #29c979;

      i {
        display: inline-block;
        width: 0.09rem;
        height: 0.06rem;
        margin-left: 0.03rem;
        background: url(../../assets/img/icon-down.png) center center no-repeat;
        background-size: 100% 100%;
      }
    }

    .comment-subtip.on {
      i {
        background: url(../../assets/img/icon-up.png) center center no-repeat;
        background-size: 100% 100%;
      }
    }
  }
}

.footer {
  display: flex;
  justify-content: center;
  box-sizing: border-box;
  position: fixed;
  left: 0;
  bottom: 0;
  width: 100%;
  height: .5rem;
  // padding: 0 0.14rem;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  background: #fff;

  .footer-inp {
    width: 2.5rem;
    height: 0.4rem;
    background: #f4f8fb;
    font-size: 0.14rem;
    color: #bfc2cc;
    border-radius: 0.23rem;
    display: flex;
    align-items: center;

    i {
      display: inline-block;
      margin-left: 0.18rem;
      margin-right: 0.03rem;
      width: 0.13rem;
      height: 0.13rem;
      background: url(../../assets/img/icon-bj.png) center center no-repeat;
      background-size: 100% 100%;
    }
  }

  .footer-pl {
    text-align: center;
    font-size: 0.12rem;
    color: #909399;
    line-height: 1;
    margin-left: 0.1rem;
    margin-right: 0.1rem;

    i {
      display: block;
      width: 0.26rem;
      height: 0.26rem;
      background: url(../../assets/img/icon-pl.png) center center no-repeat;
      background-size: 100% 100%;
    }
  }

  .zan_hongkong {}

  .footer-zan_hongkong {
    text-align: center;
    font-size: 0.12rem;
    color: #909399;
    line-height: 1;

    i {
      display: block;
      margin: 0 auto;
      width: 0.26rem;
      height: 0.26rem;
      background: url(../../assets/img/icon-zan3.png) center center no-repeat;
      background-size: 100% 100%;
    }
  }

  .footer-zan_hongkong.on {
    color: #DBAE77;

    i {
      background: url(https://img.pandascore.live/static/like_active_hongkong.png) center center no-repeat;
      background-size: 80% 80%;
    }
  }

  .footer-zan {
    text-align: center;
    font-size: 0.12rem;
    color: #909399;
    line-height: 1;

    i {
      display: block;
      margin: 0 auto;
      width: 0.26rem;
      height: 0.26rem;
      background: url(../../assets/img/icon-zan3.png) center center no-repeat;
      background-size: 100% 100%;
    }
  }

  .footer-zan.on {
    color: #29c979;

    i {
      background: url(../../assets/img/icon-zan4.png) center center no-repeat;
      background-size: 100% 100%;
    }
  }
}

.no-comment-box {
  text-align: center;
}

.no-comment {
  width: 1.34rem;
  height: 1.34rem;
  margin: 0 auto;
  margin-top: 0.29rem;
}

.no-comment-txt {
  font-size: 0.14rem;
  color: #909399;
  text-align: center;
  padding-bottom: 0.4rem;
}

.reply-con {
  position: fixed;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;

  .bg {
    position: fixed;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
  }

  .reply-pop {
    padding: 0.29rem 0.2rem 0;
    -webkit-box-sizing: border-box;
    box-sizing: border-box;
    border-radius: 0.25rem 0.25rem 0 0;
    background: #fff;
    position: absolute;
    left: 0;
    bottom: 0;
    width: 100%;
    height: 3.5rem;
    z-index: 9;

    .textarea-box {
      -webkit-box-sizing: border-box;
      box-sizing: border-box;
      border-radius: 0.25rem 0.25rem 0 0;
      background: #fff;
    }

    textarea {
      display: block;
      font-size: 0.16rem;
      border-radius: 0.05rem;
      padding: 0.15rem;
      -webkit-box-sizing: border-box;
      box-sizing: border-box;
      width: 100%;
      height: 1.6rem;
      resize: none;
      border: none;
      background: #fafafa;
      outline: none;
    }

    /*定义滚动条高宽及背景 高宽分别对应横竖滚动条的尺寸*/
    ::-webkit-scrollbar {
      width: 0.03rem;
      height: 0.03rem;
      // background-color: #F5F5F5;
    }

    /*定义滑块 内阴影+圆角*/
    ::-webkit-scrollbar-thumb {
      background-color: #29c879;
    }

    ::placeholder {
      font-size: 0.16rem;
      color: #bfc2cc;
    }
  }

  .btn-con {
    text-align: right;
    margin-top: 0.14rem;

    .btn-reply {
      display: inline-block;
      height: 0.28rem;
      line-height: 0.28rem;
      width: 0.6rem;
      text-align: center;
      background: #29c879;
      cursor: pointer;
      font-size: 0.12rem;
      color: #fff;
      border-radius: 1rem;
    }
  }
}

.delete-con {
  position: fixed;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  z-index: 10;

  .bg {
    position: fixed;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.55);
  }

  .delete-box {
    position: absolute;
    left: 50%;
    bottom: 0.44rem;
    z-index: 9;
    transform: translateX(-50%);

    .delete-top {
      width: 3.6rem;
      // height: 3.14rem;
      z-index: 11;
      background: #fff;
      text-align: center;
      border-radius: 0.14rem;
      background: #ededed;

      .delete-tit {
        font-size: 0.13rem;
        color: #8f8f8f;
        min-height: 0.4rem;
        // line-height: .9rem;
        border-bottom: 1px solid rgba(17, 17, 17, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0 0.1rem;
        word-break: break-all;
      }

      .delete-item {
        height: .5rem;
        line-height: 0.5rem;
        color: #0a7aff;
        font-size: 0.2rem;
        cursor: pointer;
      }
    }

    .delete-item2 {
      background: #ffffff;
      height: .5rem;
      line-height: .5rem;
      color: #0a7aff;
      font-size: 0.2rem;
      border-radius: 0.14rem;
      text-align: center;
      margin-top: 0.09rem;
      cursor: pointer;
    }
  }
}

.tip {
  position: fixed;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.55);
  z-index: 10;

  .tip-box {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    background: #f2f2f2;
    width: 2.8rem;
    height: 1.22rem;
    border-radius: 0.14rem;
    text-align: center;

    .tip-tit {
      font-size: 0.18rem;
      color: #000000;
      margin-top: 0.12rem;
      margin-bottom: 0.08rem;
      font-weight: bold;
    }

    .tip-txt {
      font-size: 0.13rem;
      color: #000000;
      margin-bottom: 0.14rem;
      line-height: 0.22rem;
    }

    .tip-item {
      display: flex;
      border-top: 1px solid rgba(60, 60, 67, 0.36);

      .tip-btn {
        flex: 1;
        font-size: 0.17rem;
        color: #0a7aff;
        height: 0.44rem;
        line-height: 0.44rem;
        cursor: pointer;
      }

      .tip-btn:first-child {
        border-right: 1px solid rgba(60, 60, 67, 0.36);
      }
    }
  }
}

.loading {
  display: flex;
  justify-content: center;
  align-items: center;
  color: #bfc2cc;
  font-size: .14rem;

  img {
    width: 0.2rem;
    height: 0.2rem;
    margin-right: 0.05rem;
  }
}
</style>
