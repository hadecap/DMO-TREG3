// ============================================================================
// FITUR: Finance DMO
// modul keuangan: dashboard, transaksi, input, program, download.
// ============================================================================

const FIN_LS_KEY = 'join_finance_data';
const FIN_MONTHS = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const FIN_MONTH_NUM = {Januari:1,Februari:2,Maret:3,April:4,Mei:5,Juni:6,Juli:7,Agustus:8,September:9,Oktober:10,November:11,Desember:12};
const finFmt  = v => 'Rp ' + (parseInt(v)||0).toLocaleString('id-ID');
const finFmtS = v => { const n=parseInt(v)||0; if(n>=1e9) return 'Rp '+(n/1e9).toFixed(1)+'M'; if(n>=1e6) return 'Rp '+(n/1e6).toFixed(1)+'jt'; return 'Rp '+n.toLocaleString('id-ID'); };
let finState = { page:'dashboard', filterSearch:'', filterBulan:'', filterTipe:'', filterProg:'', filterJenis:'', currentPage:1, ppProg:'', ppBulan:'', dlProg:'', dlBulan:'', dlTipe:'', importBuffer:[] };
const FIN_PER_PAGE = 15;

function finData() { try { return JSON.parse(localStorage.getItem(FIN_LS_KEY)||'[]'); } catch { return []; } }
function finSave(d) { localStorage.setItem(FIN_LS_KEY, JSON.stringify(d)); }

function renderFinanceDMO() {
  const pg = finState.page;
  let content = '';
  if (pg==='dashboard') content = finPageDashboard();
  else if (pg==='transaksi') content = finPageTransaksi();
  else if (pg==='input') content = finPageInput();
  else if (pg==='program') content = finPageProgram();
  else if (pg==='download') content = finPageDownload();

  const navs = [
    {id:'dashboard',icon:'◉',label:'Dashboard'},
    {id:'transaksi',icon:'◈',label:'Data Transaksi'},
    {id:'input',icon:'+',label:'Input Transaksi'},
    {id:'program',icon:'◑',label:'Laporan Program'},
    {id:'download',icon:'↓',label:'Unduh Laporan'},
  ];

  return `
    <style>
      .fin-wrap { display:flex; gap:0; min-height:calc(100vh - 80px); margin:-40px; }
      .fin-nav { width:200px; background:var(--bg2); border-right:1px solid var(--border); padding:16px 12px; flex-shrink:0; }
      .fin-nav-title { font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:var(--text3); padding:8px 10px 6px; margin-top:8px; }
      .fin-nav-item { display:flex; align-items:center; gap:10px; padding:9px 12px; border-radius:8px; cursor:pointer; font-size:13px; font-weight:500; color:var(--text2); transition:all 0.15s; margin-bottom:2px; border:none; background:none; width:100%; text-align:left; }
      .fin-nav-item:hover { background:var(--bg3); color:var(--text); }
      .fin-nav-item.fin-active { background:var(--accent-glow); color:var(--accent); font-weight:700; }
      .fin-body { flex:1; padding:24px; overflow-y:auto; }
      .fin-hero { background:linear-gradient(135deg,var(--accent),var(--accent2)); border-radius:14px; padding:24px 28px; margin-bottom:20px; color:#fff; display:grid; grid-template-columns:2.5fr 1px 1.5fr 1px 1.5fr 1px 1.5fr; align-items:center; box-shadow:0 18px 40px rgba(37,99,235,0.18); }
      .fin-hero-div { width:1px; height:40px; background:rgba(255,255,255,0.22); }
      .fin-hero-item { padding:0 20px; }
      .fin-hero-item:first-child { padding-left:0; }
      .fin-hero-lbl { font-size:11px; font-weight:600; text-transform:uppercase; letter-spacing:0.5px; color:rgba(255,255,255,0.8); margin-bottom:6px; }
      .fin-hero-val { font-size:26px; font-weight:800; color:#fff; }
      .fin-hero-val.sm { font-size:20px; }
      .fin-hero-sub { font-size:12px; margin-top:4px; color:rgba(255,255,255,0.8); }
      .fin-metrics { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:20px; }
      .fin-metric { background:var(--bg2); border:1px solid var(--border); border-radius:12px; padding:16px 18px; box-shadow:0 18px 40px rgba(15,23,42,0.05); }
      .fin-metric-lbl { font-size:11px; font-weight:600; color:var(--text3); margin-bottom:8px; text-transform:uppercase; letter-spacing:0.3px; }
      .fin-metric-val { font-size:20px; font-weight:800; color:var(--text); line-height:1; margin-bottom:8px; }
      .fin-badge { display:inline-flex; align-items:center; gap:4px; font-size:11px; font-weight:600; padding:3px 8px; border-radius:20px; }
      .fin-badge-g { background:var(--green-bg); color:var(--green); }
      .fin-badge-r { background:var(--red-bg); color:var(--red); }
      .fin-badge-b { background:var(--accent-glow); color:var(--accent); }
      .fin-badge-gray { background:var(--bg3); color:var(--text3); }
      .fin-card { background:var(--bg2); border:1px solid var(--border); border-radius:14px; margin-bottom:18px; overflow:hidden; box-shadow:0 24px 60px rgba(15,23,42,0.06); }
      .fin-card-header { padding:16px 20px; border-bottom:1px solid var(--border); display:flex; align-items:center; justify-content:space-between; background:var(--bg2); }
      .fin-card-title { font-size:14px; font-weight:700; color:var(--text); }
      .fin-card-body { padding:20px; }
      .fin-table-wrap { overflow-x:auto; }
      .fin-table { width:100%; border-collapse:collapse; }
      .fin-table th { padding:11px 16px; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.4px; color:var(--text3); border-bottom:1px solid var(--border); white-space:nowrap; background:var(--bg2); }
      .fin-table td { padding:13px 16px; border-bottom:1px solid var(--border); font-size:13px; color:var(--text); vertical-align:middle; }
      .fin-table tr:last-child td { border-bottom:none; }
      .fin-table tr:hover td { background:var(--bg3); }
      .fin-pill { display:inline-flex; align-items:center; justify-content:center; font-size:11px; font-weight:600; padding:3px 10px; border-radius:20px; }
      .fin-pill-in { background:var(--green-bg); color:var(--green); }
      .fin-pill-out { background:var(--red-bg); color:var(--red); }
      .fin-pill-adm { background:var(--accent-glow); color:var(--accent); }
      .fin-prog-tag { display:inline-flex; font-size:11px; font-weight:600; padding:3px 8px; border-radius:6px; background:var(--bg3); color:var(--text2); border:1px solid var(--border); white-space:nowrap; }
      .fin-filter-bar { display:flex; gap:10px; align-items:center; flex-wrap:wrap; margin-bottom:18px; }
      .fin-input, .fin-select { padding:8px 12px; border:1px solid var(--border2); border-radius:8px; font-size:13px; color:var(--text); background:var(--bg3); outline:none; font-family:inherit; }
      .fin-input:focus, .fin-select:focus { border-color:var(--accent); box-shadow:0 0 0 3px var(--accent-glow); }
      .fin-btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; padding:8px 14px; border-radius:8px; border:1px solid var(--border2); background:var(--bg2); color:var(--text); font-size:12.5px; font-family:inherit; cursor:pointer; transition:all 0.15s; font-weight:600; }
      .fin-btn:hover { background:var(--bg3); }
      .fin-btn-primary { background:var(--accent); color:#fff; border-color:var(--accent); }
      .fin-btn-primary:hover { opacity:0.9; }
      .fin-btn-danger { color:var(--red); }
      .fin-btn-danger:hover { background:var(--red-bg); border-color:var(--red); }
      .fin-btn-sm { padding:5px 10px; font-size:12px; }
      .fin-form-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
      .fin-form-grid-3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:16px; }
      .fin-form-full { grid-column:1/-1; }
      .fin-form-group { display:flex; flex-direction:column; gap:6px; }
      .fin-label { font-size:12px; font-weight:700; color:var(--text2); }
      .fin-tab-bar { display:flex; gap:3px; background:var(--bg3); border-radius:10px; padding:3px; margin-bottom:18px; width:fit-content; }
      .fin-tab-item { padding:7px 16px; border-radius:8px; font-size:13px; cursor:pointer; color:var(--text2); transition:all 0.15s; font-weight:600; border:none; background:none; }
      .fin-tab-item.fin-tab-active { background:var(--bg2); color:var(--accent); box-shadow:0 1px 3px rgba(15,23,42,0.12); }
      .fin-pagination { display:flex; align-items:center; gap:5px; padding:14px 18px; border-top:1px solid var(--border); justify-content:flex-end; background:var(--bg2); }
      .fin-page-btn { display:inline-flex; align-items:center; justify-content:center; width:30px; height:30px; border-radius:6px; border:1px solid var(--border2); background:var(--bg2); font-size:12.5px; font-weight:600; cursor:pointer; color:var(--text2); transition:all 0.15s; }
      .fin-page-btn.fin-pg-active { background:var(--accent); color:#fff; border-color:var(--accent); }
      .fin-page-info { font-size:12.5px; font-weight:500; color:var(--text3); margin-right:10px; }
      .fin-dash-row { display:grid; gap:18px; margin-bottom:18px; }
      .fin-dash-2 { grid-template-columns:3fr 2fr; }
      .fin-dash-3 { grid-template-columns:1fr 1fr 1fr; }
      .fin-empty { text-align:center; padding:48px 20px; color:var(--text3); font-size:13px; }
      .fin-modal-overlay { display:none; position:fixed; inset:0; background:rgba(15,23,42,0.55); backdrop-filter:blur(6px); z-index:500; align-items:center; justify-content:center; }
      .fin-modal-overlay.fin-modal-open { display:flex; }
      .fin-modal { background:var(--bg2); border-radius:14px; padding:28px; width:600px; max-width:95vw; max-height:90vh; overflow-y:auto; border:1px solid var(--border2); box-shadow:0 24px 60px rgba(15,23,42,0.18); }
      .fin-modal-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:20px; }
      .fin-modal-title { font-size:17px; font-weight:700; color:var(--text); }
      .fin-modal-close { background:var(--bg3); border:none; cursor:pointer; color:var(--text2); border-radius:50%; width:30px; height:30px; display:flex; align-items:center; justify-content:center; font-size:18px; font-weight:bold; }
      @media(max-width:900px) { .fin-metrics{grid-template-columns:1fr 1fr;} .fin-hero{grid-template-columns:1fr;gap:14px;} .fin-hero-div{display:none;} .fin-dash-2,.fin-dash-3{grid-template-columns:1fr;} }
    </style>
    <div class="fin-wrap">
      <nav class="fin-nav">
        <div class="fin-nav-title">Finance DMO</div>
        ${navs.map(n=>`<button class="fin-nav-item ${finState.page===n.id?'fin-active':''}" onclick="finNav('${n.id}')"><span>${n.icon}</span>${n.label}</button>`).join('')}
      </nav>
      <div class="fin-body">
        ${content}
      </div>
    </div>
    <div class="fin-modal-overlay ${finState.detailModal?'fin-modal-open':''}" id="fin-modal-detail" onclick="if(event.target===this)finCloseModal()">
      <div class="fin-modal">
        <div class="fin-modal-header">
          <span class="fin-modal-title">Detail Transaksi</span>
          <button class="fin-modal-close" onclick="finCloseModal()">×</button>
        </div>
        <div id="fin-modal-body">${finState.detailModal ? finDetailHTML(finState.detailModal) : ''}</div>
      </div>
    </div>
  `;
}

