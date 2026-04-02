<template>
  <div class="match_row flex-col">
    <van-list :loading="loading" :immediate-check="false" :finished="isEnd"
      :finished-text="$t('今日') + totalH5 > 0 ? totalH5 + $t('场') : $t('暂无') + $t('比赛，可从日历中筛选不同日期')"
      :loading-text="$t('加载中')" @load="handleMatchList">
   
      <div class="match_list flex-col" v-for="(item, index) in initialData" :key="index">
        <!-- <van-sticky :offset-top="88"> -->
          <div class="match_list_time flex-y-center">
            <span>
              {{ lang == 'zh_CN' ? dayjs.unix(item.startTime).format('YYYY/MM/DD') :
                dayjs.unix(item.startTime).format('DD/MM/YYYY') }}
            </span>
            <img class="match_list_time_icon" v-if="gameId > 0" @click="showCalendar = true"
              :src="config.public.NUXT_CHANNEL === 'hongkong' ? 'https://img.pandascore.live/static/Schedule_hongkong.png' : 'https://img.pandascore.live/static/I6-k8pOBvE5Je2ABl-ioK_42_42.png'"
              alt="">
          </div>
        <!-- </van-sticky> -->
        <div class="match_list_card flex-col" v-for="(it, ind) in item.list" :key="ind" @click="jumpSuccessful(it)">
          <div class="flex-x-between">
            <div class="flex-y-center">
              <img class="game_icon" :src="handleGameIdList(it.gameId)?.logo" alt="">
              <div class="flex-y-center f10 game_icon_color">
                {{ dayjs.unix(it.startTime).format('HH:mm') }}
                <div style="max-width:1.4rem" class="text_over">{{ it.gameId > 200 || gameId > 200 ? it.leagueName :
                  it.seriesName }}</div>
                <div v-if="it.bo > 0" style="margin-left:0.06rem">BO{{ it.bo }}</div>
              </div>
              <!-- pro -->
              <img class="label_icon" v-if="it.hasPro"
                src="https://img.pandascore.live/static/KONKIjSEK1dZLnr5AfNPX_66_48.png" alt="">
              <!-- 方案 -->
              <img class="label_icon" v-if="it.hasPlan"
                :src="lang == 'zh_CN' ? 'https://img.pandascore.live/static/85GHqoeqTjWjbhUl1iImK_66_48.png' : 'https://img.pandascore.live/static/scheduleplanicon.png'"
                alt="">
              <!--比赛前瞻 -->
              <img class="label_icon" v-if="it.status !== 3 && it.iconType === 0"
                src="https://img.pandascore.live/static/qZCxw7oR8zi5EWSINx96U_44_32.png" alt="" />
              <!-- 主播解说  && (it.gameId > 200 || gameId >= 200)-->
              <img class="label_icon" v-if="it.iconType === 1"
                src="https://img.pandascore.live/static/R4qFg8BAh-CLoPooT1g5o_66_48.png" alt="">
              <!-- 视频直播  && (it.gameId > 200 || gameId >= 200)-->
              <img class="label_icon" v-if="it.iconType === 2"
                src="https://img.pandascore.live/static/NkyjrHCsAG5Qte6YVfqA1_66_48.png" alt="">

              <!-- 体育动画直播 -->
              <img class="label_icon" v-if="it.iconType === 3 && it.gameId > 202"
                src="https://img.pandascore.live/static/i8UuX7HPCyuUZp3LOmqnY_66_48.png" alt="" />
              <!--电竞动画直播 -->
              <img class="esports_icon" v-if="it.iconType === 3 && it.gameId <= 200"
                src="https://img.pandascore.live/static/ab88FOL036rGjzr7_nH-n_48_48.png" alt="" />
            </div>
            <!-- 未开始 -->
            <div class="flex-y-center f10 eee" v-if="it.status === 1">
              {{ $t('未开始') }}
            </div>
            <div class="flex-y-center f10 eee" v-if="it.status === 5">
              {{ $t('延期') }}
            </div>
            <!-- 进行中 -->
            <div class="flex-y-center f10" v-if="it.status === 2">
              <!-- <img class="play_icon" src="https://img.pandascore.live/static/iHwKqqrwUqEp_7w35imY8_36_36.png" alt=""> -->
              <div v-if="it.gameId >= 200 || gameId >= 200" class="shessFontShowWink">
                {{ stateFilter(it) }}
              </div>
              <template v-else-if="it.round">
                <span>{{ $t('第') }}{{ it.round }}{{ $t('局') }}</span>
                <span v-if="it.gameId === 2 || gameId === 2" class="shessFontShowWink">{{ $t('第') }}{{ it.roundNum
                }}{{ $t('回合') }}</span>
                <span v-else class="shessFontShowWink">{{ formatTime(it.gameTime) }}</span>
              </template>
              <span v-else>{{ $t('进行中') }}</span>
            </div>
            <!-- 已结束 -->
            <div class="flex-y-center f10 eee" v-if="it.status === 3">
              {{ $t('已结束') }}

            </div>
          </div>
          <div class="flex-row flex-1">
            <div class="card_side flex-center flex-col">
              <img class="team_logo" :src="it.homeLogo || 'https://img.pandascore.live/default/player.png'" alt="">
              <div class="team_name text_over fw" :style="{ color: it.winTeam === it.home ? '#C6833A' : '#303133' }">
                {{ it.homeName }}</div>
            </div>
            <div class="card_center flex-center flex-col">
              <!--未开始 关注列表 -->
              <div class="flex-center flex-col" v-if="it.status === 1" @click.stop="handleAttention(it)">
                <img class="attention_icon"
                  :src="it.isAttention ? 'https://img.pandascore.live/static/uff_zg8pSWdZm3OcfkGrt_48_45.png' : 'https://img.pandascore.live/static/9Evl0PRrKwJqvshfTybDn_48_45.png'"
                  alt="">
                <div class="score_text" v-if="it.homeWinRate">{{ (it.homeWinRate * 100).toFixed(0) }}% {{ $t('胜率') }}
                  {{ (it.awayWinRate * 100).toFixed(0) }}%</div>
                <div class="score_text" v-else>{{ $t('关注比赛') }}</div>
              </div>

              <template v-else>
                <!-- 比分第一排 -->
                <div class="flex-y-center w100">
                  <div class="card_source_side flex-y-center flex-x-end flex-1">
                    <img class="trophy_icon" v-if="it.winTeam === it.home"
                      src="https://img.pandascore.live/static/AMK5Md_1VyWq7Y6t31UjA_48_48.png" alt="">
                    <div class="red_card" v-if="it.homeRedCard">{{ it.homeRedCard }}</div>
                    <div class="yellow_card" v-if="it.homeYellowCard">{{ it.homeYellowCard }}</div>
                  </div>
                  <!-- 体育 -->
                  <template v-if="it.gameId > 200 || gameId > 200">
                    <div
                      :class="config.public.NUXT_CHANNEL === 'hongkong' ? 'card_source_num flex-center card_source_num_red' : ' card_source_num flex-center'">
                      {{ it.homeScore }} - {{ it.awayScore }}
                    </div>
                  </template>
                  <!-- 电竞 -->
                  <template v-else>
                    <div
                      :class="config.public.NUXT_CHANNEL === 'hongkong' ? 'card_source_num flex-center card_source_num_red' : ' card_source_num flex-center'"
                      v-if="it.homeScore == null || it.awayScore == null">
                      {{ it.homeKill }} - {{ it.awayKill }}
                    </div>
                    <div
                      :class="config.public.NUXT_CHANNEL === 'hongkong' ? 'card_source_num flex-center card_source_num_red' : ' card_source_num flex-center'"
                      v-else>{{ it.homeScore }} - {{ it.awayScore }}
                    </div>
                  </template>
                  <div class="card_source_side flex-y-center flex-1">
                    <div class="yellow_card" v-if="it.awayYellowCard">{{ it.awayYellowCard }}</div>
                    <div class="red_card" v-if="it.awayRedCard">{{ it.awayRedCard }}</div>
                    <img class="trophy_icon" v-if="it.winTeam === it.away"
                      src="https://img.pandascore.live/static/AMK5Md_1VyWq7Y6t31UjA_48_48.png" alt="">
                  </div>
                </div>
                <!-- 比分第二排 -->
                <template v-if="it.status === 2">
                  <div class="score_text" v-if="it.gameId === 202 || gameId === 202">{{ it.homeFirstHalfScore }} {{ $t('半场') }} {{ it.awayFirstHalfScore }}
                    {{ it.homeCornerKick }} {{ $t('角球') }} {{ it.awayCornerKick }}</div>
                  <div class="score_text" v-else-if="it.gameId === 201 || gameId === 202">{{ it.homeThreePointGoals * 3
                  }} {{ $t('三分球') }}
                    {{ it.awayThreePointGoals * 3 }}</div>
                  <div class="score_text" v-else>{{ it.homeScore }} {{ $t('全场') }} {{ it.awayScore }}</div>
                </template>
              </template>

            </div>
            <div class="card_side flex-center flex-col">
              <img class="team_logo" :src="it.awayLogo || 'https://img.pandascore.live/default/player.png'" alt="">
              <div class="team_name text_over" :style="{ color: it.winTeam === it.away ? '#C6833A' : '#303133' }">
                {{ it.awayName }}</div>
            </div>
          </div>
        
          <div class="anchorRoom_vos" v-if="it.anchorRoomVos">
            <div v-for="item in it.anchorRoomVos" :key="item.userName" class="anchorRoom">
              <nuxt-link @click.native.stop :to="`/live/${item.anchorId}`" v-if="item.liveId">
                <img :src="item.userAvatar" alt="" srcset="">
              </nuxt-link>
              <div v-else>
                <img :src="item.userAvatar" alt="" srcset="">
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class=" match_list flex-col" v-if="initialData.length <= 0">
        <van-sticky :offset-top="88">
          <div class="match_list_time flex-y-center">
            <span>
              {{ lang == 'zh_CN' ? dayjs.unix(dayjs().unix()).format('YYYY/MM/DD') :
                dayjs.unix(dayjs().unix()).format('DD/MM/YYYY') }}
            </span>
            <img class="match_list_time_icon" v-if="gameId > 0" @click="showCalendar = true"
              :src="config.public.NUXT_CHANNEL === 'hongkong' ? 'https://img.pandascore.live/static/Schedule_hongkong.png' : 'https://img.pandascore.live/static/I6-k8pOBvE5Je2ABl-ioK_42_42.png'"
              alt="">
          </div>
        </van-sticky>
        <div class="match_list_no">
          <img src="~/assets/h5/404.png" alt="">
        </div>
      </div>
    </van-list>
  </div>
  <!-- 底部弹出 -->
  <van-popup round :show="showBottom" position="bottom" :style="{ height: 'auto' }" v-if="showBottom">
  </van-popup>
  
  <!-- 日历组件 -->
  <van-calendar v-if="showCalendar" :title="$t('比赛日程')" v-model:show="showCalendar" color="#000" :formatter="formatter"
    :min-date="new Date(2023, 0, 1)" :show-confirm="false" @confirm="onConfirm" @month-show="handleMonth" />
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { Dialog, Toast } from 'vant';
import dayjs from 'dayjs';
import { formatTime, handleGameIdList } from '../composables/utils';
import { useRuntimeConfig } from '#app';
// import useRequest from '~/composables/useRequest';

