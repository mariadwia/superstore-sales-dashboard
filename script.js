'use strict';
// 1. Format tampilan. Data disimpan sebagai bilangan bulat dalam 1/10.000 USD
// agar penjumlahan tidak membulatkan nilai setiap baris lebih awal.
const el = id => document.getElementById(id);
const ribuan = new Intl.NumberFormat('id-ID');
const angka = n => ribuan.format(n);
const uang = (n, digit = 0) => '$' + (n / 10000).toLocaleString('id-ID', {
  minimumFractionDigits:digit, maximumFractionDigits:digit
});
const persen = (n,total) => (100*n/total).toFixed(1).replace('.',',') + '%';
const bulan = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const namaBulan = kode => bulan[Number(kode.slice(5))-1]+' '+kode.slice(0,4);
const isian = id => el(id).value;
const seri = ['#008572','#6884eb','#ffba57'];
let bulanan = [], subkategori = [], triwulan = false;
let garis, batang, pai;

// 2. Agregasi data. Set menghitung satu ID hanya sekali, walau muncul di banyak baris.
function ringkas(rows) {
  const total = rows.reduce((s,r) => s + r.nilai, 0);
  const order = new Set(rows.map(r=>r.pesanan)).size;
  const customer = new Set(rows.map(r=>r.pelanggan)).size;
  return {total,order,customer,average:order ? total/order : 0};
}
function kelompok(rows,kolom) {
  const hasil = new Map();
  for (const r of rows) hasil.set(r[kolom],(hasil.get(r[kolom]) || 0)+r.nilai);
  return [...hasil].sort((a,b)=>b[1]-a[1]);
}
function perBulan(rows) {
  const hasil = new Map();
  for (const t of tahunList) {
    if (isian('tahun') && t !== isian('tahun')) continue;
    for (let i=1; i<=12; i++) hasil.set(t+'-'+String(i).padStart(2,'0'), []);
  }
  for (const r of rows) hasil.get(r.periode).push(r);
  return [...hasil].map(([kode,list])=>({kode, ...ringkas(list)}));
}
function deretWaktu() {
  if (!triwulan) return bulanan.map(r=>[namaBulan(r.kode),r.total]);
  const data = [];
  for (let i=0;i<bulanan.length;i+=3) {
    const periode = 'T'+(i/3%4+1)+' '+bulanan[i].kode.slice(0,4);
    data.push([periode,bulanan.slice(i,i+3).reduce((s,r)=>s+r.total,0)]);
  }
  return data;
}

// 3. Grafik kecil di kartu memakai 12 bulan terakhir dari periode yang dipilih.
function miniGrafik(wadah,nilai,nomor) {
  const min=Math.min(...nilai), rentang=Math.max(...nilai)-min || 1;
  const titik=nilai.map((n,i)=>[i*96/(nilai.length-1), 31-(n-min)*27/rentang]);
  const path='M'+titik.map(p=>p.join(',')).join(' L');
  wadah.innerHTML='<svg viewBox="-2 0 100 40"><defs><linearGradient id="g'+nomor+
    '" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".22"/>'+
    '<stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>'+
    '<path d="'+path+' V40 H0 Z" fill="url(#g'+nomor+')"/>'+
    '<path d="'+path+'" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg>';
  wadah.title='Perubahan bulanan pada '+bulanan.at(-1).kode.slice(0,4);
}

