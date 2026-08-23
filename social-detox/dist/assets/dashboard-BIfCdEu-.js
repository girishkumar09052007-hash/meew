import"./modulepreload-polyfill-B5Qt9EMX.js";import{g as S}from"./storage-B0gVXJNV.js";async function $(){var m,u,b;const a=document.getElementById("content");if(!a)return;const{events:t}=await S();if(t.length===0){a.innerHTML=`
      <button class="back-btn" id="close-btn">← Close Tab</button>
      <div class="empty">
        <p style="font-size:2rem;margin-bottom:12px">🐱</p>
        <p>No data yet. Add sites to your blocklist and start browsing!</p>
      </div>
    `,(m=document.getElementById("close-btn"))==null||m.addEventListener("click",p);return}const s=new Date().toISOString().slice(0,10),i=t.filter(e=>e.date===s).length,c=t.length,o=new Map;for(const e of t)o.set(e.hostname,(o.get(e.hostname)??0)+1);const h=o.size,r=D(),d=new Map;for(const e of t)d.set(e.date,(d.get(e.date)??0)+1);const y=Math.max(...r.map(e=>d.get(e)??0),1),v=[...o.entries()].sort((e,n)=>n[1]-e[1]).slice(0,7),f=((u=v[0])==null?void 0:u[1])??1,w=M(t);a.innerHTML=`
    <button class="back-btn" id="close-btn">← Close Tab</button>

    <div class="cards">
      <div class="card"><div class="value">${i}</div><div class="label">Blocks Today</div></div>
      <div class="card"><div class="value">${c}</div><div class="label">Total Blocks</div></div>
      <div class="card"><div class="value">${h}</div><div class="label">Sites Blocked</div></div>
      <div class="card"><div class="value">${w}</div><div class="label">Day Streak 🔥</div></div>
    </div>

    <div class="section">
      <h2>📊 Last 14 Days</h2>
      <div class="bar-chart">
        ${r.map(e=>{const n=d.get(e)??0,l=Math.round(n/y*100),k=e.slice(5);return`
            <div class="bar-col">
              <div class="bar" style="height:${l}%" data-count="${n} blocks"></div>
              <span class="bar-label">${k}</span>
            </div>
          `}).join("")}
      </div>
    </div>

    <div class="section">
      <h2>🏆 Most Blocked Sites</h2>
      ${v.map(([e,n],l)=>`
        <div class="site-row">
          <div class="site-rank">${l+1}</div>
          <div class="site-name">${g(e)}</div>
          <div class="site-bar-wrap">
            <div class="site-bar-fill" style="width:${Math.round(n/f*100)}%"></div>
          </div>
          <div class="site-count">${n}</div>
        </div>
      `).join("")}
    </div>

    <div class="section">
      <h2>📅 Recent Activity</h2>
      ${T(t)}
    </div>
  `,(b=document.getElementById("close-btn"))==null||b.addEventListener("click",p)}function p(){window.close(),setTimeout(()=>{window.closed||history.back()},100)}function D(){const a=[];for(let t=13;t>=0;t--){const s=new Date;s.setDate(s.getDate()-t),a.push(s.toISOString().slice(0,10))}return a}function M(a){const t=new Set(a.map(c=>c.date));let s=0;const i=new Date;for(;;){const c=i.toISOString().slice(0,10);if(!t.has(c))break;s++,i.setDate(i.getDate()-1)}return s}function T(a){const t=[...a].sort((s,i)=>i.timestamp-s.timestamp).slice(0,10);return t.length===0?'<div class="empty">No recent activity</div>':t.map(s=>`
    <div class="site-row">
      <div style="font-size:1.1rem">🚫</div>
      <div class="site-name">${g(s.hostname)}</div>
      <div style="font-size:0.75rem;color:rgba(200,200,220,0.4)">${new Date(s.timestamp).toLocaleString()}</div>
    </div>
  `).join("")}function g(a){return a.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}$().catch(console.error);
