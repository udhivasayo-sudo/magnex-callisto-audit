'use strict';
const messages = {
  en: {
    navAbout:'About',navIndustry:'Industry',navTokenomics:'Tokenomics',navSale:'Presale',navWallet:'Wallet',navTransparency:'Transparency',navRoadmap:'Roadmap',navContact:'Contact',
    heroTitle:'Engineering the future of intelligent industry.',stage:'DEVELOPMENT STAGE / PRESALE CLOSED',heroBody:'Developing industrial magnet supply for intelligent machines.',explore:'Explore MAGNEX',economics:'Proposed token economics',
    proposedPrice:'Illustrative proposed price per MGNX',softCap:'Draft soft cap',network:'Planned network',supply:'Proposed supply',saleLocked:'Presale closed',reviewPending:'Audit and legal review pending. No payments accepted.',
    aboutTitle:'About MAGNEX',aboutBody:'Our goal is to develop a magnet supply business for robotics and automation. Commercial agreements are not verified.',industryTitle:'Industry focus',magnetsBody:'Planned sourcing and supply of permanent magnets.',roboticsBody:'Target applications include servo motors, actuators and automation.',
    tokenTitle:'Proposed MGNX token allocation',fixedSupply:'Proposed fixed supply: 1 billion MGNX. Token has not launched.',liquidityShare:'Liquidity — 26%',reserveShare:'Reserve — 21%',teamShare:'Team — 5%',communityShare:'Community — 3%',
    saleTitle:'Proposed presale terms',tokenPrice:'Illustrative price per token',draftDuration:'Unapproved draft duration',saleTerms:'Draft vesting: 20% at TGE and 80% linearly over 12 months. Full refund if the soft cap is missed is a proposal, subject to final terms and audited implementation.',noPayments:'Not open. No payments accepted. No returns are guaranteed.',
    plannerTitle:'Illustrative allocation planner',amountLabel:'Illustrative USD amount',estimated:'Estimated MGNX',atTge:'20% at TGE',vested:'80% vesting',simulationOnly:'Illustration only. No payment, reservation or return guarantee.',
    walletTitle:'Wallet connection',connectWallet:'Connect EVM wallet',readOnly:'Not connected. Read-only access.',walletLimit:'This prototype reads an injected EVM account only. It does not create or store keys, sign transactions, or support Solana.',
    proceedsTitle:'Illustrative use of full-cap proceeds',liquidity:'Liquidity',businessDevelopment:'Business development',reserve:'Reserve',proceedsNote:'Illustrative only; not funds raised. Audit funding arrangements are pending.',faq:'Frequently asked questions',qOpen:'Is the presale open?',aOpen:'No. Payments are disabled pending independent audit, legal review and explicit approval.',qRisk:'What are the risks?',aRisk:'The token may lose all value. Business plans, liquidity and launch are not guaranteed.',
    roadmapTitle:'Roadmap',road1:'Corporate website and infrastructure',road2:'Contract development and local testing',road3:'Wallet and dashboard implementation',road4:'Independent audit and legal review',road5:'Any launch subject to approval and release gates',
    contactTitle:'Contact',contactBody:'Official contact details have not yet been verified for publication.',footer:'Development stage. Not an offer to sell securities or tokens.',
    disconnected:'Not connected. Read-only access.',walletMissing:'No EVM wallet extension was found.',walletDenied:'Wallet connection was not approved.',walletError:'Could not read the wallet.'
  },
  id: {
    navAbout:'Tentang',navIndustry:'Industri',navTokenomics:'Tokenomik',navSale:'Presale',navWallet:'Dompet',navTransparency:'Transparansi',navRoadmap:'Peta jalan',navContact:'Kontak',
    heroTitle:'Merekayasa masa depan industri cerdas.',stage:'TAHAP PENGEMBANGAN / PRESALE DITUTUP',heroBody:'Mengembangkan pasokan magnet industri untuk mesin cerdas.',explore:'Jelajahi MAGNEX',economics:'Usulan ekonomi token',
    proposedPrice:'Usulan ilustratif harga per MGNX',softCap:'Draft soft cap',network:'Jaringan yang direncanakan',supply:'Usulan suplai',saleLocked:'Presale ditutup',reviewPending:'Audit dan tinjauan hukum belum selesai. Tidak menerima pembayaran.',
    aboutTitle:'Tentang MAGNEX',aboutBody:'Tujuan kami mengembangkan bisnis pasokan magnet untuk robotika dan otomasi. Perjanjian komersial belum terverifikasi.',industryTitle:'Fokus industri',magnetsBody:'Rencana pengadaan dan pasokan magnet permanen.',roboticsBody:'Aplikasi sasaran meliputi motor servo, aktuator, dan otomasi.',
    tokenTitle:'Usulan alokasi token MGNX',fixedSupply:'Usulan suplai tetap: 1 miliar MGNX. Token belum diluncurkan.',liquidityShare:'Likuiditas — 26%',reserveShare:'Cadangan — 21%',teamShare:'Tim — 5%',communityShare:'Komunitas — 3%',
    saleTitle:'Usulan ketentuan presale',tokenPrice:'Harga ilustratif per token',draftDuration:'Durasi draft belum disetujui',saleTerms:'Jadwal vesting draft: 20% saat TGE dan 80% linear selama 12 bulan. Pengembalian penuh jika soft cap tidak tercapai masih berupa usulan, menunggu ketentuan final dan implementasi yang diaudit.',noPayments:'Belum dibuka. Tidak menerima pembayaran. Tidak ada jaminan keuntungan.',
    plannerTitle:'Kalkulator alokasi ilustratif',amountLabel:'Jumlah USD ilustratif',estimated:'Perkiraan MGNX',atTge:'20% saat TGE',vested:'80% vesting',simulationOnly:'Ilustrasi saja. Bukan pembayaran, reservasi, atau jaminan keuntungan.',
    walletTitle:'Koneksi dompet',connectWallet:'Hubungkan dompet EVM',readOnly:'Belum terhubung. Akses hanya-baca.',walletLimit:'Prototipe ini hanya membaca akun EVM dari ekstensi browser. Tidak membuat atau menyimpan kunci, menandatangani transaksi, atau mendukung Solana.',
    proceedsTitle:'Ilustrasi penggunaan dana pada hard cap',liquidity:'Likuiditas',businessDevelopment:'Pengembangan bisnis',reserve:'Cadangan',proceedsNote:'Hanya ilustrasi; bukan dana yang telah dihimpun. Pengaturan pendanaan audit belum ditetapkan.',faq:'Pertanyaan umum',qOpen:'Apakah presale sudah dibuka?',aOpen:'Belum. Pembayaran dinonaktifkan sambil menunggu audit independen, tinjauan hukum, dan persetujuan eksplisit.',qRisk:'Apa risikonya?',aRisk:'Nilai token dapat turun hingga nol. Rencana bisnis, likuiditas, dan peluncuran tidak dijamin.',
    roadmapTitle:'Peta jalan',road1:'Infrastruktur dan situs perusahaan',road2:'Pengembangan kontrak dan pengujian lokal',road3:'Implementasi dompet dan dashboard',road4:'Audit independen dan tinjauan hukum',road5:'Peluncuran hanya setelah persetujuan dan seluruh persyaratan rilis terpenuhi',
    contactTitle:'Kontak',contactBody:'Informasi kontak resmi belum diverifikasi untuk dipublikasikan.',footer:'Tahap pengembangan. Bukan penawaran penjualan sekuritas atau token.',
    disconnected:'Belum terhubung. Akses hanya-baca.',walletMissing:'Ekstensi dompet EVM tidak ditemukan.',walletDenied:'Koneksi dompet tidak disetujui.',walletError:'Tidak dapat membaca dompet.'
  }
};
const languageButton=document.getElementById('language');
function setLanguage(lang){
  document.documentElement.lang=lang;
  for(const node of document.querySelectorAll('[data-i18n]')){
    const translated=messages[lang][node.dataset.i18n];
    if(translated) node.textContent=translated;
  }
  languageButton.textContent=lang==='en'?'ID':'EN';
  languageButton.setAttribute('aria-label',lang==='en'?'Ganti bahasa':'Change language');
  try{localStorage.setItem('magnex-language',lang);}catch{}
}
const savedLanguage=(()=>{try{return localStorage.getItem('magnex-language');}catch{return null;}})();
setLanguage(savedLanguage==='id'?'id':'en');
languageButton.addEventListener('click',()=>setLanguage(document.documentElement.lang==='en'?'id':'en'));