function finNav(pg) { finState.page = pg; finState.currentPage = 1; setState({}); }

function finPageDashboard() {
  const DATA = finData();
  const totalIn  = DATA.filter(d=>d.transaksi==='Pemasukan').reduce((s,d)=>s+(+d.kredit||0),0);
  const totalOut = DATA.filter(d=>d.transaksi==='Pengeluaran').reduce((s,d)=>s+(+d.debit||0),0);
  const lastSaldo = DATA.length ? (+DATA[DATA.length-1].saldo||0) : 0;
  const now = new Date();
  const thisMon = FIN_MONTHS[now.getMonth()];
  const thisData = DATA.filter(d=>d.bulan===thisMon);
  const mIn  = thisData.filter(d=>d.transaksi==='Pemasukan').reduce((s,d)=>s+(+d.kredit||0),0);
  const mOut = thisData.filter(d=>d.transaksi==='Pengeluaran').reduce((s,d)=>s+(+d.debit||0),0);
  const netBulan = mIn - mOut;
  const progMap = {}; DATA.forEach(d=>{ if(d.program) progMap[d.program]=(progMap[d.program]||0)+1; });
  const topProg = Object.entries(progMap).sort((a,b)=>b[1]-a[1])[0];
  const jenisMap = {}; DATA.filter(d=>d.transaksi==='Pengeluaran').forEach(d=>{ if(d.jenisBiaya) jenisMap[d.jenisBiaya]=(jenisMap[d.jenisBiaya]||0)+(+d.debit||0); });
  const topJenis = Object.entries(jenisMap).sort((a,b)=>b[1]-a[1])[0];
  const recent = [...DATA].slice(-5).reverse();

  // Monthly cashflow chart (SVG bar)
  const byMonth = {}; FIN_MONTHS.forEach(m=>{ byMonth[m]={in:0,out:0}; });
  DATA.forEach(d=>{ if(!d.bulan||!byMonth[d.bulan]) return; if(d.transaksi==='Pemasukan') byMonth[d.bulan].in+=+d.kredit||0; if(d.transaksi==='Pengeluaran') byMonth[d.bulan].out+=+d.debit||0; });
  const usedM = FIN_MONTHS.filter(m=>byMonth[m].in||byMonth[m].out);
  const chartM = usedM.length ? usedM : FIN_MONTHS.slice(0,4);
  const maxVal = Math.max(...chartM.map(m=>Math.max(byMonth[m].in,byMonth[m].out)),1);
  const barW = Math.floor(280/chartM.length/2)-2;
  const chartBars = chartM.map((m,i)=>{
    const x = i*(barW*2+8)+4;
    const hIn  = Math.max(Math.round((byMonth[m].in/maxVal)*80),1);
    const hOut = Math.max(Math.round((byMonth[m].out/maxVal)*80),1);
    return `<rect x="${x}" y="${100-hIn}" width="${barW}" height="${hIn}" fill="#10B981" rx="2"/>
            <rect x="${x+barW+2}" y="${100-hOut}" width="${barW}" height="${hOut}" fill="#EF4444" rx="2"/>
            <text x="${x+barW}" y="114" text-anchor="middle" fill="var(--text3)" font-size="9" font-family="Sora,sans-serif">${m.slice(0,3)}</text>`;
  }).join('');

  return `
    <div class="fin-hero">
      <div class="fin-hero-item">
        <div class="fin-hero-lbl">Saldo Saat Ini</div>
        <div class="fin-hero-val">${finFmt(lastSaldo)}</div>
        <div class="fin-hero-sub">Total dari ${DATA.length} transaksi</div>
      </div>
      <div class="fin-hero-div"></div>
      <div class="fin-hero-item">
        <div class="fin-hero-lbl">Total Pemasukan</div>
        <div class="fin-hero-val sm" style="color:#34D399">${finFmtS(totalIn)}</div>
      </div>
      <div class="fin-hero-div"></div>
      <div class="fin-hero-item">
        <div class="fin-hero-lbl">Total Pengeluaran</div>
        <div class="fin-hero-val sm" style="color:#F87171">${finFmtS(totalOut)}</div>
      </div>
      <div class="fin-hero-div"></div>
      <div class="fin-hero-item">
        <div class="fin-hero-lbl">Net ${thisMon}</div>
        <div class="fin-hero-val sm" style="color:${netBulan>=0?'#34D399':'#F87171'}">${(netBulan>=0?'+':'')+finFmtS(netBulan)}</div>
      </div>
    </div>
    <div class="fin-metrics">
      <div class="fin-metric"><div class="fin-metric-lbl">Pemasukan Bulan Ini</div><div class="fin-metric-val">${finFmtS(mIn)}</div><span class="fin-badge fin-badge-g">${thisMon}</span></div>
      <div class="fin-metric"><div class="fin-metric-lbl">Pengeluaran Bulan Ini</div><div class="fin-metric-val">${finFmtS(mOut)}</div><span class="fin-badge fin-badge-r">${thisMon}</span></div>
      <div class="fin-metric"><div class="fin-metric-lbl">Program Teraktif</div><div class="fin-metric-val" style="font-size:14px">${topProg?topProg[0]:'—'}</div><span class="fin-badge fin-badge-gray">${topProg?topProg[1]+' transaksi':'—'}</span></div>
      <div class="fin-metric"><div class="fin-metric-lbl">Biaya Terbesar</div><div class="fin-metric-val" style="font-size:13px">${topJenis?topJenis[0]:'—'}</div><span class="fin-badge fin-badge-b">${topJenis?finFmtS(topJenis[1]):'—'}</span></div>
    </div>
    <div class="fin-dash-row fin-dash-2">
      <div class="fin-card">
        <div class="fin-card-header"><span class="fin-card-title">Arus Kas Bulanan</span><div style="display:flex;gap:12px;font-size:12px"><span style="display:flex;align-items:center;gap:5px"><span style="width:10px;height:10px;background:#10B981;border-radius:2px;display:inline-block"></span>Pemasukan</span><span style="display:flex;align-items:center;gap:5px"><span style="width:10px;height:10px;background:#EF4444;border-radius:2px;display:inline-block"></span>Pengeluaran</span></div></div>
        <div class="fin-card-body"><svg width="100%" viewBox="0 0 ${Math.max(chartM.length*(barW*2+8)+8, 300)} 120" preserveAspectRatio="xMidYMid meet">${chartBars}</svg></div>
      </div>
      <div class="fin-card">
        <div class="fin-card-header"><span class="fin-card-title">Ringkasan Cashflow</span></div>
        <div class="fin-card-body">
          ${[['Pemasukan',totalIn,'var(--green)'],['Pengeluaran',totalOut,'var(--red)'],['Saldo Akhir',lastSaldo,'var(--accent)']].map(([l,v,c])=>`
          <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border)">
            <span style="font-size:13px;color:var(--text2)">${l}</span>
            <span style="font-size:14px;font-weight:800;color:${c}">${finFmtS(v)}</span>
          </div>`).join('')}
        </div>
      </div>
    </div>
    <div class="fin-card">
      <div class="fin-card-header">
        <span class="fin-card-title">Transaksi Terbaru</span>
        <button class="fin-btn fin-btn-sm" onclick="finNav('transaksi')">Lihat Semua</button>
      </div>
      <div class="fin-table-wrap">
        <table class="fin-table">
          <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Program</th><th>Kategori</th><th>Tipe</th><th>Nominal</th></tr></thead>
          <tbody>${recent.length ? recent.map(d=>`<tr>
            <td style="white-space:nowrap;color:var(--text2)">${d.tanggal||'—'}</td>
            <td style="max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${d.keterangan||'—'}</td>
            <td><span class="fin-prog-tag">${d.program||'—'}</span></td>
            <td style="color:var(--text2)">${d.jenisBiaya||'—'}</td>
            <td><span class="fin-pill ${d.transaksi==='Pemasukan'?'fin-pill-in':d.transaksi==='Pengeluaran'?'fin-pill-out':'fin-pill-adm'}">${d.transaksi||'—'}</span></td>
            <td style="font-weight:700;color:${d.transaksi==='Pemasukan'?'var(--green)':'var(--text)'}">${d.kredit?finFmt(d.kredit):d.debit?finFmt(d.debit):'—'}</td>
          </tr>`).join('') : '<tr><td colspan="6" class="fin-empty">Belum ada transaksi terdata</td></tr>'}</tbody>
        </table>
      </div>
    </div>
    <div style="display:flex;justify-content:flex-end">
      <button class="fin-btn fin-btn-primary" onclick="finNav('input')">+ Tambah Transaksi Baru</button>
    </div>
  `;
}

