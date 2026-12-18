---
name: html-ux-guidance
description: "该skill提供了很专业的html生成指导。当用户需求与html相关，请参考本skill指导。"
---

# 设计风格 (Design Style)

"Objects in Space" — 每个元素像漂浮在柔和光晕中的精致物件，通过弥散光效营造空气感与深度。

---

## 一、三色系统

每套方案遵循 **70-20-10 比例**：Base（背景主色）/ Flow（辅助弥散色）/ Spark（点睛强调色）

**配色原则**：三色取色轮相邻区域（类比色/单色），禁止高饱和对比色组合，所有颜色保持低饱和粉彩质感。

### 方案表

| ID | 名称 | Base 70% | Flow 20% | Spark 10% | 锚点 | 色相 |
|----|------|----------|----------|-----------|------|------|
| A | 极光幻影 | `#EEEBFF` | `#D6E5FA` | `#D1F5EA` | `#312C51` | 紫→蓝→青 |
| B | 深海星辰 | `#EEF0FF` | `#DCE8F8` | `#C8E8E4` | `#1E1B4B` | 靛→钢青→青碧 |
| C | 晴空碧蓝 | `#EAF5FF` | `#D0EEF0` | `#D0EED8` | `#1E3A5F` | 天蓝→水青→薄荷 |
| D | 薄荷森林 | `#F0F8F4` | `#D6E8E0` | `#E4ECDA` | `#1A5244` | 薄荷→柔绿→黄绿 |
| E | 暖阳奶油 | `#FFF8EE` | `#FAE8D4` | `#F5D8C8` | `#78350F` | 奶油→桃→珊瑚 |
| F | 薰衣草梦 | `#F5F0FF` | `#E4E0F8` | `#F5DCEA` | `#4A3B68` | 薰衣→蓝紫→兰花 |
| G | 晨雾玫瑰 | `#FFF0F2` | `#FAE0EC` | `#F2D8E4` | `#4A1A2E` | 玫瑰→粉→紫粉 |
| H | 珊瑚暖阳 | `#FFF4EE` | `#FDE8D5` | `#F5D0D0` | `#7C2D12` | 珊瑚→桃橙→淡玫 |
| I | 暮色蔷薇 | `#F8F6FA` | `#F0E8F2` | `#E8EBF5` | `#54324A` | 暖粉→冷紫 |
| J | 碧玉翡翠 | `#EEFBF5` | `#C8EEE5` | `#C2DFF0` | `#134E4A` | 翡翠→翠→水蓝 |
| K | 烟雨青山 | `#EEF3F6` | `#CADCE8` | `#C4D8D0` | `#273848` | 烟蓝→雨蓝→青瓷 |
| L | 月光白露 | `#F5F8FC` | `#DDF0F0` | `#D5DEF8` | `#0F172A` | 月白→水色→冰紫 |
| M | 金玉暖辉 | `#FEF7F2` | `#F5D8A8` | `#FAF0A8` | `#5C4A18` | 橙奶→橙金→暖黄 |

### 特殊Glow规则

- **D**：暖黄绿`rgba(178,218,162)` op 0.26→0.18，冷薄荷`rgba(165,215,198)` op 0.20→0.17
- **F**：锚点低饱和哑光紫(~28%)，glow-4/6追加暖橙黄`rgba(248,225,172)`暮色感
- **K**：青色glow比烟蓝强 — 烟蓝`rgba(168,202,222)` op 0.28→0.20，青`rgba(155,215,198)` op 0.52→0.45
- **M**：glow1-4橙金`rgba(240,205,158)` op 0.42→0.36，glow5-6暖黄`rgba(245,232,148)` op 0.28→0.24

### 意图匹配

| 意图 | 首选 | 备选 |
|------|------|------|
| AI/科技/未来/数据 | A极光幻影 | B深海星辰 |
| 金融/商务/企业 | B深海星辰 | L月光白露 |
| 旅行/户外/清爽 | C晴空碧蓝 | L月光白露 |
| 健康/自然/环保 | D薄荷森林 | J碧玉翡翠 |
| 美食/咖啡/温暖 | E暖阳奶油 | H珊瑚暖阳 |
| 音乐/艺术/创意 | F薰衣草梦 | A极光幻影 |
| 情感/浪漫/婚礼 | G晨雾玫瑰 | I暮色蔷薇 |
| 时尚/设计/品牌 | H珊瑚暖阳 | E暖阳奶油 |
| 通用/社交/博客 | I暮色蔷薇 | G晨雾玫瑰 |
| 奢侈/珠宝/高端 | J碧玉翡翠 | D薄荷森林 |
| 东方/传统/山水 | K烟雨青山 | B深海星辰 |
| 极简/现代/白色 | L月光白露 | B深海星辰 |
| 黄金/宫廷/暖奢 | M金玉暖辉 | K烟雨青山 |