const router = useRouter();
const { t } = useI18n();
const config = useRuntimeConfig();

// Props
const props = defineProps({
  initialData: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  },
  isEnd: {
    type: Boolean,
    default: false
  },
  totalH5: {
    type: Number,
    default: 0
  },
  gameId: {
    type: Number,
    default: 0
  },
  showBottom: {
    type: Boolean,
    default: false
  },
  date: {
    type: Number,
    default: 0
  },
  option: {
    type: Number,
    default: 1
  },
  leagueIds: {
    type: Array,
    default: () => []
  }
});
console.log(props.initialData);


// Emits
const emit = defineEmits([
  'load',
  'attention',
  'jump',
  'show-calendar',
  'update:showBottom',
  'update:date',
  'update:option'
]);

// 响应式变量
const showCalendar = ref(false);
const calendar = ref([]);
const lang = computed(() => {
  return config.public.NUXT_I18N_LOCALE || 'zh_CN';
});

// 方法
const handleMatchList = () => {
  emit('load');
};

const jumpSuccessful = (item: any) => {
  emit('jump', item);
};

const handleAttention = async (item: any) => {
  emit('attention', item);
};

// 日历相关方法
const handleCalendar = async (time: number) => {
  try {
    const { result, status } = await useRequest.get("/java/match/calendar", {
      date: time || dayjs().startOf("month").unix(),
      gameId: props.gameId,
      leagueIds: props.leagueIds.join(","),
    });
    if (status === "success") {
      calendar.value = calendar.value.concat(result);
    }
  } catch (error) {
    console.error('获取日历数据失败:', error);
  }
};