function finGetFiltered() {
  const DATA = finData();
  const s = (finState.filterSearch||'').toLowerCase();
  const b = finState.filterBulan;
  const t = finState.filterTipe;
  const p = finState.filterProg;
  const j = finState.filterJenis;
  return DATA.filter(d=>
    (!s||(d.keterangan||'').toLowerCase().includes(s))&&
    (!b||d.bulan===b)&&(!t||d.transaksi===t)&&
    (!p||d.program===p)&&(!j||d.jenisBiaya===j)
  );
}

function finPageTransaksi() {
  const DATA = finData();
  const filtered = finGetFiltered();
  const pages = Math.max(1, Math.ceil(filtered.length/FIN_PER_PAGE));
  if (finState.currentPage > pages) finState.currentPage = pages;
  const slice = filtered.slice((finState.currentPage-1)*FIN_PER_PAGE, finState.currentPage*FIN_PER_PAGE);

  const months = [...new Set(DATA.map(d=>d.bulan).filter(Boolean))].sort((a,b)=>(FIN_MONTH_NUM[a]||0)-(FIN_MONTH_NUM[b]||0));
  const progs  = [...new Set(DATA.map(d=>d.program).filter(Boolean))];
  const jenis  = [...new Set(DATA.map(d=>d.jenisBiaya).filter(Boolean))];

  let pgHTML = `<span class="fin-page-info">Hal ${finState.currentPage} dari ${pages}</span>`;
  pgHTML += `<button class="fin-page-btn" onclick="finGoPage(${finState.currentPage-1})" ${finState.currentPage===1?'disabled':''}>‹</button>`;
  for(let i=1;i<=pages;i++) {
    if(i===1||i===pages||Math.abs(i-finState.currentPage)<=2)
      pgHTML+=`<button class="fin-page-btn ${i===finState.currentPage?'fin-pg-active':''}" onclick="finGoPage(${i})">${i}</button>`;
    else if(Math.abs(i-finState.currentPage)===3) pgHTML+='<span style="padding:0 6px;color:var(--text3)">…</span>';
  }
  pgHTML += `<button class="fin-page-btn" onclick="finGoPage(${finState.currentPage+1})" ${finState.currentPage===pages?'disabled':''}>›</button>`;

  return `
    <div class="fin-filter-bar">
      <input class="fin-input" placeholder="🔍 Cari keterangan..." value="${finState.filterSearch||''}" oninput="finState.filterSearch=this.value;finState.currentPage=1;setState({})" style="min-width:200px">
      <select class="fin-select" onchange="finState.filterBulan=this.value;finState.currentPage=1;setState({})">
        <option value="">Semua Bulan</option>${months.map(m=>`<option ${finState.filterBulan===m?'selected':''}>${m}</option>`).join('')}
      </select>
      <select class="fin-select" onchange="finState.filterTipe=this.value;finState.currentPage=1;setState({})">
        <option value="">Semua Tipe</option>
        <option ${finState.filterTipe==='Pemasukan'?'selected':''}>Pemasukan</option>
        <option ${finState.filterTipe==='Pengeluaran'?'selected':''}>Pengeluaran</option>
        <option ${finState.filterTipe==='Admin'?'selected':''}>Admin</option>
      </select>
      <select class="fin-select" onchange="finState.filterProg=this.value;finState.currentPage=1;setState({})">
        <option value="">Semua Program</option>${progs.map(p=>`<option ${finState.filterProg===p?'selected':''}>${p}</option>`).join('')}
      </select>
      <select class="fin-select" onchange="finState.filterJenis=this.value;finState.currentPage=1;setState({})">
        <option value="">Semua Kategori</option>${jenis.map(j=>`<option ${finState.filterJenis===j?'selected':''}>${j}</option>`).join('')}
      </select>
      <div style="flex:1"></div>
      <button class="fin-btn fin-btn-danger fin-btn-sm" onclick="finDeleteSelected()">Hapus Terpilih</button>
      <button class="fin-btn fin-btn-danger fin-btn-sm" onclick="finDeleteAll()">Hapus Semua</button>
      <button class="fin-btn fin-btn-sm" onclick="finResetFilter()">Reset Filter</button>
    </div>
    <div class="fin-card">
      <div class="fin-card-header">
        <span class="fin-card-title">Data Transaksi Master</span>
        <span style="font-size:12.5px;font-weight:500;color:var(--text3)">${filtered.length} Transaksi</span>
      </div>
      <div class="fin-table-wrap">
        <table class="fin-table">
          <thead><tr>
            <th style="width:36px;text-align:center"><input type="checkbox" id="fin-check-all" onclick="finToggleAll(this)" style="accent-color:var(--accent);width:15px;height:15px;cursor:pointer"></th>
            <th>#</th><th>Tanggal</th><th>Tipe</th><th>Program</th><th>Kategori</th>
            <th>Kredit</th><th>Debit</th><th>Saldo</th><th>Keterangan</th><th>Aksi</th>
          </tr></thead>
          <tbody>${slice.length ? slice.map((d,i)=>`<tr>
            <td style="text-align:center"><input type="checkbox" class="fin-row-check" value="${d.id}" style="accent-color:var(--accent);width:15px;height:15px;cursor:pointer"></td>
            <td style="color:var(--text3)">${(finState.currentPage-1)*FIN_PER_PAGE+i+1}</td>
            <td style="white-space:nowrap">${(d.hari||'')+' '+(d.tanggal||'')}</td>
            <td><span class="fin-pill ${d.transaksi==='Pemasukan'?'fin-pill-in':d.transaksi==='Pengeluaran'?'fin-pill-out':'fin-pill-adm'}">${d.transaksi||'—'}</span></td>
            <td><span class="fin-prog-tag">${d.program||'—'}</span></td>
            <td style="font-size:12.5px">${d.jenisBiaya||'—'}</td>
            <td style="color:var(--green);font-weight:700">${d.kredit?finFmt(d.kredit):'—'}</td>
            <td style="color:var(--red);font-weight:700">${d.debit?finFmt(d.debit):'—'}</td>
            <td style="font-weight:700">${d.saldo?finFmt(d.saldo):'—'}</td>
            <td style="max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text3);font-size:12px">${d.keterangan||'—'}</td>
            <td><button class="fin-btn fin-btn-sm" onclick='finShowDetail(${JSON.stringify(d).replace(/'/g,"\\'")})'>🔍</button></td>
          </tr>`).join('') : '<tr><td colspan="11" class="fin-empty">Tidak ada transaksi yang cocok</td></tr>'}</tbody>
        </table>
      </div>
      <div class="fin-pagination">${pgHTML}</div>
    </div>
  `;
}

