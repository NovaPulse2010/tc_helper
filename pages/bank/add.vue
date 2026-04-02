<template>
  <div class="bank-add-page">
    <NavBar :title="isEdit ? '编辑银行卡' : '新增银行卡'">
      <img class="nav_left" src="https://file.okayscore.com/uicon/icon_back_24_inwhite@2x.png" alt="" />
    </NavBar>

    <div class="form-content">
      <!-- 身份证上传区域 -->
      <!-- <div class="upload-section">
        <div class="upload-box" @click="handleUploadIdFront">
          <img v-if="idFrontUrl" :src="idFrontUrl" class="upload-preview" />
          <div v-else class="upload-placeholder">
            <img src="https://file.okayscore.com/uicon/renxiang.png" class="placeholder-img" />
            <span class="upload-tip">点击上传身份证人像面</span>
          </div>
        </div>
        <div class="upload-box" @click="handleUploadIdBack">
          <img v-if="idBackUrl" :src="idBackUrl" class="upload-preview" />
          <div v-else class="upload-placeholder">
            <img src="https://file.okayscore.com/uicon/guohui.png" class="placeholder-img flip" />
            <span class="upload-tip">点击上传身份证国徽面</span>
          </div>
        </div>
      </div> -->

      <!-- 个人信息表单 -->
      <div class="form-card">
        <van-field v-model="form.cardName" label="姓名" placeholder="请输入姓名" />
        <van-field v-model="form.certNo" label="证件号码" placeholder="请输入证件号码" />
        <van-field
          v-model="idExpiryDisplay"
          label="证件有效期"
          placeholder="请选择证件有效期"
          readonly
          is-link
          @click="showExpiryPicker = true"
        />
        <van-field v-model="form.mobileNo" label="银行预留手机号" placeholder="请输入手机号" type="tel" />
      </div>

      <!-- 银行卡上传区域 -->
      <!-- <div class="upload-section single">
        <div class="upload-box wide" @click="handleUploadBankCard">
          <img v-if="bankCardUrl" :src="bankCardUrl" class="upload-preview" />
          <div v-else class="upload-placeholder">
            <img src="https://file.okayscore.com/uicon/bank_zheng.png" class="placeholder-img" />
            <span class="upload-tip">点击上传银行卡卡号面</span>
          </div>
        </div>
      </div> -->

      <!-- 银行卡信息表单 -->
      <div class="form-card">
        <van-field v-model="form.cardName" label="银行开户人" placeholder="请输入开户人姓名" />
        <van-field v-model="form.cardNo" label="银行卡号" placeholder="请输入银行卡卡号" type="digit" />
        <van-field
          v-model="areaDisplay"
          label="银行卡开户地区"
          placeholder="请选择银行卡开户地区"
          readonly
          is-link
          @click="showAreaPicker = true"
        />
        <van-field
          v-model="form.bankName"
          label="开户行名称"
          placeholder="请选择开户行"
          readonly
          is-link
          @click="showBankPicker = true"
        />
      </div>

      <!-- 确认添加按钮 -->
      <div class="submit-btn" @click="handleSubmit">{{ isEdit ? '确认修改' : '确认添加' }}</div>
    </div>

    <!-- 上传方式选择弹窗 -->
    <van-action-sheet
      v-model:show="showUploadSheet"
      :actions="uploadActions"
      cancel-text="取消"
      close-on-click-action
      @select="onUploadActionSelect"
    />
    <!-- 相册隐藏input -->
    <input ref="albumInput" type="file" accept="image/*" style="display:none" @change="onAlbumFileChange" />
    <!-- 拍照组件 -->
    <CameraUploader ref="cameraRef" @uploaded="onCameraUploaded" />

    <!-- 证件有效期选择弹窗 -->
    <van-popup v-model:show="showExpiryPicker" position="bottom" round>
      <div class="expiry-picker">
        <div class="expiry-header">
          <span class="expiry-cancel" @click="showExpiryPicker = false">取消</span>
          <span class="expiry-title">{{ expiryStep === 0 ? '选择开始日期' : '选择结束日期' }}</span>
          <span class="expiry-confirm" @click="handleExpiryConfirm">确认</span>
        </div>
        <van-date-picker
          v-if="expiryStep === 0"
          v-model="expiryStartDate"
          :min-date="new Date(1970, 0, 1)"
          :max-date="new Date(2060, 11, 31)"
          :columns-type="['year', 'month', 'day']"
        />
        <van-date-picker
          v-else
          v-model="expiryEndDate"
          :min-date="new Date(1970, 0, 1)"
          :max-date="new Date(2060, 11, 31)"
          :columns-type="['year', 'month', 'day']"
        />
      </div>
    </van-popup>

    <!-- 银行选择弹窗 -->
    <van-popup v-model:show="showBankPicker" position="bottom" round :style="{ height: '70vh' }">
      <div class="area-picker">
        <div class="area-title">选择开户行名称</div>
        <div class="area-list">
          <div
            class="area-item"
            v-for="bank in bankList"
            :key="bank"
            @click="selectedBankName = bank"
          >
            <span>{{ bank }}</span>
            <img v-if="bank === selectedBankName" class="check-icon" src="~/assets/img/icon_selection@2x.png" alt="" />
          </div>
        </div>
        <div class="area-confirm-btn" @click="handleBankConfirm">确认</div>
      </div>
    </van-popup>

    <!-- 地区选择弹窗 -->
    <van-popup v-model:show="showAreaPicker" position="bottom" round :style="{ height: '70vh' }">
      <div class="area-picker">
        <div class="area-title">选择银行卡开户地区</div>
        <!-- 省/市/区 tab -->
        <div class="area-tabs">
          <span
            :class="['area-tab', { active: areaStep === 0 }]"
            @click="handleBackToProvince"
          >
            {{ selectedProvince || '请选择省份' }}
            <i v-if="areaStep === 0" class="tab-line"></i>
          </span>
          <span
            v-if="selectedProvince"
            :class="['area-tab', { active: areaStep === 1 }]"
            @click="handleBackToCity"
          >
            {{ selectedCity || '请选择城市' }}
            <i v-if="areaStep === 1" class="tab-line"></i>
          </span>
          <span
            v-if="selectedCity"
            :class="['area-tab', { active: areaStep === 2 }]"
          >
            {{ selectedDistrict || '请选择区县' }}
            <i v-if="areaStep === 2" class="tab-line"></i>
          </span>
        </div>
        <!-- 列表 -->
        <div class="area-list">
          <!-- 省份列表 -->
          <template v-if="areaStep === 0">
            <template v-for="(group, letter) in groupedProvinceList" :key="letter">
              <div class="letter-row">
                <span class="letter-index">{{ letter }}</span>
                <div class="letter-items">
                  <div
                    class="area-item"
                    v-for="province in group"
                    :key="province"
                    @click="handleSelectProvince(province)"
                  >
                    <span>{{ province }}</span>
                    <img v-if="province === selectedProvince" class="check-icon" src="~/assets/img/icon_selection@2x.png" alt="" />
                  </div>
                </div>
              </div>
            </template>
          </template>
          <!-- 城市列表 -->
          <template v-else-if="areaStep === 1">
            <template v-for="(group, letter) in groupedCityList" :key="letter">
              <div class="letter-row">
                <span class="letter-index">{{ letter }}</span>
                <div class="letter-items">
                  <div
                    class="area-item"
                    v-for="city in group"
                    :key="city"
                    @click="handleSelectCity(city)"
                  >
                    <span>{{ city }}</span>
                    <img v-if="city === selectedCity" class="check-icon" src="~/assets/img/icon_selection@2x.png" alt="" />
                  </div>
                </div>
              </div>
            </template>
          </template>
          <!-- 区县列表 -->
          <template v-else-if="areaStep === 2">
            <template v-for="(group, letter) in groupedDistrictList" :key="letter">
              <div class="letter-row">
                <span class="letter-index">{{ letter }}</span>
                <div class="letter-items">
                  <div
                    class="area-item"
                    v-for="district in group"
                    :key="district"
                    @click="handleSelectDistrict(district)"
                  >
                    <span>{{ district }}</span>
                    <img v-if="district === selectedDistrict" class="check-icon" src="~/assets/img/icon_selection@2x.png" alt="" />
                  </div>
                </div>
              </div>
            </template>
          </template>
        </div>
        <!-- 确认按钮 -->
        <div class="area-confirm-btn" @click="handleAreaConfirm">确认</div>
      </div>
    </van-popup>
  </div>
