(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const l of document.querySelectorAll('link[rel="modulepreload"]'))i(l);new MutationObserver(l=>{for(const o of l)if(o.type==="childList")for(const n of o.addedNodes)n.tagName==="LINK"&&n.rel==="modulepreload"&&i(n)}).observe(document,{childList:!0,subtree:!0});function a(l){const o={};return l.integrity&&(o.integrity=l.integrity),l.referrerPolicy&&(o.referrerPolicy=l.referrerPolicy),l.crossOrigin==="use-credentials"?o.credentials="include":l.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function i(l){if(l.ep)return;l.ep=!0;const o=a(l);fetch(l.href,o)}})();const de="arskaka_theme";class Me{constructor(){this.available=this.isAvailable(),this.storage=this.available?localStorage:null}isAvailable(){try{const e="__arskaka_test__",a=window.localStorage;return a.setItem(e,e),a.removeItem(e),!0}catch{return!1}}getTheme(){if(!this.available||!this.storage)return null;try{return this.storage.getItem(de)}catch{return null}}setTheme(e){if(!(!this.available||!this.storage))try{this.storage.setItem(de,e)}catch{}}isLocalStorageAvailable(){return this.available}}const ae=new Me,qe="midnight-ember",K={"midnight-ember":{id:"midnight-ember",name:"Midnight Ember",description:"Charcoal gelap dengan aksen oranye hangat",bodyClass:"theme-midnight-ember",previewColor:"#f59e0b"},"obsidian-gold":{id:"obsidian-gold",name:"Obsidian Gold",description:"Hitam pekat dengan aksen emas champagne",bodyClass:"theme-obsidian-gold",previewColor:"#d4af37"},"ivory-espresso":{id:"ivory-espresso",name:"Ivory Espresso",description:"Krem hangat dengan cokelat espresso",bodyClass:"theme-ivory-espresso",previewColor:"#8d6e63"},"emerald-luxe":{id:"emerald-luxe",name:"Emerald Luxe",description:"Hijau zamrud gelap dengan aksen emas",bodyClass:"theme-emerald-luxe",previewColor:"#d4af37"},"spectrum-vivid":{id:"spectrum-vivid",name:"Spectrum Vivid",description:"Putih dengan aksen hijau, biru, dan merah",bodyClass:"theme-spectrum-vivid",previewColor:"#10b981"},"tropical-breeze":{id:"tropical-breeze",name:"Tropical Breeze",description:"Aksen biru tua, ungu, dan oranye cerah",bodyClass:"theme-tropical-breeze",previewColor:"#3b82f6"}};class Ce{constructor(e=document.body){this.element=e,this.currentTheme=this.loadTheme(),this.applyTheme(this.currentTheme)}loadTheme(){const e=ae.getTheme();return e&&e in K?e:qe}applyTheme(e){Object.values(K).forEach(a=>{this.element.classList.remove(a.bodyClass)}),this.element.classList.add(K[e].bodyClass),this.currentTheme=e,ae.setTheme(e),this.updateMetaThemeColor(e)}getCurrentTheme(){return this.currentTheme}getThemeInfo(e){return K[e]}getAllThemes(){return Object.values(K)}isLocalStorageAvailable(){return ae.isLocalStorageAvailable()}updateMetaThemeColor(e){const a=document.querySelector('meta[name="theme-color"]');if(a){const i=this.getThemeBgColor(e);a.setAttribute("content",i)}}getThemeBgColor(e){return{"midnight-ember":"#1a1a24","obsidian-gold":"#0a0a0a","ivory-espresso":"#fdfaf5","emerald-luxe":"#0b2a1e","spectrum-vivid":"#ffffff","tropical-breeze":"#f0f9ff"}[e]}}const P=new Ce,be="arskaka_session";function G(){try{const t=localStorage.getItem(be);if(!t)return null;const e=JSON.parse(t);return!e||!e.user||!e.role||e.role!=="admin"&&e.role!=="kasir"?null:e}catch{return null}}function Pe(){return G()!==null}function De(){try{localStorage.removeItem(be)}catch{}window.location.reload()}function ye(t,e){if(!e)return!1;if(e==="admin")return!0;const a=["dashboard","kasir","riwayat","invoice"];return a.includes(t)?!0:["menu","stok","pengeluaran","laporan","laporan-penjualan","pengaturan","shift"].includes(t)?!1:a.includes(t)}class Be{constructor(){this.routes=new Map,this.currentPage="dashboard",this.container=null}init(e,a){this.container=e,this.onPageChange=a}register(e,a){this.routes.set(e,a)}navigate(e){if(!this.routes.has(e)){console.warn(`Route ${e} tidak terdaftar`);return}try{const a=G();if(!a){window.location.reload();return}if(!ye(e,a.role)){alert("Akses ditolak untuk role ini.");return}}catch{}if(this.currentPage=e,this.container){this.container.innerHTML="";const a=this.routes.get(e)();this.container.appendChild(a)}this.onPageChange&&this.onPageChange(e)}getCurrentPage(){return this.currentPage}}const I=new Be,Ne=[{path:"dashboard",label:"Dashboard",icon:"📊",roles:["admin","kasir"]},{path:"kasir",label:"Kasir",icon:"🧾",roles:["admin","kasir"]},{path:"shift",label:"Shift",icon:"⏰",roles:["admin"]},{path:"riwayat",label:"Riwayat",icon:"📜",roles:["admin","kasir"]},{path:"menu",label:"Menu",icon:"🍗",roles:["admin"]},{path:"stok",label:"Stok",icon:"📦",roles:["admin"]},{path:"pengeluaran",label:"Pengeluaran",icon:"💸",roles:["admin"]},{path:"laporan",label:"Laporan",icon:"📈",roles:["admin"]},{path:"laporan-penjualan",label:"Laporan Penjualan",icon:"💰",roles:["admin"]},{path:"pengaturan",label:"Pengaturan",icon:"⚙️",roles:["admin"]}];function Re(t,e,a){let i="dashboard";const l=G(),o=l==null?void 0:l.role,n=Ne.filter(c=>c.roles?o?c.roles.includes(o):!1:!0),r=`
    <div class="sidebar-header glass-panel" style="padding: var(--space-5); margin-bottom: var(--space-4);">
      <div style="font-size: 1.25rem; font-weight: 700; color: var(--color-text-primary);">
        Pecel Lele<span style="color: var(--color-accent)">Arshaka</span>
      </div>
      <div style="font-size: 0.75rem; color: var(--color-text-muted); margin-top: 0.25rem;">
        Aplikasi Kasir
      </div>
    </div>
    <nav class="sidebar-nav glass-panel" style="padding: var(--space-3);">
      ${n.map(c=>`
        <div class="sidebar-nav-item ${c.path===i?"active":""}" data-path="${c.path}">
          <span class="icon">${c.icon}</span>
          ${c.label}
        </div>
      `).join("")}
    </nav>
  `,s=`
    <div class="glass-bottom-nav" style="padding: var(--space-3) var(--space-4); display: flex; justify-content: space-around; align-items: center;">
      ${n.map(c=>`
        <div class="bottom-nav-item ${c.path===i?"active":""}" data-path="${c.path}" style="display: flex; flex-direction: column; align-items: center; gap: var(--space-1); padding: var(--space-2); border-radius: var(--radius-md); cursor: pointer; color: var(--color-text-secondary); transition: all var(--transition-fast);">
          <span class="icon" style="font-size: var(--font-size-lg);">${c.icon}</span>
          <span style="font-size: var(--font-size-xs); font-weight: var(--font-weight-medium);">${c.label}</span>
        </div>
      `).join("")}
    </div>
  `;return t.innerHTML=r,e.innerHTML=s,t.querySelectorAll(".sidebar-nav-item").forEach(c=>{c.addEventListener("click",()=>{const d=c.getAttribute("data-path");d&&a(d)})}),e.querySelectorAll(".bottom-nav-item").forEach(c=>{c.addEventListener("click",()=>{const d=c.getAttribute("data-path");d&&a(d)})}),{setActive:c=>{i=c,t.querySelectorAll(".sidebar-nav-item").forEach(d=>{const u=d.getAttribute("data-path")===c;d.classList.toggle("active",u)}),e.querySelectorAll(".bottom-nav-item").forEach(d=>{const u=d.getAttribute("data-path")===c;d.classList.toggle("active",u)})}}}function je(t){const e=P.getAllThemes(),a=P.getCurrentTheme(),i=P.isLocalStorageAvailable(),l=`
    <div class="theme-selector" style="display: flex; align-items: center; gap: var(--space-2);">
      <div style="width: 1px; height: 16px; background-color: var(--color-border);"></div>
      <div class="theme-picker-trigger glass-btn" style="display: flex; align-items: center; gap: var(--space-2); cursor: pointer; padding: var(--space-2) var(--space-3); font-size: var(--font-size-sm); color: var(--color-text-primary);">
        <span style="font-size: var(--font-size-lg);">🎨</span>
        <span>Tema</span>
        <span style="font-size: var(--font-size-xs); color: var(--color-text-muted);">▾</span>
      </div>
      <div class="theme-dropdown glass-modal" style="display: none; position: absolute; top: 100%; right: 0; margin-top: var(--space-2); padding: var(--space-3); z-index: var(--z-dropdown); min-width: 260px;">
        <div style="font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: var(--space-3); padding-bottom: var(--space-2); border-bottom: 1px solid var(--color-border);">
          Pilih Tema
        </div>
        <div class="theme-options" style="display: flex; flex-direction: column; gap: var(--space-2);">
          ${e.map(u=>{const k=u.id===a;return`
              <div class="theme-option glass-card" data-theme="${u.id}" style="display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3); border-radius: var(--radius-md); cursor: pointer; border: ${k?"2px solid var(--color-accent)":"1px solid transparent"}; background-color: ${k?"var(--color-bg-panel-hover)":"transparent"}; transition: all var(--transition-fast);">
                <div class="theme-preview" style="width: 32px; height: 32px; border-radius: var(--radius-md); background-color: ${u.previewColor}; display: flex; align-items: center; justify-content: center; font-size: var(--font-size-sm); flex-shrink: 0;"></div>
                <div>
                  <div style="font-size: var(--font-size-sm); font-weight: var(--font-weight-semibold); color: var(--color-text-primary);">${u.name}</div>
                  <div style="font-size: var(--font-size-xs); color: var(--color-text-muted);">${u.description}</div>
                </div>
                ${k?'<span style="margin-left: auto; font-size: var(--font-size-xs); color: var(--color-accent); font-weight: var(--font-weight-semibold);">Aktif</span>':""}
              </div>
            `}).join("")}
        </div>
        ${i?"":`
          <div style="margin-top: var(--space-3); padding-top: var(--space-2); border-top: 1px solid var(--color-border);">
            <div style="font-size: var(--font-size-xs); color: var(--color-text-muted);">
              Preferensi tema tidak dapat disimpan (localStorage tidak tersedia)
            </div>
          </div>
        `}
      </div>
    </div>
  `;t.insertAdjacentHTML("beforeend",l);const o=t.querySelector(".theme-picker-trigger"),n=t.querySelector(".theme-dropdown"),r=t.querySelectorAll(".theme-option");let s=!1;function c(){s=!s,n.style.display=s?"block":"none"}function d(){s=!1,n.style.display="none"}return o.addEventListener("click",u=>{u.stopPropagation(),c()}),r.forEach(u=>{const k=u;k.addEventListener("click",()=>{const S=k.getAttribute("data-theme");S&&S in K&&(P.applyTheme(S),d(),r.forEach(y=>{const g=y,h=g.getAttribute("data-theme")===S;g.classList.toggle("active",h),g.style.border=h?"2px solid var(--color-accent)":"1px solid transparent",g.style.backgroundColor=h?"var(--color-bg-panel-hover)":"transparent";const v=g.querySelector("span:last-child");v&&(v.textContent=h?"Aktif":"",v.style.color=h?"var(--color-accent)":"",v.style.fontWeight=h?"var(--font-weight-semibold)":"")}))})}),document.addEventListener("click",d),{refresh:()=>{}}}function Oe(t){t.insertAdjacentHTML("beforeend",`
    <div class="status-indicator" id="online-status" style="margin-left: var(--space-2);">
      <span class="status-dot" id="status-dot"></span>
      <span id="status-text">Memeriksa...</span>
    </div>
  `);const a=document.getElementById("status-dot"),i=document.getElementById("status-text");return{setOnline:l=>{a&&i&&(l?(a.className="status-dot online",i.textContent="Online",i.style.color="var(--color-text-secondary)"):(a.className="status-dot offline",i.textContent="Offline",i.style.color="var(--color-error)"))}}}const He="PecelLeleArshakaDB",Ke=1,D="transactions",ze="PCL01";let X=null;function J(){return X||(X=new Promise((t,e)=>{const a=indexedDB.open(He,Ke);a.onerror=()=>{e(new Error("Gagal membuka IndexedDB"))},a.onsuccess=()=>{t(a.result)},a.onupgradeneeded=i=>{const l=i.target.result;if(!l.objectStoreNames.contains(D)){const o=l.createObjectStore(D,{keyPath:"id"});o.createIndex("invoiceNumber","invoiceNumber",{unique:!0}),o.createIndex("createdAt","createdAt",{unique:!1})}}}),X)}function Y(t){const e=t===void 0?new Date:t instanceof Date?t:new Date(t),a=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Jakarta",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(e),i=l=>{var o;return((o=a.find(n=>n.type===l))==null?void 0:o.value)??""};return`${i("year")}-${i("month")}-${i("day")}`}function re(){return Y()}function _e(){const e=re().replace(/-/g,"").substring(2);return`${ze}-${e}`}async function Je(t){const l=(await J()).transaction(D,"readonly").objectStore(D).getAll();return new Promise((o,n)=>{l.onsuccess=()=>{const s=l.result.filter(c=>Y(c.createdAt)===t).reduce((c,d)=>{const u=d.invoiceNumber.match(/-(\d{3})$/);return u?Math.max(c,parseInt(u[1],10)):c},0);o(s+1)},l.onerror=()=>{n(new Error("Gagal membaca nomor urut transaksi"))}})}class Ge{constructor(){this.initialized=!1}async init(){this.initialized||(await J(),this.initialized=!0)}async saveTransaction(e){if(await this.init(),!e.items||e.items.length===0)throw new Error("Keranjang kosong, tidak ada item untuk disimpan");const a=re(),l=(await Je(a)).toString().padStart(3,"0"),o=`${_e()}-${l}`,r=new Date().toISOString(),s=e.items.map(m=>({menuItemId:m.menuItem.id,menuItemName:m.menuItem.name,price:m.menuItem.price,quantity:m.quantity,subtotal:m.subtotal})),c=s.reduce((m,L)=>m+L.subtotal,0),d=c;let u,k,S="pending";if(e.paymentMethod==="cash"){if(u=e.cashReceived,u===void 0||u<d)throw new Error("Jumlah uang diterima tidak mencukupi");k=u-d,S="paid"}else S="pending";const y={id:`txn_${Date.now()}_${Math.random().toString(36).substring(2,9)}`,invoiceNumber:o,items:s,subtotal:c,total:d,orderType:e.orderType,paymentMethod:e.paymentMethod,paymentStatus:S,cashReceived:u,change:k,createdAt:r,status:"completed"},v=(await J()).transaction(D,"readwrite").objectStore(D);return new Promise((m,L)=>{const x=v.add(y);x.onsuccess=()=>{m(y)},x.onerror=()=>{L(new Error("Gagal menyimpan transaksi ke IndexedDB"))}})}async getAllTransactions(){await this.init();const i=(await J()).transaction(D,"readonly").objectStore(D);return new Promise((l,o)=>{const n=i.getAll();n.onsuccess=()=>{const r=n.result;r.sort((s,c)=>c.createdAt.localeCompare(s.createdAt)),l(r)},n.onerror=()=>{o(new Error("Gagal membaca transaksi"))}})}async getTransactionById(e){await this.init();const l=(await J()).transaction(D,"readonly").objectStore(D);return new Promise((o,n)=>{const r=l.get(e);r.onsuccess=()=>{o(r.result||null)},r.onerror=()=>{n(new Error("Gagal membaca transaksi"))}})}async getTransactionByInvoice(e){await this.init();const o=(await J()).transaction(D,"readonly").objectStore(D).index("invoiceNumber");return new Promise((n,r)=>{const s=o.get(e);s.onsuccess=()=>{n(s.result||null)},s.onerror=()=>{r(new Error("Gagal mencari transaksi"))}})}async searchTransactions(e){const a=await this.getAllTransactions(),i=e.toLowerCase();return a.filter(l=>l.invoiceNumber.toLowerCase().includes(i)||l.items.some(o=>o.menuItemName.toLowerCase().includes(i)))}async filterByDate(e){return(await this.getAllTransactions()).filter(i=>Y(i.createdAt)===e)}async getSummary(){const e=await this.getAllTransactions(),a=re(),i=e.filter(l=>Y(l.createdAt)===a);return{totalTransactions:e.length,totalRevenue:e.reduce((l,o)=>l+o.total,0),totalToday:i.reduce((l,o)=>l+o.total,0),countToday:i.length}}isIndexedDBAvailable(){return typeof indexedDB<"u"}}const z=new Ge;function Ue(){const t=document.createElement("div");t.className="page-container";const e=G(),a=(e==null?void 0:e.role)==="admin",l=[{icon:"🧾",title:"Kasir",desc:"Proses transaksi pelanggan dengan cepat dan akurat.",page:"kasir"},{icon:"⏰",title:"Shift Kasir",desc:"Buka dan tutup shift, catat modal awal dan selisih kas.",page:"shift"},{icon:"📜",title:"Riwayat Transaksi",desc:"Lihat dan cari semua transaksi yang telah dilakukan.",page:"riwayat"},{icon:"🍗",title:"Menu",desc:"Kelola daftar menu, harga, dan ketersediaan.",page:"menu",adminOnly:!0},{icon:"📦",title:"Stok",desc:"Pantau dan sesuaikan stok menu beserta riwayatnya.",page:"stok",adminOnly:!0},{icon:"💸",title:"Pengeluaran",desc:"Catat pengeluaran operasional usaha.",page:"pengeluaran",adminOnly:!0},{icon:"📈",title:"Laporan",desc:"Ringkasan penjualan hari ini dan semua transaksi.",page:"laporan",adminOnly:!0},{icon:"💰",title:"Laporan Penjualan",desc:"Settlement penjualan per bulan.",page:"laporan-penjualan",adminOnly:!0}].filter(s=>!s.adminOnly||a);t.innerHTML=`
    <div class="page-header">
      <h1 class="page-title">Selamat Datang di Pecel Lele Arshaka</h1>
      <p class="page-subtitle">Aplikasi kasir untuk operasional restoran Anda</p>
    </div>

    <div class="dashboard-welcome">
      <h1>Pecel Lele Arshaka</h1>
      <p>Sistem kasir modern yang dirancang untuk membantu Anda mengelola transaksi restoran dengan efisien dan profesional. Aplikasi ini siap digunakan di HP, tablet, dan laptop.</p>
    </div>

    <div class="content-section">
      <h2 style="font-size: var(--font-size-lg); font-weight: var(--font-weight-semibold); color: var(--color-text-primary); margin-bottom: var(--space-3);">Ringkasan Hari Ini</h2>
      <div class="card">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:var(--space-3);">
          <div><strong>Transaksi Hari Ini:</strong> <span id="dashboard-today-count">Memuat...</span></div>
          <div><strong>Penjualan Hari Ini:</strong> <span id="dashboard-today-total">Memuat...</span></div>
          <div><strong>Total Transaksi:</strong> <span id="dashboard-total-count">Memuat...</span></div>
          <div><strong>Total Penjualan:</strong> <span id="dashboard-total-revenue">Memuat...</span></div>
        </div>
      </div>
    </div>

    <div class="dashboard-grid">
      ${l.map(s=>`
        <div class="dashboard-card">
          <div class="card-icon">${s.icon}</div>
          <h3>${s.title}</h3>
          <p>${s.desc}</p>
          <button class="btn btn-secondary btn-sm" data-page="${s.page}">Buka</button>
        </div>
      `).join("")}
    </div>

    <div class="content-section">
      <h2 style="font-size: var(--font-size-lg); font-weight: var(--font-weight-semibold); color: var(--color-text-primary); margin-bottom: var(--space-3);">Status Sistem</h2>
      <div class="card">
        <div class="list-item">
          <div class="list-item-content">
            <div class="list-item-title">Status Koneksi Browser</div>
            <div class="list-item-subtitle">Menunjukkan konektivitas perangkat, bukan status database</div>
          </div>
          <span class="badge badge-neutral" id="dashboard-status-badge">Memeriksa...</span>
        </div>
        <div class="list-item">
          <div class="list-item-content">
            <div class="list-item-title">Tema Aktif</div>
            <div class="list-item-subtitle">Dapat diubah melalui halaman Pengaturan</div>
          </div>
          <span class="badge badge-info" id="dashboard-theme-badge">${P.getThemeInfo(P.getCurrentTheme()).name}</span>
        </div>
        <div class="list-item">
          <div class="list-item-content">
            <div class="list-item-title">Pengguna</div>
            <div class="list-item-subtitle">Sesi login saat ini</div>
          </div>
          <span class="badge badge-neutral">${e?`${e.name} (${e.role})`:"-"}</span>
        </div>
        <div class="list-item">
          <div class="list-item-content">
            <div class="list-item-title">Versi Aplikasi</div>
            <div class="list-item-subtitle">POS lokal (IndexedDB + localStorage)</div>
          </div>
          <span class="badge badge-neutral">1.0.0</span>
        </div>
      </div>
    </div>

    <div class="content-section">
      <div class="alert alert-success">
        <strong>Status:</strong> Aplikasi siap digunakan. Akses fitur sesuai role pengguna.
      </div>
    </div>
  `,t.querySelectorAll("button[data-page]").forEach(s=>{s.addEventListener("click",()=>{const c=s.getAttribute("data-page");c&&I.navigate(c)})});const o=t.querySelector("#dashboard-status-badge"),n=t.querySelector("#dashboard-theme-badge");function r(){t.isConnected&&(o&&(navigator.onLine?(o.textContent="Online",o.className="badge badge-success"):(o.textContent="Offline",o.className="badge badge-error")),n&&(n.textContent=P.getThemeInfo(P.getCurrentTheme()).name))}return window.addEventListener("online",r),window.addEventListener("offline",r),r(),z.getSummary().then(s=>{if(!t.isConnected)return;const c=(d,u)=>{const k=t.querySelector(d);k&&(k.textContent=u)};c("#dashboard-today-count",String(s.countToday)),c("#dashboard-today-total",`Rp ${s.totalToday.toLocaleString("id-ID")}`),c("#dashboard-total-count",String(s.totalTransactions)),c("#dashboard-total-revenue",`Rp ${s.totalRevenue.toLocaleString("id-ID")}`)}).catch(()=>{t.isConnected&&["#dashboard-today-count","#dashboard-today-total","#dashboard-total-count","#dashboard-total-revenue"].forEach(s=>{const c=t.querySelector(s);c&&(c.textContent="Gagal memuat")})}),t}const Fe="modulepreload",Qe=function(t){return"/"+t},ue={},Ye=function(e,a,i){let l=Promise.resolve();if(a&&a.length>0){document.getElementsByTagName("link");const n=document.querySelector("meta[property=csp-nonce]"),r=(n==null?void 0:n.nonce)||(n==null?void 0:n.getAttribute("nonce"));l=Promise.allSettled(a.map(s=>{if(s=Qe(s),s in ue)return;ue[s]=!0;const c=s.endsWith(".css"),d=c?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${s}"]${d}`))return;const u=document.createElement("link");if(u.rel=c?"stylesheet":Fe,c||(u.as="script"),u.crossOrigin="",u.href=s,r&&u.setAttribute("nonce",r),document.head.appendChild(u),c)return new Promise((k,S)=>{u.addEventListener("load",k),u.addEventListener("error",()=>S(new Error(`Unable to preload CSS for ${s}`)))})}))}function o(n){const r=new Event("vite:preloadError",{cancelable:!0});if(r.payload=n,window.dispatchEvent(r),!r.defaultPrevented)throw n}return l.then(n=>{for(const r of n||[])r.status==="rejected"&&o(r.reason);return e().catch(o)})},ee=[{id:"m001",name:"Pecel Lele",price:15e3,category:"Makanan",available:!0},{id:"m002",name:"Pecel Ayam",price:14e3,category:"Makanan",available:!0},{id:"m003",name:"Ayam Goreng",price:13e3,category:"Makanan",available:!0},{id:"m004",name:"Tempe Goreng",price:3e3,category:"Lauk Pendamping",available:!0},{id:"m005",name:"Tahu Goreng",price:3e3,category:"Lauk Pendamping",available:!0},{id:"m006",name:"Nasi Putih",price:5e3,category:"Nasi",available:!0},{id:"m007",name:"Es Teh",price:4e3,category:"Minuman",available:!0},{id:"m008",name:"Teh Hangat",price:4e3,category:"Minuman",available:!0},{id:"m009",name:"Es Jeruk",price:5e3,category:"Minuman",available:!0},{id:"m010",name:"Jeruk Hangat",price:5e3,category:"Minuman",available:!0}],fe="arskaka_menu";function Ve(){try{const t=localStorage.getItem(fe);if(!t)return[...ee];const e=JSON.parse(t);if(!Array.isArray(e))return[...ee];const a=e.filter(i=>!!i&&typeof i.id=="string"&&typeof i.name=="string"&&typeof i.price=="number"&&typeof i.category=="string"&&typeof i.available=="boolean");return a.length>0?a:[...ee]}catch{return[...ee]}}function ie(){try{localStorage.setItem(fe,JSON.stringify(B))}catch{}}let B=Ve();function V(){return[...B]}function We(t){return B.find(e=>e.id===t)}function Ze(){return B.filter(t=>t.available)}function Xe(t){const e=B.reduce((l,o)=>{const n=o.id.match(/^m(\d+)$/);return n?Math.max(l,parseInt(n[1],10)):l},0),a=`m${String(e+1).padStart(3,"0")}`,i={...t,id:a};return B.push(i),ie(),i}function ke(t,e){const a=B.findIndex(i=>i.id===t);if(a!==-1)return B[a]={...B[a],...e},ie(),B[a]}function et(t){const e=B.findIndex(a=>a.id===t);return e===-1?!1:(B.splice(e,1),ie(),!0)}function tt(t){const e=We(t);if(e)return ke(t,{available:!e.available})}function at(t,e,a){let i=t;i.classList.contains("cart-panel")||i.classList.add("cart-panel"),i.classList.contains("glass-panel")||i.classList.add("glass-panel");function l(){return e.reduce((r,s)=>r+s.subtotal,0)}function o(){return e.reduce((r,s)=>r+s.quantity,0)}function n(r){const s=l(),c=o(),d=r.length>0;i.innerHTML=`
      <div class="cart-header">
        <div class="cart-header-left">
          <span class="cart-icon">🛒</span>
          <h2 class="cart-title">Keranjang Belanja</h2>
        </div>
        <span class="cart-item-count">${c} item</span>
      </div>

      <div class="cart-items-scroll">
        ${r.length===0?`
            <div class="cart-empty">
              <span class="cart-empty-icon">🛒</span>
              <p class="cart-empty-text">Keranjang kosong</p>
              <p class="cart-empty-hint">Pilih menu dari daftar untuk memulai pesanan</p>
            </div>
          `:r.map(y=>`
            <div class="cart-item glass-card" data-id="${y.menuItem.id}">
              <div class="cart-item-info">
                <div class="cart-item-name">${y.menuItem.name}</div>
                <div class="cart-item-price">Rp ${y.menuItem.price.toLocaleString("id-ID")}</div>
              </div>
              <div class="cart-item-controls">
                <button class="cart-btn cart-btn-decrease glass-btn" data-id="${y.menuItem.id}">−</button>
                <span class="cart-item-qty">${y.quantity}</span>
                <button class="cart-btn cart-btn-increase glass-btn" data-id="${y.menuItem.id}">+</button>
                <button class="cart-btn cart-btn-remove glass-btn" data-id="${y.menuItem.id}">Hapus</button>
              </div>
              <div class="cart-item-subtotal">Rp ${y.subtotal.toLocaleString("id-ID")}</div>
            </div>
          `).join("")}
      </div>

      <div class="cart-footer">
        <div class="cart-summary">
          <div class="cart-total-row">
            <span class="cart-total-label">Total</span>
            <span class="cart-total-value">Rp ${s.toLocaleString("id-ID")}</span>
          </div>
        </div>
        <div class="cart-actions">
          <button class="cart-btn-clear glass-btn" ${d?"":"disabled"}>Clear</button>
          <button class="cart-btn-cancel glass-btn" ${d?"":"disabled"}>Cancel</button>
          <button class="cart-btn-checkout glass-btn btn-primary" ${d?"":"disabled"}>
            ${d?"Pay":"Keranjang Kosong"}
          </button>
        </div>
      </div>
    `,i.querySelectorAll(".cart-btn-increase").forEach(y=>{y.addEventListener("click",()=>{const g=y.getAttribute("data-id"),h=r.find(v=>v.menuItem.id===g);h&&a.onIncrease(h)})}),i.querySelectorAll(".cart-btn-decrease").forEach(y=>{y.addEventListener("click",()=>{const g=y.getAttribute("data-id"),h=r.find(v=>v.menuItem.id===g);h&&a.onDecrease(h)})}),i.querySelectorAll(".cart-btn-remove").forEach(y=>{y.addEventListener("click",()=>{const g=y.getAttribute("data-id"),h=r.find(v=>v.menuItem.id===g);h&&a.onRemove(h)})}),i.querySelector(".cart-btn-clear").addEventListener("click",()=>{d&&a.onClear()}),i.querySelector(".cart-btn-cancel").addEventListener("click",()=>{d&&a.onCancel()}),i.querySelector(".cart-btn-checkout").addEventListener("click",()=>{d&&a.onCheckout()})}return n(e),{render:r=>{e.length=0,e.push(...r),n(e)},getTotal:l,getItemCount:o}}function oe(t){const e=document.createElement("div");e.className="invoice-container glass-panel",t.appendChild(e);function a(s){return`Rp ${s.toLocaleString("id-ID")}`}function i(s){return new Date(s).toLocaleString("id-ID",{timeZone:"Asia/Jakarta",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:!1})}function l(s){return{"dine-in":"Makan di Tempat",takeaway:"Bawa Pulang",online:"Pesanan Online (Manual)"}[s]||s}function o(s){return{cash:"Tunai",qris:"QRIS",transfer:"Transfer Bank"}[s]||s}function n(s){return{pending:"Menunggu Verifikasi",paid:"Lunas",verified:"Terverifikasi",failed:"Gagal"}[s]||s}function r(s){e.parentElement!==t&&t.appendChild(e);const c=l(s.orderType),d=o(s.paymentMethod),u=n(s.paymentStatus),k=i(s.createdAt);e.innerHTML=`
      <div class="invoice-header">
        <div class="invoice-brand">
          <div class="invoice-brand-name">Pecel Lele<span class="invoice-brand-accent">Arshaka</span></div>
          <div class="invoice-brand-sub">Aplikasi Kasir Premium</div>
        </div>
        <div class="invoice-meta">
          <div class="invoice-meta-item">
            <span class="invoice-meta-label">Nomor Invoice</span>
            <span class="invoice-meta-value invoice-invoice-number">${s.invoiceNumber}</span>
          </div>
          <div class="invoice-meta-item">
            <span class="invoice-meta-label">Tanggal & Waktu</span>
            <span class="invoice-meta-value">${k}</span>
          </div>
          <div class="invoice-meta-item">
            <span class="invoice-meta-label">Jenis Pesanan</span>
            <span class="invoice-meta-value">${c}</span>
          </div>
        </div>
      </div>

      <div class="invoice-body">
        <table class="invoice-table">
          <thead>
            <tr>
              <th class="invoice-th-item">Item</th>
              <th class="invoice-th-qty">Qty</th>
              <th class="invoice-th-price">Harga Satuan</th>
              <th class="invoice-th-subtotal">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${s.items.map(g=>`
              <tr>
                <td class="invoice-td-item">${g.menuItemName}</td>
                <td class="invoice-td-qty">${g.quantity}</td>
                <td class="invoice-td-price">${a(g.price)}</td>
                <td class="invoice-td-subtotal">${a(g.subtotal)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>

        <div class="invoice-totals">
          <div class="invoice-total-row">
            <span class="invoice-total-label">Subtotal</span>
            <span class="invoice-total-value">${a(s.subtotal)}</span>
          </div>
          ${s.paymentMethod==="cash"?`
          <div class="invoice-total-row">
            <span class="invoice-total-label">Tunai Diterima</span>
            <span class="invoice-total-value">${a(s.cashReceived||0)}</span>
          </div>
          <div class="invoice-total-row">
            <span class="invoice-total-label">Kembalian</span>
            <span class="invoice-total-value">${a(s.change||0)}</span>
          </div>
          `:""}
          <div class="invoice-total-row invoice-total-row-grand">
            <span class="invoice-total-label">Total Pembayaran</span>
            <span class="invoice-total-value">${a(s.total)}</span>
          </div>
        </div>

        <div class="invoice-payment-info">
          <div class="invoice-payment-item">
            <span class="invoice-payment-label">Metode Pembayaran</span>
            <span class="invoice-payment-value">${d}</span>
          </div>
          <div class="invoice-payment-item">
            <span class="invoice-payment-label">Status Pembayaran</span>
            <span class="invoice-payment-value invoice-payment-status">${u}</span>
          </div>
        </div>
      </div>

      <div class="invoice-footer">
        <p class="invoice-footer-text">Terima kasih telah berkunjung ke Pecel Lele Arshaka</p>
        <p class="invoice-footer-note">Invoice ini dibuat secara lokal dan belum tersinkronkan ke database pusat.</p>
      </div>

      <div class="invoice-actions">
        <button class="invoice-btn-print" id="invoice-btn-print">Cetak Struk</button>
        <button class="invoice-btn-close" id="invoice-btn-close">Tutup</button>
      </div>
    `;const S=e.querySelector("#invoice-btn-print"),y=e.querySelector("#invoice-btn-close");S.addEventListener("click",()=>{window.print()}),y.addEventListener("click",()=>{e.innerHTML=""})}return{render:r}}function st(){const t=document.createElement("div");t.className="page-container kasir-page";let e=[],a="dine-in",i=!1,l="order",o="cash",n;t.innerHTML=`
    <div class="page-header" style="margin-bottom: var(--space-3);">
      <h1 class="page-title" style="font-size: var(--font-size-xl); margin-bottom: var(--space-1);">Kasir</h1>
      <p class="page-subtitle" style="font-size: var(--font-size-xs);">Proses transaksi pelanggan Pecel Lele Arshaka</p>
    </div>

    <div class="kasir-warning" style="padding: var(--space-2) var(--space-3); margin-bottom: var(--space-3); font-size: var(--font-size-xs);">
      <span class="kasir-warning-icon">⚠️</span>
      <span class="kasir-warning-text">
        Menu dan harga diambil dari halaman <strong>Menu</strong>. Pastikan sudah benar sebelum bertransaksi.
      </span>
    </div>

    <div class="kasir-layout">
      <!-- Area Menu (kiri) -->
      <div class="kasir-menu-section">
        <div class="kasir-menu-header">
          <h2 class="kasir-menu-title">Daftar Menu</h2>
        </div>

        <!-- Pencarian -->
        <div class="kasir-search-bar">
          <input
            type="text"
            id="kasir-search-input"
            class="kasir-search-input glass-input"
            placeholder="Cari menu..."
            autocomplete="off"
          />
        </div>

        <!-- Kategori horizontal -->
        <div class="kasir-category-bar">
          <div class="kasir-category-scroll">
            <!-- Kategori diisi oleh JavaScript -->
          </div>
        </div>

        <!-- Daftar menu dengan scroll -->
        <div class="kasir-menu-grid-scroll">
          <div class="kasir-menu-grid" id="kasir-menu-grid"></div>
        </div>
      </div>

      <!-- Panel Keranjang (kanan) -->
      <div class="kasir-cart-section">
        <div class="kasir-cart-panel glass-panel" id="kasir-cart-container"></div>
      </div>
    </div>

    <!-- Mobile Cart Bar -->
    <div class="kasir-mobile-cart-bar" id="kasir-mobile-cart-bar">
      <div class="kasir-mobile-cart-info">
        <span class="kasir-mobile-cart-count" id="kasir-mobile-cart-count">0 item</span>
        <span class="kasir-mobile-cart-total" id="kasir-mobile-cart-total">Rp 0</span>
      </div>
      <button class="kasir-mobile-cart-btn" id="kasir-mobile-cart-btn">Lihat Keranjang</button>
    </div>

    <!-- Mobile Cart Drawer -->
    <div class="kasir-mobile-cart-drawer" id="kasir-mobile-cart-drawer">
      <div class="kasir-mobile-cart-overlay" id="kasir-mobile-cart-overlay"></div>
      <div class="kasir-mobile-cart-sheet">
        <div class="kasir-mobile-cart-sheet-header">
          <h3>Keranjang</h3>
          <button class="kasir-mobile-cart-close" id="kasir-mobile-cart-close">×</button>
        </div>
        <div class="kasir-mobile-cart-sheet-body" id="kasir-mobile-cart-sheet-body"></div>
      </div>
    </div>

    <!-- Overlay checkout -->
    <div class="kasir-checkout-overlay" id="kasir-checkout-overlay" style="display: none;">
      <div class="kasir-checkout-dialog glass-modal" id="kasir-checkout-dialog"></div>
    </div>

    <!-- Container invoice -->
    <div class="kasir-invoice-container" id="kasir-invoice-container" style="display: none;"></div>
  `;const r=t.querySelector("#kasir-menu-grid"),s=t.querySelector("#kasir-cart-container"),c=t.querySelector("#kasir-checkout-overlay"),d=t.querySelector("#kasir-checkout-dialog"),u=t.querySelector("#kasir-invoice-container"),k=t.querySelector("#kasir-search-input"),S=t.querySelector(".kasir-category-scroll"),y=t.querySelector("#kasir-mobile-cart-bar"),g=t.querySelector("#kasir-mobile-cart-count"),h=t.querySelector("#kasir-mobile-cart-total"),v=t.querySelector("#kasir-mobile-cart-btn"),m=t.querySelector("#kasir-mobile-cart-drawer"),L=t.querySelector("#kasir-mobile-cart-overlay"),x=t.querySelector("#kasir-mobile-cart-close"),M=t.querySelector("#kasir-mobile-cart-sheet-body");function A(){const f=e.reduce((b,$)=>b+$.subtotal,0),p=e.reduce((b,$)=>b+$.quantity,0);g&&(g.textContent=`${p} item`),h&&(h.textContent=`Rp ${f.toLocaleString("id-ID")}`),y&&(y.style.display=e.length>0?"flex":"none")}function E(){if(!M)return;const f=e.reduce((w,C)=>w+C.subtotal,0),p=e.length>0;M.innerHTML=`
      <div class="cart-items-scroll">
        ${e.length===0?'<div class="cart-empty"><span class="cart-empty-icon">🛒</span><p class="cart-empty-text">Keranjang kosong</p></div>':e.map(w=>`
            <div class="cart-item glass-card">
              <div class="cart-item-info">
                <div class="cart-item-name">${w.menuItem.name}</div>
                <div class="cart-item-price">Rp ${w.menuItem.price.toLocaleString("id-ID")}</div>
              </div>
              <div class="cart-item-controls">
                <button class="cart-btn cart-btn-decrease glass-btn" data-id="${w.menuItem.id}">−</button>
                <span class="cart-item-qty">${w.quantity}</span>
                <button class="cart-btn cart-btn-increase glass-btn" data-id="${w.menuItem.id}">+</button>
                <button class="cart-btn cart-btn-remove glass-btn" data-id="${w.menuItem.id}">Hapus</button>
              </div>
              <div class="cart-item-subtotal">Rp ${w.subtotal.toLocaleString("id-ID")}</div>
            </div>
          `).join("")}
      </div>
      <div class="cart-footer">
        <div class="cart-summary">
          <div class="cart-total-row">
            <span class="cart-total-label">Total</span>
            <span class="cart-total-value">Rp ${f.toLocaleString("id-ID")}</span>
          </div>
        </div>
        <div class="cart-actions">
          <button class="cart-btn-clear glass-btn" id="m-clear" ${p?"":"disabled"}>Clear</button>
          <button class="cart-btn-cancel glass-btn" id="m-cancel" ${p?"":"disabled"}>Cancel</button>
          <button class="cart-btn-checkout glass-btn btn-primary" id="m-checkout" ${p?"":"disabled"}>${p?"Pay":"Keranjang Kosong"}</button>
        </div>
      </div>
    `,M.querySelectorAll(".cart-btn-increase").forEach(w=>{w.addEventListener("click",()=>{const C=w.getAttribute("data-id"),T=e.find(H=>H.menuItem.id===C);T&&(T.quantity+=1,T.subtotal=T.menuItem.price*T.quantity,q.render(e),A(),E())})}),M.querySelectorAll(".cart-btn-decrease").forEach(w=>{w.addEventListener("click",()=>{const C=w.getAttribute("data-id"),T=e.find(H=>H.menuItem.id===C);T&&(T.quantity-=1,T.quantity<=0?e=e.filter(H=>H.menuItem.id!==T.menuItem.id):T.subtotal=T.menuItem.price*T.quantity,q.render(e),A(),E())})}),M.querySelectorAll(".cart-btn-remove").forEach(w=>{w.addEventListener("click",()=>{const C=w.getAttribute("data-id");e=e.filter(T=>T.menuItem.id!==C),q.render(e),A(),E()})});const b=M.querySelector("#m-clear");b==null||b.addEventListener("click",()=>{p&&(e=[],q.render(e),A(),E())});const $=M.querySelector("#m-cancel");$==null||$.addEventListener("click",()=>{p&&(e=[],q.render(e),A(),E())});const R=M.querySelector("#m-checkout");R==null||R.addEventListener("click",()=>{p&&(m.classList.remove("open"),le())})}const q=at(s,e,{onIncrease:f=>{const p=e.find(b=>b.menuItem.id===f.menuItem.id);p&&(p.quantity+=1,p.subtotal=p.menuItem.price*p.quantity),q.render(e),A(),m&&m.classList.contains("open")&&E()},onDecrease:f=>{const p=e.find(b=>b.menuItem.id===f.menuItem.id);p&&(p.quantity-=1,p.quantity<=0?e=e.filter(b=>b.menuItem.id!==f.menuItem.id):p.subtotal=p.menuItem.price*p.quantity),q.render(e),A(),m&&m.classList.contains("open")&&E()},onRemove:f=>{e=e.filter(p=>p.menuItem.id!==f.menuItem.id),q.render(e),A(),m&&m.classList.contains("open")&&E()},onClear:()=>{e=[],q.render(e),A(),m&&m.classList.contains("open")&&E()},onCancel:()=>{e=[],q.render(e),A(),m&&m.classList.contains("open")&&E()},onCheckout:()=>{m&&m.classList.remove("open"),le()}}),W=oe(u);let Z="all";const xe=V(),we=[...new Set(xe.map(f=>f.category))];function Te(){const f=[{id:"all",label:"Semua"},...we.map(p=>({id:p,label:p}))];S.innerHTML=f.map(p=>`
      <button
        class="kasir-category-btn ${p.id===Z?"active":""}"
        data-category="${p.id}"
      >
        ${p.label}
      </button>
    `).join(""),S.querySelectorAll(".kasir-category-btn").forEach(p=>{p.addEventListener("click",()=>{const b=p,$=b.getAttribute("data-category");$&&(Z=$,S.querySelectorAll(".kasir-category-btn").forEach(R=>{R.classList.toggle("active",R===b)}),te())})})}function te(){let f=Ze();Z!=="all"&&(f=f.filter(b=>b.category===Z));const p=k.value.toLowerCase().trim();p&&(f=f.filter(b=>b.name.toLowerCase().includes(p))),r.innerHTML=f.map(b=>`
      <div class="kasir-menu-card glass-card" data-id="${b.id}">
        <div class="kasir-menu-card-icon">🍗</div>
        <div class="kasir-menu-card-name">${b.name}</div>
        <div class="kasir-menu-card-category">${b.category}</div>
        <div class="kasir-menu-card-price">Rp ${b.price.toLocaleString("id-ID")}</div>
        <button class="kasir-menu-card-add" data-id="${b.id}">Tambah</button>
      </div>
    `).join(""),r.querySelectorAll(".kasir-menu-card-add").forEach(b=>{b.addEventListener("click",$=>{const w=$.target.getAttribute("data-id"),C=V().find(T=>T.id===w);C&&Le(C)})})}function Le(f){const p=e.find(b=>b.menuItem.id===f.id);p?(p.quantity+=1,p.subtotal=p.menuItem.price*p.quantity):e.push({menuItem:f,quantity:1,subtotal:f.price}),q.render(e),A()}function le(){e.length!==0&&(i=!0,l="order",o="cash",n=void 0,c.style.display="flex",U())}function U(){l==="order"?$e():ce()}function $e(){const f=e.reduce((w,C)=>w+C.subtotal,0),p=f;d.innerHTML=`
      <div class="checkout-step-header">
        <button class="checkout-step-back" id="checkout-step-back">← Kembali</button>
        <h2 class="checkout-step-title">Konfirmasi Pesanan</h2>
      </div>

      <div class="checkout-step-body">
        <div class="checkout-items-scroll">
          <div class="checkout-section">
            <h3 class="checkout-section-title">Item Pesanan</h3>
            <div class="checkout-items">
              ${e.map(w=>`
                <div class="checkout-item">
                  <span class="checkout-item-name">${w.menuItem.name}</span>
                  <span class="checkout-item-qty">×${w.quantity}</span>
                  <span class="checkout-item-price">Rp ${w.subtotal.toLocaleString("id-ID")}</span>
                </div>
              `).join("")}
            </div>
          </div>
          <div class="checkout-divider"></div>
          <div class="checkout-row">
            <span class="checkout-row-label">Subtotal</span>
            <span class="checkout-row-value">Rp ${f.toLocaleString("id-ID")}</span>
          </div>
          <div class="checkout-row total">
            <span class="checkout-row-label">Total Pembayaran</span>
            <span class="checkout-row-value">Rp ${p.toLocaleString("id-ID")}</span>
          </div>
        </div>

        <div class="checkout-section">
          <h3 class="checkout-section-title">Jenis Pesanan</h3>
          <div class="order-type-options">
            <label class="order-type-option ${a==="dine-in"?"selected":""}">
              <input type="radio" name="orderType" value="dine-in" ${a==="dine-in"?"checked":""}>
              <span class="order-type-option-label">Makan di Sini</span>
            </label>
            <label class="order-type-option ${a==="takeaway"?"selected":""}">
              <input type="radio" name="orderType" value="takeaway" ${a==="takeaway"?"checked":""}>
              <span class="order-type-option-label">Take Away</span>
            </label>
          </div>
        </div>
      </div>

      <div class="checkout-step-footer">
        <button class="checkout-btn-cancel glass-btn" id="checkout-step-cancel">Cancel</button>
        <button class="checkout-btn-pay glass-btn btn-primary" id="checkout-step-pay">Pay</button>
      </div>
    `,d.querySelector("#checkout-step-back").addEventListener("click",()=>{i=!1,c.style.display="none"}),d.querySelector("#checkout-step-cancel").addEventListener("click",()=>{i=!1,c.style.display="none"}),d.querySelector("#checkout-step-pay").addEventListener("click",()=>{l="payment",U()}),d.querySelectorAll('input[name="orderType"]').forEach(w=>{w.addEventListener("change",C=>{a=C.target.value})})}function ce(){const p=e.reduce((N,O)=>N+O.subtotal,0),b=o==="cash",$=b&&n!==void 0&&n>=p,R=b&&n!==void 0?n-p:0;d.innerHTML=`
      <div class="checkout-step-header">
        <button class="checkout-step-back" id="checkout-step-back">← Kembali</button>
        <h2 class="checkout-step-title">Pembayaran</h2>
      </div>

      <div class="checkout-step-body">
        <div class="checkout-items-scroll">
          <div class="checkout-section">
            <h3 class="checkout-section-title">Ringkasan</h3>
            <div class="checkout-row">
              <span class="checkout-row-label">Total Pembayaran</span>
              <span class="checkout-row-value">Rp ${p.toLocaleString("id-ID")}</span>
            </div>
            <div class="checkout-row">
              <span class="checkout-row-label">Jenis Pesanan</span>
              <span class="checkout-row-value">${a==="dine-in"?"Makan di Sini":"Take Away"}</span>
            </div>
          </div>

          <div class="checkout-section">
            <h3 class="checkout-section-title">Metode Pembayaran</h3>
            <div class="payment-method-options">
              <label class="payment-option ${o==="cash"?"selected":""}">
                <input type="radio" name="paymentMethod" value="cash" ${o==="cash"?"checked":""}>
                <span class="payment-option-label">Tunai</span>
              </label>
              <label class="payment-option ${o==="qris"?"selected":""}">
                <input type="radio" name="paymentMethod" value="qris" ${o==="qris"?"checked":""}>
                <span class="payment-option-label">QRIS</span>
              </label>
              <label class="payment-option ${o==="transfer"?"selected":""}">
                <input type="radio" name="paymentMethod" value="transfer" ${o==="transfer"?"checked":""}>
                <span class="payment-option-label">Transfer Bank</span>
              </label>
            </div>
          </div>

          ${b?`
            <div class="checkout-section">
              <h3 class="checkout-section-title">Pembayaran Tunai</h3>
              <div class="cash-input-section">
                <label class="cash-input-label">Jumlah Uang Diterima</label>
                <input
                  type="number"
                  class="cash-input glass-input"
                  id="cash-received"
                  placeholder="0"
                  min="0"
                  step="1000"
                  value="${n||""}"
                />
                <div class="cash-hint">Total: Rp ${p.toLocaleString("id-ID")}</div>
                <div id="cash-feedback">
                  ${n!==void 0&&n<p?'<div class="cash-error">Uang diterima kurang dari total pembayaran</div>':""}
                  ${n!==void 0&&n>=p?`<div class="cash-change">Kembalian: Rp ${R.toLocaleString("id-ID")}</div>`:""}
                </div>
              </div>
            </div>
          `:`
            <div class="checkout-section">
              <div class="payment-status-info">
                <span class="payment-status-badge status-pending">Menunggu Verifikasi</span>
                <p class="payment-status-text">Pembayaran melalui ${o==="qris"?"QRIS":"Transfer Bank"} akan diverifikasi secara manual.</p>
              </div>
            </div>
          `}
        </div>
      </div>

      <div class="checkout-step-footer">
        <button class="checkout-btn-cancel glass-btn" id="checkout-step-cancel">Cancel</button>
        <button
          class="checkout-btn-save glass-btn btn-primary"
          id="checkout-step-save"
          ${!b||$?"":"disabled"}
        >
          Konfirmasi Pembayaran
        </button>
      </div>
    `,d.querySelector("#checkout-step-back").addEventListener("click",()=>{l="order",U()}),d.querySelector("#checkout-step-cancel").addEventListener("click",()=>{l="order",U()});const T=d.querySelector("#checkout-step-save");T.addEventListener("click",async()=>{T.disabled=!0,T.textContent="Menyimpan...";try{const N={items:e,orderType:a,paymentMethod:o};o==="cash"&&(N.cashReceived=n);const O=await z.saveTransaction(N);try{const{shiftService:_}=await Ye(async()=>{const{shiftService:Ee}=await Promise.resolve().then(()=>ht);return{shiftService:Ee}},void 0);_.addTransactionToShift(O)}catch{}c.style.display="none",i=!1,Ie(O),e=[],q.render(e),A(),m&&m.classList.contains("open")&&E()}catch(N){T.disabled=!1,T.textContent="Konfirmasi Pembayaran",alert(N instanceof Error?N.message:"Gagal menyimpan transaksi")}}),d.querySelectorAll('input[name="paymentMethod"]').forEach(N=>{N.addEventListener("change",O=>{o=O.target.value,n=void 0,ce()})});const H=d.querySelector("#cash-received");H&&H.addEventListener("input",N=>{const O=N.target;n=O.value?parseInt(O.value,10):void 0;const _=d.querySelector("#cash-feedback");_&&(n!==void 0&&n<p?_.innerHTML='<div class="cash-error">Uang diterima kurang dari total pembayaran</div>':n!==void 0&&n>=p?_.innerHTML=`<div class="cash-change">Kembalian: Rp ${(n-p).toLocaleString("id-ID")}</div>`:_.innerHTML=""),T.disabled=!(n!==void 0&&n>=p)})}function Ie(f){u.innerHTML="",W.render(f),u.style.display="block",window.scrollTo({top:0,behavior:"smooth"})}function Ae(){u.style.display="none",u.innerHTML=""}return k.addEventListener("input",()=>{te()}),v&&v.addEventListener("click",()=>{m&&(m.classList.add("open"),E())}),L&&L.addEventListener("click",()=>{m&&m.classList.remove("open")}),x&&x.addEventListener("click",()=>{m&&m.classList.remove("open")}),A(),t.querySelectorAll(".kasir-order-type-btn").forEach(f=>{f.addEventListener("click",()=>{const p=f,b=p.getAttribute("data-type");(b==="dine-in"||b==="takeaway"||b==="online")&&(a=b,t.querySelectorAll(".kasir-order-type-btn").forEach($=>{$.classList.toggle("active",$===p)}))})}),c.addEventListener("click",f=>{f.target===c&&(l==="order"?(c.style.display="none",i=!1):l==="payment"&&(l="order",U()))}),u.addEventListener("click",f=>{f.target===u&&Ae()}),Te(),te(),t}function nt(){const t=document.createElement("div");t.className="page-container riwayat-page",t.innerHTML=`
    <div class="page-header">
      <h1 class="page-title">Riwayat Transaksi</h1>
      <p class="page-subtitle">Lihat transaksi yang tersimpan secara lokal</p>
    </div>

    <div class="riwayat-controls">
      <div class="riwayat-search">
        <input type="text" id="riwayat-search" placeholder="Cari nomor invoice atau nama menu..." class="riwayat-search-input">
      </div>
      <div class="riwayat-date-filter">
        <label class="riwayat-date-label">Tanggal:</label>
        <input type="date" id="riwayat-date" class="riwayat-date-input">
      </div>
      <button class="riwayat-refresh-btn" id="riwayat-refresh">Muat Ulang</button>
    </div>

    <div class="riwayat-empty" id="riwayat-empty" style="display: none;">
      <span class="riwayat-empty-icon">📭</span>
      <h2 class="riwayat-empty-title">Belum Ada Transaksi</h2>
      <p class="riwayat-empty-text">Belum ada transaksi yang tersimpan. Mulai transaksi baru dari halaman Kasir.</p>
    </div>

    <div class="riwayat-list-container" id="riwayat-list-container">
      <!-- Transaksi akan ditampilkan di sini -->
    </div>

    <div class="riwayat-detail-container" id="riwayat-detail-container" style="display: none;">
      <!-- Detail transaksi akan ditampilkan di sini -->
    </div>
  `;const e=t.querySelector("#riwayat-search"),a=t.querySelector("#riwayat-date"),i=t.querySelector("#riwayat-refresh"),l=t.querySelector("#riwayat-empty"),o=t.querySelector("#riwayat-list-container"),n=t.querySelector("#riwayat-detail-container"),r=oe(n);let s=[];function c(v){return`Rp ${v.toLocaleString("id-ID")}`}function d(v){return new Date(v).toLocaleString("id-ID",{timeZone:"Asia/Jakarta",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:!1})}function u(v){return{pending:"Menunggu Verifikasi",paid:"Lunas",verified:"Terverifikasi",failed:"Gagal"}[v]||v}async function k(){try{s=await z.getAllTransactions(),S()}catch(v){o.innerHTML=`
        <div class="riwayat-error">
          <span class="riwayat-error-icon">⚠️</span>
          <h2 class="riwayat-error-title">Gagal Memuat Transaksi</h2>
          <p class="riwayat-error-text">${v instanceof Error?v.message:"Terjadi kesalahan"}</p>
        </div>
      `}}function S(){let v=[...s];const m=e.value.toLowerCase().trim();m&&(v=v.filter(x=>x.invoiceNumber.toLowerCase().includes(m)||x.items.some(M=>M.menuItemName.toLowerCase().includes(m))));const L=a.value.trim();L&&(v=v.filter(x=>Y(x.createdAt)===L)),v.length===0?(l.style.display="block",o.innerHTML=""):(l.style.display="none",o.innerHTML=v.map(x=>`
        <div class="riwayat-item" data-id="${x.id}">
          <div class="riwayat-item-header">
            <span class="riwayat-item-invoice">${x.invoiceNumber}</span>
            <span class="riwayat-item-date">${d(x.createdAt)}</span>
          </div>
          <div class="riwayat-item-info">
            <span class="riwayat-item-payment">${y(x.paymentMethod)}</span>
            <span class="riwayat-item-status status-${x.paymentStatus}">${u(x.paymentStatus)}</span>
          </div>
          <div class="riwayat-item-total">
            <span class="riwayat-item-total-label">Total</span>
            <span class="riwayat-item-total-value">${c(x.total)}</span>
          </div>
          <button class="riwayat-item-view" data-id="${x.id}">Lihat Detail</button>
        </div>
      `).join(""),o.querySelectorAll(".riwayat-item-view").forEach(x=>{x.addEventListener("click",M=>{const E=M.target.getAttribute("data-id");g(E)})}))}function y(v){return{cash:"Tunai",qris:"QRIS",transfer:"Transfer Bank"}[v]||v}async function g(v){try{const m=await z.getTransactionById(v);m&&(o.style.display="none",l.style.display="none",n.style.display="block",r.render(m))}catch{alert("Gagal memuat detail transaksi")}}function h(){n.style.display="none",n.innerHTML="",o.style.display="block",S()}return e.addEventListener("input",S),a.addEventListener("change",S),i.addEventListener("click",k),n.addEventListener("click",v=>{v.target===n&&h()}),k(),t}function rt(){const t=document.createElement("div");t.className="page-container";let e=V(),a=null;function i(){e=V();const l=[...new Set(e.map(r=>r.category))];t.innerHTML=`
      <div class="page-header">
        <h1 class="page-title">Menu</h1>
        <p class="page-subtitle">Kelola daftar menu restoran</p>
      </div>

      <div class="card" style="margin-bottom: var(--space-4);">
        <div class="card-header">
          <h2 class="card-title">${a?"Edit Menu":"Tambah Menu Baru"}</h2>
        </div>
        <form id="menu-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:var(--space-3);">
          <div class="form-group">
            <label class="form-label">Nama Menu</label>
            <input type="text" id="menu-name" class="form-input" required />
          </div>
          <div class="form-group">
            <label class="form-label">Kategori</label>
            <input type="text" id="menu-category" class="form-input" list="category-list" required />
            <datalist id="category-list">
              ${l.map(r=>`<option value="${r}">`).join("")}
            </datalist>
          </div>
          <div class="form-group">
            <label class="form-label">Harga (Rp)</label>
            <input type="number" id="menu-price" class="form-input" min="0" required />
          </div>
          <div class="form-group">
            <label class="form-label">Status</label>
            <select id="menu-available" class="form-select">
              <option value="true">Tersedia</option>
              <option value="false">Habis</option>
            </select>
          </div>
          <div style="grid-column:1/-1;display:flex;gap:var(--space-2);">
            <button type="submit" class="btn btn-primary">${a?"Simpan Perubahan":"Tambah Menu"}</button>
            ${a?'<button type="button" class="btn btn-secondary" id="cancel-edit">Batal</button>':""}
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Daftar Menu</h2>
        </div>
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:var(--color-bg-surface);">
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Nama</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Kategori</th>
                <th style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Harga</th>
                <th style="text-align:center;padding:var(--space-2);border:1px solid var(--color-border);">Status</th>
                <th style="text-align:center;padding:var(--space-2);border:1px solid var(--color-border);">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${e.map(r=>`
                <tr>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${r.name}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${r.category}</td>
                  <td style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Rp ${r.price.toLocaleString("id-ID")}</td>
                  <td style="text-align:center;padding:var(--space-2);border:1px solid var(--color-border);">${r.available?"Tersedia":"Habis"}</td>
                  <td style="text-align:center;padding:var(--space-2);border:1px solid var(--color-border);display:flex;gap:var(--space-1);justify-content:center;flex-wrap:wrap;">
                    <button class="btn btn-sm btn-secondary" data-action="edit" data-id="${r.id}">Edit</button>
                    <button class="btn btn-sm btn-secondary" data-action="toggle" data-id="${r.id}">${r.available?"Nonaktifkan":"Aktifkan"}</button>
                    <button class="btn btn-sm btn-secondary" data-action="delete" data-id="${r.id}">Hapus</button>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;const o=t.querySelector("#menu-form");o.onsubmit=r=>{r.preventDefault();const s=t.querySelector("#menu-name").value.trim(),c=t.querySelector("#menu-category").value.trim(),d=parseFloat(t.querySelector("#menu-price").value),u=t.querySelector("#menu-available").value==="true";if(!s||!c||isNaN(d)||d<0){alert("Data tidak valid");return}a?(ke(a,{name:s,category:c,price:d,available:u}),a=null):Xe({name:s,category:c,price:d,available:u}),o.reset(),i()};const n=t.querySelector("#cancel-edit");n&&n.addEventListener("click",()=>{a=null,o.reset(),i()}),t.querySelectorAll("button[data-action]").forEach(r=>{r.addEventListener("click",()=>{const s=r.getAttribute("data-action"),c=r.getAttribute("data-id");if(s==="edit"){const d=e.find(u=>u.id===c);d&&(a=c,i(),t.querySelector("#menu-name").value=d.name,t.querySelector("#menu-category").value=d.category,t.querySelector("#menu-price").value=d.price.toString(),t.querySelector("#menu-available").value=d.available?"true":"false",t.querySelector("#menu-name").focus())}else s==="toggle"?(tt(c),i()):s==="delete"&&confirm("Hapus menu ini?")&&(et(c),i())})})}return i(),t}const pe="arskaka_stock",ve="arskaka_stock_log";class it{getStock(){try{const e=localStorage.getItem(pe);return e?JSON.parse(e):[]}catch{return[]}}saveStock(e){try{localStorage.setItem(pe,JSON.stringify(e))}catch{}}getStockLogs(){try{const e=localStorage.getItem(ve);return e?JSON.parse(e):[]}catch{return[]}}saveStockLogs(e){try{localStorage.setItem(ve,JSON.stringify(e))}catch{}}adjustStock(e,a,i,l,o,n){const r=this.getStock(),s=r.findIndex(d=>d.menuId===e);s>=0?(l==="in"?r[s].quantity+=i:l==="out"?r[s].quantity=Math.max(0,r[s].quantity-i):r[s].quantity=i,r[s].lastUpdated=new Date().toISOString()):r.push({menuId:e,menuName:a,quantity:l==="out"?Math.max(0,i):i,lastUpdated:new Date().toISOString()}),this.saveStock(r);const c=this.getStockLogs();c.unshift({id:`LOG-${Date.now()}-${Math.random().toString(36).substr(2,9)}`,menuId:e,menuName:a,type:l,quantity:i,reason:o,user:n,createdAt:new Date().toISOString()}),this.saveStockLogs(c)}}const F=new it;function ot(){const t=document.createElement("div");t.className="page-container";let e=F.getStock(),a=F.getStockLogs();const i=V();function l(){try{const n=localStorage.getItem("arskaka_session");return n?JSON.parse(n).user:"Admin"}catch{return"Admin"}}function o(){e=F.getStock(),a=F.getStockLogs(),t.innerHTML=`
      <div class="page-header">
        <h1 class="page-title">Stok</h1>
        <p class="page-subtitle">Kelola stok menu</p>
      </div>

      <div class="card" style="margin-bottom: var(--space-4);">
        <div class="card-header">
          <h2 class="card-title">Penyesuaian Stok</h2>
        </div>
        <form id="stock-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:var(--space-3);">
          <div class="form-group">
            <label class="form-label">Menu</label>
            <select id="stock-menu" class="form-select" required>
              <option value="">Pilih Menu</option>
              ${i.map(r=>`<option value="${r.id}|${r.name}">${r.name}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Tipe</label>
            <select id="stock-type" class="form-select">
              <option value="in">Tambah Stok</option>
              <option value="out">Kurangi Stok</option>
              <option value="adjustment">Atur Stok</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Jumlah</label>
            <input type="number" id="stock-qty" class="form-input" min="0" required />
          </div>
          <div class="form-group">
            <label class="form-label">Alasan</label>
            <input type="text" id="stock-reason" class="form-input" required />
          </div>
          <div style="grid-column:1/-1;">
            <button type="submit" class="btn btn-primary">Simpan</button>
          </div>
        </form>
      </div>

      <div class="card" style="margin-bottom: var(--space-4);">
        <div class="card-header">
          <h2 class="card-title">Daftar Stok</h2>
        </div>
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:var(--color-bg-surface);">
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Menu</th>
                <th style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Jumlah</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Terakhir Update</th>
              </tr>
            </thead>
            <tbody>
              ${e.length===0?'<tr><td colspan="3" style="padding:var(--space-4);text-align:center;">Belum ada data stok</td></tr>':e.map(r=>`
                <tr>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${r.menuName}</td>
                  <td style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">${r.quantity}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${new Date(r.lastUpdated).toLocaleString("id-ID")}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Riwayat Perubahan Stok</h2>
        </div>
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:var(--color-bg-surface);">
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Waktu</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Menu</th>
                <th style="text-align:center;padding:var(--space-2);border:1px solid var(--color-border);">Tipe</th>
                <th style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Jumlah</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Alasan</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Pengguna</th>
              </tr>
            </thead>
            <tbody>
              ${a.length===0?'<tr><td colspan="6" style="padding:var(--space-4);text-align:center;">Belum ada riwayat</td></tr>':a.slice(0,50).map(r=>`
                <tr>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${new Date(r.createdAt).toLocaleString("id-ID")}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${r.menuName}</td>
                  <td style="text-align:center;padding:var(--space-2);border:1px solid var(--color-border);">${r.type==="in"?"Tambah":r.type==="out"?"Kurangi":"Atur"}</td>
                  <td style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">${r.quantity}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${r.reason}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${r.user}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;const n=t.querySelector("#stock-form");n.onsubmit=r=>{r.preventDefault();const s=t.querySelector("#stock-menu").value,c=t.querySelector("#stock-type").value,d=parseFloat(t.querySelector("#stock-qty").value),u=t.querySelector("#stock-reason").value.trim();if(!s||isNaN(d)||d<0||!u){alert("Data tidak valid");return}const[k,S]=s.split("|");F.adjustStock(k,S,d,c,u,l()),n.reset(),o()}}return o(),t}const me="arskaka_expenses";class lt{getExpenses(){try{const e=localStorage.getItem(me);return e?JSON.parse(e):[]}catch{return[]}}saveExpenses(e){try{localStorage.setItem(me,JSON.stringify(e))}catch{}}addExpense(e){const a=this.getExpenses(),i={...e,id:`EXP-${Date.now()}-${Math.random().toString(36).substr(2,9)}`,createdAt:new Date().toISOString()};return a.unshift(i),this.saveExpenses(a),i}}const se=new lt;function ct(){const t=document.createElement("div");t.className="page-container";let e=se.getExpenses();function a(){try{const l=localStorage.getItem("arskaka_session");return l?JSON.parse(l).user:"Admin"}catch{return"Admin"}}function i(){e=se.getExpenses();const l=e.reduce((n,r)=>n+r.amount,0);t.innerHTML=`
      <div class="page-header">
        <h1 class="page-title">Pengeluaran</h1>
        <p class="page-subtitle">Catat pengeluaran operasional</p>
      </div>

      <div class="card" style="margin-bottom: var(--space-4);">
        <div class="card-header">
          <h2 class="card-title">Tambah Pengeluaran</h2>
        </div>
        <form id="expense-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:var(--space-3);">
          <div class="form-group">
            <label class="form-label">Tanggal</label>
            <input type="date" id="expense-date" class="form-input" value="${new Date().toISOString().split("T")[0]}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Kategori</label>
            <select id="expense-category" class="form-select" required>
              <option value="">Pilih Kategori</option>
              <option value="Bahan Baku">Bahan Baku</option>
              <option value="Bumbu">Bumbu</option>
              <option value="Gas">Gas</option>
              <option value="Listrik">Listrik</option>
              <option value="Air">Air</option>
              <option value="Gaji">Gaji</option>
              <option value="Transportasi">Transportasi</option>
              <option value="Perawatan">Perawatan</option>
              <option value="Lain-lain">Lain-lain</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Deskripsi</label>
            <input type="text" id="expense-desc" class="form-input" required />
          </div>
          <div class="form-group">
            <label class="form-label">Nominal (Rp)</label>
            <input type="number" id="expense-amount" class="form-input" min="0" required />
          </div>
          <div class="form-group">
            <label class="form-label">Metode Pembayaran</label>
            <select id="expense-method" class="form-select">
              <option value="cash">Tunai</option>
              <option value="transfer">Transfer</option>
              <option value="other">Lainnya</option>
            </select>
          </div>
          <div style="grid-column:1/-1;">
            <button type="submit" class="btn btn-primary">Simpan</button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Daftar Pengeluaran (Total: Rp ${l.toLocaleString("id-ID")})</h2>
        </div>
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:var(--color-bg-surface);">
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Tanggal</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Kategori</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Deskripsi</th>
                <th style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Nominal</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Metode</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">User</th>
              </tr>
            </thead>
            <tbody>
              ${e.length===0?'<tr><td colspan="6" style="padding:var(--space-4);text-align:center;">Belum ada pengeluaran</td></tr>':e.map(n=>`
                <tr>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${n.date}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${n.category}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${n.description}</td>
                  <td style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Rp ${n.amount.toLocaleString("id-ID")}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${n.paymentMethod||"-"}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${n.user}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;const o=t.querySelector("#expense-form");o.onsubmit=n=>{n.preventDefault();const r=t.querySelector("#expense-date").value,s=t.querySelector("#expense-category").value,c=t.querySelector("#expense-desc").value.trim(),d=parseFloat(t.querySelector("#expense-amount").value),u=t.querySelector("#expense-method").value;if(!r||!s||!c||isNaN(d)||d<=0){alert("Data tidak valid");return}se.addExpense({date:r,category:s,description:c,amount:d,paymentMethod:u,user:a()}),o.reset(),t.querySelector("#expense-date").value=new Date().toISOString().split("T")[0],i()}}return i(),t}function dt(){const t=document.createElement("div");t.className="page-container";async function e(){try{const[a,i]=await Promise.all([z.getAllTransactions(),z.getSummary()]),l=new Date().toISOString().split("T")[0],o=a.filter(s=>s.createdAt.startsWith(l)),n=o.filter(s=>s.paymentMethod==="cash").reduce((s,c)=>s+c.total,0),r=o.filter(s=>s.paymentMethod!=="cash").reduce((s,c)=>s+c.total,0);t.innerHTML=`
        <div class="page-header">
          <h1 class="page-title">Laporan</h1>
          <p class="page-subtitle">Laporan penjualan dan transaksi</p>
        </div>

        <div class="grid grid-cols-1" style="margin-bottom: var(--space-4);">
          <div class="card">
            <div class="card-header">
              <h2 class="card-title">Ringkasan Hari Ini</h2>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:var(--space-3);">
              <div><strong>Jumlah Transaksi:</strong> ${o.length}</div>
              <div><strong>Total Penjualan:</strong> Rp ${o.reduce((s,c)=>s+c.total,0).toLocaleString("id-ID")}</div>
              <div><strong>Tunai:</strong> Rp ${n.toLocaleString("id-ID")}</div>
              <div><strong>Non-Tunai:</strong> Rp ${r.toLocaleString("id-ID")}</div>
            </div>
          </div>
        </div>

        <div class="card" style="margin-bottom: var(--space-4);">
          <div class="card-header">
            <h2 class="card-title">Semua Transaksi</h2>
          </div>
          <div style="overflow-x:auto;">
            <table style="width:100%;border-collapse:collapse;">
              <thead>
                <tr style="background:var(--color-bg-surface);">
                  <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">No. Invoice</th>
                  <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Tanggal</th>
                  <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Tipe Pesanan</th>
                  <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Metode</th>
                  <th style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Total</th>
                  <th style="text-align:center;padding:var(--space-2);border:1px solid var(--color-border);">Status</th>
                </tr>
              </thead>
              <tbody>
                ${a.length===0?'<tr><td colspan="6" style="padding:var(--space-4);text-align:center;">Belum ada transaksi</td></tr>':a.slice(0,100).map(s=>`
                  <tr>
                    <td style="padding:var(--space-2);border:1px solid var(--color-border);">${s.invoiceNumber}</td>
                    <td style="padding:var(--space-2);border:1px solid var(--color-border);">${new Date(s.createdAt).toLocaleString("id-ID")}</td>
                    <td style="padding:var(--space-2);border:1px solid var(--color-border);">${s.orderType==="dine-in"?"Makan di Sini":s.orderType==="takeaway"?"Take Away":"Online"}</td>
                    <td style="padding:var(--space-2);border:1px solid var(--color-border);">${s.paymentMethod==="cash"?"Tunai":s.paymentMethod==="qris"?"QRIS":"Transfer"}</td>
                    <td style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Rp ${s.total.toLocaleString("id-ID")}</td>
                    <td style="text-align:center;padding:var(--space-2);border:1px solid var(--color-border);">${s.status==="completed"?"Selesai":s.status}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `}catch{t.innerHTML='<div class="page-header"><h1 class="page-title">Laporan</h1></div><div class="card"><p>Gagal memuat laporan</p></div>'}}return e(),t}function ut(){const t=document.createElement("div");t.className="page-container";const e=P.getCurrentTheme(),a=P.isLocalStorageAvailable();t.innerHTML=`
    <div class="page-header">
      <h1 class="page-title">Pengaturan</h1>
      <p class="page-subtitle">Kelola konfigurasi aplikasi Pecel Lele Arshaka</p>
    </div>

    <div class="settings-section">
      <h2>Informasi Usaha</h2>
      <div class="business-info">
        <div class="business-name">Pecel Lele Arshaka</div>
        <div class="business-value">Aplikasi kasir premium - Phase 1</div>
      </div>
      <p style="font-size: var(--font-size-xs); color: var(--color-text-muted); margin-top: var(--space-3);">
        Nama usaha ditampilkan di seluruh aplikasi. Pengaturan operasional lainnya akan ditambahkan pada fase berikutnya.
      </p>
    </div>

    <div class="settings-section">
      <h2>Tampilan & Tema</h2>
      <p style="font-size: var(--font-size-sm); color: var(--color-text-secondary); margin-bottom: var(--space-4);">
        Pilih tema yang sesuai dengan preferensi Anda. Perubahan akan langsung diterapkan tanpa perlu memuat ulang halaman.
      </p>
      <div class="theme-selector-grid" id="theme-grid">
        ${Object.values(K).map(l=>{const o=l.id===e;return`
            <div class="theme-card ${o?"active":""}" data-theme="${l.id}">
              <div class="theme-preview" style="background-color: ${l.previewColor};">
                ${l.name.charAt(0)}
              </div>
              <div class="theme-name">${l.name}</div>
              <div class="theme-description">${l.description}</div>
              ${o?'<div style="margin-top: var(--space-2); font-size: var(--font-size-xs); color: var(--color-accent); font-weight: var(--font-weight-semibold);">● Tema Aktif</div>':""}
            </div>
          `}).join("")}
      </div>
      ${a?"":`
        <div style="margin-top: var(--space-4); padding: var(--space-3); background-color: var(--color-warning-bg); border: 1px solid var(--color-warning); border-radius: var(--radius-md); color: var(--color-warning); font-size: var(--font-size-xs);">
          <strong>Perhatian:</strong> Preferensi tema tidak dapat disimpan karena localStorage tidak tersedia di browser ini. Tema akan kembali ke default setelah halaman dimuat ulang.
        </div>
      `}
    </div>

    <div class="settings-section">
      <h2>Fitur Mendatang</h2>
      <p style="font-size: var(--font-size-sm); color: var(--color-text-secondary); margin-bottom: var(--space-3);">
        Fitur berikut akan ditambahkan pada fase pengembangan berikutnya:
      </p>
      <ul style="list-style: none; padding: 0; margin: 0; font-size: var(--font-size-sm); color: var(--color-text-secondary);">
        <li style="margin-bottom: var(--space-2);">✧ Sistem transaksi kasir penuh</li>
        <li style="margin-bottom: var(--space-2);">✧ Manajemen menu dan stok</li>
        <li style="margin-bottom: var(--space-2);">✧ Riwayat transaksi dan laporan</li>
        <li style="margin-bottom: var(--space-2);">✧ Pencatatan pengeluaran</li>
        <li style="margin-bottom: var(--space-2);">✧ Sinkronisasi data antarperangkat</li>
        <li style="margin-bottom: var(--space-2);">✧ Dukungan transaksi offline</li>
      </ul>
    </div>
  `;const i=t.querySelectorAll(".theme-card");return i.forEach(l=>{const o=l;o.addEventListener("click",()=>{const n=o.getAttribute("data-theme");n&&n in K&&(P.applyTheme(n),i.forEach(r=>{const s=r,c=s.getAttribute("data-theme")===n;s.classList.toggle("active",c);const d=s.querySelector("div:last-child");d&&(c?(d.textContent="● Tema Aktif",d.style.color="var(--color-accent)",d.style.fontWeight="var(--font-weight-semibold)"):d.textContent="")}))})}),t}function pt(){const t=document.createElement("div");t.className="page-container invoice-page",t.innerHTML=`
    <div class="page-header">
      <h1 class="page-title">Invoice</h1>
      <p class="page-subtitle">Lihat dan cetak invoice transaksi</p>
    </div>

    <div class="invoice-search">
      <input type="text" id="invoice-search" placeholder="Cari nomor invoice..." class="invoice-search-input">
      <button class="invoice-search-btn" id="invoice-search-btn">Cari</button>
    </div>

    <div class="invoice-view-container" id="invoice-view-container">
      <!-- Invoice akan ditampilkan di sini -->
    </div>
  `;const e=t.querySelector("#invoice-search"),a=t.querySelector("#invoice-search-btn"),i=t.querySelector("#invoice-view-container"),l=oe(i);async function o(){const n=e.value.trim();if(n)try{const r=await z.getTransactionByInvoice(n);r?l.render(r):i.innerHTML=`
          <div class="invoice-not-found">
            <span class="invoice-not-found-icon">🔍</span>
            <h2 class="invoice-not-found-title">Invoice Tidak Ditemukan</h2>
            <p class="invoice-not-found-text">Tidak ada transaksi dengan nomor invoice "${n}".</p>
          </div>
        `}catch(r){i.innerHTML=`
        <div class="invoice-error">
          <span class="invoice-error-icon">⚠️</span>
          <h2 class="invoice-error-title">Gagal Mencari Invoice</h2>
          <p class="invoice-error-text">${r instanceof Error?r.message:"Terjadi kesalahan"}</p>
        </div>
      `}}return a.addEventListener("click",o),e.addEventListener("keypress",n=>{n.key==="Enter"&&o()}),t}function vt(){const t=document.createElement("div");t.className="page-container laporan-penjualan-page",t.innerHTML=`
    <div class="page-header">
      <h1 class="page-title">Laporan Penjualan</h1>
      <p class="page-subtitle">Settlement dan laporan penjualan perbulan</p>
    </div>

    <div class="laporan-controls">
      <div class="laporan-period-selector">
        <label class="laporan-period-label">Bulan:</label>
        <select id="laporan-month" class="laporan-month-select">
          <option value="">Semua Bulan</option>
        </select>
      </div>
      <div class="laporan-summary-cards">
        <div class="summary-card glass-card">
          <div class="summary-card-value" id="summary-total-transactions">0</div>
          <div class="summary-card-label">Total Transaksi</div>
        </div>
        <div class="summary-card glass-card">
          <div class="summary-card-value" id="summary-total-revenue">Rp 0</div>
          <div class="summary-card-label">Total Pendapatan</div>
        </div>
        <div class="summary-card glass-card">
          <div class="summary-card-value" id="summary-total-cash">Rp 0</div>
          <div class="summary-card-label">Tunai</div>
        </div>
        <div class="summary-card glass-card">
          <div class="summary-card-value" id="summary-total-qris">Rp 0</div>
          <div class="summary-card-label">QRIS</div>
        </div>
        <div class="summary-card glass-card">
          <div class="summary-card-value" id="summary-total-transfer">Rp 0</div>
          <div class="summary-card-label">Transfer</div>
        </div>
      </div>
    </div>

    <div class="laporan-monthly-table-container">
      <table class="laporan-monthly-table">
        <thead>
          <tr>
            <th class="glass-card">Bulan</th>
            <th class="glass-card">Transaksi</th>
            <th class="glass-card">Pendapatan</th>
            <th class="glass-card">Tunai</th>
            <th class="glass-card">QRIS</th>
            <th class="glass-card">Transfer</th>
            <th class="glass-card">Status</th>
          </tr>
        </thead>
        <tbody id="laporan-monthly-tbody">
          <!-- Data akan diisi di sini -->
        </tbody>
      </table>
    </div>

    <div class="laporan-empty" id="laporan-empty" style="display: none;">
      <span class="laporan-empty-icon">📊</span>
      <h2 class="laporan-empty-title">Belum Ada Data Penjualan</h2>
      <p class="laporan-empty-text">Belum ada transaksi yang tersimpan. Mulai transaksi baru dari halaman Kasir.</p>
    </div>
  `;const e=t.querySelector("#laporan-month"),a=t.querySelector("#laporan-monthly-tbody"),i=t.querySelector("#laporan-empty"),l={"total-transactions":t.querySelector("#summary-total-transactions"),"total-revenue":t.querySelector("#summary-total-revenue"),"total-cash":t.querySelector("#summary-total-cash"),"total-qris":t.querySelector("#summary-total-qris"),"total-transfer":t.querySelector("#summary-total-transfer")};let o=[];function n(g){return`Rp ${g.toLocaleString("id-ID")}`}function r(g){return["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"][g]}function s(){const g=[],h=new Set;o.forEach(v=>{const m=new Date(v.createdAt),L=`${m.getFullYear()}-${String(m.getMonth()+1).padStart(2,"0")}`;if(!h.has(L)){h.add(L);const x=r(m.getMonth());g.push(`${L}|${x} ${m.getFullYear()}`)}}),g.sort().reverse(),e.innerHTML='<option value="">Semua Bulan</option>'+g.map(v=>{const[m,L]=v.split("|");return`<option value="${m}">${L}</option>`}).join("")}function c(g,h){return h?g.filter(v=>{const m=new Date(v.createdAt);return`${m.getFullYear()}-${String(m.getMonth()+1).padStart(2,"0")}`===h}):g}function d(g){return g.reduce((h,v)=>(h.totalTransactions++,h.totalRevenue+=v.total,v.paymentMethod==="cash"&&(h.totalCash+=v.total),v.paymentMethod==="qris"&&(h.totalQris+=v.total),v.paymentMethod==="transfer"&&(h.totalTransfer+=v.total),h),{totalTransactions:0,totalRevenue:0,totalCash:0,totalQris:0,totalTransfer:0})}function u(g){l["total-transactions"].textContent=g.totalTransactions.toString(),l["total-revenue"].textContent=n(g.totalRevenue),l["total-cash"].textContent=n(g.totalCash),l["total-qris"].textContent=n(g.totalQris),l["total-transfer"].textContent=n(g.totalTransfer)}function k(g){const h={};g.forEach(m=>{const L=new Date(m.createdAt),x=`${L.getFullYear()}-${String(L.getMonth()+1).padStart(2,"0")}`;h[x]||(h[x]=[]),h[x].push(m)});const v=Object.keys(h).sort().reverse();if(v.length===0){a.innerHTML="";return}a.innerHTML=v.map(m=>{const L=h[m],x=d(L),M=new Date(L[0].createdAt),A=r(M.getMonth()),E=M.getFullYear();let q="Aktif",W="status-active";return x.totalTransactions===0&&(q="Tidak Aktif",W="status-inactive"),`
        <tr>
          <td class="glass-card">${A} ${E}</td>
          <td class="glass-card">${x.totalTransactions}</td>
          <td class="glass-card">${n(x.totalRevenue)}</td>
          <td class="glass-card">${n(x.totalCash)}</td>
          <td class="glass-card">${n(x.totalQris)}</td>
          <td class="glass-card">${n(x.totalTransfer)}</td>
          <td class="glass-card">
            <span class="status-badge ${W}">${q}</span>
          </td>
        </tr>
      `}).join("")}async function S(){try{o=await z.getAllTransactions(),o.sort((g,h)=>h.createdAt.localeCompare(g.createdAt)),s(),y()}catch(g){console.error("Gagal memuat transaksi:",g)}}function y(){const g=e.value,h=c(o,g);if(h.length===0)i.style.display="block",a.innerHTML="",u({totalTransactions:0,totalRevenue:0,totalCash:0,totalQris:0,totalTransfer:0});else{i.style.display="none";const v=d(h);u(v),k(h)}}return e.addEventListener("change",y),S(),t}function mt(t){const e=document.createElement("div");e.className="login-page",e.style.minHeight="100dvh",e.style.height="100vh",e.style.width="100%",e.style.background="var(--color-bg-primary)",e.style.display="flex",e.style.alignItems="center",e.style.justifyContent="center",e.style.padding="var(--space-4)",e.style.boxSizing="border-box",e.innerHTML=`
    <div class="login-card glass-panel">
      <div class="login-card-header">
        <div class="login-card-logo">🍗</div>
        <div class="login-card-brand">PECEL LELE ARSHAKA</div>
      </div>
      <div class="login-card-body">
        <div class="login-card-welcome">
          <h2 class="login-card-title">Selamat Datang</h2>
          <p class="login-card-subtitle">Silakan masuk untuk melanjutkan.</p>
        </div>
        <form class="login-form" id="login-form" novalidate>
          <div class="form-group">
            <label class="form-label" for="login-username">Username atau Email</label>
            <input
              type="text"
              id="login-username"
              class="form-input"
              placeholder="Masukkan username atau email"
              autocomplete="username"
              required
            />
          </div>
          <div class="form-group">
            <label class="form-label" for="login-password">Password</label>
            <div class="login-password-wrapper">
              <input
                type="password"
                id="login-password"
                class="form-input"
                placeholder="Masukkan password"
                autocomplete="current-password"
                required
              />
              <button type="button" class="login-toggle-password" id="login-toggle-password" aria-label="Tampilkan password">👁️</button>
            </div>
          </div>
          <div class="login-error" id="login-error" style="display: none;"></div>
          <button type="submit" class="login-submit-btn btn btn-primary" id="login-submit-btn">
            Masuk
          </button>
        </form>
        <div style="margin-top: var(--space-4); padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: var(--font-size-xs); color: var(--color-text-secondary); line-height: 1.7;">
          <strong style="color: var(--color-text-primary);">Akun demo (lokal):</strong><br>
          Admin — username <strong>admin</strong>, password <strong>admin</strong><br>
          Kasir — username <strong>kasir</strong>, password <strong>kasir</strong>
        </div>
      </div>
    </div>
  `;const a=e.querySelector("#login-form"),i=e.querySelector("#login-username"),l=e.querySelector("#login-password"),o=e.querySelector("#login-toggle-password"),n=e.querySelector("#login-error"),r=e.querySelector("#login-submit-btn");return o.addEventListener("click",()=>{l.type==="password"?(l.type="text",o.textContent="🙈"):(l.type="password",o.textContent="👁️")}),a.addEventListener("submit",s=>{s.preventDefault(),n.style.display="none",n.textContent="";const c=i.value.trim(),d=l.value;if(!c||!d){n.textContent="Username/email dan password harus diisi.",n.style.display="block";return}r.disabled=!0,r.textContent="Memproses...",setTimeout(()=>{const u=[{username:"admin",password:"admin",role:"admin",name:"Administrator"},{username:"kasir",password:"kasir",role:"kasir",name:"Kasir"},{username:"operator",password:"operator",role:"kasir",name:"Operator Kasir"}],k=c.toLowerCase(),S=u.find(y=>y.username===k&&y.password===d);if(S){try{localStorage.setItem("arskaka_session",JSON.stringify({user:S.username,name:S.name,role:S.role,loginAt:new Date().toISOString()}))}catch{}r.disabled=!1,r.textContent="Masuk",t()}else r.disabled=!1,r.textContent="Masuk",n.textContent="Username/email atau password salah.",n.style.display="block"},400)}),e}const ge="arskaka_shifts",ne="arskaka_active_shift";class gt{getShifts(){try{const e=localStorage.getItem(ge);return e?JSON.parse(e):[]}catch{return[]}}saveShifts(e){try{localStorage.setItem(ge,JSON.stringify(e))}catch{}}getActiveShift(){try{const e=localStorage.getItem(ne);return e?JSON.parse(e):null}catch{return null}}saveActiveShift(e){try{e?localStorage.setItem(ne,JSON.stringify(e)):localStorage.removeItem(ne)}catch{}}openShift(e,a){const i=this.getActiveShift();if(i&&i.status==="open")throw new Error("Masih ada shift aktif yang belum ditutup");const l={id:`SHIFT-${Date.now()}-${Math.random().toString(36).substr(2,9)}`,cashier:e,startTime:new Date().toISOString(),initialCash:a,status:"open",totalTransactions:0,totalSales:0,totalCash:0,totalNonCash:0,transactionIds:[]};this.saveActiveShift(l);const o=this.getShifts();return o.unshift(l),this.saveShifts(o),l}closeShift(e,a){const i=this.getActiveShift();if(!i||i.status!=="open")throw new Error("Tidak ada shift aktif");const l=i.initialCash+i.totalCash,o=e-l,n={...i,status:"closed",endTime:new Date().toISOString(),closedAt:new Date().toISOString(),actualCash:e,expectedCash:l,difference:o,notes:a};this.saveActiveShift(null);const r=this.getShifts(),s=r.findIndex(c=>c.id===i.id);return s>=0?r[s]=n:r.unshift(n),this.saveShifts(r),n}addTransactionToShift(e){const a=this.getActiveShift();if(!a||a.status!=="open")return;a.totalTransactions+=1,a.totalSales+=e.total||0,e.paymentMethod==="cash"?a.totalCash+=e.total||0:a.totalNonCash+=e.total||0,e.id&&(a.transactionIds||(a.transactionIds=[]),a.transactionIds.includes(e.id)||a.transactionIds.push(e.id)),this.saveActiveShift(a);const i=this.getShifts(),l=i.findIndex(o=>o.id===a.id);l>=0&&(i[l]=a,this.saveShifts(i))}getAllShifts(){return this.getShifts()}}const j=new gt,ht=Object.freeze(Object.defineProperty({__proto__:null,shiftService:j},Symbol.toStringTag,{value:"Module"}));function bt(){const t=document.createElement("div");t.className="page-container";let e=j.getActiveShift(),a=j.getAllShifts();function i(){const o=(()=>{try{const d=localStorage.getItem("arskaka_session");return d?JSON.parse(d).user:"Kasir"}catch{return"Kasir"}})();t.innerHTML=`
      <div class="page-header">
        <h1 class="page-title">Shift Kasir</h1>
        <p class="page-subtitle">Buka dan tutup shift kasir</p>
      </div>

      <div class="card" style="margin-bottom: var(--space-4);">
        <div class="card-header">
          <h2 class="card-title">Status Shift</h2>
        </div>
        ${e&&e.status==="open"?`
          <div style="display:flex;flex-direction:column;gap:var(--space-2);">
            <div><strong>Kasir:</strong> ${e.cashier}</div>
            <div><strong>Status:</strong> Sedang Berjalan</div>
            <div><strong>Waktu Mulai:</strong> ${new Date(e.startTime).toLocaleString("id-ID")}</div>
            <div><strong>Modal Awal:</strong> Rp ${e.initialCash.toLocaleString("id-ID")}</div>
            <div><strong>Jumlah Transaksi:</strong> ${e.totalTransactions}</div>
            <div><strong>Total Penjualan:</strong> Rp ${e.totalSales.toLocaleString("id-ID")}</div>
            <div><strong>Total Tunai:</strong> Rp ${e.totalCash.toLocaleString("id-ID")}</div>
            <div><strong>Total Non-Tunai:</strong> Rp ${e.totalNonCash.toLocaleString("id-ID")}</div>
          </div>
          <button class="btn btn-primary" id="btn-close-shift" style="margin-top:var(--space-4);">Tutup Shift</button>
        `:`
          <div style="display:flex;flex-direction:column;gap:var(--space-2);">
            <div><strong>Status:</strong> Belum Dibuka</div>
            <div><strong>Kasir:</strong> ${o}</div>
          </div>
          <button class="btn btn-primary" id="btn-open-shift" style="margin-top:var(--space-4);">Buka Shift</button>
        `}
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Riwayat Shift</h2>
        </div>
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:var(--color-bg-surface);">
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Kasir</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Mulai</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Selesai</th>
                <th style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Modal Awal</th>
                <th style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Total Penjualan</th>
                <th style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Selisih</th>
                <th style="text-align:center;padding:var(--space-2);border:1px solid var(--color-border);">Status</th>
              </tr>
            </thead>
            <tbody>
              ${a.map(d=>`
                <tr>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${d.cashier}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${new Date(d.startTime).toLocaleString("id-ID")}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${d.endTime?new Date(d.endTime).toLocaleString("id-ID"):"-"}</td>
                  <td style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Rp ${d.initialCash.toLocaleString("id-ID")}</td>
                  <td style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Rp ${d.totalSales.toLocaleString("id-ID")}</td>
                  <td style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">${d.difference!==void 0?`Rp ${d.difference.toLocaleString("id-ID")}`:"-"}</td>
                  <td style="text-align:center;padding:var(--space-2);border:1px solid var(--color-border);">${d.status==="open"?"Berjalan":"Ditutup"}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div id="shift-modal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.5);align-items:center;justify-content:center;z-index:1000;">
        <div class="card" style="width:100%;max-width:420px;margin:var(--space-4);">
          <div class="card-header">
            <h2 class="card-title" id="shift-modal-title">Buka Shift</h2>
          </div>
          <div id="shift-modal-body" style="display:flex;flex-direction:column;gap:var(--space-3);"></div>
          <div style="display:flex;gap:var(--space-2);margin-top:var(--space-4);">
            <button class="btn btn-secondary" id="shift-modal-cancel">Batal</button>
            <button class="btn btn-primary" id="shift-modal-ok">Konfirmasi</button>
          </div>
        </div>
      </div>
    `;const n=t.querySelector("#btn-open-shift");n&&n.addEventListener("click",()=>{l("open",o)});const r=t.querySelector("#btn-close-shift");r&&r.addEventListener("click",()=>{l("close",o)});const s=t.querySelector("#shift-modal"),c=t.querySelector("#shift-modal-cancel");c&&c.addEventListener("click",()=>{s.style.display="none"})}function l(o,n){const r=t.querySelector("#shift-modal"),s=t.querySelector("#shift-modal-title"),c=t.querySelector("#shift-modal-body"),d=t.querySelector("#shift-modal-ok");if(r.style.display="flex",o==="open")s.textContent="Buka Shift",c.innerHTML=`
        <div><strong>Kasir:</strong> ${n}</div>
        <div><strong>Waktu:</strong> ${new Date().toLocaleString("id-ID")}</div>
        <div class="form-group">
          <label class="form-label">Modal Awal Kas</label>
          <input type="number" id="initial-cash" class="form-input" placeholder="0" min="0" />
        </div>
      `,d.onclick=()=>{const u=c.querySelector("#initial-cash"),k=parseFloat(u.value);if(isNaN(k)||k<0){alert("Modal awal tidak valid");return}try{j.openShift(n,k),e=j.getActiveShift(),a=j.getAllShifts(),r.style.display="none",i()}catch(S){alert(S.message)}};else{s.textContent="Tutup Shift";const u=j.getActiveShift();if(!u)return;const k=u.initialCash+u.totalCash;c.innerHTML=`
        <div><strong>Kasir:</strong> ${u.cashier}</div>
        <div><strong>Mulai:</strong> ${new Date(u.startTime).toLocaleString("id-ID")}</div>
        <div><strong>Modal Awal:</strong> Rp ${u.initialCash.toLocaleString("id-ID")}</div>
        <div><strong>Total Transaksi:</strong> ${u.totalTransactions}</div>
        <div><strong>Total Penjualan:</strong> Rp ${u.totalSales.toLocaleString("id-ID")}</div>
        <div><strong>Total Tunai:</strong> Rp ${u.totalCash.toLocaleString("id-ID")}</div>
        <div><strong>Total Non-Tunai:</strong> Rp ${u.totalNonCash.toLocaleString("id-ID")}</div>
        <div><strong>Kas yang Diharapkan:</strong> Rp ${k.toLocaleString("id-ID")}</div>
        <div class="form-group">
          <label class="form-label">Kas Aktual di Laci</label>
          <input type="number" id="actual-cash" class="form-input" placeholder="0" min="0" />
        </div>
        <div class="form-group">
          <label class="form-label">Catatan</label>
          <input type="text" id="close-notes" class="form-input" placeholder="Opsional" />
        </div>
      `,d.onclick=()=>{const S=c.querySelector("#actual-cash"),y=c.querySelector("#close-notes").value,g=parseFloat(S.value);if(isNaN(g)||g<0){alert("Kas aktual tidak valid");return}try{j.closeShift(g,y),e=j.getActiveShift(),a=j.getAllShifts(),r.style.display="none",i()}catch(h){alert(h.message)}}}}return i(),t}const he=P.getCurrentTheme();if(he!=="midnight-ember"){const t=P.getThemeInfo(he);t!=null&&t.bodyClass&&document.body.classList.add(t.bodyClass)}function Se(){return Pe()}function yt(){De()}const Q=document.getElementById("app");if(!Q)throw new Error("Elemen #app tidak ditemukan dalam index.html");if(Se()){Q.innerHTML=`
    <div class="app-shell">
      <aside class="app-sidebar" id="sidebar"></aside>
      <div class="app-content-with-sidebar">
        <header class="app-header" id="header"></header>
        <main class="app-main">
          <div class="page-container" id="page-container"></div>
        </main>
      </div>
      <nav class="app-bottom-nav" id="bottom-nav"></nav>
    </div>
  `;const t=document.getElementById("sidebar"),e=document.getElementById("header"),a=document.getElementById("page-container"),i=document.getElementById("bottom-nav");if(!t||!e||!a||!i)throw new Error("Beberapa elemen DOM utama tidak ditemukan");const l=Re(t,i,s=>{I.navigate(s)});je(e),Oe(e);try{const s=G();if(s){const c=document.createElement("div");c.className="header-user",c.innerHTML=`<span class="header-user-avatar">👤</span><span class="header-user-name">${s.name||s.user} (${s.role})</span>`,e.appendChild(c)}}catch{}const o=document.createElement("button");o.className="btn btn-sm btn-secondary",o.textContent="Keluar",o.style.marginLeft="8px",o.addEventListener("click",yt),e.appendChild(o),I.register("dashboard",Ue),I.register("kasir",st),I.register("riwayat",nt),I.register("menu",rt),I.register("stok",ot),I.register("pengeluaran",ct),I.register("laporan",dt),I.register("pengaturan",ut),I.register("invoice",pt),I.register("laporan-penjualan",vt),I.register("shift",bt),I.init(a,s=>{l.setActive(s)});const n=G(),r=(n==null?void 0:n.role)==="kasir"?"kasir":"dashboard";n&&ye(r,n.role)?I.navigate(r):n?I.navigate("kasir"):I.navigate("dashboard"),console.log("Pecel Lele Arshaka - Phase 1 dimuat"),console.log(`Tema aktif: ${P.getCurrentTheme()}`)}else try{Q.innerHTML="";const t=mt(()=>{location.reload()});Q.appendChild(t),document.documentElement.style.height="100%",document.body.style.height="100%",document.body.style.margin="0",console.log("Pecel Lele Arshaka - Login dimuat"),console.log(`Tema aktif: ${P.getCurrentTheme()}`)}catch(t){console.error("Login error:",t),Q.innerHTML='<div style="padding:20px;color:red;">Error loading login</div>'}Se()&&(window.addEventListener("online",()=>{const t=document.querySelector(".status-dot");t&&t.classList.add("online")}),window.addEventListener("offline",()=>{const t=document.querySelector(".status-dot");t&&t.classList.remove("online")}));