function finGoPage(p) { const pages=Math.ceil(finGetFiltered().length/FIN_PER_PAGE)||1; if(p>=1&&p<=pages){finState.currentPage=p;setState({});} }
function finResetFilter() { finState.filterSearch='';finState.filterBulan='';finState.filterTipe='';finState.filterProg='';finState.filterJenis='';finState.currentPage=1;setState({}); }

function finPageInput() {
  return `
    <div class="fin-tab-bar">
      <button class="fin-tab-item ${finState.inputTab!=='import'?'fin-tab-active':''}" onclick="finState.inputTab='form';setState({})">Form Manual</button>
      <button class="fin-tab-item ${finState.inputTab==='import'?'fin-tab-active':''}" onclick="finState.inputTab='import';setState({})">Import Excel/CSV</button>
    </div>
    ${finState.inputTab==='import' ? finFormImport() : finFormManual()}
  `;
}

function finFormManual() {
  return `
    <div class="fin-card">
      <div class="fin-card-header"><span class="fin-card-title">Input Transaksi Baru</span></div>
      <div class="fin-card-body">
        <div class="fin-form-grid" style="margin-bottom:16px">
          <div class="fin-form-group"><label class="fin-label">Hari <span style="color:var(--red)">*</span></label>
            <select class="fin-select" id="fin-inp-hari">
              <option value="">Pilih Hari</option>${['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'].map(h=>`<option>${h}</option>`).join('')}
            </select></div>
          <div class="fin-form-group"><label class="fin-label">Tanggal <span style="color:var(--red)">*</span></label>
            <input type="date" class="fin-input" id="fin-inp-tanggal" value="${new Date().toISOString().slice(0,10)}"></div>
          <div class="fin-form-group"><label class="fin-label">Tipe Transaksi <span style="color:var(--red)">*</span></label>
            <select class="fin-select" id="fin-inp-tipe">
              <option value="">Pilih Tipe</option><option>Pemasukan</option><option>Pengeluaran</option><option>Admin</option>
            </select></div>
          <div class="fin-form-group"><label class="fin-label">Program <span style="color:var(--red)">*</span></label>
            <select class="fin-select" id="fin-inp-program">
              <option value="">Pilih Program</option>${['JOIN On The Spot','JOIN Insight','JOIN Talks','JOIN Yuk','REACT','REMAC','RECAP','Non Program','Admin'].map(p=>`<option>${p}</option>`).join('')}
            </select></div>
          <div class="fin-form-group"><label class="fin-label">Kategori Biaya <span style="color:var(--red)">*</span></label>
            <select class="fin-select" id="fin-inp-jenis">
              <option value="">Pilih Kategori</option>${['Konsumsi','Fee Narasumber','Transportasi','Akomodasi','Media Placement','Produksi Konten','Tools/Subscription','Payroll','Insentif/Lembur','Operasional Kantor','Admin Bank','Asset/Equipment','Fee/Doorpize','Relasi/Apresiasi','Digital Ads/Advertising','Insidentil/Bantuan Sosial','Event & Partnership Support','Dana Manajemen','Bonus Bank Jago','Give Away/Marketing Promo','Transfer Witel','Pengambilan Dana'].map(j=>`<option>${j}</option>`).join('')}
            </select></div>
          <div class="fin-form-group"><label class="fin-label">Bulan Rekap</label>
            <select class="fin-select" id="fin-inp-bulan">
              <option value="">Pilih Bulan</option>${FIN_MONTHS.map(m=>`<option>${m}</option>`).join('')}
            </select></div>
        </div>
        <div class="fin-form-grid-3" style="margin-bottom:16px;background:var(--bg2);padding:16px;border-radius:10px;border:1px solid var(--border)">
          <div class="fin-form-group"><label class="fin-label">Nominal Kredit / Masuk (Rp)</label><input type="number" class="fin-input" id="fin-inp-kredit" placeholder="0" min="0"></div>
          <div class="fin-form-group"><label class="fin-label">Nominal Debit / Keluar (Rp)</label><input type="number" class="fin-input" id="fin-inp-debit" placeholder="0" min="0"></div>
          <div class="fin-form-group"><label class="fin-label">Saldo Akhir (Rp)</label><input type="number" class="fin-input" id="fin-inp-saldo" placeholder="Dihitung Otomatis"></div>
        </div>
        <div class="fin-form-grid" style="margin-bottom:18px">
          <div class="fin-form-group"><label class="fin-label">Link Evidence Transaksi</label><input type="url" class="fin-input" id="fin-inp-evtrx" placeholder="https://drive.google.com/..."></div>
          <div class="fin-form-group"><label class="fin-label">Link Evidence Kegiatan</label><input type="url" class="fin-input" id="fin-inp-evkeg" placeholder="https://drive.google.com/..."></div>
          <div class="fin-form-group fin-form-full"><label class="fin-label">Catatan / Keterangan</label><textarea class="fin-input" id="fin-inp-ket" placeholder="Detail transaksi..." style="min-height:70px;resize:vertical"></textarea></div>
        </div>
        <div style="display:flex;gap:10px;justify-content:flex-end;border-top:1px solid var(--border);padding-top:18px">
          <button class="fin-btn" onclick="finResetForm()">Reset</button>
          <button class="fin-btn fin-btn-primary" onclick="finSubmitForm()">💾 Simpan Transaksi</button>
        </div>
      </div>
    </div>
  `;
}

