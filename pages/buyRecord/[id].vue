<template>
  <NavBar
    :title="$t('购买详情')"
  >
    <img
      class="nav_left"
      src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
      alt=""
    />
  </NavBar>
  <div class="trial-detail-page" ref="shareDom">
    <!-- <div class="scheme-detail-container"> -->
    <!-- 方案头部信息 -->
    <div class="scheme-header" v-if="planDetail">
      <div class="scheme-header-content">
        <div class="yuan yuan1"></div>
        <div class="yuan yuan2"></div>
        <div class="scheme-type">
          <div class="scheme-type-cont">
            <div>
              <span>{{
                getPlayTypeText((planDetail as any)?.tcType, (planDetail as any)?.playTyps.length)
              }}</span>
              <span v-if="(planDetail as any)?.tcType != 41"
                >【{{ (planDetail as any)?.freePass }}】</span
              >
            </div>
            <div class="scheme-type-item">
              <span class="plan-no">{{ (planDetail as any)?.orderNo }}</span>
              <!-- <span> {{ (userInfo as any)?.mobile }}</span> -->
            </div>
          </div>
          <span :class="{'copy': true, show_copy_btn: isVisible}" @click="copyToClipboard((planDetail as any).orderNo,'订单号')">订单号复制</span>
        </div>
        <div class="scheme-stats">
          <div class="stat-item">
            <span class="stat-label">金额</span>
            <span class="stat-value"
              >{{ planDetail.numberNotes }}注{{ planDetail.multiple }}倍{{
                planDetail.amount
              }}元</span
            >
          </div>
          <div class="stat-item">
            <span class="stat-label">预计奖金</span>
            <span class="stat-value">{{
              planDetail.estimatedAmount || "--"
            }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">状态</span>
            <!-- <span class="stat-value">{{
              getStatusText(planDetail)
            }}</span> -->

            <span class="stat-value" :style="{ color: statusText.color }">
              {{ statusText.text }} 
              <span v-if="planDetail.status == 1">中奖</span>
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- 模拟选单详情表格 -->
    <div
      class="bet-detail"
      v-if="planDetail && planDetail.playTyps && planDetail.playTyps.length > 0"
    >
      <table class="bet-table" color="#e2bbb3">
        <thead>
          <tr class="bet-table-row">
            <th>玩法</th>
            <th>你的选择</th>
            <th>彩果</th>
            <!-- <th>倍数</th> -->
          </tr>
        </thead>
        <tbody>
          <template
            v-for="(playItem, playIndex) in planDetail.playTyps"
            :key="playIndex"
          >
            <!-- 比赛信息行 -->
            <tr>
              <td colspan="3" class="match-info">
                <div>
                  {{ formatMatchTime(playItem.matchTime) }} [{{
                    playItem.comp
                  }}] {{ playItem.home }} VS
                  {{ playItem.away }}
                </div>
              </td>
            </tr>

            <!-- 遍历每个玩法类型，进行行合并 -->
            <template
              v-for="(group, groupIndex) in groupByPlayType(
                playItem.oddsStatus
              )"
              :key="groupIndex"
            >
              <tr v-for="(oddsItem, oddsIndex) in (group as any).items" :key="oddsIndex">
                <!-- 玩法列：第一行显示玩法名称并设置rowspan，其他行隐藏 -->
                <td v-if="oddsIndex === 0" :rowspan="(group as any).count">
                  {{ getPlayTypeName((group as any).type) }}
                </td>
                <td v-else style="display: none"></td>

                <!-- 选择内容列 -->
                <td :class="{'checked':oddsItem.winstatus == '1','checked-loss':oddsItem.winstatus == '0' && planDetail.status != '9','checkedRes': planDetail.status == '9'}">

                  <div class="odds-list">
                    <div v-if="oddsItem.spf" class="selected-odd">
                      {{ formatSPF(oddsItem.spf, planDetail.tcType) }}
                    </div>
                    <div v-if="oddsItem.rq" class="selected-odd">
                      {{ formatRQ(oddsItem.rq) }}
                    </div>
                    <div v-if="oddsItem.bf" class="selected-odd">
                      {{ formatBF(oddsItem.bf) }}
                    </div>
                    <div v-if="oddsItem.bqc" class="selected-odd">
                      {{ formatBQC(oddsItem.bqc) }}
                    </div>
                    <div v-if="oddsItem.jq" class="selected-odd">
                      {{ formatJQ(oddsItem.jq) }}
                    </div>
                  </div>
                </td>

                <!-- 赛果列：第一行设置rowspan，:rowspan="(group as any).count"其他行隐藏 -->
                <td v-if="oddsIndex === 0" :rowspan="(group as any).count" :class="[getMatchResult((group as any), 'judgment') ? 'checkedRes' : '']">
                  {{ getMatchResult((group as any)) }}
                </td>
                <!-- <td v-else style="display: none"></td> -->

                <!-- 倍数列：第一行设置rowspan，其他行隐藏 -->
                <!-- <td v-if="oddsIndex === 0" :rowspan="(group as any).count">
                  {{ (group as any).multiple }}
                </td> -->
                <td v-else style="display: none"></td>
              </tr>
            </template>
          </template>
        </tbody>
      </table>
    </div>
    <div class="note-section" v-show="!isVisible">
      <!-- 内容区（默认不可编辑） -->
      <div class="note-content" v-if="matchNotes && matchNotes.length > 0">
        <div v-for="(item, index) in matchNotes" :key="index">
          <p>
            {{ item.matchNum }} [{{ item.comp }}] {{ item.home }} VS
            {{ item.away }}
          </p>
          <p>
            {{ item.note }}
          </p>
        </div>
      </div>

      <!-- 编辑区（默认显示） -->
      <div class="note-edit">
        <button class="btn-edit-note" @click="handleEditNote">编辑笔记</button>
      </div>
    </div>
    <!-- </div> -->
    <!-- 操作按钮 -->
    <div
      class="action-buttons"
      v-show="!isVisible && route.query.from !== 'civilian-picks'"
    >
      <!-- <button class="btn btn-fd" v-if="isPublished" @click="handleAnotherBet">
        发单
      </button> -->
      <van-button type="primary" @click="onlineState.visible = true">联系</van-button> 
      <van-button class="btn-fx" type="primary"  @click="saveAsImage">分享</van-button>
      
      <!-- <button class="btn btn-fx">线上购买</button>
      <button class="btn btn-fx">线下购买</button> -->
    </div>
    <!-- 笔记弹窗 -->
    <van-popup
      v-model:show="notePanelVisible"
      position="bottom"
      :round="true"
      offset="[0, 8]"
      class="max-height-popup"
    >
      <div class="note-popup">
        <div class="note_list_box">
          <div v-for="(item, index) in noteContent" :key="index">
            <p>
              {{ item.matchNum }} [{{ item.comp }}] {{ item.home }} VS
              {{ item.away }}
            </p>
            <van-field
              v-model="item.matchNote"
              type="text"
              placeholder="请输入笔记内容"
            />
          </div>
        </div>
        
        <div class="note-actions">
          <van-button type="default" @click="closeNotePanel">取消</van-button>
          <van-button type="primary" @click="saveNote">确定</van-button>
        </div>
      </div>
    </van-popup>

    <!-- 联系弹框 -->
    <van-action-sheet class="max-height-popup" 
    v-model:loading="onlineState.loading"
    title="本店联系方式" closeable="true"
     v-model:show="onlineState.visible">
      <div class="line-customer">    
        <!-- <div class="line-customer-item">
          <van-icon name="phone" />
          <span>在线客服</span>
          <span class="customer-content">13800000000</span>
          <van-button plain type="warning" size="small">立即联系</van-button>
        </div> -->
        
        <div class="line-customer-item">
          <van-icon name="phone" size="20" color="#eb0d0dff" />
          <span>联系电话：</span>
          <span class="customer-content">{{onlineState.phone}}</span>
          <van-button plain type="warning" size="small" @click="copyToClipboard(onlineState.phone,'手机号')">复制到本地</van-button>
        </div>

         <van-collapse v-model="onlineState.activeName" ref="collapse">
          <van-collapse-item name="2">
            <template #title>
              <div class="line-customer-item">
                <van-icon name="wechat" size="25" color="rgb(50 149 63)" />                
                <span>在线客服:</span>
                <span class="customer-content">在线客服电话..</span>
                <span class="title-right">内容</span>
              </div>
            </template>
            <div class="customer-content">
              <img :src="onlineState.qrcodeUrl" alt="在线客服" class="customer-image" />
              <van-button type="danger" size="small" @click="contactService">保存到相册</van-button>
            </div>
          </van-collapse-item>           
        </van-collapse>

      </div>
    </van-action-sheet>

  </div>