</template>

<script lang="ts" setup>
import { showToast } from 'vant';
import useRequest from '~/composables/useRequest';
import areaData from '~/locales/data/area.json';
import bankData from '~/locales/data/bank.json';

const router = useRouter();
const route = useRoute();
const editId = ref(route.query.id as string || '');
const isEdit = computed(() => !!editId.value);

const form = reactive({
  cardName: '',
  certNo: '',
  certBeginDate: '',
  certEndDate: '',
  mobileNo: '',
  cardNo: '',
  cardNoUrl: '',
  certNoZurl: '',
  certNoFurl: '',
  provId: '',
  areaId: '',
  bankName: '',
});

const idFrontUrl = ref('');
const idBackUrl = ref('');
const bankCardUrl = ref('');

const showBankPicker = ref(false);
const showAreaPicker = ref(false);
const showExpiryPicker = ref(false);

// 证件有效期 - 区间日期选择
const expiryStep = ref(0); // 0=开始日期, 1=结束日期
const today = new Date();
const expiryStartDate = ref([
  String(today.getFullYear()),
  String(today.getMonth() + 1).padStart(2, '0'),
  String(today.getDate()).padStart(2, '0'),
]);
const expiryEndDate = ref([
  String(today.getFullYear() + 20),
  String(today.getMonth() + 1).padStart(2, '0'),
  String(today.getDate()).padStart(2, '0'),
]);