function finFormImport() {
  const buf = finState.importBuffer || [];
  return `
    <div class="fin-card">
      <div class="fin-card-header"><span class="fin-card-title">Import Data Massal</span></div>
      <div class="fin-card-body">
        <div style="border:2px dashed var(--border2);border-radius:12px;padding:40px;text-align:center;margin-bottom:18px;cursor:pointer;background:var(--bg2)" onclick="document.getElementById('fin-file-up').click()" onmouseover="this.style.borderColor='var(--accent)'" onmouseout="this.style.borderColor='var(--border2)'">
          <div style="font-size:36px;margin-bottom:10px">📂</div>
          <p style="font-size:14px;font-weight:700;margin-bottom:4px;color:var(--text)">Klik untuk memilih file Excel/CSV</p>
          <p style="font-size:12px;color:var(--text3)">Mendukung .xlsx, .xls, .csv</p>
        </div>
        <input type="file" id="fin-file-up" accept=".xlsx,.xls,.csv" style="display:none" onchange="finHandleImport(event)">
        ${buf.length ? `
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;padding:12px 16px;background:var(--bg2);border-radius:10px;border:1px solid var(--border)">
            <span style="font-size:13px;font-weight:500;color:var(--text)">Ditemukan ${buf.length} baris data</span>
            <button class="fin-btn fin-btn-primary fin-btn-sm" onclick="finConfirmImport()">Proses Import</button>
          </div>
          <div class="fin-table-wrap" style="max-height:240px;overflow-y:auto;border:1px solid var(--border);border-radius:10px">
            <table class="fin-table"><thead><tr><th>Tanggal</th><th>Tipe</th><th>Program</th><th>Kategori</th><th>Kredit</th><th>Debit</th></tr></thead>
            <tbody>${buf.slice(0,5).map(d=>`<tr><td>${d.tanggal}</td><td>${d.transaksi}</td><td>${d.program}</td><td>${d.jenisBiaya}</td><td>${finFmt(d.kredit)}</td><td>${finFmt(d.debit)}</td></tr>`).join('')}</tbody></table>
          </div>` : ''}
      </div>
    </div>
    <div class="fin-card">
      <div class="fin-card-header"><span class="fin-card-title">Panduan Format Kolom</span></div>
      <div class="fin-card-body">
        <p style="font-size:13px;color:var(--text2);margin-bottom:12px">Header baris pertama harus berurutan:</p>
        <div style="display:flex;flex-wrap:wrap;gap:6px">
          ${['1. Hari (Wajib)','2. Tanggal (Wajib)','3. Bulan','4. Transaksi','5. Program','6. Jenis Biaya','7. Kredit (Rp)','8. Debit (Rp)','9. Saldo (Rp)','10. Keterangan','11. URL Evidence Transaksi','12. URL Evidence Kegiatan'].map((t,i)=>`<span class="fin-prog-tag" ${i<2?'style="background:var(--red-bg);color:var(--red)"':''}>${t}</span>`).join('')}
        </div>
      </div>
    </div>
  `;
}