</template>

<script setup lang="ts">
import html2canvas from "html2canvas";
import { showToast } from 'vant';
import useRequest from '@/composables/useRequest';
import { useCookie, useRoute, useRouter } from 'nuxt/app';
import { ref, onMounted,reactive } from 'vue';
const notePanelVisible = ref(false);
const onlineState = reactive({
  visible: false,
  qrcodeUrl: '', //生成的二维码图片
  activeName: ["2"], //联系折叠
  phone: '',
  loading: false,
  addCount: 0, // 一次页面只能调用一次
})

// 分享DOM引用
const shareDom = ref(null);
// 方案详情数据
const planDetail = ref<any>(null);
const noteContent = ref<any>([]);
const isVisible = ref(false);
// 发布成功状态
const isPublished = ref(true);
const userInfo = (useCookie("userInfo") as any) || {};
// 返回操作
const goBack = () => {
  // 可结合路由实现页面返回，示例：router.push('/')
  console.log("返回上一页");
};
// 工具函数
const formatMatchTime = (timestamp: number): string => {
  const date = new Date(timestamp * 1000);
  const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  return weekdays[date.getDay()];
};

//彩种类型 （22-竞足  21-竞篮  31-北单胜负过关  32-北单指数  41-14场胜负/任选9场   42半全场  43进球彩）
const getPlayTypeText = (num: any, len: number) => {
  console.log(num, len);
  if (num == 41) {
    if (len == 14) {
      return "14场";
    } else if (len == 9) {
      return "任选9场";
    }
  }
  const typeMap: any = {
    "22": "竞足",
    "21": "竞篮",
    "31": "北单胜负过关",
    "32": "北单指数",
    "41": "14场胜负/任选9场",
    "42": "半全场",
    "43": "进球彩",
  };
  return typeMap[num] || "其他";
};
// 再来一单操作
const handleAnotherBet = async () => {
  // 接口调用
  try {
    const res = await useRequest.get("/java/plan/sd", {
      id: planDetail.value?.id,
    });
    showToast("发布成功");
    isPublished.value = false;
  } catch (error) {
    console.log(error);
  }
};


