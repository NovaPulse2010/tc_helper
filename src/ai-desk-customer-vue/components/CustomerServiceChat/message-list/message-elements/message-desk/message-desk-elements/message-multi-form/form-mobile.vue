<template>
	<div class="form-mobile-container">
		<div v-if="props.payload.nodeStatus !== 2" class="before-form">
      <Icon :src="iconForm" width="60px" height="60px" style="margin:5px 4px"/>
      <div :class="props.payload.nodeStatus === 1 ? 'form-button-disable': 'form-button'" @click="clickShowDialog">
        {{ TUITranslateService.t("AIDesk.立即填写") }}
      </div>
		</div>
		<div class="edit-form">
      <div class="edit-form-item">
        <FormPopup
          class="form-item"
          :show="showDialog"
          :showHeaderCloseButton="false"
          @onClose="closeDialog"
          title=""
        >
          <div class="dialog-container">
            <div class="dialog-title">
              <div class="dialog-title-tip">
                {{ props.payload.content.tip }}
              </div>
              <div @click="closeDialog">
                <Icon :src="iconClose" width="16px" height="16px"/>
              </div>
            </div>
            <div class="dialog-show-content">
              <div
                v-for="(item, index) in props.payload.content.inputVariables"
                :key="index"
              >
                <div v-if="item.formType == 0 && props.payload.nodeStatus == 0">
                  <InputMobile :placeholder="item.placeholder" :variableValue="item.variableValue" :name="item.name" :isRequired="item.isRequired" @input-change="handleInputChange" :validator="item.isRequired == 1 && isValid(item.name)"/>
                </div>
                <div v-else-if="item.formType == 1 && props.payload.nodeStatus == 0">
                  <RadioMobile :chooseItemList="item.chooseItemList" :name="item.name" :isRequired="item.isRequired" @input-change="handleInputChange" :validator="item.isRequired == 1 && isValid(item.name)"/>
                </div>
                <div v-else class="variable-value-container-mobile">
                  <div class="variable-value-label-mobile">
                    {{ item.name }}
                  </div>
                  <div class="variable-value">
                    {{ item.variableValue == '' ||  item.variableValue == null ? mapValue[item.name] : item.variableValue}}
                  </div>
                </div>
              </div>
            </div>
            <div class="button-container" v-if="props.payload.nodeStatus === 0">
              <div class="button" @click="handleSendForm">
                {{ TUITranslateService.t("AIDesk.提交") }}
              </div>
            </div>
          </div>
        </FormPopup>
      </div>
		</div>
		<div v-if="props.payload.nodeStatus == 2" class="before-form">
      <div class="icon-container">
        <Icon class="form-icon" :src="iconForm" width="60px" height="60px" style="margin:5px 4px"/>
        <Icon v-if="props.payload.nodeStatus == 2" class="form-icon-check" width="26px" height="26px" :src="iconFormFilled"/>
      </div>
      <div class="form-button" @click="clickShowDialog">
        {{ TUITranslateService.t("AIDesk.查看内容") }}
      </div>
		</div>
	</div>
</template>
<script lang="ts">
import vue from '../../../../../../../adapter-vue';
import { customerServicePayloadType } from '../../../../../../../interface';
import iconForm from '../../../../../../../assets/icon_form.png';
import iconFormFilled from '../../../../../../../assets/icon_form_filled.png';
import iconClose from '../../../../../../../assets/dialog-close.png';
import Icon from '../customer-icon.vue';
import InputMobile from './component-mobile/input-mobile.vue';
import RadioMobile from './component-mobile/radios-mobile.vue';
import LabelMobile from './component-mobile/label-mobile.vue';
import FormPopup from './component-mobile/form-popup.vue';
import { CUSTOM_MESSAGE_SRC } from '../../../../../../../constant';
import { TUITranslateService } from '@tencentcloud/chat-uikit-engine';
const { ref, onMounted } = vue;
interface Props {
  payload: customerServicePayloadType;
}
export default {
  components:{
    Icon,
    InputMobile,
    RadioMobile,
    FormPopup,
    LabelMobile
  },
  props: {
    payload: {
      type: Object as () => customerServicePayloadType,
      default: () => ({}),
    },
  },
  options:{
    styleIsolation: 'apply-shared'
  },
  emits: ['sendMessage','showFormPopup'],
  setup(props: Props, { emit }) {
    const showDialog = ref<boolean>(false);
    const mapValue=ref({});
    const isSubmit = ref<boolean>(false);
    const hasNullValue = ref<boolean>(true);
    onMounted(() => {
      let inputVariables = props.payload.content.inputVariables ?? [];
      for (let i = 0; i < inputVariables.length; i++) {
        const name = inputVariables[i].name;
        const variableValue = inputVariables[i].variableValue;
        mapValue.value[name]=variableValue;
      }
    });
    const clickShowDialog = () => {
      if (props.payload.nodeStatus === 1) {
        return;
      }
      showDialog.value = true;
      emit('showFormPopup',true);
    }

    const closeDialog = () => {
      showDialog.value = false;
      emit('showFormPopup',false);
    }

    const checkValidator = (name: string) => {
      hasNullValue.value = false;
      if (isSubmit.value == true) {
        if (mapValue.value[name] == null || mapValue.value[name] == '') {
          hasNullValue.value = true;
          return true;
        }
      }
      return false;
    }

    const isValid = (name:string) => {
      return isSubmit.value && (mapValue.value[name] == null || mapValue.value[name] == '' || mapValue.value[name] == undefined);
    }

    const handleSendForm = (data: any) => {
      isSubmit.value = true;
      let list = props.payload.content.inputVariables;
      for (let i = 0; i < list.length; i++) {
        let value = mapValue.value[list[i].name];
        if (value !='' && value != null) {
          list[i].variableValue = value;
        }else {
          if (list[i].isRequired === 1  && checkValidator(list[i].name)) {
            return;
          }
        }
      }
      const submitData = {
        data: JSON.stringify({
          src: CUSTOM_MESSAGE_SRC.MULTI_FORM,
          content: {
            inputVariables: list
          },
          customerServicePlugin: 0,
        }),
      };
      emit('sendMessage', submitData);
      isSubmit.value = false;
      closeDialog();
    };
    const handleInputChange = ({name,value}) => {
      mapValue.value[name] = value;
    }

    const showValue = (name:string,variableValue:string) => {
      if (variableValue != null && variableValue != '') {
        return variableValue
      }
      return mapValue.value[name];
    }
    return {
      props,
      iconForm,
      iconFormFilled,
      showDialog,
      clickShowDialog,
      iconClose,
      checkValidator,
      showValue,
      mapValue,
      isSubmit,
      handleInputChange,
      handleSendForm,
      closeDialog,
      isValid,
      TUITranslateService
    }
  }
}
</script>
<style lang="scss" scoped>
@import "../styles/common.scss";