function finPageProgram() {
  const DATA = finData();
  const prog = finState.ppProg||'';
  const bulan = finState.ppBulan||'';
  const filtered = DATA.filter(d=>(!prog||d.program===prog)&&(!bulan||d.bulan===bulan));
  const inTotal  = filtered.filter(d=>d.transaksi==='Pemasukan').reduce((s,d)=>s+(+d.kredit||0),0);
  const outTotal = filtered.filter(d=>d.transaksi==='Pengeluaran').reduce((s,d)=>s+(+d.debit||0),0);
  const net = inTotal - outTotal;
  const months = [...new Set(DATA.map(d=>d.bulan).filter(Boolean))].sort((a,b)=>(FIN_MONTH_NUM[a]||0)-(FIN_MONTH_NUM[b]||0));
  const progs  = [...new Set(DATA.map(d=>d.program).filter(Boolean))];
  const jenisMap = {};
  filtered.filter(d=>d.transaksi==='Pengeluaran').forEach(d=>{ if(d.jenisBiaya) jenisMap[d.jenisBiaya]=(jenisMap[d.jenisBiaya]||0)+(+d.debit||0); });
  const jEntries = Object.entries(jenisMap).sort((a,b)=>b[1]-a[1]).slice(0,7);
  const maxJ = Math.max(...jEntries.map(e=>e[1]),1);
  const colors = ['#4F46E5','#10B981','#F59E0B','#EF4444','#6366F1','#8B5CF6','#EC4899'];

  return `
    <div class="fin-filter-bar">
      <select class="fin-select" onchange="finState.ppProg=this.value;setState({})">
        <option value="">Semua Program</option>${progs.map(p=>`<option ${finState.ppProg===p?'selected':''}>${p}</option>`).join('')}
      </select>
      <select class="fin-select" onchange="finState.ppBulan=this.value;setState({})">
        <option value="">Semua Bulan</option>${months.map(m=>`<option ${finState.ppBulan===m?'selected':''}>${m}</option>`).join('')}
      </select>
    </div>
    <div class="fin-metrics" style="grid-template-columns:repeat(4,1fr)">
      <div class="fin-metric"><div class="fin-metric-lbl">Total Pemasukan</div><div class="fin-metric-val" style="color:var(--green)">${finFmtS(inTotal)}</div></div>
      <div class="fin-metric"><div class="fin-metric-lbl">Total Pengeluaran</div><div class="fin-metric-val" style="color:var(--red)">${finFmtS(outTotal)}</div></div>
      <div class="fin-metric"><div class="fin-metric-lbl">Net Selisih</div><div class="fin-metric-val" style="color:${net>=0?'var(--green)':'var(--red)'}">${finFmtS(Math.abs(net))}</div><span class="fin-badge ${net>=0?'fin-badge-g':'fin-badge-r'}">${net>=0?'Surplus':'Defisit'}</span></div>
      <div class="fin-metric"><div class="fin-metric-lbl">Jumlah Transaksi</div><div class="fin-metric-val">${filtered.length}</div><span class="fin-badge fin-badge-gray">Data Log</span></div>
    </div>
    <div class="fin-card">
      <div class="fin-card-header"><span class="fin-card-title">Top Kategori Biaya (Pengeluaran)</span></div>
      <div class="fin-card-body">
        ${jEntries.length ? jEntries.map((e,i)=>`
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
            <span style="font-size:12px;font-weight:600;color:var(--text2);width:160px;text-overflow:ellipsis;overflow:hidden;white-space:nowrap">${e[0]}</span>
            <div style="flex:1;background:var(--bg3);border-radius:4px;height:10px;overflow:hidden">
              <div style="height:100%;background:${colors[i%colors.length]};width:${Math.round((e[1]/maxJ)*100)}%;border-radius:4px"></div>
            </div>
            <span class="mono" style="font-size:12px;font-weight:700;min-width:64px;text-align:right;color:var(--text)">${finFmtS(e[1])}</span>
          </div>`).join('') : '<div class="fin-empty">Belum ada data pengeluaran</div>'}
      </div>
    </div>
    <div class="fin-card">
      <div class="fin-card-header"><span class="fin-card-title">Log Transaksi Detail</span></div>
      <div class="fin-table-wrap">
        <table class="fin-table">
          <thead><tr><th>Tanggal</th><th>Program</th><th>Kategori</th><th>Keterangan</th><th>Tipe</th><th>Kredit</th><th>Debit</th></tr></thead>
          <tbody>${filtered.length ? filtered.slice(-50).reverse().map(d=>`<tr>
            <td style="white-space:nowrap">${d.tanggal||'—'}</td>
            <td><span class="fin-prog-tag">${d.program||'—'}</span></td>
            <td style="font-size:12.5px">${d.jenisBiaya||'—'}</td>
            <td style="font-size:12px;color:var(--text2);max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${d.keterangan||'—'}</td>
            <td><span class="fin-pill ${d.transaksi==='Pemasukan'?'fin-pill-in':d.transaksi==='Pengeluaran'?'fin-pill-out':'fin-pill-adm'}">${d.transaksi||'—'}</span></td>
            <td style="color:var(--green);font-weight:700">${d.kredit?finFmt(d.kredit):'—'}</td>
            <td style="color:var(--red);font-weight:700">${d.debit?finFmt(d.debit):'—'}</td>
          </tr>`).join('') : '<tr><td colspan="7" class="fin-empty">Tidak ada log untuk filter ini</td></tr>'}</tbody>
        </table>
      </div>
    </div>
  `;
}

function finPageDownload() {
  const DATA = finData();
  const months = [...new Set(DATA.map(d=>d.bulan).filter(Boolean))].sort((a,b)=>(FIN_MONTH_NUM[a]||0)-(FIN_MONTH_NUM[b]||0));
  const progs  = [...new Set(DATA.map(d=>d.program).filter(Boolean))];
  const filtered = DATA.filter(d=>
    (!finState.dlProg||d.program===finState.dlProg)&&
    (!finState.dlBulan||d.bulan===finState.dlBulan)&&
    (!finState.dlTipe||d.transaksi===finState.dlTipe)
  );

  return `
    <div class="fin-card">
      <div class="fin-card-header"><span class="fin-card-title">Filter Export Data</span></div>
      <div class="fin-card-body">
        <div class="fin-form-grid-3">
          <div class="fin-form-group"><label class="fin-label">Pilih Program</label>
            <select class="fin-select" onchange="finState.dlProg=this.value;setState({})">
              <option value="">Seluruh Program</option>${progs.map(p=>`<option ${finState.dlProg===p?'selected':''}>${p}</option>`).join('')}
            </select></div>
          <div class="fin-form-group"><label class="fin-label">Pilih Bulan</label>
            <select class="fin-select" onchange="finState.dlBulan=this.value;setState({})">
              <option value="">Seluruh Bulan</option>${months.map(m=>`<option ${finState.dlBulan===m?'selected':''}>${m}</option>`).join('')}
            </select></div>
          <div class="fin-form-group"><label class="fin-label">Tipe Transaksi</label>
            <select class="fin-select" onchange="finState.dlTipe=this.value;setState({})">
              <option value="">Semua Tipe</option>
              <option ${finState.dlTipe==='Pemasukan'?'selected':''}>Pemasukan</option>
              <option ${finState.dlTipe==='Pengeluaran'?'selected':''}>Pengeluaran</option>
              <option ${finState.dlTipe==='Admin'?'selected':''}>Admin</option>
            </select></div>
        </div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;margin-bottom:20px">
      <div style="background:var(--bg);border:1px solid var(--border);border-radius:14px;padding:20px;cursor:pointer;transition:all 0.2s" onclick="finDownloadExcel()" onmouseover="this.style.borderColor='var(--accent)';this.style.transform='translateY(-2px)'" onmouseout="this.style.borderColor='var(--border)';this.style.transform=''">
        <div style="font-size:28px;margin-bottom:10px">📊</div>
        <div style="font-size:14px;font-weight:700;margin-bottom:4px;color:var(--text)">Data Lengkap (.xlsx)</div>
        <div style="font-size:12px;color:var(--text3);line-height:1.5">Format spreadsheet terstruktur untuk Microsoft Excel</div>
      </div>
      <div style="background:var(--bg);border:1px solid var(--border);border-radius:14px;padding:20px;cursor:pointer;transition:all 0.2s" onclick="finDownloadCSV()" onmouseover="this.style.borderColor='var(--accent)';this.style.transform='translateY(-2px)'" onmouseout="this.style.borderColor='var(--border)';this.style.transform=''">
        <div style="font-size:28px;margin-bottom:10px">📄</div>
        <div style="font-size:14px;font-weight:700;margin-bottom:4px;color:var(--text)">Raw Data (.csv)</div>
        <div style="font-size:12px;color:var(--text3);line-height:1.5">Format ringan untuk integrasi database & analisis</div>
      </div>
      <div style="background:var(--bg);border:1px solid var(--border);border-radius:14px;padding:20px;cursor:pointer;transition:all 0.2s" onclick="finDownloadHTML()" onmouseover="this.style.borderColor='var(--accent)';this.style.transform='translateY(-2px)'" onmouseout="this.style.borderColor='var(--border)';this.style.transform=''">
        <div style="font-size:28px;margin-bottom:10px">🖥️</div>
        <div style="font-size:14px;font-weight:700;margin-bottom:4px;color:var(--text)">Laporan Dashboard (.html)</div>
        <div style="font-size:12px;color:var(--text3);line-height:1.5">Laporan visual yang bisa dibuka offline di browser</div>
      </div>
    </div>
    <div class="fin-card">
      <div class="fin-card-header">
        <span class="fin-card-title">Preview Data Unduhan</span>
        <span style="font-size:12.5px;color:var(--text3)">Menampilkan 10 dari ${filtered.length} transaksi</span>
      </div>
      <div class="fin-table-wrap">
        <table class="fin-table">
          <thead><tr><th>Tanggal</th><th>Tipe</th><th>Program</th><th>Kategori</th><th>Kredit</th><th>Debit</th><th>Saldo</th><th>Keterangan</th></tr></thead>
          <tbody>${filtered.slice(0,10).map(d=>`<tr>
            <td style="white-space:nowrap">${d.tanggal||'—'}</td>
            <td><span class="fin-pill ${d.transaksi==='Pemasukan'?'fin-pill-in':d.transaksi==='Pengeluaran'?'fin-pill-out':'fin-pill-adm'}">${d.transaksi||'—'}</span></td>
            <td><span class="fin-prog-tag">${d.program||'—'}</span></td>
            <td>${d.jenisBiaya||'—'}</td>
            <td style="color:var(--green);font-weight:700">${d.kredit?finFmt(d.kredit):'—'}</td>
            <td style="color:var(--red);font-weight:700">${d.debit?finFmt(d.debit):'—'}</td>
            <td style="font-weight:700">${d.saldo?finFmt(d.saldo):'—'}</td>
            <td style="font-size:12px;color:var(--text2);max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${d.keterangan||'—'}</td>
          </tr>`).join('') || '<tr><td colspan="8" class="fin-empty">Tidak ada data</td></tr>'}</tbody>
        </table>
      </div>
    </div>
  `;
}

