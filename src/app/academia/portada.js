import {chispas} from './fx.js';
import {personaje} from '../arte.js';
import {escenaIngenieros} from './escenas.js';

const css = `
*{box-sizing:border-box}
:host{--ink:#11263d;--muted:#52647a;--nav:#081b2e;--gold:#ffcc73;--paper:#f4f6f9;--card:white;--line:#dce2e9;--button:#102f4b;--bg2:#e7edf4;--ok:#156b51;--bad:#a83c31;--ease:cubic-bezier(.2,.8,.2,1);scroll-behavior:smooth;scroll-padding-top:22px}
.dark{color-scheme:dark;--ink:#f2f6fb;--paper:#071626;--card:#12283d;--line:#304459;--muted:#bbcbdb;--button:#ffcd7c;--bg2:#1d374d;--ok:#77dbb4;--bad:#ff9a89}
#inicio{margin:0;color:var(--ink);background:var(--paper);font:16px/1.53 "Segoe UI",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
button,a,input{font:inherit;color:inherit}
button,a{cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
a{text-decoration:none}
button{background:none;border:0;padding:0;text-align:inherit}
button:active{scale:.98}
button:focus-visible,a:focus-visible,summary:focus-visible,input:focus-visible{outline:3px solid #e8a43a;outline-offset:4px}
h1,h2,h3,p{margin:0}
h1,h2,h3,.brand{line-height:1.1;letter-spacing:-.043em;font-weight:700}
svg{display:block;flex:none}
.ico{height:20px;width:20px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}
.wrap{width:min(88%,1176px);margin:auto}
.row,.brand,nav,.tools,.btn,.meta,.stat,.eyebrow,.choice,.pill,.line,.answer,.route{display:flex;align-items:center}
.row,.line{justify-content:space-between;gap:14px}
.skip{position:fixed;top:-200px;left:20px;background:white;color:#102537;padding:10px;z-index:10}
.skip:focus{top:12px}
header{background:#081b2e;color:white;position:relative;z-index:3;border-bottom:1px solid #ffffff21}
header .wrap{height:76px}
.brand{gap:11px;font-size:21px;white-space:nowrap;letter-spacing:-.045em}
.brand em{font-style:normal;color:var(--gold)}
.brand svg{width:37px;height:42px}
nav{gap:clamp(18px,2.4vw,36px);height:100%;font-size:15px;font-weight:500;letter-spacing:-.01em;color:#d4dfeb}
nav a,nav button{display:flex;align-items:center;height:100%;position:relative}
nav a:after,nav button:after{content:"";position:absolute;bottom:0;left:0;right:0;height:2px;transform:scaleX(0);background:var(--gold);transition:transform .23s}
nav :is(a,button):hover,nav a.active{color:#fff}
nav :is(a,button):hover:after,nav a.active:after{transform:none}
.tools{gap:16px}
.round{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;transition:background .2s,transform .28s}
.round:hover{background:#91a7ba26}
.tools .round:hover{transform:rotate(14deg)}
.btn{display:inline-flex;justify-content:center;gap:9px;font-weight:600;letter-spacing:-.01em;font-size:15px;padding:0 20px;min-height:44px;background:var(--button);color:var(--card);border-radius:9px;white-space:nowrap;transition:background .25s,box-shadow .25s,transform .25s}
.btn:hover{box-shadow:0 4px 14px #071a3026;transform:translateY(-1px);background:#205178;color:white}
.dark .btn:hover{background:#ffe0a6;color:var(--nav)}
.tools .btn{min-height:40px;padding:0 16px;background:#ffffff09;color:white;border:1px solid #ffffff50;font-size:14px}
.tools .btn:hover{background:#ffffff1a;color:white}
.tools .btn svg{width:16px}
.mobile{display:none}
.hero{isolation:isolate;position:relative;background:radial-gradient(ellipse at 79% 45%,#1a415d 0%,transparent 55%),linear-gradient(112deg,#081b2e 15%,#0d2b45);color:#fff;overflow:hidden;padding-bottom:152px}
.hero:before,.hero:after,.map{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none}
.hero:before{background-image:linear-gradient(#88bbde0e 1px,transparent 1px),linear-gradient(90deg,#88bbde0e 1px,transparent 1px);background-size:61px 61px;mask-image:linear-gradient(110deg,transparent 10%,#000 85%)}
.map{width:100%;height:100%;opacity:.33;mask-image:linear-gradient(100deg,#0005,transparent 20%,#000 73%)}
.hero:after{background:linear-gradient(0deg,#081c31a1,transparent 47%)}
.lead{position:relative;padding:clamp(40px,4.2vw,64px) 0 clamp(38px,3.8vw,60px)}
.eyebrow{text-transform:uppercase;letter-spacing:.17em;font-weight:650;font-size:12px;gap:13px;color:var(--gold)}
.eyebrow:before{content:"";width:34px;height:2px;background:currentColor}
h1{font-size:clamp(42px,5.25vw,74px);margin:18px 0 15px;line-height:1.04;letter-spacing:-.057em}
h1 em{font-family:Georgia,"Times New Roman",serif;font-weight:400;color:var(--gold);letter-spacing:-.046em;font-size:1.097em}
.intro{font-size:clamp(17px,1.3vw,19px);line-height:1.54;color:#d2dfeb;max-width:530px;text-wrap:pretty;letter-spacing:.001em}
.chart{width:59%;position:absolute;right:-5%;top:50%;transform:translateY(-50%);z-index:-1;overflow:visible}
#needle{transition:transform 1.05s var(--ease);transform:rotate(var(--angle,33deg))}
.trail{stroke-dasharray:1100;stroke-dashoffset:1100;animation:draw 1.55s .15s var(--ease) forwards}
@keyframes draw{to{stroke-dashoffset:0}}
@keyframes settle{from{transform:rotate(-60deg)}70%{transform:rotate(39deg)}
to{transform:rotate(33deg)}}
@keyframes arrive{from{opacity:0;transform:translateY(12px)}}
@keyframes pop{from{opacity:0;transform:translateY(12px) scale(.99)}}
.copy{animation:arrive .65s var(--ease) both}
.courses{display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-top:-152px;position:relative}
.course{background:var(--card);border-radius:18px;overflow:hidden;position:relative;display:flex;flex-direction:column;box-shadow:0 12px 30px #102e4c0d,0 2px 6px #102e4c0b,0 0 0 1px #8ea1ac24;transition:transform .35s var(--ease),box-shadow .35s;animation:arrive .65s .08s var(--ease) backwards}
.course+.course{animation-delay:.17s}
#ita img{object-position:50% 55%}
.course .btn:after{content:"";position:absolute;inset:0}
.course .btn{transform:none}
.course:focus-within{outline:3px solid #e8a43a;outline-offset:5px}
@media(hover:hover){.course:hover{transform:translateY(-4px);box-shadow:0 20px 46px #0a23341c}
.course:hover img{transform:scale(1.045)}
.course:hover .btn{background:#21517c;color:white}
.dark .course:hover .btn{background:#ffdf9a;color:#10283a}}
.section{padding:70px 0;scroll-margin-top:0}
.section h2{font-size:clamp(31px,3.1vw,43px)}
.section .eyebrow{color:var(--muted);margin-bottom:14px}
.section .eyebrow:before{background:#cb8c27}
.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:30px;margin-top:35px}
.steps article{border-top:1px solid var(--line);padding:24px 6px 0 0}
.steps svg{width:28px;height:28px;color:var(--muted);margin-bottom:18px}
.steps h3{font-size:22px;margin-bottom:10px}
.steps p,details p,.muted{color:var(--muted)}
.try{border-radius:16px;background:#0d2b45;color:white;padding:28px 32px}
.try h2{font-size:26px}
.try p{margin-top:5px;color:#c5d6e5}
.try .btn{background:var(--gold);color:var(--nav)}
#faq{display:grid;grid-template-columns:2fr 3fr;gap:40px}
details{border-bottom:1px solid var(--line)}
summary{list-style:none;padding:20px 0;display:flex;align-items:center;justify-content:space-between;gap:15px;cursor:pointer;font-weight:600;font-size:18px}
summary::-webkit-details-marker{display:none}
summary:after{content:"+";font:24px/1 system-ui}
details[open] summary:after{content:"−"}
details p{padding:0 20px 22px 0;animation:arrive .22s var(--ease)}
footer{background:var(--nav);color:#cfdae5;font-size:14px;padding:35px 0}
footer .brand{color:#fff;font-size:18px}
footer p{margin-top:13px}
footer a:not(.brand){text-decoration:underline;text-underline-offset:3px}
@media(max-width:1120px){.wrap{width:91%}
.meta{gap:12px}
.contents{padding:18px 20px 20px}
.scene{padding:0 20px 16px}
.courses{gap:20px}
.course .btn{padding:0 15px}
.intro{max-width:49%}
nav{gap:18px}
.tools{gap:8px}
.contents h3{font-size:17px}
.stat{gap:5px}}
@media(max-width:960px){header .wrap{height:66px}
.mobile{display:grid}
.tools{gap:6px}
nav{display:none;position:absolute;top:100%;left:0;right:0;padding:12px 5% 22px;gap:0;background:#081b2e;height:auto;box-shadow:0 12px 20px #0002}
nav.open{display:block}
nav :is(a,button){height:48px;width:100%;border-bottom:1px solid #ffffff22}
nav a.active:after{display:none}
.contents .row{flex-wrap:wrap;gap:16px;padding-top:13px}
.course .btn{width:100%}
.meta{gap:20px}
.contents h3{min-height:2.7em}
.contents p{font-size:15px}
.chart{right:-9%;width:61%}
.steps{grid-template-columns:1fr 1fr}
.scene{height:164px}
.section{padding:54px 0}
#faq{grid-template-columns:1fr;gap:18px}}
@media(max-width:700px){
.wrap{width:calc(100% - 36px)}
header .wrap{height:62px}
.brand{font-size:18px;gap:8px}
.brand svg{width:30px}
.tools .btn{display:none}
.tools{gap:0}
.hero{padding-bottom:90px}
.lead{padding:31px 0 27px}
.intro{max-width:84%;font-size:16px;line-height:1.45;text-wrap:pretty}
.eyebrow{font-size:11px;gap:10px;letter-spacing:.135em}
.eyebrow:before{width:24px}
h1{font-size:clamp(31px,8.7vw,51px);margin:12px 0 13px;letter-spacing:-.05em;line-height:1.09}
h1 em{font-size:1.14em}
.chart{width:75%;right:-31%;top:60%;opacity:.58;mask-image:linear-gradient(100deg,transparent 30%,#000 73%)}
.map{opacity:.27}
.courses{grid-template-columns:1fr;margin-top:-90px;gap:16px}
.course{border-radius:14px}
.scene{height:clamp(91px,26vw,139px);padding:0 16px 12px;gap:10px}
.scene:after{border-radius:14px 14px 0 0;background:linear-gradient(30deg,#031527f2,transparent 79%),linear-gradient(0deg,#071e37ab,transparent 60%)}
.scene h2{font-size:25px}
.scene .emblem{width:34px;height:34px;border-radius:9px}
.scene .ico{width:21px;height:21px}
.scene img{object-position:center 45%}
#ita img{object-position:center 49%}
.contents{padding:13px 15px 14px}
.contents h3{font-size:16px;min-height:0;letter-spacing:-.027em}
.contents p{margin:2px 0 11px;font-size:14px}
.contents .row{padding-top:10px;flex-wrap:nowrap;gap:6px}
.meta{gap:12px}
.stat{font-size:13px;gap:5px}
.stat svg{height:15px;width:15px}
.course .btn{width:auto;padding:0 13px;font-size:14px;min-height:40px}
.course .long{display:none}
.section{padding:42px 0}
.steps{gap:22px;grid-template-columns:1fr;margin-top:24px}
.steps article{display:grid;grid-template-columns:36px 1fr;gap:6px 12px;padding-top:20px}
.steps svg{grid-row:span 2;width:24px;height:24px;margin:1px 0}
.steps h3{font-size:20px;margin:0}
.try,footer .row{align-items:flex-start;flex-direction:column}
.try{padding:24px}
.try h2{font-size:24px}
summary{font-size:16px}
.panel{padding:20px}
.panel h2{font-size:25px}
.panel .btn{padding:0 12px;font-size:14px}
.choice{gap:12px;padding:12px}
.bar{padding:7px 12px 7px 20px}
}
@media(max-width:370px){.meta{gap:8px}
.stat svg{display:none}
.intro{max-width:91%}
.contents h3{font-size:15px}
.course .btn{padding:0 10px}
.panel .line{flex-wrap:wrap}
.panel{padding:16px}}
@media(prefers-reduced-motion:reduce){*,*::after,*::before{scroll-behavior:auto!important;animation:none!important;transition:none!important}
.trail{stroke-dashoffset:0}
.course:hover,.course:hover img{transform:none}}

.actor{display:block;width:195px;max-width:100%;isolation:isolate;overflow:visible}
.head{transform-origin:100px 126px;animation:hello 1.1s var(--ease)}
.eye{transform-box:fill-box;transform-origin:center;animation:blink 4.7s infinite}
.look{animation:look 6s infinite}
.wing{transform-origin:147px 135px;animation:wave 1.25s .1s var(--ease)}
.tassel{transform-origin:163px 34px;animation:swing 1.55s ease-out}
.live{animation:breathe 4.8s ease-in-out infinite;transform-origin:100px 183px}
.spark{transform-box:fill-box;transform-origin:center;animation:shine 1.15s var(--ease) both}
.spark:nth-child(2){animation-delay:.2s}
.yes .head{animation:nod .68s var(--ease)}
.think .head{animation:think .68s var(--ease) both}
.think .spark,.think .wing{animation:none}
.think .spark{opacity:0}
@keyframes hello{0%{transform:translateY(6px) rotate(6deg)}35%{transform:translateY(-3px) rotate(-8deg)}80%{transform:rotate(2deg)}}
@keyframes blink{0%,44%,48%,100%{transform:scaleY(1)}46%{transform:scaleY(.08)}}
@keyframes look{0%,20%,75%,100%{transform:none}30%,65%{transform:translateX(2.6px)}}
@keyframes nod{0%,100%{transform:none}25%{transform:translateY(-6px)}57%{transform:translateY(4px) scaleY(.95)}80%{transform:translateY(-2px)}}
@keyframes think{50%{transform:rotate(10deg)}100%{transform:rotate(6deg)}}
@keyframes breathe{50%{transform:translateY(-2px) scaleY(1.012)}}
@keyframes swing{20%{transform:rotate(-26deg)}45%{transform:rotate(17deg)}66%{transform:rotate(-10deg)}86%{transform:rotate(5deg)}}
@keyframes shine{0%,100%{opacity:0;transform:scale(.3) rotate(-25deg)}45%,70%{opacity:1;transform:scale(1.1)}}
@keyframes wave{30%,65%{transform:rotate(-82deg)}45%,80%{transform:rotate(-58deg)}}

@media(min-width:961px) and (max-height:820px){
header .wrap{height:65px}
.lead{padding:33px 0 34px}
.chart{width:min(53%,536px);right:1%}
h1{font-size:clamp(48px,4.7vw,63px);margin:12px 0}
.intro{font-size:17px}
.scene{height:clamp(162px,23vh,186px)}
.contents{padding:17px 23px 18px}
.contents p{margin-bottom:13px}
.contents .row{padding-top:14px}
.scene h2{font-size:31px}
.scene{padding-bottom:15px}
}
@media(min-width:961px) and (max-width:1010px){nav{font-size:14px;gap:12px}
.brand{font-size:18px}
.tools .btn{padding:0 10px}
.intro{max-width:53%}}
@media(max-width:700px){.steps article>span{grid-row:span 2}
.chart{width:63%;right:-21%;top:55%}
.contents h3{text-wrap:balance}
.modal .line{padding-bottom:6px}
.actor{flex-shrink:0}}
@media(max-width:430px){.prefix{display:none}
.scene img{object-position:center 42%}
.course .btn{min-height:42px}}
@media(max-width:700px) and (max-height:800px){.lead{padding:21px 0}
.intro{font-size:15px}
.scene{height:84px}
.hero{padding-bottom:74px}
.courses{margin-top:-74px}
.contents .row{padding-top:7px}
.contents{padding:10px 14px}
.contents p{margin-bottom:7px}}
#ing img{object-position:50% 34%}
@media(max-width:700px){#ing img{object-position:50% 40%}}
.helloHand{transform-origin:166px 166px;animation:greet 1.65s var(--ease) both}
.helloHand.salute{animation-name:salute}
@keyframes greet{0%,100%{transform:translate(-12px,12px) rotate(110deg);opacity:0}18%,55%{transform:rotate(12deg);opacity:1}38%,73%{transform:rotate(-11deg);opacity:1}82%{opacity:1;transform:rotate(5deg)}}
@keyframes salute{0%,100%{transform:translate(-12px,12px) rotate(105deg);opacity:0}22%,74%{transform:rotate(-5deg);opacity:1}78%{opacity:1;transform:rotate(1deg)}}
@media(prefers-reduced-motion:reduce){.helloHand,.spark{display:none}}
[hidden]{display:none!important}
.eyebrow,.eyebrow:before,nav :is(a,button):after{display:none!important}
nav a.active,nav button.active,nav :is(a,button):hover{color:var(--gold)}
h1{margin-top:0}
.hero{padding-bottom:185px}
.courses{margin-top:-185px;gap:22px}
.course{position:relative;display:flex;justify-content:flex-end;align-items:flex-start;color:white;background:#071727;border:1px solid #ffffff45;min-height:clamp(395px,33vw,475px);isolation:isolate;padding:28px;font:18px/1.35 "Atkinson Hyperlegible",sans-serif;box-shadow:0 12px 26px #0113241b}
.course img,.course:before{position:absolute;inset:0;width:100%;height:100%;z-index:-2;object-fit:cover;filter:saturate(.87);transition:transform .75s var(--ease)}
#ing img,#ita img{object-position:center bottom;height:80%;object-position:center 45%}
.course:before{content:"";z-index:-1;background:linear-gradient(180deg,#0b25351a 12%,#08192d15 30%,#061425c9 55%,#051221 76%,#051221 100%)}
.course h2,.cover h1,.pageTitle{font:800 clamp(48px,4.2vw,62px)/1 "Saira Extra Condensed",Impact,sans-serif;letter-spacing:-.02em}
.course h2{margin-bottom:8px}
.course .sub{margin-top:2px;color:#d4dfeb}
.course .btn,.gold,.dark .gold{margin-top:18px;border-radius:28px;background:#ffbc46;color:#0b1c2a;font:700 17px "Atkinson Hyperlegible",sans-serif;min-height:44px;padding:0 20px}
.course:hover .btn,.dark .course:hover .btn,.gold:hover,.dark .gold:hover{background:#ffcf77;color:#081828}
.course:hover img{transform:scale(1.035)}
.course .btn:after{display:none}
.course:focus-visible{outline:4px solid #e6a233;outline-offset:4px}
.steps article{border:0;padding-top:0}
.section .eyebrow,.guideText .eyebrow{display:none}
.guideText h2{margin-top:0}
@media(min-width:961px) and (max-height:820px){.hero{padding-bottom:161px}
.courses{margin-top:-161px}
.course{min-height:clamp(350px,49vh,400px);padding:22px 25px}
.course h2{font-size:50px}
.course .btn{margin-top:13px}
.course{font-size:17px}}
@media(max-width:960px){.course .btn{width:auto}
.course{padding:20px;min-height:365px;font-size:16px}
.course h2{font-size:44px}
.catalog{grid-template-columns:1fr 1fr}
.statistics b{font-size:34px}
.statistics>div{font-size:15px;display:grid;gap:8px}
.campus-nav{padding:12px 0}
.cover p{font-size:18px}
.cover .actor{width:135px}
.course .btn{font-size:16px}}
@media(max-width:700px){.courses{margin-top:-100px;gap:15px}
.hero{padding-bottom:100px}
.course{padding:16px;min-height:clamp(224px,61vw,292px);font-size:15px;line-height:1.3}
.course h2{font-size:38px;margin-bottom:4px}
.course .btn{font-size:15px;padding:0 15px;min-height:39px;margin-top:11px}
.course:before{background:linear-gradient(0deg,#061425 3%,#061425df 41%,#0614254f 69%,#06142500 95%)}
#ing img,#ita img{height:74%;object-position:50% 43%}
.steps article{border:0}
.section .eyebrow{display:none}
.guideText h2{margin-top:0}}
@media(max-width:520px){.catalog{grid-template-columns:1fr}
.tile{grid-template-columns:48px 1fr;gap:3px 14px}
.tile .emblem{grid-row:span 2;margin-bottom:0}
.campus-nav a{display:flex;align-items:center}
.statistics>div{padding:11px}
.sheet .answer{padding:12px}
.item{gap:12px}
.course .prefix{display:inline}}

.course h2,.cover h1,.pageTitle{letter-spacing:-.008em}
#ita img{object-position:center 55%}
@media(max-width:700px){#ita img{object-position:center 52%}
.course{font-size:15px;min-height:clamp(238px,63vw,300px)}}

#inicio,button,input,a,nav,.btn,.intro,.brand{font-family:"Atkinson Hyperlegible",Arial,sans-serif}
#inicio{font-size:17px}
nav{font-size:16px;font-weight:700}
.brand{font-weight:700;font-size:23px}
h1,h2,h3,.section h2,.try h2,.steps h3{font-family:"Saira Extra Condensed",Impact,sans-serif;font-weight:800;letter-spacing:-.012em}
h1{font-size:clamp(58px,6.1vw,84px);line-height:1.01;margin:0 0 16px}
.intro{max-width:min(610px,56%);font-size:20px;line-height:1.46}
.lead{padding:clamp(34px,3.8vw,60px) 0}
.course h2{letter-spacing:-.01em}
.course .btn{width:auto}
.btn{font-weight:700}
.section h2,.inside h2{font-size:clamp(36px,3.45vw,48px)}
.teo{position:relative;display:grid;grid-template-columns:16% 1fr;align-items:center;gap:26px;margin:42px 0 46px}
.teo .mascot{position:relative;width:100%;display:grid;place-items:center}
.teo .actor{width:min(190px,100%)}
.talk{background:var(--card);border-radius:22px;border:2px solid var(--ink);position:relative;padding:23px 30px}
.talk:before{content:'';position:absolute;top:50%;width:18px;height:18px;left:-11px;transform:translateY(-50%) rotate(-45deg);background:var(--card);border-top:2px solid var(--ink);border-left:2px solid var(--ink)}
.talk h2{font-size:32px;margin-bottom:8px}
.talk>p{max-width:85ch;line-height:1.5}
.talk ol{margin:15px 0 0;padding:0;display:flex;gap:8px 26px;flex-wrap:wrap;list-style-position:inside}
.talk ol li::marker{font-weight:700}
.talk ol li{line-height:1.4}
.inside{padding:14px 0 0}
.inside .row{align-items:flex-end}
.collection{display:grid;gap:15px;grid-template-columns:repeat(5,minmax(0,1fr));margin-top:24px}
.feature{background:var(--card);border-radius:18px;overflow:hidden;border:1px solid var(--line);transition:transform .28s var(--ease),box-shadow .3s;display:flex;flex-direction:column;box-shadow:0 3px 8px #13263705}
.feature h3{font-size:28px;line-height:1.12;letter-spacing:-.005em}
.feature .description{padding:19px 17px 15px;display:flex;flex-direction:column;flex:1}
.feature p{font-size:16px;line-height:1.4;margin:8px 0 15px;color:var(--muted);text-wrap:pretty}
.feature .shortcuts{margin-top:auto;display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap}
.shortcuts a{font-size:15px;font-weight:700;line-height:1.2;color:#1b5879;text-decoration:underline;text-underline-offset:4px;padding:8px 0}
.dark .shortcuts a{color:var(--gold)}
.dark .portrait{background:color-mix(in srgb,var(--tint) 75%,#15334e)}
.feature .tiptext{color:var(--ink);animation:arrive .32s var(--ease)}
@media(hover:hover){.feature:hover{transform:translateY(-4px);box-shadow:0 10px 20px #13263712}
.portrait:hover .actor{scale:1.045}
.shortcuts a:hover{color:var(--ink)}}
.steps h3{font-size:28px}
.steps p{font-size:17px}
.steps{margin-top:28px}
.steps article{border:0;padding-top:0}
.try{gap:20px;padding:20px 26px;display:flex;align-items:center;justify-content:space-between}
.try h2{font-size:31px}
.try p{font-size:17px}
.trainLinks{display:flex;align-items:center;gap:22px}
.trainLinks a{display:flex;gap:8px;align-items:center;font-size:17px}
.trainLinks .actor{width:100px;filter:drop-shadow(0 5px 8px #0001)}
.trainLinks .btn{font-size:16px;min-height:42px;border-radius:25px;padding:0 17px}
.trainLinks a:hover .btn{background:#ffe5ae;color:#0b223d}
summary{font-weight:700}
.try .btn{transition:background .22s}
@media(max-width:1110px){.collection{gap:12px}
.feature .description{padding:15px 12px}
.feature h3{font-size:25px}
.feature p,.shortcuts a{font-size:15px}
.trainLinks{gap:12px}
.trainLinks a{gap:0}
.trainLinks .actor{width:78px}
.teo{grid-template-columns:16% 1fr;gap:19px}
.talk{padding:19px 24px}
.talk ol{gap:6px 16px}
.talk{font-size:16px}}
@media(max-width:970px){.collection{grid-template-columns:repeat(6,1fr);gap:14px}
.feature{grid-column:span 2}
.feature:nth-child(4){grid-column:2/span 2}
.feature .description{padding:16px}
.shortcuts a{font-size:16px}
.feature h3{font-size:27px}
.feature p{font-size:16px}
.intro{font-size:18px}
.try{padding:20px 24px;flex-wrap:wrap}
.trainLinks{gap:30px}
.try p{margin:0}
.teo{margin:30px 0}
.talk ol{display:grid;gap:4px}
.talk h2{font-size:29px}
h1{font-size:clamp(48px,6.8vw,64px)}}
@media(min-width:961px) and (max-height:820px){h1{font-size:clamp(54px,5.1vw,68px);margin-bottom:13px}
.lead{padding:32px 0}
.intro{font-size:18px;max-width:min(55%,565px)}}
@media(max-width:700px){#inicio{font-size:16px}
.brand{font-size:19px}
.lead{padding:25px 0}
h1{font-size:clamp(36px,9.3vw,53px);margin:0 0 12px;line-height:1.02}
.intro{font-size:16px;line-height:1.4;max-width:88%}
.chart{top:43%;width:68%;right:-22%}
.teo{margin:25px 0 32px;display:flex;flex-direction:column;gap:12px}
.teo .mascot{width:126px}
.talk{padding:17px 18px;font-size:16px;border-width:1.5px;border-radius:18px}
.talk:before{top:-10px;left:calc(50% - 9px);transform:rotate(45deg);width:16px;height:16px;border-width:1.5px}
.talk ol{gap:6px}
.talk h2{font-size:28px}
.inside .row{align-items:flex-start;flex-direction:column;gap:9px}
.collection{display:flex;flex-direction:column;gap:12px;margin-top:14px}
.feature{display:grid;grid-template-columns:31% 1fr;min-height:173px}
.feature .description{padding:14px 15px 10px}
.feature h3{font-size:26px}
.feature p{font-size:15px;margin:5px 0 10px}
.portrait{border-radius:16px 0 0 16px}
.portrait .actor{width:min(100%,134px);margin-top:-14px}
.portrait:before,.portrait:after{width:92%;height:auto;aspect-ratio:1;top:47%;transform:translateY(-50%)}
.portrait:after{width:104%}
.nametag{font-size:14px;bottom:12px;padding:5px 9px}
.nametag .ico{width:12px}
.shortcuts a{font-size:15px}
.steps h3{font-size:25px}
.steps p{font-size:16px}
.steps{margin-top:20px}
.try{display:grid;gap:14px;text-align:center;padding:20px 12px 24px}
.trainLinks{justify-content:center;gap:14px}
.trainLinks a{flex-direction:column;gap:4px}
.trainLinks .actor{width:84px}
.trainLinks .btn{font-size:15px;min-height:40px;padding:0 14px}
.try h2{font-size:29px}
.try p{font-size:16px;margin-top:5px}
.section h2,.inside h2{font-size:35px}}
@media(max-width:380px){.feature .description{padding:12px 10px 8px}
.shortcuts a{font-size:14px}
.feature h3{font-size:24px}
.try .btn{font-size:14px;padding:0 10px}
.trainLinks{gap:8px}}
@media(prefers-reduced-motion:reduce){.portrait:hover .actor,.feature:hover{scale:1;transform:none}}

:host{display:block;color-scheme:light}
#inicio{display:block;--ease:cubic-bezier(.2,.8,.2,1)}
#inicio.dark{color-scheme:dark;background:var(--paper);color:var(--ink)}
.hero .fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}
.lead{z-index:1}
.feature .description{padding:20px;align-items:flex-start}
.feature h3{margin-top:15px}
.feature .shortcuts{width:100%}
.feature{border-radius:16px}
.resourceIcon{width:48px;height:48px;display:grid;place-items:center;border-radius:14px;background:var(--shade);color:var(--pen)}
.resourceIcon svg{width:30px;height:30px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}
.resourceIcon .accent{stroke:#d58522}
.resourceIcon .needle{transform-origin:16px 18px}
.trainLinks .ico{width:23px;height:23px}
.trainLinks a{gap:9px}
.trainLinks .btn{display:flex;align-items:center;gap:8px}
.trainLinks .btn .ico{height:20px;width:20px}
.teo .actor{width:min(190px,100%);height:auto}
@media (prefers-reduced-motion:no-preference){
.feature:is(:hover,:focus-within) .accent{animation:icon-stroke .66s var(--ease)}
.feature:is(:hover,:focus-within) .needle{animation:icon-clock 1.05s var(--ease)}
.feature:is(:hover,:focus-within) .resourceIcon{animation:icon-arrive .46s var(--ease)}
@keyframes icon-stroke{from{stroke-dasharray:1;stroke-dashoffset:1}
to{stroke-dasharray:1;stroke-dashoffset:0}}
@keyframes icon-clock{to{transform:rotate(360deg)}}
@keyframes icon-arrive{40%{transform:translateY(-3px) rotate(-5deg)}}
}
@media(max-width:1110px){.feature .description{padding:15px 13px}
.feature h3{font-size:25px}}
@media(max-width:700px){.collection .feature{display:block;min-height:auto}
.feature .description{display:grid;grid-template-columns:48px 1fr;gap:5px 15px;padding:17px 18px 12px}
.resourceIcon{grid-row:span 3}
.feature h3{margin:0}
.feature p{margin:0}
.shortcuts{justify-content:flex-start!important;gap:20px!important}
.trainLinks .btn{padding:0 12px}
.trainLinks{width:100%;justify-content:center}
.try{grid-template-columns:1fr}}
@media(max-width:400px){.feature .description{gap:6px 12px;padding:15px 13px 10px}
.trainLinks .btn .ico{display:none}
.shortcuts{gap:15px!important}}
`;
const plantilla = `
<div id="inicio"><a class="skip" href="#cursos">Ir a los cursos</a>
<header><div class="wrap row">
<a href="#inicio" class="brand" aria-label="Academia Defensa, inicio"><svg viewBox="0 0 40 44" aria-hidden="true"><path d="M20 2 37 8v12Q37 33 20 42 3 33 3 20V8Z" fill="#e3ac4b0d" stroke="#ffcc73" stroke-width="2.1"/><path fill="#ffcc73" d="M20 9 31 26 20 20 9 26Z"/><path fill="#fff" d="M20 23 29 28 20 27 11 28Z"/><path fill="#ffcc73" d="m20 29 2.5 2.5L20 34l-2.5-2.5Z"/></svg><span>Academia <em>Defensa</em></span></a>
<nav aria-label="Principal" id="nav"><a href="#inicio" class="active">Inicio</a><a href="#/ingenieros" data-course="0">Ingenieros</a><a href="#/ita" data-course="1">ITA Armada</a><a href="#recursos">Recursos</a><a href="#metodo">Método</a><a href="#faq">Preguntas</a><a class="mobile" href="/redirect-quiz" target="_blank" rel="noopener noreferrer"> Abrir QUIZES</a></nav>
<div class="tools"><button id="theme" class="round" aria-label="Activar modo oscuro" data-i="moon"></button><a class="btn" href="/redirect-quiz" target="_blank" rel="noopener noreferrer"><span data-i="grid"></span>Abrir QUIZES</a><button class="round mobile" id="menu" aria-label="Menú" aria-expanded="false" aria-controls="nav" data-i="menu"></button></div>
</div></header>
<div><section class="hero"><canvas class="map" aria-hidden="true"></canvas>
<div class="wrap lead">
<div class="copy">
<h1>Prepara tu plaza en <br>Defensa a tu ritmo</h1>
<p class="intro">Temario, exámenes reales y ejercicios sin límite para estudiar por tu cuenta. Elige tu oposición.</p></div>
<svg class="chart" viewBox="0 0 700 380" aria-hidden="true">
<defs>
<linearGradient id="fade"><stop stop-color="#ffce76" stop-opacity="0"/><stop offset=".29" stop-color="#ffce76"/><stop offset=".88" stop-color="#ffce76"/><stop offset="1" stop-color="#ffce76" stop-opacity="0"/></linearGradient>
<radialGradient id="lens"><stop stop-color="#123451"/><stop offset="1" stop-color="#0b263e" stop-opacity=".55"/></radialGradient>
<linearGradient id="brass" x2="1" y2="1"><stop stop-color="#ffe4a8"/><stop offset="1" stop-color="#ffc049"/></linearGradient>
<path id="path" d="M-9 286C85 272 90 177 173 189S238 271 339 245 475 91 571 103 642 147 750 71"/>
<mask id="dash"><use href="#path" stroke="white" fill="none" stroke-width="4" stroke-dasharray="6 6"/></mask>
</defs>
<use class="trail" href="#path" stroke="url(#fade)" fill="none" stroke-width="1.7" mask="url(#dash)"/>
<g fill="none" stroke="#ffce76"><circle cx="173" cy="189" r="8"/><circle cx="173" cy="189" r="3" fill="#ffce76"/><circle cx="571" cy="103" r="9"/><circle cx="571" cy="103" r="3" fill="#ffce76"/><circle cx="571" cy="103" r="16" opacity=".3"/></g>
<g transform="translate(378 190)">
<g stroke="#a2c2d7" stroke-width=".8" fill="none"><circle r="162" stroke-dasharray="2 6" opacity=".52"/><circle r="143" fill="url(#lens)" opacity=".72"/><circle r="124" opacity=".49"/><circle r="95" opacity=".28"/><circle r="72" stroke-dasharray="2 5" opacity=".64"/><path d="M-191 0H190M0-180V180" opacity=".42"/><g id="ticks"></g></g>
<g fill="#e8f4fd" font-family="Georgia,serif" text-anchor="middle" font-size="17"><text y="-103" fill="#ffcc73">N</text><text x="109" y="6">E</text><text y="115">S</text><text x="-109" y="6">O</text></g>
<g id="rose"></g>
<g id="needle"><path d="M0-111 17 0 0-8-17 0Z" fill="#ffe2a6"/><path d="M0-111 17 0 0-8Z" fill="#d99836"/><path d="M0 111 17 0 0 8-17 0Z" fill="#aac0cf"/><path d="M0 111 17 0 0 8Z" fill="#f3f6fa"/><path d="M-17 0 0-13 17 0 0 13Z" fill="#ffe0a2"/><circle r="11" fill="#102e45" stroke="#f7cb76" stroke-width="2"/><circle r="4" fill="url(#brass)"/></g>
</g></svg></div></section>
<div class="wrap"><section class="courses" aria-label="Elige tu oposición" id="cursos"></section>
<section class="teo" id="guias" aria-labelledby="saludo"><button type="button" class="mascot" id="replay" aria-label="Repetir el saludo de Teo" title="Repetir saludo"></button><div class="talk"><h2 id="saludo">Aquí estudias por tu cuenta</h2><p>Soy Teo. No hay clases ni horarios: tienes el temario, las preguntas de exámenes y ejercicios que se generan solos, con números nuevos cada vez, para entrenar sin que se acaben.</p><ol><li><b>Lee</b> el tema y su chuleta.</li><li><b>Practica</b> con preguntas reales.</li><li><b>Repite</b> con ejercicios ilimitados.</li></ol></div></section>
<section class="inside" id="recursos" aria-labelledby="dentro"><div class="row"><div><h2 id="dentro">Lo que tienes dentro</h2></div></div><div class="collection"><article class="feature"><div class="description"><span class="resourceIcon" style="--shade:#dfecdf;--pen:#295e52"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 8Q10 4 3 6V25Q10 23 16 27Q22 23 29 25V6Q22 4 16 8V27"/><path class="accent " pathLength="1" d="M8 11L12 12M8 16L12 17M21 6V16L24 14L26 16V6"/></svg></span><h3>Temario completo</h3><p>Los 30 temas oficiales de Ingenieros y los 49 de ITA, con chuletas.</p><div class="shortcuts"><a href="#/temario" aria-label="Temario completo en Ingenieros">En Ingenieros</a><a href="#/ita-temario" aria-label="Temario completo en ITA">En ITA</a></div></div></article>
<article class="feature"><div class="description"><span class="resourceIcon" style="--shade:#e0ecfa;--pen:#205780"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M10 6H7Q5 6 5 9V26Q5 29 8 29H24Q27 29 27 26V9Q27 6 24 6H22M11 4Q11 3 13 3H19Q21 3 21 5V8H11Z"/><path class="accent " pathLength="1" d="M10 18L14 22L22 14"/></svg></span><h3>Preguntas de examen</h3><p>Corrección al momento y repaso de las preguntas que fallas.</p><div class="shortcuts"><a href="#/entrenar" aria-label="Preguntas de examen en Ingenieros">En Ingenieros</a><a href="#/ita-entrenar" aria-label="Preguntas de examen en ITA">En ITA</a></div></div></article>
<article class="feature"><div class="description"><span class="resourceIcon" style="--shade:#e1efef;--pen:#146263"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 16C13 12 11 9 8 9A7 7 0 0 0 8 23C11 23 13 20 16 16S21 9 24 9A7 7 0 0 1 24 23C21 23 19 20 16 16"/><path class="accent " pathLength="1" d="M8 23C11 23 13 20 16 16S21 9 24 9"/></svg></span><h3>Ejercicios sin límite</h3><p>Cada ejercicio tiene números nuevos y una solución explicada.</p><div class="shortcuts"><a href="#/laboratorio" aria-label="Ejercicios sin límite en Ingenieros">En Ingenieros</a><a href="#/ita-ilimitados" aria-label="Ejercicios sin límite en ITA">En ITA</a></div></div></article>
<article class="feature"><div class="description"><span class="resourceIcon" style="--shade:#f9ecd4;--pen:#735125"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M27 18A11 11 0 1 1 5 18A11 11 0 1 1 27 18M16 7V3M12 3H20M24 10L27 7"/><path class="accent needle" pathLength="1" d="M16 11V18L20 20"/></svg></span><h3>Simulacros</h3><p>Practica con el reloj y la puntuación de tu examen.</p><div class="shortcuts"><a href="#/simulacro" aria-label="Simulacros en Ingenieros">En Ingenieros</a><a href="#/ita-simulacro" aria-label="Simulacros en ITA">En ITA</a></div></div></article>
<article class="feature"><div class="description"><span class="resourceIcon" style="--shade:#efe6f3;--pen:#63457d"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 4V28H29M10 23V19M17 23V15M24 23V12"/><path class="accent " pathLength="1" d="M8 14L13 10L17 12L26 4M20 4H26V10"/></svg></span><h3>Tu progreso</h3><p>Consulta tus aciertos por tema y detecta qué necesitas repasar.</p><div class="shortcuts"><a href="#/progreso" aria-label="Tu progreso en Ingenieros">En Ingenieros</a><a href="#/ita-progreso" aria-label="Tu progreso en ITA">En ITA</a></div></div></article></div></section><section class="section" id="metodo"><h2>De la convocatoria a la plaza</h2>
<div class="steps"><article><span data-i="target"></span><h3>Planifica</h3><p>Consulta la convocatoria y empieza por los temas que más se repiten.</p></article>
<article><span data-i="book"></span><h3>Estudia</h3><p>Lee la teoría de cada tema y repasa las ideas clave con su ficha resumen.</p></article>
<article><span data-i="time"></span><h3>Practica</h3><p>Resuelve preguntas de examen y entrena con el reloj en los simulacros.</p></article>
<article><span data-i="stats"></span><h3>Repasa</h3><p>Revisa las explicaciones de tus fallos y vuelve a practicar los temas que más te cuestan.</p></article></div></section>
<section class="try"><div><h2>¿Probamos una pregunta?</h2><p>Elige tu oposición para empezar a entrenar.</p></div><div class="trainLinks"><a href="#/entrenar" aria-label="Entrenar Ingenieros"><span class="btn"><span data-i="eng"></span>Ingenieros</span></a><a href="#/ita-entrenar" aria-label="Entrenar ITA"><span class="btn"><span data-i="anchor"></span>ITA Armada</span></a></div></section>
<section class="section" id="faq"><div><h2>Preguntas frecuentes</h2></div><div>
<details><summary>¿Qué oposición elijo?</summary><p>Ingenieros reúne las pruebas comunes de Matemáticas, Física e Inglés de los tres ejércitos. ITA Armada se centra en la especialidad de Informática de Ingenieros Técnicos de Arsenales. Consulta los requisitos de tu convocatoria en el BOE.</p></details>
<details><summary>¿Puedo estudiar sin horarios?</summary><p>Sí. El material está pensado para trabajar por tu cuenta. Puedes empezar por el temario o practicar directamente con preguntas.</p></details>
<details><summary>¿Dónde se guarda mi progreso?</summary><p>En la academia se guarda en el navegador de cada dispositivo, por separado para cada oposición.</p></details>
<details><summary>¿Es una web oficial?</summary><p>Academia Defensa es un recurso independiente. Comprueba los requisitos y las fechas en la convocatoria vigente del Boletín Oficial del Estado.</p></details>
</div></section></div></div>
<footer><div class="wrap"><div class="row"><strong>Academia Defensa</strong><a href="#inicio">Volver al inicio</a></div><p>Recurso independiente del Ministerio de Defensa.</p><p>Fotografía del Juan Carlos I de Bene Riobó, Wikimedia Commons · <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>. Encuadre y contraste adaptados a la tarjeta.</p></div></footer></div>
`;