❌ 同一设计禁止混用多套方案

### CSS变量模板

```css
:root {
  --color-base: #EEEBFF; --color-flow: #D6E5FA; --color-spark: #D1F5EA;
  --color-text-anchor: #312C51;
  --color-text-secondary: rgba(49,44,81,0.68);
  --color-text-muted: rgba(49,44,81,0.40);
  --color-border: rgba(49,44,81,0.08);
  --color-card: #FFFFFF;
  --bg: #FAFAFA; /* ⚠️ 永远近纯白，禁止用Base色作背景 */
}
```

---

## 二、HTML规范

### 字体

**中文/正文**: HarmonyOS Sans SC — **数字/数据**: Space Grotesk

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/harmonyos-sans-sc@1.0.0/index.css">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;700&display=swap" rel="stylesheet">
```
```css
body { font-family: 'HarmonyOS Sans SC','PingFang SC','Microsoft YaHei',sans-serif; }
.number,.data { font-family: 'Space Grotesk',sans-serif; }
```

**禁止斜体，字重只用700/400**。字号5种：48(L1主标题)/26(L2大数字)/18(L3章节标题)/14(L4正文)/12(L5编号Footer)。

### 圆角与卡片

- 主卡片`24px`，次级容器`14-16px`，按钮标签`8-12px`
- 卡片**无box-shadow无border**，白色背景直接浮在Glow上：`.card { background: var(--color-card); border-radius: 24px; }`

---

## 三、Auroral Glow

`position:fixed`撑满视口，6个椭圆flow/spark交替，opacity随深度递减：

```css
.glow-container { position:fixed; top:0; left:0; right:0; bottom:0; overflow:visible; pointer-events:none; z-index:0; }
.glow-ellipse { position:absolute; border-radius:50%; }
/* 以A极光幻影为例 */
.glow-1 { width:800px; height:600px; background:radial-gradient(ellipse,rgba(200,190,240,0.5) 0%,rgba(200,190,240,0.2) 40%,transparent 70%); filter:blur(80px); top:400px; left:-200px; }
.glow-2 { width:700px; height:550px; background:radial-gradient(ellipse,rgba(160,200,245,0.45) 0%,rgba(160,200,245,0.15) 40%,transparent 70%); filter:blur(90px); top:600px; right:-150px; }
.glow-3 { width:600px; height:500px; background:radial-gradient(ellipse,rgba(160,225,210,0.4) 0%,rgba(160,225,210,0.12) 40%,transparent 70%); filter:blur(70px); top:1200px; left:10%; }
.glow-4 { width:750px; height:580px; background:radial-gradient(ellipse,rgba(190,180,230,0.4) 0%,rgba(190,180,230,0.12) 40%,transparent 70%); filter:blur(85px); top:1800px; right:-100px; }
.glow-5 { width:650px; height:520px; background:radial-gradient(ellipse,rgba(160,200,245,0.38) 0%,rgba(160,200,245,0.1) 40%,transparent 70%); filter:blur(75px); top:2500px; left:-150px; }
.glow-6 { width:550px; height:450px; background:radial-gradient(ellipse,rgba(160,225,210,0.35) 0%,rgba(160,225,210,0.1) 40%,transparent 70%); filter:blur(70px); top:3200px; right:5%; }
```

HTML：`<div class="glow-container">`内放6个`<div class="glow-ellipse glow-N"></div>`

---

## 四、顶部导航

fixed顶部，默认透明，Hero滚过半变实色，支持目录展开。引入Font Awesome图标。

```html
<nav class="nav-container" id="navContainer"><div class="nav-inner">
  <div class="nav-header" onclick="toggleNav()">
    <div class="nav-title"><div class="nav-title-icon"><i class="fas fa-ICON"></i></div><span class="nav-title-text">报告名称</span></div>
    <button class="nav-toggle"><span class="nav-toggle-text">目录</span><i class="fas fa-chevron-down nav-toggle-icon"></i></button>
  </div>
  <div class="nav-card"><ul class="nav-list">
    <li class="nav-item"><a href="#section-1" class="nav-link" onclick="closeNav()"><i class="fas fa-ICON"></i> 章节名</a></li>
  </ul></div>
