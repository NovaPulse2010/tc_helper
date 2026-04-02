<template>
  <NavBar :title="$t('竞彩足球玩法指南')">
    <img
      class="nav_left"
      src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
      alt=""
    />
  </NavBar>
  <div class="menu_section">
    <section class="user-agreement">     

      <article>
        <h2>销售时间</h2>
        <ul>
          <li>周一至周五：11:00 - 22:00</li>
          <li>周六、周日：11:00 - 23:00</li>
        </ul>
        <p class="note">请尽早投注，临近停售时间系统可能繁忙。</p>
      </article>

      <article>
        <h2>核心玩法说明</h2>

        <h3>1. 胜平负</h3>
        <p>竞猜全场90分钟（含伤停补时）的比赛结果。</p>
        <ul>
          <li>胜：主队得分 &gt; 客队得分</li>
          <li>平：主队得分 = 客队得分</li>
          <li>负：主队得分 &lt; 客队得分</li>
        </ul>
        <p>支持单场、过关、单式、复式投注。</p>

        <h3>2. 让球胜平负</h3>
        <p>全场90分钟（含伤停补时）结果，通过让球平衡难度。</p>
        <ul>
          <li>胜：主队净胜球 &gt; 让球数</li>
          <li>平：主队净胜球 = 让球数</li>
          <li>负：主队净胜球 &lt; 让球数</li>
        </ul>

        <h3>3. 总进球数</h3>
        <p>全场主客队总进球数，选项：0、1、2、3、4、5、6、7+。</p>

        <h3>4. 比分</h3>
        <p>全场具体比分，共31种选项，含“胜其它/平其它/负其它”。</p>

        <h3>5. 半全场胜平负</h3>
        <p>上半场+全场结果组合，共9种选项。</p>

        <h3>6. 混合过关</h3>
        <ul>
          <li>允许不同玩法串关，禁止同场比赛不同玩法串关。</li>
          <li>最大串关数以所选玩法最低上限为准。</li>
        </ul>

        <h3>7. 竞彩冠军/冠亚军</h3>
        <p>竞猜赛事冠军或指定两队获冠亚军（顺序不限）。</p>
      </article>

      <article>
        <h2>奖金与兑奖</h2>
        <ul>
          <li>销售额69%用于返奖（68%奖金+1%调节基金）。</li>
          <li>单注最高奖金500万元；过关单注最高100万元。</li>
          <li>中奖不足2元按2元发放。</li>
          <li>单注中奖≥1万元需缴纳20%个税。</li>
        </ul>
      </article>

      <!-- <article>
        <h2>客服支持</h2>
        <ul>
          <li>在线客服：个人中心 → 帮助中心 → 在线客服</li>
          <li>客服热线：95086（7×24小时）</li>
          <li>投诉邮箱：service@lottery.com</li>
        </ul>
      </article> -->

      <footer>        
        <p class="warning"><span>理性购彩，量力而行。未满18周岁禁止购买彩票。</span></p>
      </footer>
    </section>
  </div>
</template>
<script setup lang="ts">
const router = useRouter();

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
.user-agreement {
    width: 90%;
    margin: 0 auto 30px;    
    line-height: 1.6;
    color: #333;
    background: #fff;
    font-size: 28px;
}
h1 {
  font-size: 20px;
  margin: 0 0 16px;
  text-align: center;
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
  display: inline-block;
  color: #DC3223;
  font-size: 24px;
  margin-top: 0;
  padding: 8px 20px;
  border: 2px solid #FFE350 ;
  background-color: #FFF9E6 ;
  border-radius: 20px;
  margin: 20px 0;
}
ul {
  margin: 4px 0 12px 20px;
  padding: 0;
}
li {
  margin-bottom: 4px;
}
.note,
.warning {
    background: #fff9e6;
    border: 1px solid #ffd700;
    border-radius: 16px;
    padding: 12px;
    margin: 15px 0;
    font-size: 22px;    
    color: #d7000f;
}
footer {
  margin-top: 24px;
  padding-top: 12px;
  border-top: 1px solid #eee;
  text-align: center;
  font-size: 12px;
  color: #999;
}
</style>
