<template>
  <div class="issue-match-list">
    <van-loading type="spinner" color="#DC3223" class="loading flex-center loading_createplan" v-if="createPlanState.loading" >

      {{ createPlanState.loading ? createPlanState.text : '加载中...' }}
    </van-loading>
    <!-- 加载状态 -->
    <!-- <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <div class="loading-text">正在获取比赛数据...</div>
    </div> -->
    

    <!-- 无数据提示 -->
    <div
      v-if="loading || issueData.length === 0 || issueData[0].matches.length === 0 "          
      class="no-data">
      <img class="no-data-img" src="~/assets/h5/404.png" alt="" />
      <span class="no-data-text">{{loading ? '加载中...' : '官方足彩无可售期'}}</span>
    </div>

    <!-- 比赛数据 -->
    <div v-else>
      <!-- 任九/14场模式 -->
      <div v-if="props.currentTab !== 'jz'">
        <div
          v-for="(issueGroup, issueIndex) in issueData"
          :key="issueIndex"
          class="issue-group"
        >
          <div class="issue-header">
            <span class="issue-title">{{ issueGroup.issue }}期</span>
          </div>
          <div class="match-items">
            <div
              v-for="(match, index) in issueGroup.matches"
              :key="match.matchId"
              class="match-item"
            >
              <div class="match-info">
                <div class="match-number">{{ index + 1 }}</div>
                <div class="match-type">
                  <div class="comp-name">{{ match.comp }}</div>
                  <div class="match-time">
                    {{ formatMatchTime(match.matchTime) }}
                  </div>
                </div>
              </div>
              <div class="teams-info">
                <div
                  class="team home-team"
                  :class="{
                    selected: match.selectedResults?.includes('win'),
                  }"
                  @click="toggleSelection(match, $event)"
                >
                  {{ match.home }}
                </div>
                <div
                  class="team-vs"
                  :class="{
                    selected: match.selectedResults?.includes('draw'),
                  }"
                  @click="toggleSelection(match, $event)"
                >
                  平
                </div>
                <div
                  class="team away-team"
                  :class="{
                    selected: match.selectedResults?.includes('lose'),
                  }"
                  @click="toggleSelection(match, $event)"
                >
                  {{ match.away }}
                </div>
              </div>
              <!-- 笔记按钮 -->
              <div class="match-right">
                <div class="note-section">
                  <img
                    src="https://file.okayscore.com/icon/UI_match_home_icon5.png"
                    alt="笔记"
                    @click="openNotePanel(match)"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 底部功能区域 -->
  <div class="bottom-action">
    <div class="bottom-top">
      <div class="left-info">
        <p class="selected-series">
          已选<span>{{ selectedCount }}</span
          >场
        </p>
      </div>
      <div class="multiplier-section">
        <p>倍数</p>
        <van-icon name="minus" size="5vw" @click="decreaseMultiplier" />
        <input max="99" min="1" type="number" @blur="multiplieronBlur" v-model="multiplier" class="multiplier-value"  />
        <!-- <span class="multiplier-value">{{ multiplier }}</span> -->
        <van-icon color="#DC3223" name="plus" size="5vw" @click="increaseMultiplier" />
        <!-- <img
          @click="increaseMultiplier"
          src="https://file.okayscore.com/icon/UI_tactical_home_btn.png"
          alt=""
        /> -->
      </div>
    </div>
    <div class="bottom-wrap">
      <div class="clear-btn">
        <img
          @click="clearSelection"
          src="https://file.okayscore.com/icon/UI_tactical_home_icon06.png"
          alt=""
        />
      </div>
      <div class="bet-info">
        <div class="bet-info-content">
          <span>{{ totalBets }}注 {{ totalAmount }}元</span>
        </div>
      </div>
      <p @click="createPlan">创建方案</p>
    </div>
  </div>

  <!-- 笔记弹窗 -->
  <van-popup v-model:show="notePanelVisible" position="bottom" :round="true">
    <div class="note-popup">
      <h3>做笔记</h3>
      <van-field
        v-model="noteContent"
        type="textarea"
        placeholder="请输入笔记内容"
        rows="5"
      />
      <div class="note-actions">
        <van-button type="default" @click="closeNotePanel">取消</van-button>
        <van-button type="primary" @click="saveNote">确定</van-button>
      </div>
    </div>
  </van-popup>