// 保存为图片（分享功能）
const saveAsImage = () => {
  isVisible.value = true;
  setTimeout(async () => {
    try {
      const canvas = await html2canvas(shareDom.value, {
        scale: window.devicePixelRatio || 2,
        useCORS: true,
        letterRendering: true,
        logging: false,
        allowTaint: true,
        backgroundColor: null,
        removeContainer: false,
        imageTimeout: 30000,
        windowWidth: shareDom.value.offsetWidth,
        windowHeight: shareDom.value.offsetHeight,
        textRendering: "optimizeLegibility",
        taintTest: false,
        cacheBust: true,
      });

      if (canvas.width === 0 || canvas.height === 0) {
        console.error("Canvas is empty");
        showToast("生成图片失败");
        isVisible.value = false;
        return;
      }

      const imgUrl = canvas.toDataURL("image/png");
      if (!imgUrl || imgUrl.length < 10) {
        console.error("Invalid image data URL");
        showToast("生成图片失败");
        isVisible.value = false;
        return;
      }

      // 检测是否在移动设备上
      const isMobile =
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent
        );
      // 检测是否在 iOS 上
      const isIOS =
        /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
      // 检测是否在微信内置浏览器中
      const isWechat = /MicroMessenger/.test(navigator.userAgent);

      if (isWechat || isIOS || isMobile) {
        // 移动设备上显示预览并提示长按保存
        showImagePreview(imgUrl);
        showToast("请长按图片保存到相册");
      } else {
        // 桌面浏览器使用原有下载方式
        downloadImage(imgUrl, `${route.params.id}详情.png`);
      }
    } catch (error) {
      console.error("保存图片失败:", error);
      showToast("保存失败，请重试");
    } finally {
      setTimeout(() => {
        isVisible.value = false;
      }, 500);
    }
  }, 300);
};