// 4. Konfigurasi Chart.js. Data baru diberikan lewat perbarui() di bawah.
const standar = {
  responsive:true, maintainAspectRatio:false, animation:false, locale:'id-ID',
  plugins:{legend:{display:false},tooltip:{
    backgroundColor:'#103c35',padding:12,cornerRadius:9,displayColors:false,
    callbacks:{label:ctx=>uang(ctx.raw,2)}
  }}
};
const kisi = {color:'#e6eeec',drawTicks:false};
const tanpaBatas = {display:false};
const pendek = n => n>=1e10 ? '$'+angka(n/1e10)+' jt' : n ? '$'+angka(n/10000000)+' rb' : '$0';
function buatGrafik() {
  Chart.defaults.font.family='Jakarta, Arial, sans-serif';
  Chart.defaults.font.size=11;
  Chart.defaults.font.weight=550;
  Chart.defaults.color='#526b6d';
  // Line chart. Sumbu x selalu diurutkan dari periode terlama ke terbaru.
  garis = new Chart('garis',{
    type:'line',
    data:{labels:[],datasets:[{
      label:'Penjualan',data:[],borderWidth:2.7,borderColor:'#00836f',
      cubicInterpolationMode:'monotone',fill:true,pointHoverRadius:5,pointHitRadius:10,
      pointBackgroundColor:'#00836f',pointBorderColor:'#fff',pointBorderWidth:1.6,
      backgroundColor:({chart})=>{
        const a=chart.chartArea;
        if (!a) return '#00836f18';
        const fill=chart.ctx.createLinearGradient(0,a.top,0,a.bottom);
        fill.addColorStop(0,'#05b28b4d'); fill.addColorStop(1,'#05b28b03');
        return fill;
      }
    }]},
    options:{...standar,interaction:{mode:'index',intersect:false},
      scales:{
        x:{border:tanpaBatas,grid:tanpaBatas,ticks:{padding:7,maxRotation:0,autoSkip:false,
          callback:function(n,i){
            const judul=this.getLabelForValue(n);
            const panjang=this.chart.data.labels.length;
            const kecil=this.chart.width<490;
            const langkah=panjang===48 ? (kecil?12:6) : panjang===16 ? (kecil?4:2) :
              panjang===12 ? (kecil?3:1) : 1;
            if (i%langkah) return '';
            const [unit,tahun]=judul.split(' ');
            if (panjang<=12) return unit;
            return kecil ? tahun : unit+" ’"+tahun.slice(2);
          }}},
        y:{beginAtZero:true,grid:kisi,border:tanpaBatas,ticks:{padding:8,maxTicksLimit:6,callback:pendek}}
      }
    }
  });
  // Pie chart asli dengan legenda di samping supaya persentase selalu terlihat.
  pai = new Chart('pai',{type:'pie',
    data:{labels:[],datasets:[{data:[],backgroundColor:seri,borderWidth:3,borderColor:'#fff',hoverOffset:4}]},
    options:{...standar,layout:{padding:4}}
  });
  // Bar chart horizontal. Tulis jumlah di ujung setiap batang.
  batang = new Chart('batang',{type:'bar',
    data:{labels:[],datasets:[{label:'Penjualan',data:[],backgroundColor:['#008572','#41ae99','#89d3c0'],
      maxBarThickness:25,borderRadius:6,borderSkipped:false}]},
    options:{...standar,indexAxis:'y',layout:{padding:{right:76}},
      scales:{
        x:{beginAtZero:true,grid:kisi,border:tanpaBatas,ticks:{callback:pendek,padding:6,maxTicksLimit:5,maxRotation:0}},
        y:{grid:tanpaBatas,border:tanpaBatas,ticks:{color:'#294444',font:{weight:650},padding:7}}
      },
      onResize:(chart,ukuran)=>{
        chart.options.scales.x.ticks.display=ukuran.width>460;
        chart.options.layout.padding.right=ukuran.width>460?76:64;
      }
    },
    plugins:[{id:'labelBatang',afterDatasetsDraw(chart){
      const ctx=chart.ctx;
      ctx.save(); ctx.fillStyle='#23423c'; ctx.textBaseline='middle';
      ctx.font='700 '+(chart.width>460?12:10)+'px Jakarta, Arial';
      chart.getDatasetMeta(0).data.forEach((bar,i)=>{
        ctx.fillText(uang(chart.data.datasets[0].data[i]),bar.x+7,bar.y);
      });
      ctx.restore();
    }}]
  });
}
function isiGrafik(chart,data) {
  chart.data.labels=data.map(p=>p[0]);
  chart.data.datasets[0].data=data.map(p=>p[1]);
  chart.update();
}
function tren() {
  const data=deretWaktu();
  const puncak=data.reduce((max,t)=>t[1]>max[1]?t:max);
  el('peak').innerHTML='Puncak '+puncak[0]+' · <b>'+uang(puncak[1])+'</b>';
  el('monthly').setAttribute('aria-pressed',String(!triwulan));
  el('quarterly').setAttribute('aria-pressed',String(triwulan));
  garis.data.datasets[0].pointRadius=data.length>20?0:3.7;
  isiGrafik(garis,data);
}
const konteks=()=> (isian('wilayah')||'Semua wilayah')+' · '+(isian('tahun')||'2015–2018');