</div></nav>
```

```css
.nav-container { position:fixed; top:0; left:0; right:0; z-index:100; padding:14px 20px; background:transparent; transition:background 0.3s; }
.nav-container.nav-solid { background:rgba(250,250,250,0.88); backdrop-filter:blur(12px); }
.nav-container::after { content:''; position:absolute; left:0; right:0; top:100%; height:24px; background:linear-gradient(180deg,rgba(250,250,250,0.7),transparent); pointer-events:none; opacity:0; transition:opacity 0.3s; }
.nav-container.nav-solid::after { opacity:1; }
.nav-inner { max-width:800px; margin:0 auto; }
.nav-header { display:flex; align-items:center; justify-content:space-between; cursor:pointer; }
.nav-title { display:flex; align-items:center; gap:12px; }
.nav-title-icon { width:36px; height:36px; background:rgba(255,255,255,0.95); border-radius:12px; display:flex; align-items:center; justify-content:center; box-shadow:0 2px 12px rgba(锚点RGB,0.10); }
.nav-title-text { font-size:14px; font-weight:700; color:var(--color-text-anchor); }
.nav-toggle { display:flex; align-items:center; gap:8px; padding:10px 16px; background:rgba(255,255,255,0.9); border:none; border-radius:12px; cursor:pointer; box-shadow:0 2px 8px rgba(锚点RGB,0.08); }
.nav-toggle-text { font-size:12px; color:var(--color-text-secondary); }
.nav-toggle-icon { font-size:12px; color:var(--color-text-muted); transition:transform 0.3s; }
.nav-container.expanded .nav-toggle-icon { transform:rotate(180deg); }
.nav-card { background:rgba(255,255,255,0.82); backdrop-filter:blur(24px); border-radius:16px; margin-top:12px; box-shadow:0 8px 32px rgba(锚点RGB,0.12); max-height:0; overflow:hidden; opacity:0; transition:all 0.3s cubic-bezier(0.4,0,0.2,1); }
.nav-container.expanded .nav-card { max-height:500px; padding:8px 0; opacity:1; }
.nav-link { display:flex; align-items:center; gap:12px; padding:14px 20px; text-decoration:none; color:var(--color-text-secondary); font-size:14px; }
.nav-link:hover { background:rgba(Base色RGB,0.4); color:var(--color-text-anchor); }
```

```javascript
function toggleNav(){document.getElementById('navContainer').classList.toggle('expanded')}
function closeNav(){document.getElementById('navContainer').classList.remove('expanded')}
document.addEventListener('click',e=>{if(!document.getElementById('navContainer').contains(e.target))closeNav()});
document.querySelectorAll('a[href^="#"]').forEach(a=>{a.addEventListener('click',e=>{e.preventDefault();document.querySelector(a.getAttribute('href'))?.scrollIntoView({behavior:'smooth',block:'start'})})});
```

⚠️ Hero `padding-top`≥80px；各章节卡片加`id="section-N"`对应导航`href`

---

## 五、Hero Banner

`::before`多层径向渐变+`::after`噪点纹理+滚动淡出，核心视觉特征。

```css
.hero { position:relative; z-index:1; padding:100px 0 60px; text-align:center; margin-left:calc(-50vw+50%); margin-right:calc(-50vw+50%); width:100vw; overflow:visible; }
.hero::before { content:''; position:absolute; top:-80px; left:-20%; right:-20%; bottom:-100px; z-index:0;
  background: radial-gradient(ellipse 90% 80% at 10% 20%,rgba(R1,G1,B1,0.7) 0%,rgba(R1,G1,B1,0.3) 30%,transparent 60%),
    radial-gradient(ellipse 80% 90% at 85% 10%,rgba(R2,G2,B2,0.65) 0%,rgba(R2,G2,B2,0.25) 35%,transparent 55%),
    radial-gradient(ellipse 70% 60% at 60% 90%,rgba(R3,G3,B3,0.5) 0%,rgba(R3,G3,B3,0.2) 30%,transparent 50%),
    radial-gradient(ellipse 60% 70% at 20% 85%,rgba(R4,G4,B4,0.45) 0%,rgba(R4,G4,B4,0.15) 35%,transparent 55%),
    radial-gradient(ellipse 50% 45% at 50% 45%,rgba(255,255,255,0.9) 0%,rgba(255,255,255,0.4) 40%,transparent 70%),
    linear-gradient(160deg,rgba(base1,0.6),rgba(base2,0.4) 50%,rgba(base3,0.3));
  filter:blur(2px); mask-image:linear-gradient(180deg,black 0%,black 50%,rgba(0,0,0,0.5) 75%,transparent); -webkit-mask-image:linear-gradient(180deg,black 0%,black 50%,rgba(0,0,0,0.5) 75%,transparent); transition:opacity 0.4s; }
.hero::after { content:''; position:absolute; top:0; left:-20%; right:-20%; bottom:0; z-index:1; opacity:0.04;
  background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.7' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
  pointer-events:none; mask-image:linear-gradient(180deg,black 0%,black 60%,transparent); -webkit-mask-image:linear-gradient(180deg,black 0%,black 60%,transparent); transition:opacity 0.4s; }