// 显示用的有效期文本
const idExpiryDisplay = computed(() => {
  if (!form.certBeginDate || !form.certEndDate) return '';
  const fmt = (d: string) => `${d.slice(0, 4)}.${d.slice(4, 6)}.${d.slice(6, 8)}`;
  return `${fmt(form.certBeginDate)}-${fmt(form.certEndDate)}`;
});

const handleExpiryConfirm = () => {
  if (expiryStep.value === 0) {
    expiryStep.value = 1;
    return;
  }
  // 拼接为 20210605 格式
  form.certBeginDate = expiryStartDate.value.join('');
  form.certEndDate = expiryEndDate.value.join('');
  showExpiryPicker.value = false;
  expiryStep.value = 0;
};

// 重新打开时重置步骤
watch(showExpiryPicker, (val) => {
  if (val) expiryStep.value = 0;
});

const selectedBankName = ref('');
const bankList = computed(() => {
  const names = bankData.map((item: any) => item['银行名称']);
  return [...new Set(names)];
});

const handleBankConfirm = () => {
  if (!selectedBankName.value) {
    showToast('请选择开户行');
    return;
  }
  form.bankName = selectedBankName.value;
  showBankPicker.value = false;
};

// 地区数据 - 三级联动：省 → 市 → 区
const selectedProvince = ref('');
const selectedCity = ref('');
const selectedDistrict = ref('');
const areaStep = ref(0); // 0=省, 1=市, 2=区