const handleMonth = (e: any) => {
  handleCalendar(dayjs(e.date).unix());
};

const onConfirm = (e: any) => {
  showCalendar.value = false;
  emit('update:date', dayjs(e).unix());
  
  // 根据选择的日期更新option值
  const selectedDate = dayjs(e).unix();
  const todayStart = dayjs().startOf("day").unix();
  if (selectedDate >= todayStart) {
    emit('update:option', 1);
  } else {
    emit('update:option', 2);
  }
  
  // 触发加载新数据
  handleMatchList();
};

const formatter = (day: any) => {
  if (calendar.value) {
    const dateItem = dayjs(day.date).format("YYYY/MM/DD");
    calendar.value.map((item: any) => {
      if (dayjs.unix(item.date).format("YYYY/MM/DD") === dateItem) {
        day.bottomInfo = item.matchCount + t("场");
      }
    });
  }
  if (!day.bottomInfo) {
    day.type = "disabled";
  }
  return day;
};

// 监听showCalendar变化
watch(showCalendar, (newValue) => {
  if (newValue) {
    emit('show-calendar');
    // 初始化日历数据
    calendar.value = [];
    handleCalendar();
  }
});

// 监听gameId变化，重置日历数据
watch(() => props.gameId, () => {
  if (showCalendar.value) {
    calendar.value = [];
    handleCalendar();
  }
});