export function portada(v,seccion=''){
 if(!v.shadowRoot) montar(v)
 const root=v.shadowRoot
 const destino=seccion||'inicio'
 root.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+destino))
 if(seccion) requestAnimationFrame(()=>root.getElementById(seccion)?.scrollIntoView())
}
function montar(v){
 const root=v.attachShadow({mode:'open'})
 const sheet=new CSSStyleSheet()
 sheet.replaceSync(css)
 root.adoptedStyleSheets=[sheet]
 root.innerHTML=plantilla
 const $=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)]
const paths={moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',x:'M6 6l12 12M6 18 18 6',menu:'M3 6h18M3 12h18M3 18h18',book:'M12 6Q8 3 2 5v15q5-2 10 0 5-2 10 0V5q-5-2-10 1v14',ask:'M21 10v4a4 4 0 0 1-4 4H9l-6 4V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v3M10 9a2 2 0 1 1 3 1.7L12 12m0 2.5h.01',eng:'M14 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M12 4V2M11 8 4 21M13 8l7 13M4 13Q12 21 20 13',anchor:'M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M12 8v14M7 11h10M2 14q1 6 10 8 9-2 10-8M2 18v-4l4 2m12 0 4-2v4',stats:'M4 20v-6m7 6V5m7 15V9M2 20h20',time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',target:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l6-6m-1 1V4l3-3v3h3l-3 3Z',again:'M3 10a9 9 0 1 1 2 8M3 4v6h6'}
const icon=k=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
all('[data-i]').forEach(x=>x.innerHTML=icon(x.dataset.i))
const courses=[['Ingenieros','Cuerpos de Ingenieros de Tierra, Armada y Aire','Matemáticas, Física e Inglés','Radar en la montaña'],['ITA Armada','Ingenieros Técnicos de Arsenales','Informática, supuestos e Inglés','Buque Juan Carlos I']]
const photos=['fotos/ingenieros.webp','fotos/l61.jpg']

const base='#/'
const slugs=['ingenieros','ita']
$('#cursos').innerHTML=courses.map(([title,desc,subjects,alt],n)=>`<a href="${base+slugs[n]}" data-course="${n}" class="course" id="${n?'ita':'ing'}"><img src="${photos[n]}" alt="${alt}"><h2>${title}</h2><span>${desc}</span><span class="sub">${subjects}</span><span class="btn">Estudiar ${title}</span></a>`).join('')
$('#ticks').innerHTML=Array.from({length:120},(_,i)=>`<path transform="rotate(${i*3})" d="M0 -140v${i%5?5:12}" stroke="${i%5?'#8aaabe':'#ffce76'}" opacity="${i%5?.7:1}" stroke-width="${i%5?1:1.55}"/>`).join('')
$('#rose').innerHTML=Array.from({length:16},(_,i)=>`<g transform="rotate(${i*22.5})" stroke="#88acbf" stroke-width=".75" opacity="${i%2?.52:.9}"><path d="M0 -${i%2?54:i%4?77:95} 10 0 0 0Z" fill="#7090a6" fill-opacity=".26"/><path d="M0 -${i%2?54:i%4?77:95} -10 0 0 0Z" fill="#14324a"/></g>`).join('')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
if(!reduced.matches){$('#needle').style.animation='settle 1.45s ease-out';$('#needle').onanimationend=()=>$('#needle').style.animation=''}
all('[data-course]').forEach(b=>{const el=b.closest('article')||b;const turn=()=>{if(!reduced.matches){$('#needle').style.animation='';$('#needle').style.setProperty('--angle',b.dataset.course==='0'?'-124deg':'169deg')}};const clear=()=>$('#needle').style.removeProperty('--angle');el.onpointerenter=turn;el.onpointerleave=clear;b.onfocus=turn;b.onblur=clear})
function chart(){
const c=$('.map'),w=c.clientWidth,h=c.clientHeight,ctx=c.getContext('2d'),d=Math.min(devicePixelRatio,2)
c.width=w*d;c.height=h*d;ctx.scale(d,d)
const step=7,cols=Math.ceil(w/step)+1,rows=Math.ceil(h/step)+1,s=Math.sin,co=Math.cos
const values=Array.from({length:rows},(_,j)=>Array.from({length:cols},(_,i)=>{
let x=(i*step-w*.7)/82,y=j*step/79
return 1.5*s(x+.56*co(y))+.84*co(y*1.6-x*.3)+.46*s(x*2.35+y*.74)+.17*co(3.2*y+x)+.11*s(4*x-2*y)+.037*co(7*x+y*5)+.013*s(14*x-9*y)}))
ctx.strokeStyle='#7badbc';ctx.lineWidth=.72;ctx.beginPath()
for(let j=1;j<rows;j++)for(let i=1;i<cols;i++){
let a=values[j-1][i-1],b=values[j-1][i],e=values[j][i],f=values[j][i-1],x=(i-1)*step,y=(j-1)*step
for(let t=Math.ceil(Math.min(a,b,e,f)*5)/5;t<Math.max(a,b,e,f);t+=.2){
let p=[];if((a>t)!=(b>t))p.push([(t-a)/(b-a),0]);if((b>t)!=(e>t))p.push([1,(t-b)/(e-b)]);if((f>t)!=(e>t))p.push([(t-f)/(e-f),1]);if((a>t)!=(f>t))p.push([0,(t-a)/(f-a)])
p.forEach(([u,v],k)=>ctx[k%2?'lineTo':'moveTo'](x+u*step,y+v*step))
}}ctx.stroke()}
new ResizeObserver(chart).observe($('.hero'))
const menu=$('#menu'),nav=$('nav')
function toggle(on){nav.classList.toggle('open',on);menu.setAttribute('aria-expanded',on);menu.innerHTML=icon(on?'x':'menu')}
menu.onclick=()=>toggle(!nav.classList.contains('open'));nav.onclick=()=>toggle(false);root.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}})
root.addEventListener('click',e=>{if(!e.target.closest('header'))toggle(false)})

 const page=$('#inicio')
 const sections=['recursos','metodo','faq'].map(id=>$('#'+id))
 const links=all('nav a')
 let frame
 function markSection(){
   frame=0
   if(v.hidden)return
   const bottom=window.scrollY+innerHeight>=document.documentElement.scrollHeight-2
   const current=bottom?'faq':sections.filter(el=>el.getBoundingClientRect().top<=innerHeight*.32).pop()?.id||'inicio'
   links.forEach(a=>a.classList.toggle('active',a.hash==='#'+current))
 }
 window.addEventListener('scroll',()=>{if(!v.hidden&&!frame)frame=requestAnimationFrame(markSection)},{passive:true})
 const media=matchMedia('(prefers-color-scheme: dark)')
 const updateTheme=()=>{
    const mode=document.documentElement.dataset.theme
    const dark=mode==='dark'||(!mode&&media.matches)
    page.classList.toggle('dark',dark)
    $('#theme').innerHTML=icon(dark?'sun':'moon')
    $('#theme').setAttribute('aria-label',document.getElementById('theme').getAttribute('aria-label')||'Cambiar el tema')
 }
 $('#theme').onclick=()=>document.getElementById('theme').click()
 window.addEventListener('calculo-tema',updateTheme)
 media.addEventListener('change',updateTheme)
 window.addEventListener('storage',updateTheme)
 updateTheme()
 document.addEventListener('DOMContentLoaded',updateTheme,{once:true})
 const teo=$('#replay')
 function hello(){teo.innerHTML=personaje('teo').replace('class="pj ', 'class="actor pj ')}
 hello()
 teo.onclick=hello
 const observer=new IntersectionObserver(events=>events.forEach(e=>{
   if(e.isIntersecting&&!teo.dataset.played){teo.dataset.played='1';hello()}
 }),{threshold:.25})
 observer.observe(teo)
 const img=$('#ing img')
 function fallback(){if(img.isConnected){const holder=document.createElement('div');holder.innerHTML=escenaIngenieros();img.replaceWith(holder.firstElementChild)}}
 img.addEventListener('error',fallback,{once:true})
 if(img.complete&&!img.naturalWidth)fallback()
 chispas($('.hero'))
 all('a[href^="#"]:not([href^="#/"])').forEach(el=>{
   el.onclick=e=>{
     e.preventDefault()
     const target=$(el.getAttribute('href'))
     if(!target)return
     if(el.classList.contains('skip')) target.querySelector('a')?.focus({preventScroll:true})
     target.scrollIntoView({behavior:reduced.matches?'auto':'smooth'})
     all('nav a').forEach(item=>item.classList.toggle('active',item.hash===el.hash))
   }
 })
 all('a[href="/redirect-quiz"]').forEach(a=>a.href=document.getElementById('quiz').href)
}
