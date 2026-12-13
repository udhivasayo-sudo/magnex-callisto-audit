'use strict';
const copy={
 en:{home:'Home',title:'Development dashboard',loading:'Loading project status…',sale:'Presale',closed:'Closed. No payments accepted.',mainnet:'Mainnet',disabled:'Deployment and purchases are disabled.',audit:'Audit',pending:'Independent audit pending.',walletTitle:'Read-only EVM wallet',connect:'Connect wallet',notConnected:'Not connected. This page never requests signing.',account:'Account',network:'Network',balance:'Native balance',walletNotice:'This prototype reads the connected EVM account, network and native balance only. It does not generate or store keys, sign transactions, or support Solana.',allocationTitle:'Proposed token allocation',allocationNotice:'Draft figures are informational and are not a live token balance or investment offer.',feeTitle:'Proposed trading fee',feeText:'1% on buys and 1% on sells, burned directly. Applies only to registered V2-style AMM pairs; wallet-to-wallet and presale transfers are exempt. Pool-to-pool transfers incur both fees.',footer:'Development only. Not an investment offer.',presaleOff:'Closed',mainnetOff:'Disabled',auditOff:'Pending',walletMissing:'No EVM wallet extension was found.',walletDenied:'Wallet connection was not approved.',walletError:'Could not read wallet information.',networkNames:{1:'Ethereum',56:'BNB Chain',97:'BNB Testnet',137:'Polygon',42161:'Arbitrum',8453:'Base',10:'Optimism',11155111:'Sepolia'}},
 id:{home:'Beranda',title:'Dashboard pengembangan',loading:'Memuat status proyek…',sale:'Presale',closed:'Ditutup. Tidak menerima pembayaran.',mainnet:'Mainnet',disabled:'Deployment dan pembelian dinonaktifkan.',audit:'Audit',pending:'Audit independen belum selesai.',walletTitle:'Dompet EVM hanya-baca',connect:'Hubungkan dompet',notConnected:'Belum terhubung. Halaman ini tidak pernah meminta tanda tangan.',account:'Akun',network:'Jaringan',balance:'Saldo native',walletNotice:'Prototipe ini hanya membaca akun EVM, jaringan, dan saldo native. Tidak membuat atau menyimpan kunci, menandatangani transaksi, atau mendukung Solana.',allocationTitle:'Usulan alokasi token',allocationNotice:'Angka draft hanya informasi, bukan saldo token aktual atau penawaran investasi.',feeTitle:'Usulan fee perdagangan',feeText:'1% untuk pembelian dan 1% untuk penjualan, langsung dibakar. Hanya berlaku pada pair AMM gaya V2 yang terdaftar; transfer antar-dompet dan presale dikecualikan. Transfer antar-pool terkena kedua fee.',footer:'Hanya untuk pengembangan. Bukan penawaran investasi.',presaleOff:'Ditutup',mainnetOff:'Dinonaktifkan',auditOff:'Menunggu',walletMissing:'Ekstensi dompet EVM tidak ditemukan.',walletDenied:'Koneksi dompet tidak disetujui.',walletError:'Tidak dapat membaca informasi dompet.',networkNames:{1:'Ethereum',56:'BNB Chain',97:'BNB Testnet',137:'Polygon',42161:'Arbitrum',8453:'Base',10:'Optimism',11155111:'Sepolia'}}
};
const $=id=>document.getElementById(id);
let language='en',generation=0;
function setLanguage(lang){
 language=lang;document.documentElement.lang=lang;
 for(const node of document.querySelectorAll('[data-i18n]'))node.textContent=copy[lang][node.dataset.i18n]||node.textContent;
 $('language').textContent=lang==='en'?'ID':'EN';
 $('language').setAttribute('aria-label',lang==='en'?'Ganti bahasa':'Change language');
}
$('language').addEventListener('click',()=>setLanguage(language==='en'?'id':'en'));
setLanguage('en');
async function loadStatus(){
 try{
  const response=await fetch('/api/v1/status',{headers:{Accept:'application/json'},cache:'no-store'});
  if(!response.ok)throw Error();
  const status=await response.json();
  $('project-status').textContent=status.project+' · '+status.stage;
  $('sale-status').textContent=status.presaleEnabled?'Enabled':'Disabled';
  $('mainnet-status').textContent=status.mainnetEnabled?'Enabled':'Disabled';
  $('audit-status').textContent=status.auditCompleted?'Complete':'Pending';
 }catch{
  $('project-status').textContent='API status unavailable. This page remains read-only.';
  $('sale-status').textContent=copy[language].presaleOff;
  $('mainnet-status').textContent=copy[language].mainnetOff;
  $('audit-status').textContent=copy[language].auditOff;
 }
}
function formatNative(raw){
 const value=BigInt(raw),scale=10n**18n,whole=value/scale;
 const fraction=(value%scale).toString().padStart(18,'0').replace(/0+$/,'').slice(0,8);
 return whole.toString()+(fraction?'.'+fraction:'');
}
async function refresh(request=false){
 const run=++generation;
 for(const id of ['account','chain','balance'])$(id).textContent='—';
 try{
  const provider=window.ethereum;
  if(!provider)throw Object.assign(Error(),{kind:'missing'});
  const accounts=await provider.request({method:request?'eth_requestAccounts':'eth_accounts'});
  if(run!==generation)return;
  if(!accounts.length){$('wallet-status').textContent=copy[language].notConnected;return;}
  const [chain,raw]=await Promise.all([
   provider.request({method:'eth_chainId'}),
   provider.request({method:'eth_getBalance',params:[accounts[0],'latest']})
  ]);
  if(run!==generation)return;
  const id=Number(BigInt(chain)),names=copy[language].networkNames;
  const units={1:'ETH',56:'BNB',97:'tBNB',137:'POL',42161:'ETH',8453:'ETH',10:'ETH',11155111:'Sepolia ETH'};
  $('account').textContent=accounts[0];
  $('chain').textContent=(names[id]||'EVM')+' (chain '+id+')';
  $('balance').textContent=formatNative(raw)+' '+(units[id]||'native');
  $('wallet-status').textContent='Live network data · read only';
 }catch(error){
  if(run!==generation)return;
  const key=error.kind==='missing'?'walletMissing':error.code===4001?'walletDenied':'walletError';
  $('wallet-status').textContent=copy[language][key];
 }
}
$('connect').addEventListener('click',()=>refresh(true));
window.ethereum?.on?.('accountsChanged',()=>refresh());
window.ethereum?.on?.('chainChanged',()=>refresh());
loadStatus();refresh();