// ── Finance action handlers ──────────────────────────────────────────────
function finSubmitForm() {
  const g = id => document.getElementById(id)?.value?.trim();
  const hari=g('fin-inp-hari'), tanggal=g('fin-inp-tanggal'), tipe=g('fin-inp-tipe'), prog=g('fin-inp-program'), jenis=g('fin-inp-jenis');
  if(!hari||!tanggal||!tipe||!prog||!jenis) { showToast('Lengkapi field wajib (*)'); return; }
  const kredit=g('fin-inp-kredit')||0, debit=g('fin-inp-debit')||0;
  const saldoInput=g('fin-inp-saldo');
  const DATA = finData();
  const lastSaldo = DATA.length ? (+DATA[DATA.length-1].saldo||0) : 0;
  const saldo = saldoInput ? +saldoInput : lastSaldo+(+kredit||0)-(+debit||0);
  const bulan = g('fin-inp-bulan')||(tanggal?FIN_MONTHS[new Date(tanggal).getMonth()]:'');
  const id = Date.now().toString()+Math.random().toString(36).substr(2,5);
  DATA.push({id,hari,tanggal,bulan,transaksi:tipe,program:prog,jenisBiaya:jenis,kredit:+kredit,debit:+debit,saldo,keterangan:g('fin-inp-ket'),evidenceTrx:g('fin-inp-evtrx'),evidenceKeg:g('fin-inp-evkeg')});
  finSave(DATA);
  showToast('Transaksi berhasil disimpan ✓');
  finState.page='transaksi'; setState({});
}

function finResetForm() { ['hari','tanggal','bulan','tipe','program','jenis','kredit','debit','saldo','ket','evtrx','evkeg'].forEach(k=>{const el=document.getElementById('fin-inp-'+k);if(el)el.value=k==='tanggal'?new Date().toISOString().slice(0,10):'';}) }

function finToggleAll(src) { document.querySelectorAll('.fin-row-check').forEach(cb=>cb.checked=src.checked); }

function finDeleteSelected() {
  const checked = Array.from(document.querySelectorAll('.fin-row-check:checked'));
  if(!checked.length){showToast('Pilih data yang ingin dihapus');return;}
  if(!confirm(`Hapus ${checked.length} data terpilih?`))return;
  const ids = checked.map(cb=>cb.value);
  const DATA = finData().filter(d=>!ids.includes(d.id?.toString()));
  finSave(DATA); setState({}); showToast(`${checked.length} data dihapus`);
}

function finDeleteAll() {
  const DATA = finData();
  if(!DATA.length){showToast('Data sudah kosong');return;}
  if(!confirm('Hapus SELURUH data keuangan? Tindakan ini tidak dapat dibatalkan.'))return;
  finSave([]); setState({}); showToast('Seluruh data berhasil dihapus');
}

function finShowDetail(d) {
  finState.detailModal = d; setState({});
  setTimeout(()=>{ const ov=document.getElementById('fin-modal-detail'); if(ov)ov.classList.add('fin-modal-open'); },0);
}

function finDetailHTML(d) {
  const rows=[['Hari',d.hari],['Tanggal',d.tanggal],['Bulan',d.bulan],['Tipe',`<span class="fin-pill ${d.transaksi==='Pemasukan'?'fin-pill-in':d.transaksi==='Pengeluaran'?'fin-pill-out':'fin-pill-adm'}">${d.transaksi||'—'}</span>`],['Program',`<span class="fin-prog-tag">${d.program||'—'}</span>`],['Kategori Biaya',d.jenisBiaya],['Kredit (Masuk)',d.kredit?finFmt(d.kredit):'—'],['Debit (Keluar)',d.debit?finFmt(d.debit):'—'],['Saldo Akhir',d.saldo?finFmt(d.saldo):'—'],['Keterangan',d.keterangan||'—'],['Evidence Transaksi',d.evidenceTrx?`<a href="${d.evidenceTrx}" target="_blank" style="color:var(--accent);font-weight:600">Lihat ↗</a>`:'—'],['Evidence Kegiatan',d.evidenceKeg?`<a href="${d.evidenceKeg}" target="_blank" style="color:var(--accent);font-weight:600">Lihat ↗</a>`:'—']];
  return `<table style="width:100%;font-size:13px">${rows.map(([k,v])=>`<tr><td style="padding:10px 0;color:var(--text3);width:40%;font-size:11.5px;text-transform:uppercase;letter-spacing:0.4px;border-bottom:1px solid var(--border)">${k}</td><td style="padding:10px 0;font-weight:500;border-bottom:1px solid var(--border)">${v||'—'}</td></tr>`).join('')}</table>`;
}

