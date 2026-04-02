<template>
  <NavBar :title="$t('传统足彩玩法指南')">
    <img
      class="nav_left"
      src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
      alt=""
    />
  </NavBar>
  <div class="menu_section">
      <div class="container">
         <div class="section">
            <h2>销售时间</h2>
              <table>
                  <thead>
                      <tr>
                          <th>日期类型</th>
                          <th>开售时间</th>
                          <th>停售时间</th>                          
                      </tr>
                  </thead>
                  <tbody>
                      <tr>
                          <td>周一到周五</td>
                          <td>11:00</td>
                          <td>22:00</td>                          
                      </tr>                     
                      <tr>
                          <td>周六、周日</td>
                          <td>11:00</td>
                          <td>22:00</td>                          
                      </tr>
                  </tbody>
              </table>
              <div class="note">传统足彩开奖时间通常在比赛结束后1-2小时内，请耐心等待</div>
          </div>

          <div class="section">
            <h2>结果说明</h2>
              <table>
                  <thead>
                      <tr>
                          <th>类型</th>
                          <th>比分选项</th>
                          <th>选项</th>                          
                      </tr>
                  </thead>
                  <tbody>
                      <tr>
                          <td>主队胜</td>
                          <td>1:0,2:0,2:1,3:0,3:1,3:2,4:0,4:1,4:2,5:0,5:1,5:2</td>
                          <td>胜其他</td>                          
                      </tr>                     
                      <tr>
                          <td>主队平</td>
                          <td>0:0,1:1,2:2,3:3</td>
                          <td>平其他</td>                          
                      </tr>
                      <tr>
                          <td>主队负</td>
                          <td>0:1,0:2,1:2,0:3,1:3,2:3,0:4,1:4,2:4,0:5,1:5,2:5</td>
                          <td>负其他</td>                          
                      </tr>
                  </tbody>
              </table>              
          </div>

          <div class="section">
              <h2>核心玩法说明</h2>

              <div class="play-item">
                  <h3>玩法1：14场胜负彩</h3>
                  <p><strong>竞猜对象</strong>：指定14场足球比赛的全场90分钟（含伤停补时）胜平负结果</p>
                  <p><strong>投注选项</strong>：</p>
                  <ul>
                      <li><strong>3</strong> 主队胜</li>
                      <li><strong>1</strong> 主队平</li>
                      <li><strong>0</strong> 主队负</li>
                  </ul>
                  <p><strong>奖级设置</strong>：</p>
                  <ul>
                      <li><strong>一等奖</strong>：猜中全部14场比赛结果</li>
                      <li><strong>二等奖</strong>：猜中其中13场比赛结果</li>
                  </ul>
                  <p><strong>投注方式</strong>：</p>
                  <ul>
                      <li><strong>单式投注</strong>：每场比赛选择1个结果，共14场</li>
                      <li><strong>复式投注</strong>：部分场次选择2-3个结果，组合投注</li>
                      <li><strong>倍数投注</strong>：每注2元，可倍投99倍</li>
                  </ul>
                  <p><strong>中奖示例</strong>：</p>
                  <ul>
                      <li>复式投注：选择3场比赛双选（2个结果），11场比赛单选</li>
                      <li>投注金额：2元×2³ = 16元（8注）</li>
                  </ul>
              </div>

              <div class="play-item">
                  <h3>玩法2：任选9场</h3>
                  <p><strong>竞猜对象</strong>：从指定的14场比赛中任意选择9场，竞猜其胜平负结果</p>
                  <p><strong>投注规则</strong>：</p>
                  <ul>
                      <li>在14场胜负彩的赛程中任选9场</li>
                      <li>其余规则与胜负彩相同</li>
                  </ul>
                  <p><strong>特点</strong>：</p>
                  <ul>
                      <li>中奖难度相对较低</li>
                      <li>适合对部分场次把握较大的玩家</li>
                      <li>奖金通常低于胜负彩</li>
                  </ul>
                  <p><strong>投注金额计算</strong>：</p>
                  <ul>
                      <li>单式：2元（1注）</li>
                      <li>复式：2元×2^N（N为复式场次）</li>
                  </ul>
              </div>

              <div class="play-item">
                  <h3>玩法3：6场半全场</h3>
                  <p><strong>竞猜对象</strong>：指定6场比赛的半场45分钟（含伤停补时）和全场90分钟胜平负结果</p>
                  <p><strong>投注选项</strong>（每场比赛）：</p>
                  <ul>
                      <li><strong>3-3</strong> 半场胜 + 全场胜</li>
                      <li><strong>3-1</strong> 半场胜 + 全场平</li>
                      <li><strong>3-0</strong> 半场胜 + 全场负</li>
                      <li><strong>1-3</strong> 半场平 + 全场胜</li>
                      <li><strong>1-1</strong> 半场平 + 全场平</li>
                      <li><strong>1-0</strong> 半场平 + 全场负</li>
                      <li><strong>0-3</strong> 半场负 + 全场胜</li>
                      <li><strong>0-1</strong> 半场负 + 全场平</li>
                      <li><strong>0-0</strong> 半场负 + 全场负</li>
                  </ul>
                  <p><strong>奖级设置</strong>：仅设一等奖，猜中全部6场比赛的半全场结果</p>
              </div>

              <div class="play-item">
                  <h3>玩法4：4场进球彩</h3>
                  <p><strong>竞猜对象</strong>：指定4支球队全场90分钟（含伤停补时）的进球数量</p>
                  <p><strong>投注选项</strong>（每支球队）：</p>
                  <ul>
                      <li><strong>0</strong> 未进球</li>
                      <li><strong>1</strong> 进1球</li>
                      <li><strong>2</strong> 进2球</li>
                      <li><strong>3+</strong> 进3球或以上</li>
                  </ul>
                  <p><strong>投注方式</strong>：单式/复式/倍数</p>
                  <p><strong>奖级设置</strong>：仅设一等奖，猜中全部4支球队的进球数</p>
              </div>
          </div>

          <div class="section">
            <h2>奖金计算规则</h2>
            <p><strong>奖金构成</strong>：</p>
            <ul>
                <li>销售总额的 <span class="highlight">50%</span> 用于返奖</li>
                <li><span class="highlight">1%</span> 用于调节基金</li>
                <li><span class="highlight">49%</span> 为发行费用和公益金</li>
            </ul>

            <p><strong>一等奖奖金计算</strong>：</p>
            <div class="formula">一等奖奖金 = (当期返奖总额 - 二等奖奖金总额) ÷ 一等奖中奖注数</div>

            <p><strong>二等奖奖金计算</strong>：</p>
            <div class="formula">二等奖奖金 = (当期返奖总额 × 30%) ÷ 二等奖中奖注数</div>

            <p><strong>保底奖金</strong>：</p>
            <ul>
                <li><span class="highlight">一等奖</span> 单注保底奖金：<span class="highlight">2元</span></li>
                <li><span class="highlight">二等奖</span> 单注保底奖金：<span class="highlight">2元</span></li>
            </ul>

            <p><strong>奖金封顶</strong>：</p>
            <ul>
                <li>单注最高奖项奖金不得超过 <span class="highlight">500万元</span></li>
                <li>超过部分转入调节基金</li>
            </ul>

            <p><strong>滚存规则</strong>：当期未中出一等奖时，奖池资金滚入下期一等奖奖池</p>
        </div>

        <div class="section">
            <h2>特殊情况处理</h2>

            <h3>比赛延期</h3>
            <ul>
                <li><strong>延期≤36小时</strong>：保留该场比赛，等待开赛</li>
                <li><strong>延期>36小时</strong>：视为无效场次，所有选项按猜中计算</li>
            </ul>

            <h3>比赛腰斩</h3>
            <ul>
                <li>比赛进行<90分钟且无法继续：视为无效场次</li>
                <li>已产生的进球有效，按腰斩时刻比分结算</li>
            </ul>

            <h3>赛事取消</h3>
            <ul>
                <li>该场比赛所有选项按猜中计算</li>
                <li>需及时关注官网公告</li>
            </ul>

            <h3>补赛处理</h3>
            <ul>
                <li>在当期开奖前完成补赛：按补赛结果计算</li>
                <li>在当期开奖后完成补赛：视为无效场次</li>
            </ul>
        </div>

        <div class="section">
            <h2>开奖与兑奖</h2>

            <h3>开奖时间</h3>
            <ul>
                <li>14场胜负彩：最后一轮比赛结束后 <span class="highlight">1-2小时</span></li>
                <li>任选9场：与胜负彩同步开奖</li>
                <li>6场半全场、4场进球彩：当日比赛结束后立即开奖</li>
            </ul>

            <h3>兑奖期限</h3>
            <ul>
                <li>自开奖之日起 <span class="highlight">60个自然日</span> 内有效</li>
                <li>逾期未兑奖视为弃奖，奖金纳入调节基金</li>
            </ul>

            <h3>兑奖方式</h3>
            <ul>
                <li><strong>≤10,000元</strong>：可在任意体彩网点兑奖</li>
                <li><strong>>10,000元</strong>：需到市中心或省中心兑奖</li>
                <li><strong>≥1,000,000元</strong>：需到省中心兑奖，提前预约</li>
            </ul>
        </div>

        <!-- <div class="section">
            <h2>客服支持</h2>
            <div class="contact-info">
                <p><strong>如需帮助，请联系：</strong></p>
                <ul>
                    <li><strong>在线客服</strong>：个人中心 → 帮助中心 → 在线客服</li>
                    <li><strong>客服热线</strong>：<span class="highlight">95086</span>（工作日 8:00-22:00，节假日 9:00-21:00）</li>
                    <li><strong>赛事咨询</strong>：赛事规则可拨打体彩中心专线<span class="highlight">400-808-8888</span></li>
                    <li><strong>投诉建议</strong>：<span class="highlight">service@lottery.com</span></li>
                </ul>
            </div>
        </div> -->

        <!-- <div class="footer">
            <p><strong>发布单位</strong>：国家体育总局体育彩票管理中心</p>
            <p><strong>文档版本</strong>：v2024.1</p>
            <p><strong>最后更新</strong>：2024年1月1日</p>
        </div> -->
        <div class="disclaimer" style="text-align: center;">
            理性购彩，量力而行。
        </div>
        <div class="disclaimer">
            未满18周岁禁止购买彩票。彩票为娱乐方式，切勿沉迷。
        </div>
      </div>
       
  </div>