// 汉字拼音首字母映射
const pinyinMap: Record<string, string> = {
  '安': 'A', '北': 'B', '重': 'C', '福': 'F', '甘': 'G', '广': 'G', '贵': 'G',
  '海': 'H', '河': 'H', '黑': 'H', '湖': 'H', '吉': 'J', '江': 'J',
  '辽': 'L', '内': 'N', '宁': 'N', '青': 'Q', '山': 'S', '陕': 'S', '上': 'S',
  '四': 'S', '天': 'T', '西': 'X', '新': 'X', '云': 'Y', '浙': 'Z',
  '台': 'T', '香': 'X', '澳': 'A',
  // 常见城市首字
  '长': 'C', '成': 'C', '常': 'C', '承': 'C', '沧': 'C', '赤': 'C', '朝': 'C',
  '大': 'D', '东': 'D', '德': 'D', '丹': 'D', '定': 'D',
  '鄂': 'E', '恩': 'E',
  '抚': 'F', '阜': 'F', '防': 'F', '佛': 'F',
  '赣': 'G', '桂': 'G',
  '合': 'H', '杭': 'H', '哈': 'H', '惠': 'H', '衡': 'H', '淮': 'H', '呼': 'H', '邯': 'H', '菏': 'H', '葫': 'H',
  '济': 'J', '荆': 'J', '揭': 'J', '嘉': 'J', '焦': 'J', '锦': 'J', '晋': 'J', '九': 'J',
  '昆': 'K', '开': 'K',
  '兰': 'L', '拉': 'L', '连': 'L', '临': 'L', '柳': 'L', '洛': 'L', '廊': 'L', '聊': 'L', '丽': 'L', '泸': 'L', '龙': 'L', '漯': 'L',
  '绵': 'M', '梅': 'M', '茂': 'M', '马': 'M', '眉': 'M',
  '南': 'N', '那': 'N',
  '盘': 'P', '平': 'P', '莆': 'P', '濮': 'P', '攀': 'P',
  '泉': 'Q', '曲': 'Q', '秦': 'Q', '清': 'Q', '庆': 'Q', '衢': 'Q',
  '日': 'R',
  '深': 'S', '沈': 'S', '石': 'S', '苏': 'S', '绍': 'S', '汕': 'S', '韶': 'S', '邵': 'S', '十': 'S', '遂': 'S', '随': 'S', '宿': 'S', '松': 'S', '三': 'S',
  '太': 'T', '唐': 'T', '泰': 'T', '铜': 'T', '通': 'T', '铁': 'T',
  '乌': 'W', '无': 'W', '温': 'W', '威': 'W', '潍': 'W', '芜': 'W', '梧': 'W', '武': 'W', '万': 'W',
  '厦': 'X', '徐': 'X', '许': 'X', '信': 'X', '咸': 'X', '湘': 'X', '襄': 'X', '孝': 'X', '邢': 'X', '兴': 'X', '宣': 'X',
  '烟': 'Y', '扬': 'Y', '宜': 'Y', '银': 'Y', '营': 'Y', '岳': 'Y', '玉': 'Y', '运': 'Y', '益': 'Y', '永': 'Y', '延': 'Y',
  '郑': 'Z', '珠': 'Z', '湛': 'Z', '张': 'Z', '漳': 'Z', '肇': 'Z', '中': 'Z', '株': 'Z', '遵': 'Z', '枣': 'Z', '淄': 'Z', '自': 'Z', '资': 'Z',
  '包': 'B', '蚌': 'B', '保': 'B', '宝': 'B', '毕': 'B', '滨': 'B', '亳': 'B', '巴': 'B', '白': 'B', '百': 'B',
};

const getFirstLetter = (name: string): string => {
  if (!name) return '#';
  const first = name.charAt(0);
  return pinyinMap[first] || '#';
};

// 按首字母分组
const groupByLetter = (list: string[]): Record<string, string[]> => {
  const groups: Record<string, string[]> = {};
  list.forEach((item) => {
    const letter = getFirstLetter(item);
    if (!groups[letter]) groups[letter] = [];
    groups[letter].push(item);
  });
  // 按字母排序
  const sorted: Record<string, string[]> = {};
  Object.keys(groups).sort().forEach((key) => {
    sorted[key] = groups[key];
  });
  return sorted;
};