.edit-profile-container {
  @extend .container;
  font-size: 14px;
  .edit-profile-box {
    @extend .box;
    align-items: stretch;
    .edit-form {
      flex: 1;
      @include flex(column, flex-start, stretch);
      .edit-form-item {
        @include flex(row, flex-start, center);
        min-height: 54px;
        padding: 10px;
        .form-label {
          box-sizing: border-box;
          width: 70px;
          margin-right: 20px;
          color: #333;
        }
        .form-item {
          @include flex(row, flex-start, stretch);

        }
      }
    }
    .edit-footer {
      @include flex(row, flex-end);
      .btn-close {
        @include btn-normal;
        margin-right: 10px;
      }
      .btn-save {
        @include btn-default;
      }
      .btn-close,
      .btn-save {
        width: 90px;
        height: 30px;
        padding: 2px;
      }
    }
  }
}
.edit-profile-container-pc {
  .edit-profile-box {
    width: 495px;
    height: 472px;
    border-radius: 10px;
    padding: 20px;
    .edit-form {
      .edit-form-item {
        .form-item {
          flex: 1;
        }
      }
    }
  }
  .title {
    justify-content: flex-start;
    padding: 0px;
  }
}
.edit-profile-container-h5 {
  @extend .edit-profile-container;
  .edit-profile-box {
    @extend .box-h5;
    width: 100%;
    height: 100%;
    background-color: #efefef;
    .title {
      background-color: #ffffff;
    }
    .edit-form {
      .edit-form-item {
        background-color: #ffffff;
        .form-label {
          font-size: 16px;
          color: #000000;
          width: 80px;
        }
        .form-info {
          @include flex(row, flex-end, stretch);
          .form-info-content {
            @include single-line-ellipsis(auto);
          }
          flex: 1;
          overflow: hidden;
          font-size: 16px;
          color: rgba(151, 151, 151, 1);
          .form-info-arrow {
            margin-left: 2px;
          }
        }
        .form-item {
          flex: none;
        }
      }
      .edit-form-space {
        box-sizing: border-box;
        height: 10px;
        padding: 0px;
        background-color: transparent;
      }
    }
  }
}
.before-form {
  display:flex;
  flex-direction: column;
  justify-content: center;
  .form-button {
    display:flex;
    justify-content: center;
    padding:6px 10px;
    background-color: #1c66e5;
    color:white;
    border-radius:20px;
    min-width: 100px;
  }
  .form-button-disable {
    background-color: #dbdbdb;
    display: flex;
    justify-content: center;
    padding: 6px 10px;
    color: white;
    border-radius: 20px;
    min-width: 100px;
  }
  .icon-container {
    position: relative;
    .form-icon-check {
      position: absolute;
      right: 15px;
      bottom: 6px;
    }
  }
}

.edit-form {
  flex:1;
  @include flex(column,flex-start,stretch);
  .edit-form-item {
    @include flex(row, flex-start, center);
    .form-item {
      @include flex(row, flex-start, stretch);
      flex: none;
      .form-item-input {
      padding: 14px 10px;
      font-size: 16px;
      border: 0px;
      background-color: rgba(248, 248, 248, 1);
      }
    }
  }
}

.dialog-container {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.dialog-title {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  padding: 20px;
  font-size: 16px;
  font-weight: 500;
  .dialog-title-tip {
    width: 100%;
    overflow-wrap: anywhere;
    word-break: normal;
  }
  .dialog-close {
    color: rgba(153,153,153,1);
  }
}

.dialog-show-content {
  overflow-y: auto;
  max-height: 68vh;
}

.variable-value-container-mobile {
  padding: 16px;
  display: flex;
  flex-direction: row;
  align-items: center;
  border-bottom: 1px solid #e7e7e7;
  gap: 5px;
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
}
.variable-value-label-mobile {
  width: 100px;
  overflow-wrap: break-word;
  word-break: normal;
}
.variable-value {
  flex: 1;
  overflow-wrap: break-word;
  word-break: normal;
  min-width: 0;
}
.button-container {
  display: flex;
  justify-content: center;
  padding: 20px;
  .button {
    display: flex;
    justify-content: center;
    width: 100%;
    padding: 9px 33px;
    background-color: #1c66e5;
    color: white;
    border-radius: 20px;
    font-weight: 500;
  }
}
</style>