</template>
<script setup lang="ts">

onMounted(() => {
  // 组件初始化时加载数据
  
});
</script>
<style lang="less" scoped>
:deep(.van-nav-bar){
    background-color: #ffffff;
}
.menu_section {
    background: #fff;
    margin: 0 auto;
    width: 100%;
}

//文本样式
.container {
    width: 90%;    
    background: #fff;
    border-radius: 8px;    
    margin: 0 auto 30px;    
}

h1 {
    color: #d7000f;
    font-size: 22px;
    text-align: center;
    padding-bottom: 15px;
    margin-bottom: 20px;
    border-bottom: 1px solid #e0e0e0;
    font-weight: 600;
}

h2 {
    font-size: 32px;
    color: #d7000f;    
    margin: 25px 0 15px 0;
    padding-left: 10px;
    border-left: 8px solid #d7000f;    
    height: 32px;
    line-height: 32px;
    font-weight: 500;    
}


h3 {
    font-size: 16px;
    color: #333;
    margin: 22px 0 10px 0;
    font-weight: 600;
}

.section {
    margin-bottom: 25px;
}

table {
    width: 100%;
    border-collapse: collapse;
    margin: 15px 0;
    font-size: 24px;
    background: #fff;
    border-radius: 12px;
}

table th,
table td {
    border: 1px solid #e0e0e0;
    padding: 10px 8px;
    text-align: center;
}