const provinceList = computed(() => Object.keys(areaData));
const groupedProvinceList = computed(() => groupByLetter(provinceList.value));

const cityList = computed(() => {
  if (!selectedProvince.value) return [];
  const province = (areaData as any)[selectedProvince.value];
  if (!province?.items) return [];
  return Object.keys(province.items);
});
const groupedCityList = computed(() => groupByLetter(cityList.value));

const districtList = computed(() => {
  if (!selectedProvince.value || !selectedCity.value) return [];
  const province = (areaData as any)[selectedProvince.value];
  const city = province?.items?.[selectedCity.value];
  if (!city?.items) return [];
  return Object.keys(city.items);
});
const groupedDistrictList = computed(() => groupByLetter(districtList.value));

const handleSelectProvince = (province: string) => {
  selectedProvince.value = province;
  selectedCity.value = '';
  selectedDistrict.value = '';
  areaStep.value = 1;
};

const handleBackToProvince = () => {
  areaStep.value = 0;
};

const handleBackToCity = () => {
  selectedDistrict.value = '';
  areaStep.value = 1;
};

const handleSelectCity = (city: string) => {
  selectedCity.value = city;
  selectedDistrict.value = '';
  // 如果该城市下有区县，进入区县选择；否则直接完成
  if (districtList.value.length > 0) {
    areaStep.value = 2;
  }
};

const handleSelectDistrict = (district: string) => {
  selectedDistrict.value = district;
};

// 显示用的地区文本
const areaDisplay = computed(() => {
  if (!form.provId || !form.areaId) return '';
  // 从 areaData 反查省市名称
  for (const [provName, provData] of Object.entries(areaData as Record<string, any>)) {
    if (provData.val === form.provId) {
      for (const [cityName, cityData] of Object.entries((provData.items || {}) as Record<string, any>)) {
        if ((cityData as any).val === form.areaId || (cityData as any) === form.areaId) {
          return `${provName}-${cityName}`;
        }
      }
    }
  }
  return `${form.provId}-${form.areaId}`;
});

const handleAreaConfirm = () => {
  if (!selectedProvince.value || !selectedCity.value) {
    showToast('请选择省份和城市');
    return;
  }
  // 取省code
  const provData = (areaData as any)[selectedProvince.value];
  form.provId = provData?.val || '';
  // 取市code
  const cityData = provData?.items?.[selectedCity.value];
  form.areaId = cityData?.val || '';
  showAreaPicker.value = false;
  areaStep.value = 0;
};

// 图片上传 - 支持相册和拍照
const showUploadSheet = ref(false);
const uploadActions = [
  { name: '从相册中获取', value: 'album' },
  { name: '拍照', value: 'camera' },
];
const albumInput = ref<HTMLInputElement | null>(null);
const cameraRef = ref<any>(null);
// 当前正在上传的目标：'idFront' | 'idBack' | 'bankCard'
const uploadTarget = ref('');

const openUploadSheet = (target: string) => {
  uploadTarget.value = target;
  showUploadSheet.value = true;
};

const onUploadActionSelect = (action: any) => {
  if (action.value === 'album') {
    albumInput.value?.click();
  } else if (action.value === 'camera') {
    cameraRef.value?.openCamera();
  }
};

const setUploadResult = (url: string) => {
  if (uploadTarget.value === 'idFront') idFrontUrl.value = url;
  else if (uploadTarget.value === 'idBack') idBackUrl.value = url;
  else if (uploadTarget.value === 'bankCard') bankCardUrl.value = url;
};

const onAlbumFileChange = (e: any) => {
  const file = e.target.files[0];
  if (!file) return;
  const localUrl = URL.createObjectURL(file);
  setUploadResult(localUrl);
  // 重置input，允许重复选择同一文件
  if (albumInput.value) albumInput.value.value = '';
};