// 赛事状态过滤
const stateFilter = (item: any) => {
  if (item.gameId === 202 || item.gameId === 205) {
    return item.periodText;
  } else if (item.gameId === 201) {
    return `${item.periodText}`;
  } else if (item.gameId === 204) {
    return `${item.periodText}`;
  } else if (item.gameId === 203) {
    return `${item.periodText}`;
  } else if (item.gameId === 206) {
    return `${item.periodText}`;
  } else if (item.gameId === 207) {
    return `${item.periodText}`;
  } else if (item.gameId === 208) {
    return `${item.periodText}`;
  } else if (item.gameId === 209) {
    return `${item.periodText}`;
  } else if (item.gameId === 210) {
    return `${item.periodText}`;
  } else if (item.gameId === 211) {
    return `${item.periodText}`;
  } else {
    return `${item.periodText}`;
  }
};
</script>

<style lang="less" scoped>
.match_row {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.match_list {
  width: 100%;
  overflow: hidden;
}

.match_list_time {
  width: 100%;
  height: 40px;
  background: #f5f5f5;
  padding: 0 15px;
  font-size: 14px;
  color: #303133;
  justify-content: space-between;
}

.match_list_time_icon {
  width: 20px;
  height: 20px;
}

.match_list_card {
  width: 100%;
  padding: 12px 15px;
  border-bottom: 1px solid #f0f0f0;
  background: #fff;
}

.flex-x-between {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.flex-y-center {
  display: flex;
  align-items: center;
}

.game_icon {
  width: 20px;
  height: 20px;
  margin-right: 8px;
}

.f10 {
  font-size: 12px;
  color: #606266;
}

.game_icon_color {
  color: #606266;
  gap: 8px;
}

.text_over {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.label_icon {
  width: 32px;
  height: 24px;
  margin-left: 6px;
}

.esports_icon {
  width: 24px;
  height: 24px;
  margin-left: 6px;
}

.eee {
  color: #909399;
}

.shessFontShowWink {
  animation: wink 1s infinite;
}

@keyframes wink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.flex-row {
  display: flex;
  width: 100%;
}

.flex-1 {
  flex: 1;
}

.card_side {
  width: 24%;
  align-items: center;
}

.flex-center {
  display: flex;
  justify-content: center;
  align-items: center;
}

.flex-col {
  flex-direction: column;
}

.team_logo {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-bottom: 6px;
}

.team_name {
  font-size: 14px;
  text-align: center;
  width: 100%;
}

.fw {
  font-weight: 600;
}

.card_center {
  width: 52%;
  align-items: center;
}

.attention_icon {
  width: 24px;
  height: 22px;
  margin-bottom: 6px;
}

.score_text {
  font-size: 12px;
  color: #606266;
}

.w100 {
  width: 100%;
}

.card_source_side {
  justify-content: flex-end;
}

.trophy_icon {
  width: 24px;
  height: 24px;
  margin-left: 6px;
}

.red_card {
  width: 16px;
  height: 16px;
  background: #ff4949;
  color: #fff;
  font-size: 10px;
  line-height: 16px;
  text-align: center;
  border-radius: 2px;
  margin-left: 4px;
}

.yellow_card {
  width: 16px;
  height: 16px;
  background: #ffc107;
  color: #fff;
  font-size: 10px;
  line-height: 16px;
  text-align: center;
  border-radius: 2px;
  margin-left: 4px;
}

.card_source_num {
  font-size: 18px;
  font-weight: 600;
  color: #e6a23c;
  width: 80px;
}

.card_source_num_red {
  color: #f56c6c;
}

.anchorRoom_vos {
  display: flex;
  margin-top: 10px;
  gap: 10px;
  flex-wrap: wrap;
}

.anchorRoom {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  overflow: hidden;
}

.anchorRoom img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.match_list_no {
  width: 100%;
  height: 300px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.match_list_no img {
  width: 120px;
  height: 120px;
}
</style>