table th {
    background: #FBEEEE ;
    font-weight: 600;
    color: #333;
}

table td {
    color: #666;
}

.note {
  span {
    font-size: 22px;
    color: #DC3223;
    font-weight: 500;    
  }
    background: #fff9e6;
    border: 1px solid #ffd700;
    border-radius: 16px;
    padding: 12px;
    margin: 15px 0;
    font-size: 18px;
    color: #666;
}

.note::before {
    content: "温馨提示：";
    color: #ff6600;
    font-weight: 500;
}

ul,
ol {
    margin: 10px 0;
    padding-left: 25px;
}

li {
    margin: 8px 0;
    color: #555;
}

ul li::marker {
    color: #d7000f;
}

.play-item {
    border-radius: 6px;
    padding: 15px;
    margin: 15px 0;
    border-bottom: 1px solid #E0E0E0;
}

.play-item h3 {
  display: inline-block;
  color: #DC3223;
  font-size: 24px;
  margin-top: 0;
  padding: 14px 24px;
  border: 2px solid #FFE350 ;
  background-color: #FFF9E6 ;
  border-radius: 20px;
  margin-bottom: 20px;
}
.play-item p {
  margin-left: 4em;
  text-indent: -4em;
  color: #787878;
}

.play-item ul {
    margin: 10px 0;
    padding-left: 20px;
}

.formula {
    background: #f0f0f0;
    padding: 14px 24px;
    border-radius: 4px;
    margin: 15px 0;
    font-size: 22px;
    overflow-x: auto;
    color: #333;
}

.highlight {
    color: #d7000f;
    font-weight: 600;
}

.contact-info {
    background: #f8f8f8;
    padding: 15px;
    border-radius: 6px;
    margin: 15px 0;
}

.contact-info p {
    margin: 8px 0;
    color: #555;
}

.contact-info strong {
    color: #333;
}

.footer {
    text-align: center;
    padding: 20px;
    border-top: 1px solid #e0e0e0;
    margin-top: 30px;
    color: #999;
    font-size: 13px;
}

.footer p {
    margin: 5px 0;
}

.disclaimer {
    background: #fff9e6;
    border: 1px solid #ffd700;
    border-radius: 6px;
    padding: 12px;
    margin-top: 20px;
    color: #DC3223;
    font-size: 18x;
    line-height: 1.6;
}
</style>