</template>

<script lang="ts" setup>
import {
  NoteCompute,
  ComputeNote,
  ComputeBonus,
  ComputeAmount,
} from "~/composables/tool.js";
// 定义类型
interface Match {
  matchId: number;
  comp: string;
  home: string;
  away: string;
  matchTime: number;
  matchNum: number;
  selectedResults?: string[]; // 添加选中结果字段
  id?: number;
}

// 添加期数分组接口
interface IssueGroup {
  issue: string;
  matches: Match[];
}

// 创建方案状态管理
const createPlanState = reactive({
  loading: false,
  text: "正在创建方案...",
});

// 接收props
const props = defineProps({
  currentTab: {
    type: String,
    required: true,
  },
  showToast: {
    type: Function,
    required: true,
  },
});

// 内部状态管理
const token = useCookie("token");
const selectedNoteMatch = ref<any>(null);
const router = useRouter();
const issueData = ref<IssueGroup[]>([]);
const loading = ref(false);
const isFullSelection = ref(false); // 是否全包选场（任9玩法）

// 笔记功能相关状态
const notePanelVisible = ref(false);
const noteContent = ref("");
const currentMatchForNote = ref<Match | null>(null);
const multiplier = ref(1);
// 计算属性 - 生成二维数组：记录比赛个数和每个比赛对应的三个玩法选择
const selectionMatrix = computed(() => {
  const matrix: string[][] = [];

  issueData.value.forEach((issueGroup) => {
    issueGroup.matches.forEach((match) => {
      // 为每场比赛创建一个包含三个元素的数组，分别对应：胜、平、负
      const selections: string[] = ["", "", ""];

      if (match.selectedResults) {
        // 检查是否选中了胜（客队）
        if (match.selectedResults.includes("win")) {
          selections[0] = "win";
        }
        // 检查是否选中了平
        if (match.selectedResults.includes("draw")) {
          selections[1] = "draw";
        }
        // 检查是否选中了负（主队）
        if (match.selectedResults.includes("lose")) {
          selections[2] = "lose";
        }
      }

      matrix.push(selections);
    });
  });

  return matrix;
});
// 计算属性
const selectedMatches = computed(() => {
  const matches: Match[] = [];

  // 任九/14场模式：从issueData中获取选中的比赛
  issueData.value.forEach((issueGroup) => {
    issueGroup.matches.forEach((match) => {
      // 对于14场，所有比赛都必须有选择结果
      if (props.currentTab === "14c") {
        // 14场的选中比赛是所有有选择结果的比赛
        if (match.selectedResults && match.selectedResults.length > 0) {
          matches.push(match);
        }
      }
      // 对于任九，选中的比赛是有选择结果的比赛
      else if (props.currentTab === "r9") {
        if (match.selectedResults && match.selectedResults.length > 0) {
          matches.push(match);
        }
      }
    });
  });

  return matches;
});

const selectedCount = computed(() => {
  return selectedMatches.value.length;
});