// 5. Seluruh panel memakai hasil filter yang sama.
function perbarui() {
  const tahun=isian('tahun'), wilayah=isian('wilayah');
  const rows=transaksi.filter(r=>(!tahun || r.periode.startsWith(tahun)) &&
                                   (!wilayah || r.wilayah===wilayah));
  const hasil=ringkas(rows);
  bulanan=perBulan(rows);
  subkategori=kelompok(rows,'sub');
  const kategori=kelompok(rows,'kategori');
  // Warna segmen selalu sama meski urutan penjualan berubah.
  const nilaiSegmen=new Map(kelompok(rows,'segmen'));
  const segmen=['Consumer','Corporate','Home Office'].map(s=>[s,nilaiSegmen.get(s)||0]);
  el('cakupan').textContent='Superstore Amerika Serikat · '+(wilayah ? wilayah+' · ':'')+(tahun||'2015–2018');
  el('count').textContent=angka(rows.length)+' baris produk · Mata uang USD';
  for (const id of ['tahun','wilayah']) el(id).classList.toggle('active',!!isian(id));
  el('omzet').textContent=uang(hasil.total);
  el('omzet').title=uang(hasil.total,2);
  el('order').textContent=angka(hasil.order);
  el('customer').textContent=angka(hasil.customer);
  el('average').textContent=uang(hasil.average,2);
  const kolom=['total','order','customer','average'];
  document.querySelectorAll('.mini').forEach((e,i)=>{
    miniGrafik(e,bulanan.slice(-12).map(b=>b[kolom[i]]),i);
  });
  tren();
  isiGrafik(batang,kategori);
  el('batang').setAttribute('aria-label',kategori.map(([k,n])=>k+' '+uang(n,2)).join(', '));
  isiGrafik(pai,segmen);
  el('legend').replaceChildren();
  segmen.forEach(([nama,n],i)=>{
    const li=document.createElement('li');
    li.innerHTML='<i style="background:'+seri[i]+'"></i><span>'+nama+'</span><b>'+
      persen(n,hasil.total)+'</b><small>'+uang(n)+'</small>';
    el('legend').append(li);
  });
  el('ranking').replaceChildren();
  subkategori.slice(0,5).forEach(([nama,n],i)=>{
    const li=document.createElement('li');
    const posisi=document.createElement('i'), nilai=document.createElement('b');
    posisi.textContent=i+1; nilai.textContent=uang(n);
    li.append(posisi,nama,nilai); el('ranking').append(li);
  });
}

// 6. Tabel rinci dan ekspor mengikuti pilihan tahun dan wilayah.
function tampilTabel(judul,kolom,baris) {
  el('judulModal').textContent=judul;
  el('infoModal').textContent=konteks()+' · USD';
  const tabel=el('detail');
  tabel.replaceChildren();
  const kepala=tabel.createTHead().insertRow();
  for (const k of kolom) {
    const th=document.createElement('th'); th.scope='col'; th.textContent=k; kepala.append(th);
  }
  const isi=tabel.createTBody();
  for (const row of baris) {
    const tr=isi.insertRow();
    for (const n of row) tr.insertCell().textContent=n;
  }
  el('modal').showModal();
  document.querySelector('.scroll').scrollTo(0,0);
}
function ekspor() {
  const isi=[['Periode','Wilayah','Penjualan_USD','Pesanan','Pelanggan_unik','Rata_rata_USD'],
    ...bulanan.map(r=>[r.kode,isian('wilayah')||'Semua',(r.total/10000).toFixed(4),
                       r.order,r.customer,(r.average/10000).toFixed(2)])];
  const blob=new Blob(['\uFEFF'+isi.map(r=>r.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a');
  a.download='superstore-'+(isian('tahun')||'2015-2018')+'-'+(isian('wilayah')||'semua')+'.csv';
  a.href=URL.createObjectURL(blob);
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
let tahunList;
async function mulai() {
  await document.fonts.ready;
  tahunList=[...new Set(transaksi.map(r=>r.periode.slice(0,4)))].sort();
  const wilayahList=[...new Set(transaksi.map(r=>r.wilayah))].sort();
  for (const tahun of [...tahunList].reverse()) el('tahun').add(new Option(tahun,tahun));
  for (const w of wilayahList) el('wilayah').add(new Option(w,w));
  buatGrafik();
  el('tahun').onchange=el('wilayah').onchange=perbarui;
  el('resetFilter').onclick=()=>{
    el('tahun').value=el('wilayah').value=''; triwulan=false; perbarui();
  };
  el('monthly').onclick=()=>{triwulan=false;tren()};
  el('quarterly').onclick=()=>{triwulan=true;tren()};
  el('semua').onclick=()=>tampilTabel('Penjualan per subkategori',
    ['Peringkat','Subkategori','Penjualan'],subkategori.map(([k,n],i)=>[i+1,k,uang(n,2)]));
  el('tabel').onclick=()=>tampilTabel('Ringkasan bulanan',
    ['Bulan','Penjualan','Pesanan','Pelanggan unik','Rata-rata per pesanan'],
    bulanan.map(r=>[namaBulan(r.kode),uang(r.total,2),angka(r.order),angka(r.customer),uang(r.average,2)]));
  el('tutup').onclick=()=>el('modal').close();
  el('ekspor').onclick=ekspor;
  perbarui();
}
mulai().catch(error=>{
  el('error').hidden=false;
  el('error').textContent='Dashboard gagal dimuat. Pastikan data.js dan chart.umd.js tersedia di folder yang sama.';
  console.error(error);
});