const onCameraUploaded = ({ file }: any) => {
  if (file) {
    const localUrl = URL.createObjectURL(file);
    setUploadResult(localUrl);
  }
};

const handleUploadIdFront = () => openUploadSheet('idFront');
const handleUploadIdBack = () => openUploadSheet('idBack');
const handleUploadBankCard = () => openUploadSheet('bankCard');

const handleSubmit = async () => {
  if (!form.cardName) return showToast('请输入姓名');
  if (!form.certNo) return showToast('请输入证件号码');
  if (!form.mobileNo) return showToast('请输入手机号');
  if (!form.cardNo) return showToast('请输入银行卡号');
  if (!form.bankName) return showToast('请选择开户行');

  try {
    const params: any = { ...form };
    // 编辑模式带huifuId
    if (editId.value) params.huifuId = editId.value;

    const res = await useRequest.post('/java/user-third-huifu/user-operate', params);
    if (res?.result || res?.status === 'success' || res === true) {
      showToast(isEdit.value ? '修改成功' : '添加成功');
      setTimeout(() => router.back(), 1000);
    }
  } catch (e) {
    showToast('操作失败，请重试');
  }
};

// 编辑模式：加载已有银行卡数据
const loadCardData = async () => {
  if (!editId.value) return;
  try {
    const { result, status } = await useRequest.get('/java/user-third-huifu/get-user-card');
    if (status === 'success' && result) {
      const cards = Array.isArray(result) ? result : [result];
      const card = cards.find((c: any) => String(c.huifuId) === String(editId.value)) || cards[0];
      if (card) {
        form.cardName = card.cardName || '';
        form.certNo = card.certNo || '';
        form.certBeginDate = card.certBeginDate || '';
        form.certEndDate = card.certEndDate || '';
        form.mobileNo = card.mobileNo || '';
        form.cardNo = card.cardNo || '';
        form.cardNoUrl = card.cardNoUrl || '';
        form.certNoZurl = card.certNoZurl || '';
        form.certNoFurl = card.certNoFurl || '';
        form.provId = card.provId || '';
        form.areaId = card.areaId || '';
        form.bankName = card.bankName || '';
        // 回显图片
        if (card.certNoZurl) idFrontUrl.value = card.certNoZurl;
        if (card.certNoFurl) idBackUrl.value = card.certNoFurl;
        if (card.cardNoUrl) bankCardUrl.value = card.cardNoUrl;
        // 回显日期选择器
        if (card.certBeginDate && card.certBeginDate.length === 8) {
          expiryStartDate.value = [
            card.certBeginDate.slice(0, 4),
            card.certBeginDate.slice(4, 6),
            card.certBeginDate.slice(6, 8),
          ];
        }
        if (card.certEndDate && card.certEndDate.length === 8) {
          expiryEndDate.value = [
            card.certEndDate.slice(0, 4),
            card.certEndDate.slice(4, 6),
            card.certEndDate.slice(6, 8),
          ];
        }
        // 回显银行选择
        if (card.bankName) selectedBankName.value = card.bankName;
      }
    }
  } catch (e) {
    console.error('加载银行卡数据失败:', e);
  }
};

onMounted(() => {
  loadCardData();
});
</script>