// 计算注数
const betCount = computed(() => {
  if (props.currentTab === "14c") {
    // 14场玩法：使用selectionMatrix二维数组计算注数
    // 获取每场比赛选中的选项数量（即子数组中非空元素的数量）
    const selectionCounts = selectionMatrix.value.map(
      (row) => row.filter((item) => item !== "").length
    );

    // 检查是否所有比赛都有选择结果
    if (selectionCounts.some((count) => count === 0)) {
      return 0; // 只要有一场没有选择，注数为0
    }

    // 检查是否选择了全部比赛
    const allMatches = issueData.value.flatMap((group) => group.matches);
    if (selectionCounts.length !== allMatches.length) {
      return 0;
    }

    // 计算所有场次选择结果的数量相乘的积
    let count = 1;
    for (const selectedCount of selectionCounts) {
      count *= selectedCount;
    }

    return count;
  } else if (props.currentTab === "r9") {
    // 任九玩法：选场组合数 × 结果组合数
    const selectedMatchCount = selectedCount.value;

    // 如果不是全包选场且选择的场次不是9场，则注数为0
    if (!isFullSelection.value && selectedMatchCount !== 9) {
      return 0;
    }

    // 选场组合数
    const selectionCombination = isFullSelection.value ? 2002 : 1;

    // 结果组合数：使用selectionMatrix二维数组计算
    let resultCombination = 1;

    // 获取所有比赛的选择数量
    const selectionCounts = selectionMatrix.value.map(
      (row) => row.filter((item) => item !== "").length
    );

    // 计算结果组合数
    if (isFullSelection.value) {
      // 全包选场：所有比赛都要计算结果组合
      for (const count of selectionCounts) {
        if (count === 0) {
          resultCombination = 0;
          break;
        }
        resultCombination *= count;
      }
    } else {
      // 非全包选场：只计算选中的比赛
      // 过滤出选中的比赛的选择数量
      const selectedMatchCounts = selectionCounts.filter((count) => count > 0);

      for (const count of selectedMatchCounts) {
        if (count === 0) {
          resultCombination = 0;
          break;
        }
        resultCombination *= count;
      }
    }

    return selectionCombination * resultCombination;
  }

  return 0;
});
const playTypeCountArray = computed(() => {
  const array: number[] = [];

  issueData.value.forEach((dateGroup) => {
    dateGroup.matches.forEach((match) => {
      // console.log("match==========================", match);
      if (match.selectedResults && match.selectedResults.length > 0) {
        // 计算该比赛所选不同玩法的选项个数和
        const oddsCount = match.selectedResults.length;
        array.push(oddsCount);
      } else {
        // 如果没有选中任何赔率，添加0
        // array.push(0);
      }
    });
  });

  return array;
});
// 计算总注数
const totalBets = computed(() => {
  if (props.currentTab === "14c") {
    const arr = playTypeCountArray.value;
    console.log(arr);
    let note = ComputeNote(arr, "14串1");
    console.log(note);
    return note;
  } else if (props.currentTab === "r9") {
    const arr = playTypeCountArray.value;
    let note = ComputeNote(arr, "9串1");
    return note;
  }
});

// 计算成本（每注2元）
const totalCost = computed(() => {
  return betCount.value * 2;
});
const totalAmount = computed(() => {
  // 单注2元，格式化显示为两位小数
  const amount = ComputeAmount(totalBets.value, multiplier.value);
  return amount.toFixed(2);
});

// 计算预期奖金
const expectedBonus = computed(() => {
  if (selectedCount.value === 0) {
    return "0.00-0.00";
  }

  // 根据不同赔率计算范围
  const baseOdds = 2.0;
  const maxBonus =
    parseFloat(String(totalCost.value)) *
    Math.pow(baseOdds, selectedCount.value);
  const minBonus =
    parseFloat(String(totalCost.value)) *
    Math.pow(baseOdds - 0.5, selectedCount.value);

  return `${minBonus.toFixed(2)}-${maxBonus.toFixed(2)}`;
});
const clearSelection = () => {
  if (props.currentTab === "14c" || props.currentTab === "r9") {
    issueData.value.forEach((dateGroup) => {
      dateGroup.matches.forEach((match) => {
        match.selectedResults = [];
      });
    });
  }
};

// 倍数输入框失去焦点时触发
const multiplieronBlur = () => {
  if (multiplier.value > 99) {
    multiplier.value = 99;
    showToast("最多增加99倍");
    return
  }
  if(multiplier.value < 1) {
    multiplier.value = 1;
    showToast("最小倍数是1倍");
    return
  }
}

// 增加倍数
const increaseMultiplier = () => {
  if (multiplier.value < 99) {
    multiplier.value++;
  }
};

// 减少倍数
const decreaseMultiplier = () => {
  if (multiplier.value > 1) {
    multiplier.value--;
  }
};

// 方法
const updateMatchInData = (updatedMatch: Match) => {
  const updatedMatchIdStr = String(updatedMatch.id);

  // 更新issueData中的比赛数据
  issueData.value = issueData.value.map((issueGroup) => ({
    ...issueGroup,
    matches: issueGroup.matches.map((match) =>
      String(match.id) === updatedMatchIdStr ? updatedMatch : match
    ),
  }));
};

