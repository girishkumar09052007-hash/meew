import{b as L,a as v,c as A,r as M,D as w}from"./storage-B0gVXJNV.js";import{g as B,s as R,e as $,i as H,a as P,c as Y}from"./chatbot-5J12wJKJ.js";import{e as S,i as q,h as j}from"./utils-CcmtuZT1.js";const C="social-detox-timer-banner";let O=null;function _(e,t,s){var n;I();let a=e*60;const o=document.createElement("div");o.id=C,o.style.cssText=`
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    z-index: 2147483646 !important;
    background: linear-gradient(135deg, #7c3aed, #4f46e5) !important;
    color: white !important;
    font-family: system-ui, sans-serif !important;
    font-size: 14px !important;
    padding: 0 !important;
    margin: 0 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    box-shadow: 0 2px 20px rgba(120,60,255,0.5) !important;
    height: 44px !important;
  `,o.innerHTML=`
    <div style="display:flex;align-items:center;gap:10px;padding:0 16px;flex:1">
      <span style="font-size:1.1rem">🐱</span>
      <span style="font-weight:600">Temporary access to <strong>${F(t)}</strong></span>
    </div>
    <div style="display:flex;align-items:center;gap:12px;padding:0 16px">
      <div id="sd-banner-timer" style="
        font-size:1.1rem;font-weight:900;
        background:rgba(255,255,255,0.2);
        padding:4px 12px;border-radius:20px;
        min-width:64px;text-align:center;
        font-variant-numeric:tabular-nums;
      ">${D(a)}</div>
      <button id="sd-banner-close" style="
        background:rgba(255,255,255,0.15);
        border:1px solid rgba(255,255,255,0.3);
        color:white;padding:4px 12px;border-radius:8px;
        cursor:pointer;font-size:12px;font-weight:600;
        transition:background 0.15s;
      ">End Session</button>
    </div>
  `,document.body.appendChild(o),document.body.style.marginTop="44px",(n=o.querySelector("#sd-banner-close"))==null||n.addEventListener("click",()=>{I(),s()});const i=o.querySelector("#sd-banner-timer");O=setInterval(()=>{a-=1,i&&(i.textContent=D(a)),a<=30&&i&&(i.style.background=a%2===0?"rgba(255,80,80,0.5)":"rgba(255,80,80,0.3)"),a<=0&&(I(),s())},1e3)}function I(){O!==null&&(clearInterval(O),O=null);const e=document.getElementById(C);e&&e.remove(),document.body.style.marginTop=""}function D(e){const t=Math.floor(Math.max(0,e)/60),s=Math.max(0,e)%60;return`${t}:${s.toString().padStart(2,"0")}`}function F(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}const k="social-detox-host";let E=null;function G(e,t,s){let a=e;const o=setInterval(()=>{a-=1,s(a),a<=0&&(clearInterval(o),t())},1e3);return o}function x(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function U(e){return`
    <style>
      :host { all: initial; }
      * { box-sizing: border-box; margin: 0; padding: 0; }

      .strict-overlay {
        position: fixed; inset: 0; z-index: 2147483647;
        background: #000;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        font-family: system-ui, sans-serif; text-align: center;
        padding: 24px;
      }
      
      .content {
        max-width: 600px;
      }

      .icon {
        font-size: 8rem;
        margin-bottom: 30px;
        animation: pulse 2s ease-in-out infinite;
      }
      
      @keyframes pulse {
        0%, 100% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.1); opacity: 0.8; }
      }

      .message {
        font-size: 2rem;
        font-weight: 900;
        color: #ef4444;
        text-shadow: 0 0 20px rgba(239, 68, 68, 0.5);
        margin-bottom: 20px;
        line-height: 1.4;
      }
      
      .submessage {
        font-size: 1.2rem;
        color: #9ca3af;
        margin-bottom: 30px;
      }
      
      .countdown {
        font-size: 1rem;
        color: #6b7280;
        font-weight: 600;
      }
      
      @media (max-width: 768px) {
        .icon {
          font-size: 5rem;
        }
        .message {
          font-size: 1.5rem;
        }
        .submessage {
          font-size: 1rem;
        }
      }
    </style>

    <div class="strict-overlay">
      <div class="content">
        <div class="icon">🚫</div>
        <div class="message">${x(e)}</div>
        <div class="submessage">This page will close automatically.</div>
        <div class="countdown">Closing in <span id="countdown">3</span> seconds...</div>
      </div>
    </div>
  `}function X(e){return`
    <style>
      :host { all: initial; }
      * { box-sizing: border-box; margin: 0; padding: 0; }

      .angry-overlay {
        position: fixed; inset: 0; z-index: 2147483647;
        background-image: url('https://i.pinimg.com/originals/46/6d/47/466d47dec9a2aefb915df2ee21405abc.jpg');
        background-size: cover;
        background-position: center;
        background-repeat: no-repeat;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        font-family: system-ui, sans-serif; text-align: center;
        padding: 24px;
      }
      
      /* Dark overlay to make text readable */
      .angry-overlay::before {
        content: '';
        position: absolute;
        inset: 0;
        background: rgba(0, 0, 0, 0.6);
        z-index: 1;
      }
      
      .content {
        position: relative;
        z-index: 2;
        max-width: 600px;
      }

      .message {
        font-size: 2.5rem;
        font-weight: 900;
        color: #fff;
        text-shadow: 0 4px 20px rgba(0, 0, 0, 0.8), 0 0 40px rgba(255, 0, 0, 0.5);
        margin-bottom: 40px;
        line-height: 1.3;
        animation: shake 0.5s ease-in-out;
      }
      
      @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
        20%, 40%, 60%, 80% { transform: translateX(10px); }
      }

      .go-home-btn {
        padding: 18px 48px;
        font-size: 1.2rem;
        font-weight: 700;
        background: linear-gradient(135deg, #dc2626, #991b1b);
        color: #fff;
        border: 3px solid #fff;
        border-radius: 50px;
        cursor: pointer;
        box-shadow: 0 8px 30px rgba(220, 38, 38, 0.6);
        transition: all 0.2s;
        text-transform: uppercase;
        letter-spacing: 1px;
      }
      
      .go-home-btn:hover {
        transform: translateY(-4px) scale(1.05);
        box-shadow: 0 12px 40px rgba(220, 38, 38, 0.8);
        background: linear-gradient(135deg, #991b1b, #7f1d1d);
      }
      
      .go-home-btn:active {
        transform: translateY(-2px) scale(1.02);
      }
      
      @media (max-width: 768px) {
        .message {
          font-size: 1.8rem;
          margin-bottom: 30px;
        }
        .go-home-btn {
          padding: 14px 36px;
          font-size: 1rem;
        }
      }
    </style>

    <div class="angry-overlay">
      <div class="content">
        <div class="message">${x(e)}</div>
        <button class="go-home-btn" id="sd-go-home">🏠 Go to Main Page</button>
      </div>
    </div>
  `}function W(e){const{entry:t,settings:s}=e,a=s.cooldownSeconds>0?`<p class="timer">Redirecting in <span id="sd-countdown">${s.cooldownSeconds}</span>s</p>`:"",o=Array.from({length:50},(d,g)=>{const m=1+Math.random()*2;return`<div class="star" style="left:${Math.random()*100}%;top:${Math.random()*100}%;width:${m}px;height:${m}px;animation-duration:${2+Math.random()*3}s;animation-delay:${Math.random()*3}s;"></div>`}).join(""),i=B(t.hostname);return`
    <style>
      :host { all: initial; }
      * { box-sizing: border-box; margin: 0; padding: 0; }

      .overlay {
        position: fixed; inset: 0; z-index: 2147483647;
        background: radial-gradient(ellipse at 50% 40%, #1a1040 0%, #0a0820 60%, #050410 100%);
        display: flex; flex-direction: column; align-items: center; justify-content: flex-start;
        font-family: system-ui, sans-serif; text-align: center;
        padding: 16px 24px 24px; overflow-y: auto;
      }
      .stars { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
      .star { position: absolute; background: white; border-radius: 50%; animation: twinkle ease-in-out infinite; }
      @keyframes twinkle { 0%,100%{opacity:.2;transform:scale(1)} 50%{opacity:1;transform:scale(1.4)} }

      #cat-container { width:300px; height:300px; position:relative; filter:drop-shadow(0 0 30px rgba(100,150,255,.35)); }
      .glow-ring { width:180px; height:20px; background:radial-gradient(ellipse,rgba(80,120,255,.35),transparent 70%); border-radius:50%; margin-top:-16px; animation:glowPulse 2.5s ease-in-out infinite; }
      @keyframes glowPulse { 0%,100%{opacity:.7;transform:scaleX(1)} 50%{opacity:.3;transform:scaleX(.75)} }

      .title { font-size:1.8rem; font-weight:900; color:#fff; margin:10px 0 4px; text-shadow:0 0 24px rgba(120,100,255,.9); letter-spacing:2px; }
      .site-name { font-size:1rem; color:#9988ff; font-weight:700; margin-bottom:4px; }
      .timer { font-size:.95rem; font-weight:bold; color:#ff6090; margin-top:4px; }

      /* ── Chatbot ── */
      .chat-box {
        width: 100%; max-width: 380px;
        background: rgba(255,255,255,0.07);
        border: 1px solid rgba(255,255,255,0.12);
        border-radius: 16px;
        padding: 16px;
        margin-top: 14px;
        text-align: left;
      }
      #sd-chat-messages {
        max-height: 220px;
        overflow-y: auto;
        margin-bottom: 10px;
        scroll-behavior: smooth;
      }
      #sd-chat-messages::-webkit-scrollbar { width: 4px; }
      #sd-chat-messages::-webkit-scrollbar-track { background: transparent; }
      #sd-chat-messages::-webkit-scrollbar-thumb { background: rgba(150,100,255,0.4); border-radius: 2px; }
      .chat-bubble {
        display: flex; gap: 10px; align-items: flex-start; margin-bottom: 12px;
      }
      .chat-avatar {
        font-size: 1.4rem; flex-shrink: 0; margin-top: 2px;
      }
      .chat-text {
        background: rgba(120,80,255,0.2);
        border: 1px solid rgba(150,100,255,0.3);
        border-radius: 12px 12px 12px 4px;
        padding: 10px 14px;
        font-size: 0.88rem;
        color: rgba(230,225,255,0.95);
        line-height: 1.5;
        flex: 1;
      }
      .chat-text.user-msg {
        background: rgba(60,180,120,0.15);
        border-color: rgba(80,200,140,0.25);
        border-radius: 12px 12px 4px 12px;
        color: rgba(200,240,220,0.95);
      }
      .chat-text.allow-msg {
        background: rgba(40,180,80,0.2);
        border-color: rgba(60,200,100,0.35);
        color: rgba(180,255,200,0.95);
      }
      .chat-text.block-msg {
        background: rgba(200,80,80,0.15);
        border-color: rgba(220,100,100,0.25);
        color: rgba(255,200,200,0.95);
      }

      .chat-input-row {
        display: ${R(t.hostname)?"flex":"none"}; gap: 8px; margin-top: 4px;
      }
      .chat-input {
        flex: 1; padding: 9px 12px;
        background: rgba(255,255,255,0.08);
        border: 1px solid rgba(255,255,255,0.15);
        border-radius: 10px;
        color: #fff; font-size: 0.88rem; outline: none;
        transition: border-color 0.15s;
      }
      .chat-input::placeholder { color: rgba(200,200,220,0.4); }
      .chat-input:focus { border-color: rgba(150,100,255,0.6); }
      .chat-send-btn {
        padding: 9px 16px;
        background: linear-gradient(135deg, #7c3aed, #4f46e5);
        color: #fff; border: none; border-radius: 10px;
        font-size: 0.88rem; font-weight: 700; cursor: pointer;
        transition: opacity 0.15s;
      }
      .chat-send-btn:hover { opacity: 0.85; }

      /* Action buttons */
      .btn-row { display: flex; gap: 10px; margin-top: 14px; flex-wrap: wrap; justify-content: center; }
      .go-back-btn {
        padding: 11px 28px; font-size: 0.95rem; font-weight: 700;
        background: linear-gradient(135deg, #7c3aed, #4f46e5);
        color: #fff; border: none; border-radius: 50px; cursor: pointer;
        box-shadow: 0 4px 20px rgba(120,60,255,.5);
        transition: transform 0.15s, box-shadow 0.15s;
      }
      .go-back-btn:hover { transform: translateY(-2px) scale(1.04); box-shadow: 0 8px 28px rgba(120,60,255,.7); }
      .allow-btn {
        padding: 11px 28px; font-size: 0.95rem; font-weight: 700;
        background: linear-gradient(135deg, #059669, #10b981);
        color: #fff; border: none; border-radius: 50px; cursor: pointer;
        box-shadow: 0 4px 20px rgba(16,185,129,.4);
        transition: transform 0.15s;
        display: none;
      }
      .allow-btn:hover { transform: translateY(-2px) scale(1.04); }

      .allow-timer {
        font-size: 0.8rem; color: rgba(100,220,150,0.8);
        margin-top: 6px; display: none;
      }
    </style>

    <div class="stars">${o}</div>

    <div class="overlay">
      <div id="cat-container"></div>
      <div class="glow-ring"></div>
      <div class="title">🐱 Focus Mode</div>
      <div class="site-name">${x(t.label)} is blocked</div>
      ${a}

      <!-- Chatbot -->
      <div class="chat-box" id="sd-chat-box">
        <div id="sd-chat-messages">
          <div class="chat-bubble">
            <span class="chat-avatar">🐱</span>
            <div class="chat-text" id="sd-cat-msg">${x(i)}</div>
          </div>
        </div>
        <div class="chat-input-row" id="sd-input-row">
          <input class="chat-input" id="sd-reason-input" type="text" placeholder="Type your reason..." maxlength="200" />
          <button class="chat-send-btn" id="sd-send-btn">Send</button>
        </div>
      </div>

      <div class="allow-timer" id="sd-allow-timer"></div>

      <div class="btn-row">
        <button class="go-back-btn" id="sd-go-back">← Go Back</button>
        <button class="allow-btn" id="sd-allow-btn">✓ Enter Site</button>
      </div>
    </div>
  `}function f(e){if(document.getElementById(k))return;N();const t=document.createElement("div");t.id=k;const s=t.attachShadow({mode:"open"}),a=e.entry.id==="adult-blocklist",o=e.entry.id==="entertainment-detection"||e.entry.id==="lie-detection"||e.entry.id==="shorts-detection";if(a){s.innerHTML=U(e.settings.motivationalMessage||"🚫 Adult content blocked"),document.body.appendChild(t),document.body.style.overflow="hidden";let n=3;const c=s.getElementById("countdown"),d=setInterval(()=>{n--,c&&(c.textContent=String(n)),n<=0&&clearInterval(d)},1e3)}else if(o){s.innerHTML=X(e.settings.motivationalMessage||"🐱😾 You lied to me!"),document.body.appendChild(t),document.body.style.overflow="hidden";const n=s.getElementById("sd-go-home");n&&n.addEventListener("click",()=>{window.location.href="https://www.youtube.com"})}else s.innerHTML=W(e),document.body.appendChild(t),document.body.style.overflow="hidden",K(s,e);z(!0);const i=setInterval(()=>{N()},500);t._stopInterval=i}function K(e,t){var u;const s=e.getElementById("cat-container");if(s){const l=document.createElement("img");l.src=chrome.runtime.getURL("icons/cat-animated.gif"),l.alt="Cute cat",l.style.cssText="width: 100%; height: 100%; object-fit: contain; border-radius: 50%;",s.appendChild(l)}(u=e.getElementById("sd-go-back"))==null||u.addEventListener("click",()=>{history.back()});const a=e.getElementById("sd-allow-btn"),o=e.getElementById("sd-chat-messages"),i=e.getElementById("sd-reason-input"),n=e.getElementById("sd-send-btn"),c=e.getElementById("sd-input-row"),d=e.getElementById("sd-allow-timer"),g=!R(t.entry.hostname);function m(l,r){const p=document.createElement("div");p.className="chat-bubble";const b=r==="allow"?"allow-msg":r==="block"?"block-msg":r==="user"?"user-msg":"";p.innerHTML=`
      ${r==="cat"||r==="allow"||r==="block"?'<span class="chat-avatar">🐱</span>':'<span class="chat-avatar">👤</span>'}
      <div class="chat-text ${b}">${x(l)}</div>
    `,o.appendChild(p),o.scrollTop=o.scrollHeight}function y(){const l=i.value.trim();l&&(m(l,"user"),i.value="",n.disabled=!0,setTimeout(async()=>{try{const r=await $(l,t.entry.label);if(r.decision==="thinking"){m(r.message,"cat"),n.disabled=!1,i.focus();return}if(r.decision==="allow"){m(r.message,"allow"),c.style.display="none",a.style.display="inline-flex";const p=r.allowMinutes??5;d.style.display="block",d.textContent=`⏱ A ${p}-min countdown will appear at the top of the page`;const b=t.entry.label,h=t;a.onclick=()=>{T(),_(p,b,()=>{document.body&&f(h)})}}else m(r.message,"block"),n.disabled=!1,i.focus()}catch(r){console.error("Chat error:",r),m("Oops, something went wrong! 🐱 Try again?","cat"),n.disabled=!1,i.focus()}},600))}if(g||(n.addEventListener("click",y),i.addEventListener("keydown",l=>{l.key==="Enter"&&y()}),setTimeout(()=>i.focus(),300)),t.settings.cooldownSeconds>0){const l=e.getElementById("sd-countdown");E=G(t.settings.cooldownSeconds,()=>T(),r=>{l&&(l.textContent=String(r))})}}function T(){I();const e=document.getElementById(k);if(e){const t=e._stopInterval;t&&clearInterval(t),e.remove()}E!==null&&(clearInterval(E),E=null),z(!1),document.body.style.overflow=""}function N(){try{document.querySelectorAll("video").forEach(t=>{t.paused||t.pause(),t.muted=!0,t.volume=0,t.removeAttribute("controls")})}catch{}}function z(e){try{if(document.querySelectorAll("audio, video, iframe").forEach(a=>{var o;if(a instanceof HTMLMediaElement)a.muted=e,e&&a.pause();else if(a instanceof HTMLIFrameElement)try{(o=a.contentWindow)==null||o.postMessage(JSON.stringify({event:"command",func:e?"pauseVideo":"playVideo",args:[]}),"*")}catch{}}),["video.html5-main-video","video.video-stream","#movie_player video",".html5-video-player video","ytd-player video","#shorts-player video","ytd-reel-video-renderer video"].forEach(a=>{document.querySelectorAll(a).forEach(i=>{i.muted=e,e?(i.pause(),i.volume=0):i.volume=1})}),e&&window.YT&&window.YT.Player)try{document.querySelectorAll('[id*="player"]').forEach(o=>{const i=window.YT.get(o.id);i&&typeof i.pauseVideo=="function"&&(i.pauseVideo(),i.mute())})}catch{}}catch{}}const V=new Set(["pornhub.com","xvideos.com","xnxx.com","xhamster.com","redtube.com","youporn.com","tube8.com","spankbang.com","pornhub.org","brazzers.com","bangbros.com","realitykings.com","naughtyamerica.com","digitalplayground.com","mofos.com","twistys.com","babes.com","wicked.com","vivid.com","adultfriendfinder.com","ashleymadison.com","fling.com","chaturbate.com","myfreecams.com","livejasmin.com","cam4.com","stripchat.com","bongacams.com","camsoda.com","flirt4free.com","onlyfans.com","manyvids.com","clips4sale.com","rule34.xxx","e621.net","gelbooru.com","danbooru.donmai.us","nhentai.net","hentaihaven.xxx","hanime.tv","sex.com","porn.com","xxx.com","adult.com","xtube.com","gaytube.com","gaymaletube.com","motherless.com","imagefap.com","xfantasy.com","beeg.com","drtuber.com","tnaflix.com","empflix.com","porntrex.com","txxx.com","hclips.com","hdzog.com","fuq.com","faphouse.com","pornone.com","eporner.com","porndoe.com","porndig.com","pornhat.com","pornhd.com"]);function J(e){const t=e.toLowerCase();if(V.has(t))return!0;for(const n of V)if(t.endsWith("."+n))return!0;const s=["porn","xxx","sex","adult","hentai","erotic","nude","nsfw"],a=t.split("."),o=a.length>=2?a[a.length-2]??"":"",i=a[a.length-1]??"";return!!(i==="xxx"||i==="adult"||i==="sex"||s.some(n=>o.includes(n)))}async function Q(){const e=window.location.href;if(!e.startsWith("http://")&&!e.startsWith("https://"))return;const[{blockList:t,settings:s},a]=await Promise.all([v(),A()]);if(!s.enabled||!H(a))return;const o=S(e);if(!o)return;if(s.blockAdultContent!==!1&&J(o)){await M(o),document.body||await new Promise(d=>{document.addEventListener("DOMContentLoaded",()=>d(),{once:!0})});const n={id:"adult-blocklist",hostname:o,label:o,createdAt:Date.now(),enabled:!0},c={...w,...s,motivationalMessage:"🚫 This site contains adult content and is permanently blocked. No exceptions."};f({entry:n,settings:c}),setTimeout(()=>{window.close(),setTimeout(()=>{window.location.href="about:blank"},100)},3e3);return}if(!q(e,t))return;const i=t.find(n=>n.enabled&&j(o,n.hostname));i&&(await M(o),document.body||await new Promise(n=>{document.addEventListener("DOMContentLoaded",()=>n(),{once:!0})}),f({entry:i,settings:s}))}async function Z(){console.log("[VIDEO MONITOR] Starting video monitoring...");const e=S(window.location.href);if(console.log("[VIDEO MONITOR] Current hostname:",e),!e||!e.includes("youtube.com")){console.log("[VIDEO MONITOR] Not on YouTube, skipping monitoring");return}console.log("[VIDEO MONITOR] YouTube detected, setting up monitoring");let t="",s=null;function a(n){try{const c=new URL(n),d=c.searchParams.get("v");if(d)return d;const g=c.pathname.match(/\/shorts\/([^/?]+)/);return g?g[1]:null}catch{return null}}async function o(){var y;console.log("[VIDEO MONITOR] checkVideoTitle() called");const n=a(window.location.href);if(console.log("[VIDEO MONITOR] Current video ID:",n),console.log("[VIDEO MONITOR] Last checked video ID:",t),!n){console.log("[VIDEO MONITOR] No video ID found in URL, not on a video page");return}if(n===t){console.log("[VIDEO MONITOR] Same video as last check, skipping");return}const c=window.location.pathname.includes("/shorts/");if(console.log("[VIDEO MONITOR] Is Shorts?",c),c){console.log("[VIDEO MONITOR] SHORTS DETECTED! Blocking immediately..."),t=n;const[{settings:u}]=await Promise.all([v()]),l={id:"shorts-detection",hostname:e,label:e,createdAt:Date.now(),enabled:!0},r={...w,...u,motivationalMessage:"🐱😾 You lied to me! YouTube Shorts are pure entertainment! Get back to work!"};f({entry:l,settings:r}),console.log("[VIDEO MONITOR] Shorts overlay mounted successfully"),t="";return}const d=["h1.ytd-watch-metadata","h1.title.ytd-video-primary-info-renderer","#container h1.title","yt-formatted-string.style-scope.ytd-watch-metadata","h2.title.style-scope.ytd-reel-player-header-renderer","#shorts-player h2.title","ytd-reel-player-header-renderer h2","#reel-player-header h2"];let g=null;for(const u of d)if(g=document.querySelector(u),g){console.log("[VIDEO MONITOR] Found title element with selector:",u);break}if(!g){console.log("[VIDEO MONITOR] No title element found");return}const m=(y=g.textContent)==null?void 0:y.trim();if(console.log("[VIDEO MONITOR] Video title detected:",m),!m){console.log("[VIDEO MONITOR] Title is empty, skipping check");return}t=n,console.log("[VIDEO MONITOR] New video detected, checking content type...");try{console.log("[VIDEO MONITOR] Calling isEntertainmentContent() with title:",m);const u=await P(m);if(console.log("[VIDEO MONITOR] Is entertainment?",u),u){console.log("[VIDEO MONITOR] ENTERTAINMENT DETECTED! Mounting overlay...");const[{settings:p}]=await Promise.all([v()]),b={id:"entertainment-detection",hostname:e,label:e,createdAt:Date.now(),enabled:!0},h={...w,...p,motivationalMessage:`🐱😾 You lied to me! "${m}" is entertainment, not study material! Get back to work!`};console.log("[VIDEO MONITOR] Overlay config:",{entertainmentEntry:b,entertainmentSettings:h}),f({entry:b,settings:h}),console.log("[VIDEO MONITOR] Overlay mounted successfully"),t="";return}console.log("[VIDEO MONITOR] Educational content detected, allowing access");const l=sessionStorage.getItem("social-detox-user-intention");if(console.log("[VIDEO MONITOR] Intention exists in sessionStorage:",!!l),!l){console.log("[VIDEO MONITOR] No intention saved yet, skipping lie detection");return}console.log("[VIDEO MONITOR] Checking if user is lying about their intention...");const r=await Y(m);if(console.log("[VIDEO MONITOR] Lie check response:",r),r){console.log("[VIDEO MONITOR] LIE DETECTED! Mounting overlay...");const[{settings:p}]=await Promise.all([v()]),b={id:"lie-detection",hostname:e,label:e,createdAt:Date.now(),enabled:!0},h={...w,...p,motivationalMessage:r.message};console.log("[VIDEO MONITOR] Overlay config:",{lieEntry:b,lieSettings:h}),f({entry:b,settings:h}),console.log("[VIDEO MONITOR] Overlay mounted successfully"),t=""}else console.log("[VIDEO MONITOR] No lie detected, user is honest")}catch(u){console.error("[VIDEO MONITOR] Error checking video content:",u)}}function i(){console.log("[VIDEO MONITOR] waitForTitle() called");const n=["h1.ytd-watch-metadata","h1.title.ytd-video-primary-info-renderer","#container h1.title","yt-formatted-string.style-scope.ytd-watch-metadata","h2.title.style-scope.ytd-reel-player-header-renderer","#shorts-player h2.title","ytd-reel-player-header-renderer h2","#reel-player-header h2"];let c=null;for(const d of n)if(c=document.querySelector(d),c){console.log("[VIDEO MONITOR] Title element found in waitForTitle with selector:",d);break}if(c){console.log("[VIDEO MONITOR] Title element found, starting monitoring"),o().catch(console.error),s=new MutationObserver(()=>{console.log("[VIDEO MONITOR] MutationObserver triggered"),o().catch(console.error)}),s.observe(c,{childList:!0,subtree:!0,characterData:!0}),console.log("[VIDEO MONITOR] MutationObserver set up on title element");const d=document.querySelector("#content")||document.body;d&&(s.observe(d,{childList:!0,subtree:!1}),console.log("[VIDEO MONITOR] MutationObserver also watching main content area"))}else console.log("[VIDEO MONITOR] Title element not found yet, retrying in 500ms"),setTimeout(i,500)}console.log("[VIDEO MONITOR] Scheduling waitForTitle in 1 second"),setTimeout(i,1e3),console.log("[VIDEO MONITOR] Setting up periodic check every 3 seconds"),setInterval(()=>{console.log("[VIDEO MONITOR] Periodic check triggered"),o().catch(console.error)},3e3),window.addEventListener("beforeunload",()=>{s&&(s.disconnect(),s=null)})}Q().catch(console.error);Z().catch(console.error);L.runtime.onMessage.addListener(e=>{const t=e;switch(t.type){case"BLOCK_PAGE":{document.body?f(t.config):document.addEventListener("DOMContentLoaded",()=>{f(t.config)},{once:!0});break}case"UNBLOCK_PAGE":{T();break}}});