.hero.fading::before{opacity:var(--banner-opacity,1)} .hero.fading::after{opacity:calc(0.04*var(--banner-opacity,1))}
.hero.faded::before{opacity:0} .hero.faded::after{opacity:0}
.hero>*{position:relative;z-index:2} /* ⚠️文字层级高于渐变层 */
.hero-subtitle{max-width:800px;padding:0 16px;margin:0 auto}
```

```javascript
const navEl=document.querySelector('.nav-container'),heroEl=document.querySelector('.hero');
function handleScrollEffects(){const s=window.scrollY,fadeStart=30,fadeEnd=heroEl.offsetHeight*0.6;
if(s<=fadeStart){heroEl.classList.remove('fading','faded');heroEl.style.removeProperty('--banner-opacity')}
else if(s<fadeEnd){const p=(s-fadeStart)/(fadeEnd-fadeStart);heroEl.classList.add('fading');heroEl.classList.remove('faded');heroEl.style.setProperty('--banner-opacity',(1-p).toFixed(3))}
else{heroEl.classList.remove('fading');heroEl.classList.add('faded')}
navEl.classList.toggle('nav-solid',s>fadeEnd)}
window.addEventListener('scroll',handleScrollEffects,{passive:true});handleScrollEffects();
```

### Hero::before颜色推导

颜色从方案色值轻微提升饱和度，❌禁止深饱和色。R1(左上flow色)、R2(右上flow↔spark间)、R3(中下spark色)、R4(左下R1/R2中间)。

| 方案 | R1,G1,B1 | R2,G2,B2 | R3,G3,B3 | R4,G4,B4 |
|------|----------|----------|----------|----------|
| A | 200,190,240 | 160,200,245 | 160,225,210 | 190,180,230 |
| C | 160,205,235 | 120,195,240 | 145,215,190 | 150,208,230 |
| D | 178,218,162 | 175,210,190 | 185,215,170 | 168,212,194 |
| F | 218,210,245 | 228,215,238 | 242,210,230 | 248,225,172 |
| K | 168,202,222 | 160,196,218 | 155,215,198 | 165,200,220 |
| M | 248,228,205 | 248,225,198 | 250,240,195 | 248,228,205 |

---

## 六、内容组件

### 章节标题（Section Header）

编号在上、标题在下，左边缘对齐。`flex-direction:column; align-items:flex-start; gap:6px` → 编号行(Space Grotesk 12px/700 +标签12px/400) → 标题区(中18px/700+英14px/400)。❌禁止编号与标题横排。

### Info-item

```css
.info-item{display:flex;align-items:flex-start;gap:8px}
.info-item::before{content:"·";font-size:14px;line-height:1.8;color:var(--color-flow);flex-shrink:0}
```
⚠️ font-size和line-height须与正文一致，否则序列点偏移

### 图标一致性

同层级图标必须：系统统一(全FA或全emoji，禁止混用)；背景色按spark→flow→base→rgba(锚点,0.08)轮换；尺寸/圆角/字号完全一致。

```css
.icon-box{width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center}
.icon-box i{font-size:18px;color:var(--color-text-anchor)}
.icon-box.t1{background:var(--color-spark)} .icon-box.t2{background:var(--color-flow)}
.icon-box.t3{background:var(--color-base)} .icon-box.t4{background:rgba(锚点RGB,0.08)}
```

### Alert-box

```css
.alert-box{background:rgba(flow色RGB,0.26);border-radius:12px;padding:16px 18px} /* ❌不加border-left */
```
⚠️ Alert-box**必须**在白色`.card`内，禁止直接叠在Glow背景上

### ECharts字体

```javascript
textStyle:{fontFamily:'HarmonyOS Sans SC,PingFang SC,Microsoft YaHei,sans-serif'} // ❌不加italic
```

---

## 检查清单

- `--bg:#FAFAFA`近纯白，不用Base色作背景
- Glow: fixed, 6椭圆, flow/spark交替, opacity递减
- 字体HarmonyOS Sans SC+Space Grotesk, 无斜体, 字重700/400, 字号5种
- 卡片无shadow无border, 白色浮在Glow上
- 导航: fixed+滚动变实色+目录展开+平滑滚动, 章节`id="section-N"`
- Hero: 100vw全宽+::before5层渐变+::after噪点+滚动淡出, `.hero>*{z-index:2}`
- hero-subtitle: `max-width:800px;padding:0 16px`
- Hero渐变色从方案值轻微提升, 禁止深饱和色
- Alert-box在card内, 图标系统统一, ECharts字体显式设置
- 内容信息量充足, 卡片无裁切