// 获取比赛数据
const fetchMatchData = async () => {
  try {
    loading.value = true;
    let apiSuccess = false;
    let result = null;

    try {
      const response = await useRequest.get("/java/jc/match-odds/list", {
        zcType: 41,
      });
      result = response.result;
      apiSuccess = true;
    } catch (apiError) {
      console.warn("API call failed, will use mock data:", apiError);
    }

    if (apiSuccess && result && result.length > 0) {
      const transformedData: IssueGroup[] = result.map((groupItem: any) => ({
        issue: groupItem.date || groupItem.issue || "未知期数",
        matches: groupItem.tcIssueMatches
          ? groupItem.tcIssueMatches.map((item: any) => ({
              matchId: item.matchId,
              comp: item.comp,
              home: item.home,
              away: item.away,
              matchTime: item.matchTime,
              matchNum: item.matchNum,
              resultId: item.resultId,
              issue: item.issue,
              zcType: item.zcType,
              homeId: item.homeId,
              awayId: item.awayId,
              matchStatus: item.matchStatus,
              result: item.result,
              winTeam: item.winTeam,
              udt: item.udt,
              cdt: item.cdt,
              id: item.id,
              halfHomeScore: item.halfHomeScore,
              halfAwayScore: item.halfAwayScore,
              awayScore: item.awayScore,
              homeScore: item.homeScore,
              selectedResults: [],
            }))
          : [],
      }));

      issueData.value = transformedData;
    }
  } catch (error) {
    console.error("Failed to fetch match data:", error);
  } finally {
    loading.value = false;
  }
};

// 组件挂载时获取数据
onMounted(() => {
  fetchDataByTab();
});

// 监听tab变化，重新获取数据
watch(
  () => props.currentTab,
  () => {
    // 清空之前的选择状态
    issueData.value = [];
    multiplier.value = 1;
    // 清空所有过关方式的选择
    clearSelection();
    isFullSelection.value = false;
    fetchDataByTab();
  }
);

// 根据当前tab类型获取相应的数据
const fetchDataByTab = async () => {
  if (props.currentTab === "14c" || props.currentTab === "r9") {
    await fetchMatchData();
  }
};