function finCloseModal() {
  finState.detailModal = null;
  const ov = document.getElementById('fin-modal-detail');
  if(ov) ov.classList.remove('fin-modal-open');
}

function finHandleImport(e) {
  const file=e.target.files[0]; if(!file)return;
  if(typeof XLSX==='undefined'){showToast('Library XLSX tidak tersedia');return;}
  const reader=new FileReader();
  reader.onload=function(ev){
    try {
      const wb=XLSX.read(ev.target.result,{type:'binary'});
      const ws=wb.Sheets[wb.SheetNames[0]];
      const rows=XLSX.utils.sheet_to_json(ws,{header:1});
      if(rows.length<2){showToast('File kosong');return;}
      finState.importBuffer=rows.slice(1).map((r,i)=>({
        id:Date.now().toString()+i+Math.random().toString(36).substr(2,5),
        hari:r[0]||'',tanggal:r[1]||'',bulan:r[2]||'',transaksi:r[3]||'',program:r[4]||'',
        jenisBiaya:r[5]||'',kredit:+r[6]||0,debit:+r[7]||0,saldo:+r[8]||0,
        keterangan:r[9]||'',evidenceTrx:r[10]||'',evidenceKeg:r[11]||''
      })).filter(r=>r.tanggal||r.keterangan);
      setState({});
    } catch(err){showToast('Gagal membaca file: '+err.message);}
  };
  reader.readAsBinaryString(file);
}

function finConfirmImport() {
  const buf=finState.importBuffer||[];
  if(!buf.length)return;
  const DATA=finData(); DATA.push(...buf); finSave(DATA);
  finState.importBuffer=[]; finState.page='transaksi';
  showToast(`${buf.length} data berhasil diimport ✓`); setState({});
}

function finDownloadExcel() {
  if(typeof XLSX==='undefined'){showToast('Library XLSX tidak tersedia');return;}
  const filtered=finData().filter(d=>(!finState.dlProg||d.program===finState.dlProg)&&(!finState.dlBulan||d.bulan===finState.dlBulan)&&(!finState.dlTipe||d.transaksi===finState.dlTipe));
  const ws_data=[['Hari','Tanggal','Bulan','Transaksi','Program','Kategori Biaya','Kredit (Rp)','Debit (Rp)','Saldo (Rp)','Keterangan','Evidence Transaksi','Evidence Kegiatan'],...filtered.map(d=>[d.hari,d.tanggal,d.bulan,d.transaksi,d.program,d.jenisBiaya,d.kredit||0,d.debit||0,d.saldo||0,d.keterangan,d.evidenceTrx,d.evidenceKeg])];
  const ws=XLSX.utils.aoa_to_sheet(ws_data),wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,ws,'Transaksi');
  XLSX.writeFile(wb,`Finance_DMO_TREG3_${new Date().toISOString().slice(0,10)}.xlsx`);
  showToast('File Excel berhasil diunduh ✓');
}

function finDownloadCSV() {
  const filtered=finData().filter(d=>(!finState.dlProg||d.program===finState.dlProg)&&(!finState.dlBulan||d.bulan===finState.dlBulan)&&(!finState.dlTipe||d.transaksi===finState.dlTipe));
  const header=['Hari','Tanggal','Bulan','Transaksi','Program','Kategori Biaya','Kredit','Debit','Saldo','Keterangan','Evidence Transaksi','Evidence Kegiatan'];
  const rows=filtered.map(d=>[d.hari,d.tanggal,d.bulan,d.transaksi,d.program,d.jenisBiaya,d.kredit||0,d.debit||0,d.saldo||0,d.keterangan,d.evidenceTrx,d.evidenceKeg].map(v=>`"${(v||'').toString().replace(/"/g,'""')}"`).join(','));
  const csv=[header.join(','),...rows].join('\n');
  const a=document.createElement('a'); a.href='data:text/csv;charset=utf-8,\uFEFF'+encodeURIComponent(csv); a.download=`Finance_DMO_TREG3_${new Date().toISOString().slice(0,10)}.csv`; a.click();
  showToast('File CSV berhasil diunduh ✓');
}

function finDownloadHTML() {
  const filtered=finData().filter(d=>(!finState.dlProg||d.program===finState.dlProg)&&(!finState.dlBulan||d.bulan===finState.dlBulan)&&(!finState.dlTipe||d.transaksi===finState.dlTipe));
  const totalIn=filtered.filter(d=>d.transaksi==='Pemasukan').reduce((s,d)=>s+(+d.kredit||0),0);
  const totalOut=filtered.filter(d=>d.transaksi==='Pengeluaran').reduce((s,d)=>s+(+d.debit||0),0);
  const lastSaldo=filtered.length?(+filtered[filtered.length-1].saldo||0):0;
  const html=`<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>Finance DMO TREG 3</title><style>body{font-family:sans-serif;background:#F9FAFB;color:#111827;padding:32px;max-width:960px;margin:0 auto}h1{font-size:22px;margin-bottom:4px}p.sub{color:#6B7280;font-size:13px;margin-bottom:20px}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:20px}.card{background:#fff;border-radius:12px;padding:16px 18px;border:1px solid #E5E7EB}.lbl{font-size:11px;text-transform:uppercase;letter-spacing:0.6px;color:#9CA3AF;margin-bottom:5px;font-weight:600}.val{font-size:20px;font-weight:700}table{width:100%;border-collapse:collapse;background:#fff;border-radius:12px;border:1px solid #E5E7EB}th,td{padding:11px 14px;text-align:left;font-size:13px;border-bottom:1px solid #E5E7EB}th{font-size:11px;color:#6B7280;text-transform:uppercase;background:#FAFAFA}</style></head><body><h1>Finance DMO TREG 3 — Laporan Keuangan</h1><p class="sub">Diunduh: ${new Date().toLocaleDateString('id-ID',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</p><div class="grid"><div class="card"><div class="lbl">Saldo Akhir</div><div class="val">Rp ${lastSaldo.toLocaleString('id-ID')}</div></div><div class="card"><div class="lbl">Total Pemasukan</div><div class="val" style="color:#10B981">Rp ${totalIn.toLocaleString('id-ID')}</div></div><div class="card"><div class="lbl">Total Pengeluaran</div><div class="val" style="color:#EF4444">Rp ${totalOut.toLocaleString('id-ID')}</div></div></div><table><thead><tr><th>Tanggal</th><th>Tipe</th><th>Program</th><th>Kategori</th><th>Kredit</th><th>Debit</th><th>Keterangan</th></tr></thead><tbody>${filtered.map(d=>`<tr><td>${d.tanggal||'—'}</td><td>${d.transaksi||'—'}</td><td>${d.program||'—'}</td><td>${d.jenisBiaya||'—'}</td><td>${d.kredit?'Rp '+d.kredit.toLocaleString('id-ID'):'—'}</td><td>${d.debit?'Rp '+d.debit.toLocaleString('id-ID'):'—'}</td><td>${d.keterangan||'—'}</td></tr>`).join('')}</tbody></table></body></html>`;
  const a=document.createElement('a'); a.href='data:text/html;charset=utf-8,'+encodeURIComponent(html); a.download=`Dashboard_DMO_TREG3_${new Date().toISOString().slice(0,10)}.html`; a.click();
  showToast('Laporan HTML berhasil diunduh ✓');
}