<style lang="less" scoped>
.bank-add-page {
  min-height: 100vh;
  background: #F5F5F5;

  :deep(.van-nav-bar) {
    background: #fff !important;
  }

  .nav_left {
    width: 0.24rem;
    height: 0.24rem;
  }

  .form-content {
    padding:0.1rem  0.16rem;
  }

  .upload-section {
    display: flex;
    gap: 0.12rem;
    margin-bottom: 0.1rem;
    background-color: #fff;
    border-radius: 0.12rem;
    padding: 0.16rem;

    &.single {
      justify-content: left;
    }

    .upload-box {
      flex: 1;
      // background: #fff;
      border-radius: 0.12rem;
      overflow: hidden;
      cursor: pointer;

      &.wide {
        flex: none;
        width: 50%;
      }

      .upload-preview {
        width: 100%;
        height: 1.1rem;
        object-fit: cover;
      }

      .upload-placeholder {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        // padding: 0.16rem 0.08rem;

        .placeholder-img {
          width: 1.4rem;
          height: auto;
          margin-bottom: 0.12rem;

          &.flip {
            transform: scaleX(-1);
          }
        }

        .upload-tip {
          font-size: 0.12rem;
          color: #969696;
          text-align: center;
        }
      }
    }
  }

  .form-card {
    background: #fff;
    border-radius: 0.12rem;
    overflow: hidden;
    margin-bottom: 0.1rem;

    :deep(.van-cell) {
      padding: 0.19rem 0.14rem;

      .van-field__label {
        width: 1.2rem;
        font-size: 0.16rem;
        color: #2A2A2A;
        font-weight: 500;
      }

      .van-field__value {
        .van-field__body {
          input {
            font-size: 0.16rem;
            color: #8C8C91;
          }

          input::placeholder {
            color: #8C8C91;
          }
        }
      }
    }
  }

  .submit-btn {
    margin: 0.3rem 0.16rem;
    height: 0.44rem;
    background: linear-gradient(135deg, #FF6B6B 0%, #FF3D28 100%);
    border-radius: 0.12rem;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.16rem;
    font-weight: 500;
    color: #fff;
    cursor: pointer;

    &:active {
      opacity: 0.9;
    }
  }

  // 地区选择弹窗样式
  .expiry-picker {
    .expiry-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.14rem 0.16rem;
      border-bottom: 1px solid #f0f0f0;

      .expiry-cancel {
        font-size: 0.14rem;
        color: #999;
        cursor: pointer;
      }

      .expiry-title {
        font-size: 0.16rem;
        font-weight: 600;
        color: #333;
      }

      .expiry-confirm {
        font-size: 0.14rem;
        color: #FF3D28;
        cursor: pointer;
      }
    }
  }

  .area-picker {
    display: flex;
    flex-direction: column;
    height: 100%;
    padding: 0.16rem;

    .area-title {
      font-size: 0.16rem;
      font-weight: 600;
      color: #333;
      text-align: center;
      padding-bottom: 0.16rem;
    }

    .area-tabs {
      display: flex;
      gap: 0.24rem;
      padding-bottom: 0.12rem;
      border-bottom: 1px solid #f0f0f0;
      position: relative;

      .area-tab {
        font-size: 0.14rem;
        color: #999;
        cursor: pointer;

        &.active {
          color: #FF3D28;
          font-weight: 500;
        }
      }

      .tab-underline {
        position: absolute;
        bottom: 0;
        width: 0.2rem;
        height: 2px;
        background: #FF3D28;
        transition: left 0.2s;
      }
    }

    .area-list {
      flex: 1;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      padding: 0.08rem 0;

      .area-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.12rem 0.08rem;
        font-size: 0.14rem;
        color: #333;
        cursor: pointer;

        .check-icon {
          width: 0.18rem;
          height: 0.18rem;
        }
      }

      .letter-row {
        display: flex;
        align-items: flex-start;
        padding: 0.04rem 0;

        .letter-index {
          width: 0.24rem;
          flex-shrink: 0;
          font-size: 0.13rem;
          color: #999;
          font-weight: 500;
          padding-top: 0.12rem;
          text-align: center;
        }

        .letter-items {
          flex: 1;
        }
      }
    }

    .area-confirm-btn {
      flex-shrink: 0;
      height: 0.44rem;
      background: linear-gradient(135deg, #FF6B6B 0%, #FF3D28 100%);
      border-radius: 0.12rem;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.16rem;
      font-weight: 500;
      color: #fff;
      margin-top: 0.12rem;
      cursor: pointer;
    }
  }
}
</style>