// 方法
const formatMatchTime = (timestamp: number) => {
  const date = new Date(timestamp * 1000);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${month}-${day} ${hours}:${minutes}`;
};

const toggleSelection = (match: Match, event: MouseEvent) => {
  const target = event.currentTarget as HTMLElement;
  let selectionType: string;

  // 根据点击的元素确定选择类型
  if (target.classList.contains("home-team")) {
    selectionType = "win"; // 主队对应负
  } else if (target.classList.contains("team-vs")) {
    selectionType = "draw"; // 平
  } else if (target.classList.contains("away-team")) {
    selectionType = "lose"; // 客队对应胜
  } else {
    return;
  }

  if (!match.selectedResults) {
    match.selectedResults = [];
  }

  // 检查是否已选中
  const index = match.selectedResults.indexOf(selectionType);

  // 任九玩法特殊限制：不能超过9场选择
  if (props.currentTab === "r9") {
    if (index === -1) {
      // 检查当前选中的比赛数量是否已经达到9场，并且当前比赛还没有被选中
      if (selectedCount.value >= 9 && match.selectedResults.length === 0) {
        props.showToast("任九玩法最多只能选择9场比赛");
        return;
      }
    }
  }

  // 14场玩法特殊限制：必须选择全部14场比赛
  if (props.currentTab === "14c") {
    // 如果是取消选择，需要确保至少保留一个选项
    if (index !== -1 && match.selectedResults.length <= 1) {
      props.showToast("14场玩法每场比赛至少选择一个选项");
      return;
    }
  }

  if (index === -1) {
    const updatedMatch = { ...match };
    // 添加选择
    match.selectedResults.push(selectionType);
    updateMatchInData(updatedMatch);
  } else {
    // 取消选择
    const updatedMatch = { ...match };
    // 对于14场玩法，需要确保至少保留一个选项
    if (props.currentTab === "14c" && match.selectedResults.length <= 1) {
      props.showToast("14场玩法每场比赛至少选择一个选项");
      // return;
    }
    // 对于任九玩法，需要确保每场至少保留一个选项
    if (props.currentTab === "r9" && match.selectedResults.length <= 1) {
      props.showToast("任九玩法选中的比赛至少选择一个选项");
      // return;
    }
    match.selectedResults.splice(index, 1);
    updateMatchInData(updatedMatch);
  }
};

// 创建方案
const createPlan = () => {
  if (!token.value) {
    showToast("请先登录, 再进行操作");
    router.push("/login");
    return;
  }
  // 检查是否有选中的比赛
  if (selectedCount.value === 0) {
    props.showToast("请先选择比赛");
    return;
  }

  // 14场玩法需要检查是否选择了全部14场
  if (props.currentTab === "14c" && selectedCount.value < 14) {
    props.showToast("14场玩法需要选择全部14场比赛");
    return;
  }

  // 任九玩法需要检查是否选择了9场
  if (props.currentTab === "r9" && selectedCount.value !== 9) {
    props.showToast("任九玩法需要选择9场比赛");
    return;
  }

  // 检查每场比赛是否至少选择了一个选项
  let hasInvalidMatch = false;
  issueData.value.forEach((issueGroup) => {
    issueGroup.matches.forEach((match) => {
      // 对于14场，所有比赛都必须有选择
      if (
        props.currentTab === "14c" &&
        (!match.selectedResults || match.selectedResults.length === 0)
      ) {
        hasInvalidMatch = true;
      }
      // 对于任九，选中的比赛必须有选择
      if (
        props.currentTab === "r9" &&
        match.selectedResults &&
        match.selectedResults.length === 0
      ) {
        // 检查这个比赛是否被选中但没有选择结果
        const isSelected = selectedMatches.value.some((m) => m.id === match.id);
        if (isSelected) {
          hasInvalidMatch = true;
        }
      }
    });
  });

  if (hasInvalidMatch) {
    props.showToast("每场比赛必须至少选择一个选项");
    return;
  }
  if (
    totalAmount.value &&
    (Number(totalAmount.value) < 2 || Number(totalAmount.value) > 5000000)
  ) {
    showToast("方案金额过大无法创建!");
    return;
  }
  // 生成特定格式的数据
  const selectedData = generateSelectedData();
  if (createPlanState.loading) {
    return;
  }
  createPlanState.loading= true
  createPlanRequest(selectedData);
};

const generateSelectedData = () => {
  const formattedData = {
    tcType14Or9: props.currentTab === "14c" ? "14" : "9",
    betCount: totalBets.value, // 总注数
    multiplier: multiplier.value, // 倍数
    issue: issueData.value[0]?.issue || "",
    amount: totalAmount.value, // 总金额
    seriesType: props.currentTab === "14c" ? "14串1" : "9串1",
    tcType: 41,
    selectedMatches: [],
  };

  if (props.currentTab === "r9") {
    // 任九玩法：只传递选中的比赛
    formattedData.selectedMatches = selectedMatches.value.map((match) => ({
      matchId: match.matchId,
      comp: match.comp,
      home: match.home,
      away: match.away,
      matchTime: match.matchTime,
      matchNum: match.matchNum,
      playTypes: ["spf"],
      spfOdds: match.selectedResults?.map((result) => {
        let type, label;
        if (result === "win") {
          type = "spf3";
          label = "胜";
        } else if (result === "draw") {
          type = "spf1";
          label = "平";
        } else if (result === "lose") {
          type = "spf0";
          label = "负";
        } else {
          type = "spf3";
          label = "胜";
        }
        return { type, label };
      }),
    }));
  } else if (props.currentTab === "14c") {
    // 14场玩法：传递所有比赛
    if (issueData.value.length > 0 && issueData.value[0].matches) {
      formattedData.selectedMatches = issueData.value[0].matches.map(
        (match) => ({
          matchId: match.matchId,
          comp: match.comp,
          home: match.home,
          away: match.away,
          matchTime: match.matchTime,
          matchNum: match.matchNum,
          playTypes: ["spf"],
          spfOdds: match.selectedResults?.map((result) => {
            let type, label;
            if (result === "win") {
              type = "spf3";
              label = "胜";
            } else if (result === "draw") {
              type = "spf1";
              label = "平";
            } else if (result === "lose") {
              type = "spf0";
              label = "负";
            } else {
              type = "spf3";
              label = "胜";
            }
            return { type, label };
          }),
        })
      );
    }
  }

  return formattedData;
};

//接口ing求
const createPlanRequest = async (requestData: any) => {
  try {
    const { result, status,errorCode } = await useRequest.post(
      "/java/plan-14/save",
      requestData
    );
    if(status == 'success'){
      const planId = result?.id || "";
      router.push(`/tactical-board/${planId}`);
      setTimeout(() => {
        createPlanState.loading= false
        showToast("创建方案成功");
      }, 300);
    }
    if (status == 'fail' && errorCode== '401') {
      showToast("请先登录, 再进行操作");
      router.push("/login");
    }
    
  } catch (error) {
    createPlanState.loading= false
    console.error("创建方案失败:", error);
  }
};
// 打开笔记面板
const matchNotes = ref<Record<string, string>>({}); // 存储比赛笔记
const editingNote = ref<any>(null);
// 打开笔记对话框
const openNotePanel = async (match: any) => {
  if (!token.value) {
    showToast("请先登录, 再进行操作");
    router.push("/login");
  } else {
    selectedNoteMatch.value = match;
    // 检查是否有已保存的笔记
    noteContent.value = matchNotes.value[match.matchId] || "";
    if (!noteContent.value) {
      await fetchMatchNote(match.matchId);
    }
    notePanelVisible.value = true;
  }
};

// 获取比赛笔记
const fetchMatchNote = async (matchId: string) => {
  try {
    const { result, status } = await useRequest.get(
      `/java/match-note/getMacthNote`,
      {
        matchId: matchId,
      }
    );
    if (status === "success") {
      noteContent.value = result.note || "";
    }
  } catch (error) {
    console.error("获取笔记失败:", error);
  }
};
// 关闭笔记面板
const closeNotePanel = () => {
  notePanelVisible.value = false;
  noteContent.value = "";
};

// 保存笔记
const saveNote = async () => {
  if (!noteContent.value.trim()) {
    showToast("笔记内容不能为空");
    return;
  }

  try {
    const params = {
      matchId: selectedNoteMatch.value.matchId,
      content: noteContent.value.trim(),
    };

    if (editingNote.value) {
      // 编辑现有笔记
      await useRequest.get("/java/match-note/modify", params);
      showToast("笔记更新成功");
    } else {
      // 创建新笔记
      await useRequest.get("/java/match-note/modify", params);
      showToast("笔记创建成功");
    }

    // 关闭弹窗并刷新列表
    notePanelVisible.value = false;
    // await fetchMatchNote(selectedMatch.value.matchId);
  } catch (error) {
    console.error("保存笔记失败:", error);
    showToast("保存失败，请重试");
  }
};
</script>

<style scoped lang="less">
/* 加载样式 */
.loading {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: calc(100% - 118px);
  background-color: rgba(255, 255, 255, 0.8);
  z-index: 9999;
  &.loading_createplan {
    background-color: rgba(255, 255, 255,0.45);
    
  }
}

.team-name {
  font-size: 14px;
  color: #333;
  text-align: center;
}

.team-name-home {
  flex: 1;
  text-align: right;
}

.team-name-away {
  flex: 1;
  text-align: left;
}

.vs {
  font-size: 12px;
  color: #999;
  padding: 0 8px;
}

.result-section {
  margin-top: 8px;
}

.result-grid-horizontal {
  display: flex;
  gap: 8px;
}

.result-option {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 6px 0;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
}

.result-option.selected {
  background-color: #e6f0ff;
  border-color: #1c69ff;
}

.result-option-text {
  font-size: 12px;
  color: #333;
  margin-bottom: 2px;
}

.result-option-value {
  font-size: 12px;
  color: #666;
}

.match-right {
  display: flex;
  align-items: center;
  margin-left: 12px;
  flex-shrink: 0;
}

.note-section {
  display: flex;
  justify-content: flex-end;
  width: 24px;
  height: 24px;
}

.note-section img {
  width: 24px;
  height: 24px;
}
/* 主容器样式 */
.issue-match-list {
  background-color: #fff;
  border-radius: 8px;
  overflow: hidden;
}

/* 加载状态样式 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: #999;
}

.loading-spinner {
  width: 30px;
  height: 30px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #1c69ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 12px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.loading-text {
  font-size: 24px;
}

/* 期数分组样式 */
.issue-group {
  background-color: #FFFFFF;
}

.issue-header {
  background-color: #FFFFFF;
  padding: 12px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.issue-title {
  font-size: 28px;
  color: #787878;
  font-weight: 500;
}

.match-count {
  font-size: 12px;
  color: #666;
}

/* 比赛列表容器样式 */
.match-items {
  background-color: #FFFFFF;
}

/* 比赛项样式 */
.match-item {
  display: flex;
  padding: 28px 16px;
  margin-bottom: 0.1rem;
  background: #FAFAFA;
}

.match-info {
  display: flex;
  align-items: center;
  .match-type {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
}

.match-number {
  font-size: 0.12rem;
  color: #8f8f8f;
  font-weight: 500;
  padding: 6px 12px;
  background: #f0f0f0;
  border-radius: 40px;
  margin-right: 20px;
}

.match-time {
  font-size: 0.12rem;
  color: #585858;
}

.comp-name {
  font-size: 0.12rem;
  color: #b5b500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  word-break: normal;
  width: 0.4rem;
}

/* 球队信息样式 */
.teams-info {
  display: flex;
  width: 100%;
  align-items: center;
  font-size: .14rem;
}

.team,
.team-vs {
  flex: 1;
  display: table-cell;
  text-align: center;
  vertical-align: middle;
  padding: 0.1rem 0.08rem;
  border: 1px solid #c6c6c6;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  word-break: normal;
  color: #585858;
  &.selected {
    background: #DC3223;
    color: #fff;
  }
}
.team-vs {
  flex: unset;
  border-right: unset;
  border-left: unset;
  min-width: 90px;
}
.home-team {
  border-radius: 10px 0 0 10px;
  max-width: 180px;
}
.away-team {
  border-radius: 0 10px 10px 0;
  max-width: 180px;
}

/* 选中信息样式 */
.selected-info {
  padding: 0.1rem 0.14rem;
  background-color: #f0f4ff;
  border-radius: 8px;
  margin-bottom: 0.1rem;
  border-left: 4px solid #4c84ff;
  font-size: 0.14rem;
  color: #333;
  text-align: center;
}

.selected-info div {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.selected-info span {
  color: #333;
  font-size: 0.14rem;
}

.selection-tip {
  font-size: 0.13rem;
  color: #666;
  margin-left: 0;
}

/* 底部操作区样式 */
.bottom-action {
  position: fixed;
  bottom: 0.48rem;
  left: 0;
  right: 0;
  // padding: 10px 20px;
  // box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
  z-index: 99;
  border-radius: 30px 30px 0 0;
}

.bottom-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #FFEDEC ;
  padding: 0.16rem;
  .left-info p {
    font-size: 0.14rem;
    color: #2d2d2d;
    border-radius: 20px;
    border: 1px solid #e32222;
    color: #2d2d2d;
    &:nth-child(2) {     
      background-color: #fff;
    }    
    span {
      padding:6px 16px;
      color: #DC3223;
      display: inline-block;
    }
    &.selected-series {     
       border: 0;       
    }
    &.more-play-count {
      border: 1px solid #e32222;
      color: #e32222;
    }
  }
}
.bottom-wrap {
  display: flex;
  align-items: center;
  img {
    width: 0.2rem;
    height: 0.2rem;
  }
}
.left-info {
  display: flex;
  gap: 0.12rem;
}

.clear-btn {
  width: 0.5rem;
  padding: 0.16rem;
  color: #f56c6c;
  cursor: pointer;
}

.multiplier-section {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.14rem;
  img {
    width: 0.2rem;
    height: 0.2rem;
  }
}

.multiplier-value {
  font-size: 0.16rem;
  font-weight: bold;
  width: 0.28rem;
  height: 0.28rem;
  line-height: 0.28rem;
  border-radius: 16px;
  text-align: center;
  border: 1px solid #e32222;
  color: #DC3223;
}

.bottom-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.bet-info {
  flex: 1;
  display: flex;
  align-items: center;
  font-size: 0.14rem;
  color: #e32222;
  .clear-btn {
    width: 0.2rem;
    height: 0.2rem;
    img {
      width: 0.2rem;
      height: 0.2rem;
    }
  }
  .bet-info-content {
    display: flex;
    flex-direction: column;
  }
}

.bottom-simple {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 笔记弹窗样式 */
.note-popup {
  padding: 20px;
}

.note-popup h3 {
  font-size: 33px;
  font-weight: 500;
  margin-bottom: 16px;
  text-align: center;
}

.note-actions {
  display: flex;
  gap: 10px;
  margin-top: 16px;
}

.note-actions button {
  flex: 1;
}
</style>