const amount=document.getElementById('usd');
if(amount){
  const format=n=>n.toLocaleString(document.documentElement.lang==='id'?'id-ID':'en-US',{maximumFractionDigits:4});
  const update=()=>{
    const n=Number(amount.value);
    const valid=Number.isFinite(n)&&n>=0&&n<=1000000&&amount.value!=='';
    const values=[['estimate-total',n*400],['estimate-tge',n*80],['estimate-vest',n*320]];
    for(const [id,value] of values) document.getElementById(id).textContent=valid?format(value):'—';
    amount.setAttribute('aria-invalid',String(!valid));
  };
  amount.addEventListener('input',update);
  languageButton.addEventListener('click',update);
  update();
}
const connect=document.getElementById('wallet-connect');
if(connect){
  const info=document.getElementById('wallet-info');
  let sequence=0;
  const message=key=>messages[document.documentElement.lang][key];
  async function refresh(request=false){
    const run=++sequence;
    try{
      const provider=window.ethereum;
      if(!provider){info.textContent=message('walletMissing');return;}
      const accounts=await provider.request({method:request?'eth_requestAccounts':'eth_accounts'});
      if(run!==sequence)return;
      if(!accounts.length){info.textContent=message('disconnected');return;}
      const chain=await provider.request({method:'eth_chainId'});
      if(run===sequence)info.textContent=accounts[0]+' | Chain ID '+BigInt(chain)+' | Read-only';
    }catch(error){
      if(run!==sequence)return;
      info.textContent=error?.code===4001?message('walletDenied'):message('walletError');
    }
  }
  connect.addEventListener('click',()=>refresh(true));
  window.ethereum?.on?.('accountsChanged',()=>refresh());
  window.ethereum?.on?.('chainChanged',()=>refresh());
  languageButton.addEventListener('click',()=>{if(info.textContent.includes('Chain ID'))return;info.textContent=message('disconnected');});
}