// 显示图片预览的函数
const showImagePreview = (imgUrl:any) => {
  // 创建一个全屏的图片预览层
  const previewContainer = document.createElement("div");
  previewContainer.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.9);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 9999;
  `;

  const img = document.createElement("img");
  img.src = imgUrl;
  img.style.maxWidth = "90%";
  img.style.maxHeight = "80%";
  img.style.objectFit = "contain";

  const closeBtn = document.createElement("div");
  // 关闭按钮
  closeBtn.innerHTML = `<img src="https://file.jiezubifen.com/icon/UI_icon_expert_closebtn.png" alt="关闭" style="width: .24rem; height: .24rem;">`;
  // 修改关闭按钮样式，使其始终在右上角
  closeBtn.style.cssText = `
    position: absolute;
    top: 20px;
    right: 20px;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 2px 5px rgba(0,0,0,0.3);
    padding: 4px;
    box-sizing: border-box;
  `;

  closeBtn.addEventListener("click", () => {
    document.body.removeChild(previewContainer);
  });

   // 添加保存提示
  const saveHint = document.createElement("div");
  saveHint.style.cssText = `
    position: absolute;
    bottom: 2%;
    left: 50%;
    transform: translateX(-50%);
    color: #fff;
    font-size: 14px;
    text-align: center;
    padding: 10px 15px;
    background: #0059FF; 
    border-radius: 20px;
    backdrop-filter: blur(10px);
  `;
  saveHint.textContent = "保存图片";
  
  previewContainer.appendChild(img);
  previewContainer.appendChild(closeBtn);
  previewContainer.appendChild(saveHint);
  document.body.appendChild(previewContainer);
  // 检测是否在移动设备上
  const isMobile =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
  // 检测是否在 iOS 上
  const isIOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  // 检测是否在微信内置浏览器中
  const isWechat = /MicroMessenger/.test(navigator.userAgent);

    // 检测是否处于APP环境
  const isApp = isMobile && typeof window !== 'undefined' && typeof (window as any).AppInterface !== 'undefined' || 
              isIOS && typeof window !== 'undefined' && typeof (window as any).webkit !== 'undefined' && typeof (window as any).webkit.messageHandlers !== 'undefined';
  
  
  if (isWechat || isIOS && !isApp) {
      saveHint.textContent = `长按图片保存到相册`;
      return;
  }    
              
  if (isApp || isMobile) {
    saveHint.textContent = `请截图保存`;
    return;
  }

  saveHint.addEventListener("click", () => {      
      if (isApp) {
        // 调用APP接口保存图片
        saveImageToServer(imgUrl)
        setTimeout(() => {
          document.body.removeChild(previewContainer); 
        }, 300);
        return;
      }
      // 桌面浏览器使用原有下载方式
      downloadImage(imgUrl, `${route.params.id}详情.png`);
      setTimeout(() => {
        document.body.removeChild(previewContainer); 
      }, 300);
  });
};
// 下载图片工具函数
const downloadImage = (imgUrl:any, fileName:any) => {
  try {
    const link = document.createElement("a");
    const safeFileName = fileName || "default_filename.png";
    link.href = imgUrl;
    link.download = safeFileName;
    link.style.display = "none";
    document.body.appendChild(link);

    // 尝试不同的点击触发方式以增加兼容性
    if (typeof link.click === "function") {
      link.click();
    } else {
      // 备用方式
      const clickEvent = new MouseEvent("click", {
        view: window,
        bubbles: true,
        cancelable: true,
      });
      link.dispatchEvent(clickEvent);
    }

    setTimeout(() => {
      document.body.removeChild(link);
    }, 100);
  } catch (error) {
    console.error("下载图片失败:", error);
    // 如果下载失败，显示预览
    showImagePreview(imgUrl);
    showToast("下载失败，请长按图片保存");
  }
};

// 按玩法类型分组函数
const groupByPlayType = (oddsStatus: any) => {
  if (!oddsStatus || !oddsStatus.length) return [];

  // 创建分组对象
  const groups: any = {};

  // 遍历所有赔率项，按玩法类型分组
  oddsStatus.forEach((item:any) => {
    // 确定玩法类型
    let playType = null;
    let winstatus = null;
    if (item.spf) {      
      playType = "spf";
      item.winstatus = item.spfStatus || '0'
    }
    else if (item.rq){
      playType = "rq";
      item.winstatus = item.rqStatus || '0'
    } 
    else if (item.bf) {      
      playType = "bf";      
      item.winstatus = item.bfStatus || '0'
    }else if (item.bqc){      
      playType = "bqc";     
      item.winstatus = item.bqcStatus || '0'
    }else if (item.jq){
      playType = "jq";      
      item.winstatus = item.jqStatus || '0'
    }
    if (playType) {
      if (!groups[playType]) {
        groups[playType] = {
          type: playType,
          items: [],
          count: 0,
          winstatus:winstatus
        };
      }
      groups[playType].items.push(item);
      groups[playType].count++;
    }
  });
  // 转换为数组并返回
  return Object.values(groups);
};
// 获取玩法名称
const getPlayTypeName = (item: any) => {
  // 判断是否传入的是类型字符串
  if (typeof item === "string") {
    const typeMap = {
      spf: "胜平负",
      rq: "让球",
      bf: "比分",
      bqc: "半全场",
      jq: "总进球",
    };
    return typeMap[item] || "其他";
  }

  // 根据实际投注字段判断玩法类型
  if (item.spf) return "胜平负";
  if (item.rq) return "让球";
  if (item.bf) return "比分";
  if (item.bqc) return "半全场";
  if (item.jq) return "总进球";
  return "其他";
};

// 获取比赛结果
const getMatchResult = (item: any, type = 'matchName') => {
    // spf": "", //足球胜平负，顺序：结果,赔率；结果：3-主胜、1-平、0-客胜，*代表无效比赛，sp为空
    // "rq": "",  //足球让球胜平负，顺序：让球,结果,赔率；结果：3-主胜、1-平、0-客胜，*代表无效比赛，sp为空
    // "bf": "", //足球比分（-1:-A ：负其他；-1:-H：胜其它；-1:-D：平其它），顺序：结果,赔率，结果为*代表无效比赛，sp为空
    // "jq": "", //足球进球，顺序：结果,赔率，结果为*代表无效比赛，sp为空
    // "bqc": "",  //足球半全场，顺序：半场结果,全场结果,赔率；结果：3-主胜、1-平、0-客胜，*代表无效比赛，sp为空
  // 根据状态字段判断是否中奖
  // 投注时选择主队的结果，和实际比赛结果，是否相等 返回b


  if (
    typeof item === "object" &&
    item.type &&
    item.items &&
    item.items.length > 0
  ) {
    // 如果传入的是group对象，获取该类型下的第一个item
    const typeMap = {
      spf: "spfStatus",
      rq: "rqStatus",
      bf: "bfStatus",
      bqc: "bqcStatus",
      jq: "jqStatus",
    };


    const firstItem = item.items[0];
    
    // firstItem确定玩法类型
    switch (item.type) {
      case "spf":
        if (!firstItem.rightContent) return '-';
        return formatSPF(firstItem.rightContent, planDetail.value?.tcType);
      case "rq":
        if (!firstItem.rightContent) return '-';
        return formatRQ(firstItem.rightContent);
      case "bf":
        if (!firstItem.rightContent) return '-';
        return formatBF(firstItem.rightContent)
      case "bqc":
        if (!firstItem.rightContent) return '-';
        return formatBQC(firstItem.rightContent, 'getName')
        // return firstItem.bqcStatus === 1 ? "中奖" : "未中奖";
      case "jq":
        if (!firstItem.rightContent) return '-';
        return formatJQ(firstItem.rightContent)
      default:
        return "-";
    }

    const statusKey = typeMap[item.type];
    console.log(statusKey, '222test');

    // 检查对应类型的状态
    if (firstItem[statusKey] === 1) {
      const statusTextMap = {
        spfStatus: "中奖",
        rqStatus: "中奖",
        bfStatus: "中奖",
        bqcStatus: "中奖",
        jqStatus: "中奖",
      };
      return statusTextMap[statusKey] || "中奖";
    } else if (firstItem[statusKey] === 0) {
      return "未中奖";
    } else if (firstItem[statusKey] === 9) {
      return "--";
    }
    return "-";
  } else if (typeof item === "string") {
    // 如果传入的是类型字符串，返回通用状态
    // 实际使用中，我们应该传入group对象而非字符串
    return "-";
  }

  // 检查各个玩法的状态 0未中  1中奖  9未开奖
  if (
    item.spfStatus === 1 ||
    item.rqStatus === 1 ||
    item.bfStatus === 1 ||
    item.bqcStatus === 1 ||
    item.jqStatus === 1
  ) {
    return "中奖";
  }
  if (
    item.spfStatus === 0 ||
    item.rqStatus === 0 ||
    item.bfStatus === 0 ||
    item.bqcStatus === 0 ||
    item.jqStatus === 0
  ) {
    return "未中奖";
  }
  return "-";
};

// 获取状态文本 status 1中奖  0未中奖  9待开奖  2待出票
// const getStatusText = (item) => {
//   if(
//     item.status === 9
//   ){
//     return "待开奖";
//   }else if(item.status === 2){
//     return "待出票";
//   }else if(item.status === 0){
//     return "未中奖";
//   }else if(item.status === 1){
//     const es = String(item.exchangeStatus);
//     let subStatus = '待兑奖';
//     if (es === '2') subStatus = '可兑奖';
//     if (es === '3') subStatus = '已兑奖';
//     return `已中奖 ${subStatus}`;
//   }
// };

const statusText = computed(() => getStatusText(planDetail.value))

const exchangeStatusConfig = {
  '1': {
    text: '待兑奖',
    color: '#3FCC6B', // 红色
  },
  '2': {
    text: '可兑奖',
    color: '#DC3223', // 绿色
  },
  '3': {
    text: '已兑奖',
    color: '#969696', // 灰色
  },
   '4': {
    text: '已兑奖',
    color: '#969696', // 灰色
  },
};
const statusConfig = {
  9: {
    text: '待开奖',
    color: '#969696',
  },
  2: {
    text: '待出票',
    color: '#969696',
  },
  0: {
    text: '未中奖',
    color: '#363636',
  },
  4: {
    text: '退款',
    color: '#363636',
  },
};
function getStatusText(item: any) {
  if (!item) return { text: '', color: '#333' };
  
  const status = Number(item.status);
  // 已中奖
  if (status === 1) {
    const es = String(item.exchangeStatus || '1');
    const exchange = exchangeStatusConfig[es as keyof typeof exchangeStatusConfig] || exchangeStatusConfig['1'];

    return {
      text: `${exchange.text}`,
      color: exchange.color,
    };
  }

  // 其他状态
  return (
    statusConfig[status as keyof typeof statusConfig] || {
      text: '',
      color: '#333',
    }
  );
}
const halfFullMap = {
  33: "胜胜",
  31: "胜平",
  30: "胜负",
  13: "平胜",
  11: "平平",
  10: "平负",
  "03": "负胜",
  "01": "负平",
  "00": "负负",
};
// 比分映射（与MoreOptions.vue中的indexMap保持一致）
const scoreTextMap = {
  "1:0": "1:0",
  "2:0": "2:0",
  "2:1": "2:1",
  "3:0": "3:0",
  "3:1": "3:1",
  "3:2": "3:2",
  "4:0": "4:0",
  "4:1": "4:1",
  "4:2": "4:2",
  "5:0": "5:0",
  "5:1": "5:1",
  "5:2": "5:2",
  胜其他: "胜其他",
  "0:0": "0:0",
  "1:1": "1:1",
  "2:2": "2:2",
  "3:3": "3:3",
  平其他: "平其他",
  "0:1": "0:1",
  "0:2": "0:2",
  "1:2": "1:2",
  "0:3": "0:3",
  "1:3": "1:3",
  "2:3": "2:3",
  "0:4": "0:4",
  "1:4": "1:4",
  "2:4": "2:4",
  "0:5": "0:5",
  "1:5": "1:5",
  "2:5": "2:5",
  负其他: "负其他",
};
// 格式化胜平负
const formatSPF = (spf, tcType) => {
  // 14串1 胜平负 格式：3,1.5
  // 9串1 胜平负 格式：3,1.5,0,1.5,2,1.5
  if (tcType === 41) {
    const parts = spf.split(",");
    if (parts.length < 1) return spf;
    const resultMap = { 3: "主胜", 1: "平", 0: "客胜" };
    const resultText = resultMap[parts[0]];
    console.log(resultText);
    return `${resultText}`;
  } else {
    const parts = spf && spf.split(",") || 0;
    console.log(parts);
    if (parts.length < 2) return spf;
    const resultMap = { 3: "胜", 1: "平", 0: "负" };
    const resultText = resultMap[parts[0]] || parts[0];
    console.log(resultText, 'resultText');
    return `${resultText} ${parts[1]}`;
  }
};

// 格式化让球胜平负
const formatRQ = (rq) => {
  if (!rq || rq === "" || rq === "*") return "";
  const parts = rq.split(",");
  if (parts.length < 3) return rq;
  const resultMap = { 3: "胜", 1: "平", 0: "负" };
  const resultText = resultMap[parts[1]] || parts[1];
  return `[${parts[0]}]${resultText} ${parts[2]}`;
};

// 格式化比分
const formatBF = (bf) => {
  if (!bf || bf === "" || bf === "*") return "";
  const parts = bf.split(",");
  if (parts.length < 2) return bf;
  let resultText = parts[0];
  // 根据比分映射表转换特殊格式
  if (scoreTextMap[resultText]) {
    resultText = scoreTextMap[resultText];
  }

  return `${resultText} ${parts[1]}`;
};

// 格式化总进球
const formatJQ = (jq) => {
  if (!jq || jq === "" || jq === "*") return "";
  const parts = jq.split(",");
  if (parts.length < 2) return jq;
  return `${parts[0]}球 ${parts[1]}`;
};

// 格式化半全场
const formatBQC = (bqc:any, getName:string) => {  
  if (!bqc || bqc === "" || bqc === "*") return "";
  if (getName === 'getName') {
    let arr1 = bqc.split(',')[0] || 0
    let arr2 = bqc.split(',')[1] || 0
    let arr3 = bqc.split(',')[2] || 0
    bqc = `${arr1}${arr2},${arr3}`
  }
  if (!bqc || bqc === "" || bqc === "*") return "";
  const parts = bqc.split(",");
  // if (parts.length < 3) return bqc;
  // 前两位组合成半全场key
  const bqcKey = `${parts[0]}`;
  const resultText = halfFullMap[bqcKey];
  return `${resultText} ${parts[1]}`;
};

// 打开笔记面板
const token = useCookie("token");
const router = useRouter();
const matchNotes = ref<any>([]); // 存储比赛笔记

// 打开笔记对话框
const handleEditNote = (match: any) => {
  if (!token.value) {
    showToast("请先登录, 再进行操作");
    router.push("/login");
  } else {
    // 检查是否有已保存的笔记
    noteContent.value =
      planDetail.value?.playTyps.map((item) => ({
        ...item,
        matchNote: item.matchNote || "",
      })) || [];
    notePanelVisible.value = true;
  }
};
// 关闭笔记面板
const closeNotePanel = () => {
  notePanelVisible.value = false;
  noteContent.value = [];
};

// 保存笔记
const saveNote = async () => {
  if (!noteContent.value.length) {
    showToast("笔记内容不能为空");
    return;
  }

  try {
    const planNotes = noteContent.value.map((item) => ({
      tcPlanId: planDetail.value?.id,
      matchId: item.matchId,
      note: item.matchNote,
    }));

    const params = {
      planNotes: planNotes,
    };
    console.log(params);

    await useRequest.post("/java/plan/update", params);
    showToast("笔记更新成功");

    // 关闭弹窗并刷新列表
    notePanelVisible.value = false;
  } catch (error) {
    console.error("保存笔记失败:", error);
    showToast("保存失败，请重试");
  }
};

// 保存微信聊天图片保存
const contactService = () => {
  showImagePreview(onlineState.qrcodeUrl);
  // downloadImage(onlineState.qrcodeUrl, `wechat_${onlineState.phone}.png`)
  
};

// 将手机号复制到粘贴板
const copyToClipboard = (copyValue:any,typeName: string) => {  
  const input = document.createElement('input');
  input.value = copyValue;
  document.body.appendChild(input);
  input.select();
  document.execCommand('copy');
  document.body.removeChild(input);
  showToast(`${typeName}已复制到剪贴板`);
};

// 从路由参数中获取planId
const route = useRoute();
const planId = route.params.id;
// 查询接口
const queryPlanDetail = async () => {
  try {
    const { result, status } = await useRequest.get("/java/tc_plan_operation/detail", {
      id: planId,
    });
    console.log("接口返回数据:", result, status);
    planDetail.value = result;
    matchNotes.value = result.playTyps || [];
  } catch (error) {
    console.error("查询方案详情失败:", error);
  }
};

watch(() => onlineState.visible, (newVal) => {
    onlineState.loading = true;
    if(onlineState.addCount === 0){
      onlineState.loading = false;
      getContact();
    }
});

// 联系方式获取
const getContact = async () => {
  try {
    const {status, result} = await useRequest.get("/java/conf_operator_cs/getQrCode");
    if(status === 'success'){
      onlineState.loading = false;
      // 二维码地址
      onlineState.qrcodeUrl =  result?.qrcodeUrl   
        
      onlineState.phone = result?.phone || "";
    }
    
  } catch (error) {
    console.error("获取联系方式失败:", error);
  }
};

onMounted(() => {
  queryPlanDetail();
  // 获取联系方式
  getContact();
});
</script>

<style scoped lang="less">
// 公共颜色变量
@primary-color: #1c69ff;
@secondary-color: #4886ff;
@danger-color: #f5222d;
@text-primary: #2d2d2d;
@text-secondary: #8f8f8f;
@text-light: #b4b4b4;
@border-color: #e2bbb3;
@bg-gray: #f4f4f4;
@white: #fff;

// 公共字体变量
@font-size-small: 0.12rem;
@font-size-medium: 0.14rem;
@font-size-large: 0.2rem;
// 公共间距变量
@gap-small: 0.1rem;
@button-height: 0.3rem;
@bottom-bar-height: 0.64rem;
@edit-btn-width: 0.6rem;

:deep(.van-nav-bar) {
  background-color: @white;
}

// 联系客服
 :deep(.van-action-sheet__header){
    width: 100%;
    text-align: center;
    font-size: 32px;
    display: block;
    height:88px;
    line-height: 88px;
    background-color: #cccccc42;
    letter-spacing: 0.01rem;  
 }
.line-customer {
 min-height: 3rem;
 width: 90%;
 margin: auto; 
 justify-content: space-evenly;
 .line-customer-item {
   display: flex;
   align-items: center;   
   height: 0.42rem;
   border-bottom: 0.005rem solid #b4b4b430;   
   color: @text-primary;
   position: relative;
   width: 100%;
   button {
    position: absolute;    
    right: 0.05rem;
   }  

 }
  .van-collapse-item {
    padding:unset;
    margin-top: 0.1rem;
    .title-right {
      position: absolute;
      right: 0.1rem;      
    }
    :deep(.van-cell__right-icon) {
      margin-top: 0.1rem;
    }
    :deep(.van-cell) {
      padding: unset;
    }
  }
 .customer-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  img {
    margin:0 auto 0.1rem;
  }
 }

 // 投注确认框
.line-customer {  
    .confirm-bet-content{
        position: relative;
          .des {
            margin-top: 0.4rem;
            width: 100%;
            text-align: left;
          }
          .confirm-bet-actions {
            position: absolute;
            bottom: 0.2rem;
            display: inline-flex;
            align-items: center;
          }
         
        }
      }
 }
  .desc {
    margin: 0.2rem 0 0.1rem;
  }
 .bet-amount {
    margin: 0.4rem 0 0.1rem;
  }
 .sure_amount {
  color: @danger-color;
  font-weight: bold;
 }
 .confirm-bet-actions {
    display: flex;
    align-items: center;
    position: fixed;
    bottom: 0.2rem;
    width: 100%;
    button {
      position: absolute;
      right: 0.4rem;
    }
 }
 
:deep(.van-radio__label) {
  display: flex;
  align-items: center;
}

/* 页面整体样式 */
.trial-detail-page {
  // height: calc(100vh - 0.44rem);
  width: 100%;
  background: #ffede8;
  padding: 0.1rem;
}
.scheme-detail-container {
  background: #fff;
  border-radius: 8px;
  padding: 0.1rem;
}
/* 笔记区域样式 */
.note-section {
  margin: 0.1rem 0 0.6rem;
  padding: 0.1rem;
  background: #fff;
  border: 1px solid @border-color;
  border-radius: 8px;
}

.note-content h3 {
  font-size: 16px;
  margin-bottom: 10px;
  color: @text-primary;
}

.note-content p {
  font-size: @font-size-medium;
  line-height: 1.6;
  color: #666;
  word-break: break-word;
}

.note-edit {
  display: flex;
  justify-content: flex-end;
}

.btn-edit-note {  
  width: 112px;
  color: #7D9BFF;
  font-size: 28px;
  position: relative;
  text-decoration: underline;
  &::after {
    content: "";
    position: absolute;
    left: -40px;
    width: 40px;
    height: 40px;
    background-image: url("https://file.okayscore.com/icon/UI_match_home_icon5.png");
    top: 50%;
    background-size: 100% 100%;
    transform: translateY(-50%);
  }
}
/* 笔记弹窗样式 */
::deep(.van-popup--bottom) {
  bottom: 0rem;
}
.note-popup {
  max-height: calc(3rem - 0.2rem);
  padding: 0.1rem;
  .note_list_box {
    height: 2rem;
    overflow-y: scroll;
  }
}

.note-popup h3 {
  margin: 0 0 0.2rem 0;
  text-align: center;
  font-size: 33px;
}

.note-actions {
  display: flex;
  gap: 10px;
  margin-top: 0.2rem;
  padding-bottom: 0.1rem;
}

.note-actions .van-button {
  flex: 1;
}

/* 头部样式 */
.header {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.nav_left {
  background: transparent;
  border: none;
  padding: 5px;
  cursor: pointer;
}

.header h1 {
  font-size: 20px;
  font-weight: bold;
  margin-left: 10px;
}

/* 方案头部信息样式 */
.scheme-header {
  background-color: #ffefd4;
  padding: 0.06rem 0;
  background: #fff;
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
}
.scheme-header-content {
  // border: 1px solid @border-color;
  margin: 0rem 0.06rem;
  border-radius: 8px;
  position: relative;
  border-bottom: 1px dashed @border-color;
  .yuan {
    background: #ffede8;
    border-radius: 100%;
    bottom: -0.09rem;
    height: 0.18rem;
    position: absolute;
    width: 0.18rem;
    &.yuan1 {
      left: -0.14rem;
    }
    &.yuan2 {
      right: -0.14rem;
    }
  }
}
.scheme-type {
  text-align: center;
  color: #2d2d2d;
  font-size: @font-size-large;
  color: @text-primary;
  background-color: #ffefd4;
  padding: 0.06rem 0 0.2rem;
  border-radius: 8px;
  position: relative;
  .copy {
    text-decoration: underline;
    color: #7D9BFF;
    font-size:26px;
    position: absolute;
    bottom: -5px;
    right:20px;
    padding: 10px 20px;
    display: block;
  }
  .scheme-type-cont {
    border: 1px solid #ffb398;
    display: flex;
    justify-content: space-between;
    padding: 0.16rem;
    gap: 0.06rem;
    align-items: center;
    margin: 0 0.06rem;
    border-radius: 4px;
    font-size: 0.18rem;
    .scheme-type-item {
      display: flex;
      flex-direction: column;
      gap: 0.06rem;
      align-items: center;
      font-size: 0.14rem;
    }
    .plan-no {
      font-size: @font-size-medium;
      color: @text-primary;
    }
  }
}

.scheme-stats {
  display: flex;
  justify-content: space-between;
  padding: 0.15rem;
  border-radius: 8px;
}

.stat-item {
  text-align: center;
}

.stat-label {
  display: block;
  font-size: @font-size-small;
  color: @text-secondary;
  margin-bottom: 5px;
}

.stat-value {
  font-size: @font-size-medium;
  color: #DC3223;
  font-weight: 500;
  &.status-pending {
    color: @text-primary;
  }
  .note-number,
  .note-multiple,
  .note-amount {
    font-size: @font-size-medium;
    color: @text-primary;
  }
}

/* 投注详情表格样式 */
.bet-detail {
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;

  background: #fff;
  padding: 0.1rem;
}

.bet-detail h2 {
  font-size: @font-size-large;
  margin-bottom: 10px;
  font-weight: 600;
}

.bet-table th,
.bet-table td {
  border: 1px solid @border-color;
  padding: 10px;
  text-align: center;
}

.bet-table th {
  // 从上至下渐变背景
  background: linear-gradient(to bottom, #f14b2e, #ff6e36);
  color: @white;
  font-weight: 500;
}

.match-info {
  background-color: #ffebd9;
  margin-bottom: 8px;
  font-size: @font-size-medium;
  .match-date {
    color: #585858;
  }
  .match-team {
    color: @text-primary;
    font-weight: bold;
  }
}

.odds-list {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.odds-list div {
  font-size: @font-size-medium;
  margin-bottom: 4px;
}

.selected-odd {
  color: #e53935;
  font-weight: 500;
}

/* 免责声明样式 */
.disclaimer {
  font-size: @font-size-small;
  color: @text-light;
  line-height: 1.5;
  margin-bottom: 20px;
  padding: 10px;
  background: @bg-gray;
  border-radius: 4px;
}

/* 操作按钮样式 */
.action-buttons {
  width: 100%;
  height: 0.54rem;
  background-color: #fff;
  border-top: 1px solid #e0e0e2;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0.2rem;
  display: flex;
  justify-content: end;
  align-items: center;
  gap: 0.15rem;
  button:last-child {
    margin-right: 0.2rem;
  }
}

.btn {
  width: 0.6rem;
  height: 0.4rem;
  border: none;
  border-radius: 4px;
  font-size: @font-size-medium;
  font-weight: 500;
  cursor: pointer;
}

.btn-fd {
  background: #f5f5f5;
  color: @text-primary;
}

.btn-fx {
  background: #3a7dff;
  color: @white;
}

/* 分享样式副本（隐藏，仅用于生成图片） */
.share-style-copy {
  width: 100%;
  background: #ffede8;
  // border: 1px solid @border-color;
  // border-radius: 8px;
  padding: 0 0.14rem;
}

.share-header {
  background: #e53935;
  color: @white;
  padding: 10px;
  text-align: center;
  font-size: 18px;
  font-weight: bold;
  border-radius: 4px;
  margin-bottom: 15px;
}

.share-stats {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  font-size: @font-size-medium;
}

.share-table {
  margin-bottom: 15px;
}

.table-header,
.table-row {
  display: flex;
  border-bottom: 1px solid @border-color;
}

.table-header span,
.table-row span {
  flex: 1;
  padding: 8px;
  text-align: center;
  font-size: @font-size-medium;
}

.table-header {
  // 从上至下渐变背景
  background: linear-gradient(to bottom, #f14b2e, #ff6e36);
  color: @white;
  font-weight: bold;
}

.share-selected {
  color: #e53935;
  font-weight: 500;
}

.share-disclaimer {
  font-size: @font-size-small;
  color: @text-light;
  text-align: center;
  margin-top: 10px;
}
.customer-content {
  text-align: center;
  padding: 16px;
}

.customer-image {
  width: 180px;
  height: 180px;
  margin-bottom: 12px;
  border-radius: 8px;
}

.customer-content .van-button {
  margin: 0 auto;
}
</style>
