import { PUBLIC_HEADER_HTML, PUBLIC_FOOTER_HTML, BINER_BRAND_DARK_HTML, BINER_BRAND_LIGHT_HTML, PUBLIC_SHELL_CSS } from './public-shell.js';
import { IMMUTABLE_INSTRUMENTS } from './config/catalog.js';
export const APP_HTML = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#ffffff"><meta name="description" content="BINER digital asset wallet and trading platform"><link rel="icon" type="image/webp" href="/brand/biner-favicon.webp"><link rel="apple-touch-icon" href="/brand/biner-favicon.webp"><link rel="manifest" href="/manifest.webmanifest"><title>Biner | BINER</title>
<style>
:root{
 color-scheme:dark;
 --bg:#071629;
 --panel:#0d223a;
 --panel2:#173a5c;
 --line:rgba(130,164,197,.22);
 --text:#f3f7fb;
 --muted:#a8b7c8;
 --gold:#00d5e8;
 --green:#20b981;
 --red:#ef5b63;
 --blue:#00d5e8;
 --primary:#00d5e8;
 --accent:#00d5e8;
 --neon:#00d5e8;
 --card:linear-gradient(155deg,rgba(15,35,57,.98),rgba(9,24,42,.98));
 --soft:rgba(130,164,197,.10);
}body{margin:0;background:radial-gradient(circle at 70% -10%,#1d3155 0,transparent 32%),var(--bg);color:var(--text);font:15px/1.45 Inter,ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif;padding-bottom:88px}button,input,select{font:inherit}button{cursor:pointer;border:0;padding:12px 15px;background:var(--gold);color:#1a1b20;font-weight:800}button:disabled{opacity:.45;}input,select{width:100%;background:#091322;border:1px solid var(--line);border-radius:11px;color:var(--text);padding:12px;outline:none}input:focus,select:focus{border-color:var(--gold)}label{display:block;color:var(--muted);font-size:12px;margin:9px 0 5px}.wrap{width:min(1180px,100%);margin:auto;padding:0 18px}.top{position:sticky;top:0;z-index:5;background:#0a1020eF;border-bottom:1px solid #22304a;backdrop-filter:blur(18px)}.topin{display:flex;align-items:center;justify-content:space-between;gap:14px}.brand{display:flex;align-items:center;gap:10px;font-weight:900;letter-spacing:.12em}.brandmark{width:38px;height:38px;display:grid;place-items:center;border-radius:12px;background:linear-gradient(145deg,#55e8f0,#087f9d);color:#162033;font-size:20px}.brand small{display:block;color:var(--muted);font-size:10px;letter-spacing:.22em}.status{font-size:11px;padding:6px 9px;border-radius:999px;background:#4c3b1b;color:#7dece3}.grid{display:grid;grid-template-columns:repeat(12,1fr);}.card{background:linear-gradient(145deg,#142039,#0f192c);border:1px solid var(--line);border-radius:19px;padding:18px;box-shadow:0 12px 35px #0003}.span12{grid-column:span 12}.span8{grid-column:span 8}.span7{grid-column:span 7}.span6{grid-column:span 6}.span5{grid-column:span 5}.span4{grid-column:span 4}.kicker{color:var(--gold);font-size:11px;font-weight:900;letter-spacing:.16em}.title{font-size:clamp(26px,4vw,42px);line-height:1.1;margin:7px 0 10px;font-weight:900}.muted{color:var(--muted)}.tiny{font-size:11px;color:var(--muted)}.balance{font-size:clamp(30px,5vw,48px);font-weight:900;letter-spacing:-.04em;margin:5px 0}.row{display:flex;align-items:center;gap:10px}.between{justify-content:space-between}.wraprow{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.pill{border:1px solid var(--line);background:#0c1729;color:#bdcbe0;border-radius:999px;padding:6px 10px;font-size:11px}.market{display:grid;grid-template-columns:1fr auto;gap:3px 10px;padding:13px 0;border-bottom:1px solid #26344a}.market:last-child{border:0}.actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.actions>*{flex:1}.tabs{display:flex;gap:8px;overflow:auto;margin:10px 0 16px}.tabs button{white-space:nowrap}.tabs button.active{background:var(--gold)}.formgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.amountbox{display:flex;gap:8px;align-items:stretch}.amountbox button{min-width:44px;padding:8px}.presets{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px}.presets button{padding:7px 10px;font-size:12px}.sidebtn{flex:1;font-size:16px;padding:15px}.sidebtn.long{background:#166447;color:#c8ffe9}.sidebtn.short{background:#672d3a;color:#ffe2e5}.chart{height:190px;width:100%;background:linear-gradient(180deg,#182c49,#0d1729);border-radius:13px;border:1px solid #293a55}.bookrow{display:flex;justify-content:space-between;font-size:12px;padding:5px 0;border-bottom:1px solid #1e2c43}.bookline{height:5px;border-radius:9px;background:#284c46;margin-top:3px}.bookline.ask{background:#67333d}.listrow{padding:12px 0;border-bottom:1px solid #24334a}.listrow:last-child{border:0}.auth-screen{padding-bottom:24px}.overflow-x-auto{max-width:100%;overflow-x:auto;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch}.overflow-x-auto table{display:table}.listrow{overflow-wrap:anywhere;min-width:0}.admin-tabs{-webkit-overflow-scrolling:touch}.admin-tabs button{flex:0 0 auto}.notice{background:#2d291b;border:1px solid #63502a;color:#c5e8f1;padding:12px;font-size:12px;margin:12px 0}.toast{position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:20;max-width:90vw;background:#1a2942;border:1px solid #4c6487;color:#fff;border-radius:12px;padding:12px 16px;box-shadow:0 8px 30px #0008}.bottom{position:fixed;z-index:80;bottom:0;left:0;right:0;background:#0a1020f5;border-top:1px solid #283853;backdrop-filter:blur(16px);padding:8px 8px calc(8px + env(safe-area-inset-bottom));display:none}.bottomin{display:grid;grid-template-columns:repeat(4,1fr);align-items:stretch;max-width:650px;margin:auto}.navbtn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:64px;width:100%;touch-action:manipulation;cursor:pointer;pointer-events:auto;color:#91a2bc;padding:10px 4px;border-radius:12px;}.navbtn b{display:block;margin-bottom:2px}.hidden{display:none!important}.empty{text-align:center;padding:25px;color:var(--muted)}table{width:100%;border-collapse:collapse;}td,th{text-align:left;padding:9px 6px;border-bottom:1px solid #26344a}.tag{font-size:10px;padding:4px 7px;border-radius:20px;background:#26354e;color:#d6e3f8}
@media(max-width:760px){.wrap{padding:0 13px}.grid{gap:11px}.span8,.span7,.span6,.span5,.span4{grid-column:span 12}.chart{height:165px}.title{font-size:29px}.top .pill{display:none}.formgrid{grid-template-columns:1fr}.span6.mobilehalf{grid-column:span 6}}

.nx-home{display:flex;flex-direction:column;margin:0 auto;padding-bottom:20px}
.nx-home-header{height:64px;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:2px 3px 12px;border-bottom:1px solid rgba(134,164,144,.2)}
.nx-home-brand{display:flex;align-items:center;gap:11px}
.nx-home-logo{width:42px;height:42px;display:grid;place-items:center;border:1px solid rgba(0,213,232,.32);border-radius:50%;background:radial-gradient(circle,#286c49,#102a1c 70%);color:#00d5e8;font-size:20px;font-weight:900}
.nx-home-brand>span:last-child{display:flex;flex-direction:column;gap:3px}
.nx-home-brand b i{color:#00d5e8;font-style:normal}
.nx-home-notification{position:relative;width:40px;height:40px;padding:0;border:1px solid rgba(137,164,145,.26);border-radius:50%;background:#0d1b12;color:#c8d7cc;font-size:21px}
.nx-home-notification i{position:absolute;top:5px;right:5px;width:8px;height:8px;border-radius:50%;background:#ef3b50}
.nx-home-portfolio{position:relative;overflow:hidden;border:1px solid rgba(79,157,107,.42);border-radius:23px;background:radial-gradient(ellipse at 84% 15%,rgba(63,151,91,.34),transparent 48%),linear-gradient(138deg,#12462d,#0a2518);box-shadow:0 13px 32px rgba(0,0,0,.2)}
.nx-home-eyebrow{font-size:9px;color:#7dece3;font-weight:900;letter-spacing:.17em}
.nx-home-portfolio>small{display:block;margin-top:17px;color:#a9c2b0;font-size:11px}
.nx-home-portfolio>strong{display:block;margin-top:5px;font-size:clamp(25px,7vw,34px);font-variant-numeric:tabular-nums;letter-spacing:-.035em}
.nx-home-balances{display:flex;flex-wrap:wrap;gap:20px;margin-top:16px;color:#9ab4a2;font-size:11px}
.nx-home-balances b{margin-left:6px;color:#00d5e8}
.nx-home-status{display:flex;align-items:center;gap:7px;margin-top:18px;padding-top:12px;border-top:1px solid rgba(255,255,255,.1);color:#8da997;font-size:9px;letter-spacing:.12em;font-weight:800}
.nx-home-status i{width:7px;height:7px;border-radius:50%;background:#20d998;box-shadow:0 0 8px #20d998}
.nx-home-section{display:flex;flex-direction:column;}
.nx-home-section-title{display:flex;align-items:center;justify-content:space-between;gap:10px}
.nx-home-section-title small{font-size:10px;color:#83968a;text-align:right}
.nx-home-actions{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));}
.nx-home-actions button{min-width:0;display:flex;flex-direction:column;align-items:center;gap:5px;padding:11px 3px;border:1px solid rgba(130,162,139,.19);background:#0e1d13;color:#eaf3ec}
.nx-home-actions i{width:36px;height:36px;display:grid;place-items:center;border-radius:12px;background:rgba(0,213,232,.13);border:1px solid rgba(0,213,232,.22);color:#00d5e8;font-size:21px;font-style:normal}
.nx-home-actions b{font-size:10px}
.nx-home-actions small{font-size:8px;color:#829489}
.nx-home-start-trade{width:100%;display:flex;align-items:center;gap:12px;padding:13px 14px;border:1px solid rgba(139,159,144,.18);background:linear-gradient(100deg,#102319,#0b170f);color:#edf5ef;text-align:left}
.nx-home-start-trade>span:first-child{width:39px;height:39px;display:grid;place-items:center;border-radius:12px;background:rgba(0,213,232,.14);color:#00d5e8;font-size:22px}
.nx-home-start-trade>span:nth-child(2){display:flex;flex:1;flex-direction:column;gap:4px}
.nx-home-start-trade b{font-size:12px}
.nx-home-start-trade small{font-size:10px;color:#7dece3}
.nx-home-start-trade>strong{color:#91a79a;font-size:23px}
.nx-home-banner{position:relative;min-height:126px;overflow:hidden;display:flex;align-items:center;padding:17px 18px;border:1px solid rgba(123,148,129,.17);border-radius:18px;background:radial-gradient(circle at 92% 75%,rgba(21,115,74,.4),transparent 42%),linear-gradient(110deg,#090f0b,#14231a 65%,#08170e)}
.nx-home-banner>div{position:relative;z-index:1;max-width:78%}
.nx-home-banner b{font-size:17px;line-height:1.08;letter-spacing:.05em}
.nx-home-banner p{margin:7px 0 0;color:#9eaea2;font-size:9px;line-height:1.45}
.nx-home-banner>span{position:absolute;right:11%;bottom:21px;color:#00d5e8;font-size:39px}
.nx-home-banner>i{position:absolute;right:8%;bottom:-40px;width:120px;height:120px;border:10px solid rgba(27,130,80,.2);transform:rotate(45deg)}
.nx-home-ticker{overflow:hidden;padding:9px 0;border-top:1px solid rgba(119,153,130,.16);border-bottom:1px solid rgba(119,153,130,.16);background:#08130c}
.nx-home-ticker>small{display:block;padding:0 3px 7px;color:#84978b;font-size:8px;letter-spacing:.15em;font-weight:800}
.nx-ticker-viewport{overflow:hidden;white-space:nowrap}
.nx-ticker-track{display:inline-flex;gap:27px;min-width:max-content;animation:nx-market-scroll 35s linear infinite;color:#d5e1d8;font-size:10px}
.nx-ticker-item em{font-style:normal}
@keyframes nx-market-scroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.nx-market-list{border-top:1px solid rgba(119,153,130,.15)}
.nx-market-row{display:flex;align-items:center;gap:10px;min-height:88px;padding:11px 2px;border-bottom:1px solid rgba(119,153,130,.14)}.nx-market-row.is-tradable{width:100%;text-align:left;font:inherit;color:inherit;background:transparent;border-left:0;border-right:0;border-top:0;border-radius:0;cursor:pointer}
.nx-token{display:grid;place-items:center;border-radius:50%;background:rgba(183,48,60,.18);color:#f17880;font-size:11px;font-weight:900}
.nx-token.is-usdt{background:rgba(5,156,112,.16);color:#20d69f}
.nx-market-name{display:flex;flex:1;min-width:0;flex-direction:column;gap:4px}
.nx-market-name b{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nx-market-name small{font-size:9px;color:#88998d}
.nx-market-spark{width:48px;flex:0 0 48px;height:22px}
.nx-market-price{width:92px;flex:0 0 92px;display:flex;flex-direction:column;align-items:flex-end;gap:3px;font-variant-numeric:tabular-nums}
.nx-market-price b{font-size:12px}
.nx-market-price small{font-size:10px}
.nx-market-arrow{color:#899b8f;font-size:20px}
@media(max-width:390px){.nx-home-actions{gap:5px}.nx-home-actions small{font-size:7px}.nx-market-row{gap:7px}.nx-token{width:38px;height:38px;flex-basis:38px}.nx-market-price{width:82px;flex-basis:82px}.nx-market-spark{width:39px;flex-basis:39px}}

.nx-profile{gap:14px}
.nx-profile-hero{padding:19px;border:1px solid rgba(67,154,104,.38);border-radius:22px;background:linear-gradient(138deg,#10422b,#092419)}
.nx-profile-account{display:flex;align-items:center;gap:13px}
.nx-profile-account>div{display:flex;flex:1;min-width:0;flex-direction:column;gap:6px}
.nx-profile-account small{color:#9dbba8;font-size:9px;letter-spacing:.16em}
.nx-profile-logo{width:42px;height:42px;display:grid;place-items:center;border:1px solid rgba(0,213,232,.32);border-radius:50%;background:#153d29;color:#00d5e8;font-weight:900;font-size:20px}
.nx-account-id{display:flex;align-items:center;gap:9px}
.nx-account-id b{font-size:17px}
.nx-account-id button{width:30px;height:30px;padding:0;border:1px solid rgba(132,181,149,.2);border-radius:9px;background:rgba(210,230,216,.08);color:#dbe9df}
.nx-verified{width:max-content;border-radius:18px;background:rgba(32,183,127,.16);padding:5px 9px;color:#74dcae;font-size:8px;font-weight:900}
.nx-profile-total{position:relative;margin-top:18px;padding-top:14px;border-top:1px solid rgba(255,255,255,.1)}
.nx-profile-total small{display:block;color:#a3bba9;font-size:11px}
.nx-profile-total>b{display:block;margin-top:5px;font-size:clamp(25px,7vw,33px)}
.nx-profile-total>span{display:block;margin-top:5px;color:#9bb4a4;font-size:10px}
.nx-profile-panel,.nx-menu-panel{overflow:hidden;border:1px solid rgba(123,157,133,.18);border-radius:18px;background:#0c1e13}
.nx-profile-panel{padding:14px}
.nx-panel-heading{display:flex;align-items:center;gap:10px;margin-bottom:12px}
.nx-panel-heading>span:nth-child(2){display:flex;flex:1;flex-direction:column;gap:3px}
.nx-panel-heading b{font-size:13px}
.nx-panel-heading small{color:#819487;font-size:9px}
.nx-panel-icon{width:35px;height:35px;display:grid;place-items:center;border-radius:12px;background:rgba(34,191,143,.1);color:#26d59d;font-size:17px}
.nx-status{width:max-content;padding:5px 9px;border-radius:20px;font-size:8px;font-weight:900}
.nx-status.settled{background:rgba(26,189,136,.14);color:#22d09a}
.nx-status.pending{background:rgba(212,166,64,.15);color:#e6bb5e}
.nx-profile-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 0;border-top:1px solid rgba(128,160,137,.13);font-size:11px}
.nx-profile-row>span{color:#879b8d}
.nx-profile-row>b{font-size:11px}
.nx-account-value{display:flex;align-items:center;gap:8px}
.nx-account-value b{font-size:11px}
.nx-account-value button{padding:0;border:0;background:transparent;color:#97ac9d;font-size:16px}
.nx-account-note{margin-top:8px;padding:11px;border:1px solid rgba(191,146,49,.23);border-radius:13px;background:rgba(156,114,24,.08);color:#a9b8ac;font-size:9px;line-height:1.5}
.nx-empty-account{display:flex;flex-direction:column;align-items:center;gap:8px;padding:18px 8px;text-align:center}
.nx-empty-account b{font-size:11px}
.nx-empty-account small{max-width:250px;color:#87998d;font-size:9px;line-height:1.5}
.nx-empty-account button{padding:8px 14px;border:1px solid rgba(31,193,143,.25);border-radius:11px;background:rgba(31,193,143,.08);color:#29d4a0;font-size:10px}
.nx-profile-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.nx-profile-actions button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 4px;border:1px solid rgba(127,162,139,.18);border-radius:14px;background:#10241a;color:#eff5ef;font-size:10px}
.nx-profile-actions i{font-size:21px;color:#20d1a0;font-style:normal}
.nx-profile-actions button:nth-child(2) i{color:#e6be4f}
.nx-profile-actions button:nth-child(3) i{color:#5bc6d2}
.nx-menu-panel{padding:0}
.nx-menu-heading{display:flex;flex-direction:column;gap:3px;padding:13px 15px;border-bottom:1px solid rgba(128,160,137,.13)}
.nx-menu-heading b{font-size:13px}
.nx-menu-heading small{font-size:9px;color:#84988b}
.nx-menu-panel>button{display:flex;align-items:center;gap:11px;width:100%;padding:11px 15px;border:0;border-bottom:1px solid rgba(128,160,137,.11);background:transparent;color:#e7f1e9;text-align:left}
.nx-menu-panel>button>span:first-child{width:34px;height:34px;display:grid;place-items:center;border-radius:11px;background:#0d1b12;color:#aabaae;font-size:17px}
.nx-menu-panel>button>span:nth-child(2){display:flex;flex:1;flex-direction:column;gap:3px}
.nx-menu-panel>button b{font-size:10px}
.nx-menu-panel>button small{color:#819487;font-size:8px}
.nx-menu-panel>button>i{color:#829588;font-size:18px;font-style:normal}
.nx-security{display:flex;align-items:flex-start;gap:11px;padding:13px;border:1px solid rgba(31,177,119,.22);border-radius:16px;background:rgba(20,107,69,.08)}
.nx-security>span{width:33px;height:33px;display:grid;place-items:center;border-radius:10px;background:rgba(30,191,140,.11);color:#26d39d;font-size:19px}
.nx-security>div{display:flex;flex:1;flex-direction:column;gap:4px}
.nx-security b{font-size:11px}
.nx-security small{color:#899f8e;font-size:9px;line-height:1.5}
.nx-logout{width:100%;padding:12px;border:1px solid rgba(226,70,80,.22);border-radius:14px;background:rgba(132,32,41,.09);color:#e76671;font-size:11px}
.nx-trade-modal-backdrop{position:fixed;z-index:120;inset:0;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(0,0,0,.76);}.nx-trade-modal{width:min(100%,390px);border:1px solid rgba(125,165,137,.22);border-radius:22px;background:linear-gradient(145deg,#10241a,#08140d);padding:20px;color:#edf5ee;box-shadow:0 25px 80px rgba(0,0,0,.55)}.nx-trade-modal h3{margin:0;text-align:center;font-size:17px}.nx-trade-modal-symbol{margin:8px 0 15px;text-align:center;color:#e2c16a;font-size:12px;font-weight:800}.nx-trade-modal-details{display:flex;flex-direction:column;gap:12px;padding:14px;border:1px solid rgba(132,166,140,.16);border-radius:15px;background:rgba(3,14,8,.42)}.nx-trade-modal-details>div,.nx-trade-result-box>div{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:11px}.nx-trade-modal-details span,.nx-trade-result-box span{color:#94a99a}.nx-trade-modal-details b,.nx-trade-result-box strong{font-size:11px;text-align:right}.nx-trade-modal-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:15px}.nx-trade-modal-actions button,.nx-trade-result>button{height:44px;border:1px solid rgba(132,166,140,.2);border-radius:13px;background:#14291d;color:#e8f2e9;font-size:11px;font-weight:800}.nx-trade-result{text-align:center}.nx-trade-result-icon{width:60px;height:60px;display:grid;place-items:center;margin:0 auto 12px;border:3px solid rgba(206,165,63,.48);border-radius:50%;background:rgba(176,128,26,.2);color:#edc24e;font-size:29px}.nx-trade-result h3{color:#edc24e;font-size:22px}.nx-trade-result-box{display:flex;flex-direction:column;gap:13px;margin-top:15px;padding:15px;border:1px solid rgba(206,165,63,.25);border-radius:15px;background:rgba(87,61,17,.14);text-align:left}.nx-trade-result-box>b{color:#edc24e;text-align:center;font-size:12px}.nx-trade-result-note{margin:12px 0;padding:12px;border:1px solid rgba(211,117,43,.22);border-radius:12px;background:rgba(145,77,29,.12);color:#dfae73;font-size:10px;text-align:left}.nx-trade-result>button{width:100%}.nx-history-tools{display:flex;flex-direction:column;gap:11px}.nx-search input{border:0;background:transparent;padding:0;color:#eef7ef;font-size:12px;box-shadow:none}.nx-history-filters{display:flex;gap:8px;padding:2px 0 5px;scrollbar-width:none}.nx-history-filters::-webkit-scrollbar{display:none}.nx-history-filters button{flex:0 0 auto;border:1px solid rgba(128,161,136,.18);border-radius:24px;background:#0d1e14;padding:8px 13px;color:#92a398;font-size:10px}.nx-history-list{display:flex;flex-direction:column;gap:12px}.nx-history-card{min-width:0;overflow:hidden;border:1px solid rgba(123,158,134,.18);border-radius:17px;background:linear-gradient(145deg,#102218,#09160e)}.nx-history-summary{display:block;padding:14px;cursor:pointer;list-style:none}.nx-history-summary::-webkit-details-marker{display:none}.nx-history-summary:focus-visible{outline:2px solid #27d49b;outline-offset:-3px;border-radius:16px}.nx-history-summary-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px;padding-top:9px;border-top:1px solid rgba(128,160,137,.13);color:#87998c;font-size:9px}.nx-history-expand-label{color:#27d49b;font-weight:700}.nx-history-expand-label i{display:inline-block;margin-left:4px;font-style:normal;transition:transform .2s}.nx-history-card[open] .nx-history-expand-label i{transform:rotate(45deg)}.nx-history-accordion-body{padding:0 14px 14px}.nx-history-accordion-body .nx-tx-details{margin-top:0}.nx-history-head,.nx-history-amount,.nx-tx-detail-row{display:flex;align-items:center;justify-content:space-between;gap:10px}.nx-history-head>b{font-size:12px}.nx-history-amount{margin-top:10px;align-items:flex-start}.nx-history-amount>b{font-size:13px;font-variant-numeric:tabular-nums}.nx-history-amount small{color:#84978a;font-size:9px;text-align:right}.nx-tx-details{display:flex;flex-direction:column;gap:7px;margin-top:10px;padding:10px;border:1px solid rgba(126,159,135,.15);border-radius:13px;background:rgba(2,12,7,.34)}.nx-tx-instrument{gap:9px;margin-bottom:2px;font-size:11px}.nx-tx-instrument span{padding:4px 8px;border-radius:16px;background:rgba(30,191,135,.13);color:#27d49b;font-size:8px;font-weight:900}.nx-tx-instrument span.is-short{background:rgba(220,68,76,.13);color:#f0767d}.nx-tx-detail-row{font-size:10px}.nx-tx-detail-row span{color:#93a599}.nx-tx-detail-row b{font-size:10px;font-variant-numeric:tabular-nums;text-align:right}.nx-tx-detail-row .positive,.nx-history-amount .positive{color:#1bd29a}.nx-tx-detail-row .negative,.nx-history-amount .negative{color:#f36f77}.nx-tx-detail-row .neutral{color:#e6c14f}.nx-tx-balance{border-top:1px solid rgba(128,160,137,.13);margin-top:2px;padding-top:9px;font-weight:800}.nx-tx-pending-note{color:#d9b65e;font-size:9px}.nx-history-date{margin-top:10px;padding-top:9px;border-top:1px solid rgba(128,160,137,.13);color:#87998c;font-size:9px;text-align:right}.nx-history-empty{display:flex;flex-direction:column;align-items:center;gap:7px;padding:36px 10px;text-align:center}.nx-history-empty span{font-size:26px;color:#809687}.nx-history-empty b{font-size:12px}.nx-history-empty small{color:#87998c;font-size:9px}
.nx-exchange-page{gap:18px}
.nx-exchange-heading{padding:20px 4px 18px;text-align:center}
.nx-exchange-heading h2{font-size:20px;font-weight:800;line-height:1.25}
.nx-exchange-heading span{display:block;margin-top:7px;color:#91a39a;font-size:13px}
.nx-exchange-form{position:relative;display:flex;flex-direction:column;gap:0}
.nx-exchange-card{position:relative;padding:22px 18px 20px;border:1px solid rgba(127,154,137,.23);border-radius:25px;background:linear-gradient(145deg,#101d15,#09130d)}
.nx-exchange-card-head{align-items:center;color:#95a59a;font-size:12px}
.nx-exchange-card-head b{font-size:12px;font-weight:600}
.nx-exchange-input-row{display:flex;align-items:center;gap:12px;margin-top:20px}
.nx-exchange-asset{flex:0 0 auto;display:flex;gap:8px;padding:15px 17px;border-radius:18px;background:#07120c;color:#f0f5f0;font-size:15px;font-weight:800}
.nx-exchange-asset.is-idr{background:#17241c}
.nx-exchange-asset.is-idr b{color:#f2bd23;font-size:20px}
.nx-exchange-input-row input{width:100%;min-width:0;height:62px;border:0;border-radius:19px;background:#06110b;padding:0 16px;color:#eef6ef;text-align:right;font-size:22px;font-weight:700;font-variant-numeric:tabular-nums;box-shadow:none}
.nx-exchange-input-row input[readonly]{color:#91a198}
.nx-exchange-all-row{display:flex;justify-content:flex-end;margin-top:12px}
.nx-exchange-all-button{min-height:38px;padding:0 15px;border:1px solid rgba(19,197,138,.42);border-radius:12px;background:rgba(19,197,138,.10);color:#4be0b0;font-size:12px;font-weight:800;box-shadow:none}
.nx-exchange-all-button:disabled{opacity:.42;cursor:not-allowed}
.nx-exchange-switch{position:relative;z-index:2;align-self:center;width:69px;height:69px;margin:-9px 0 -8px;border:7px solid #07110b;background:#13c58a;color:#052318;font-size:27px;font-weight:900;box-shadow:0 5px 18px rgba(0,0,0,.35)}
.nx-exchange-to{padding-top:27px;padding-bottom:27px}
.nx-exchange-rate{display:flex;flex-direction:column;gap:9px;margin-top:24px;padding:18px 16px;border:1px solid rgba(127,154,137,.23);border-radius:21px;background:#101c15}
.nx-exchange-rate>div{display:flex;justify-content:space-between;align-items:center;gap:10px;color:#95a59a;font-size:12px}
.nx-exchange-rate>div b{color:#eef5ef;font-size:15px;text-align:right}
.nx-exchange-rate>small{text-align:right;color:#8c9c91;font-size:11px}
.nx-exchange-submit{height:62px;margin-top:29px;border:0;border-radius:22px;background:#087451;color:#062318;font-size:16px;font-weight:900;box-shadow:0 8px 20px rgba(0,0,0,.15)}
@media(max-width:390px){.nx-exchange-card{padding:19px 15px}.nx-exchange-asset{padding:13px 12px}.nx-exchange-input-row{gap:8px}.nx-exchange-input-row input{height:58px;padding:0 11px;font-size:20px}.nx-exchange-rate>div b{font-size:13px}}

/* Biner mobile Trade workspace */
body.trade-page-active{background:#080e1b;color:#edf7ef}
.nx-home{position:relative}
.nx-trade-header{height:58px;display:flex;align-items:center;justify-content:space-between;padding:0 4px 11px;border-bottom:1px solid rgba(130,166,143,.2);position:relative}
.nx-trade-brand{display:flex;align-items:center;gap:10px}
.nx-trade-brandmark{width:37px;height:37px;display:grid;place-items:center;border:1px solid rgba(37,211,153,.3);border-radius:12px;background:#0d291b;color:#21d49b;font-weight:950;font-size:20px}
.nx-trade-brandcopy{display:flex;flex-direction:column;gap:1px}
.nx-trade-brandcopy b i{font-style:normal;color:#18d49a}
.nx-trade-brandcopy small{font-size:9px;color:#82978a;letter-spacing:.14em;font-weight:800}
.nx-trade-bell{position:relative;width:42px;height:42px;padding:0;border:1px solid rgba(130,166,143,.24);border-radius:50%;background:#0c1c12;color:#dce9df;font-size:23px}
.nx-trade-bell-dot{position:absolute;right:5px;top:5px;min-width:9px;height:9px;padding:0 3px;border-radius:9px;background:#f42f50;border:1px solid #07110b}
.nx-trade-symbol{font-size:15px;font-weight:900;letter-spacing:-.03em}.nx-trade-symbol-select{width:auto;max-width:142px;margin:0;padding:2px 24px 2px 0;border:0;border-radius:0;background:transparent;color:#edf7ef;font-size:15px;font-weight:900;letter-spacing:-.03em;box-shadow:none}
.nx-trade-price{text-align:right;font-size:23px;font-weight:900;}
.nx-trade-balance{min-width:132px;padding:8px 11px;border:1px solid rgba(26,205,143,.7);border-radius:17px;background:linear-gradient(125deg,#0b2115,#06150c);text-align:right}
.nx-trade-balance small{display:block;color:#91a397;font-size:9px}
.nx-trade-balance b{display:block;color:#edf7ef;font-size:14px;font-variant-numeric:tabular-nums}
.nx-trade-market-grid{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);align-items:stretch}
.nx-trade-periods{padding:9px 7px;border-bottom:1px solid rgba(128,161,139,.18)}
.nx-trade-book-panel{padding:0 0 7px;display:flex;flex-direction:column;min-height:390px}
.nx-trade-book-head{display:flex;justify-content:space-between;align-items:center;padding:13px 10px 9px;border-bottom:1px solid rgba(128,161,139,.15)}
.nx-trade-book-head b{font-size:13px}
.nx-trade-book-head small{font-size:9px;color:#82968a}
.nx-trade-book-labels span:last-child{text-align:right}
.nx-book-row{height:35px;position:relative;display:grid;align-items:center;font-size:10px;font-variant-numeric:tabular-nums;overflow:hidden}
.nx-book-row i{position:absolute;right:0;top:2px;bottom:2px;z-index:0;border-radius:3px;background:rgba(233,66,80,.10)}
.nx-book-row.is-bid i{background:rgba(21,202,139,.10)}
.nx-book-row span{position:relative;z-index:1;white-space:nowrap}
.nx-book-row span:first-of-type{font-weight:800}
.nx-book-row span:last-of-type{color:#8fa095;text-align:right;font-size:9px}
.nx-book-last{gap:4px;padding:9px 10px;border-top:1px solid rgba(128,161,139,.18);border-bottom:1px solid rgba(128,161,139,.18);background:rgba(255,255,255,.025)}
.nx-book-last b{font-size:12px;color:#f16a75;font-variant-numeric:tabular-nums}
.nx-book-last small{font-size:8px;color:#91a397;text-align:right}
.nx-trade-controls{margin-top:13px}
.nx-trade-side{height:58px;border:1px solid rgba(135,157,141,.24);border-radius:20px;background:#101c14;color:#a7b4aa;font-size:16px;font-weight:900}
.nx-trade-field{margin-top:16px}
.nx-trade-multipliers button.manual{border-color:#d4aa21;color:#e8c344;background:#171807}
.nx-trade-manual{margin-top:9px}
.nx-trade-quantity{height:74px;grid-template-columns:58px minmax(0,1fr) 58px;gap:0;border:1px solid rgba(132,157,139,.27);border-radius:23px;background:#07120b}
.nx-trade-quantity button:disabled{opacity:.35}
.nx-trade-estimate div{justify-content:space-between;gap:7px;font-size:10px}
.nx-trade-positions-title button{padding:6px 9px;border:1px solid rgba(128,161,139,.23);border-radius:10px;background:#102218;color:#a9b9ad;font-size:10px}
.nx-trade-position{padding:11px 0;border-bottom:1px solid rgba(128,161,139,.15)}
.nx-trade-position:last-child{border-bottom:0}
.nx-trade-position .row{justify-content:space-between;gap:6px}
.nx-trade-action-inner{width:min(680px,100%);margin:0 auto}
.nx-trade-required{padding:3px 12px;border:1px solid rgba(255,255,255,.6);border-radius:20px;font-size:11px;font-weight:800}
.nx-notifications-panel{position:absolute;z-index:25;top:62px;right:0;width:min(350px,calc(100vw - 28px));max-height:min(65vh,480px);overflow:auto;padding:12px;border:1px solid rgba(37,204,147,.3);border-radius:18px;background:#09170e;box-shadow:0 18px 45px rgba(0,0,0,.6)}
.nx-notifications-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 1px 9px;border-bottom:1px solid rgba(128,161,139,.17)}
.nx-notifications-head b{font-size:13px}
.nx-notifications-head button{padding:6px 8px;border-radius:9px;background:#10271b;color:#20d6a0;font-size:9px}
.nx-notification-item{display:block;width:100%;margin-top:7px;padding:10px;border:1px solid rgba(128,161,139,.13);border-radius:12px;background:#0b1d12;color:#e8f2ea;text-align:left}
.nx-notification-item.is-unread{border-color:rgba(29,205,146,.4);background:#0d2417}
.nx-notification-item strong{display:block;font-size:11px}
.nx-notification-item small{display:block;margin-top:3px;color:#81988a;font-size:9px}
.nx-notification-item p{margin:6px 0 0;color:#b5c5b9;font-size:10px;line-height:1.45}
.nx-notification-item em{display:inline-block;margin-right:5px;width:6px;height:6px;border-radius:50%;background:#19d89e}
.nx-notifications-empty{padding:24px 8px;text-align:center;color:#87998d;font-size:11px}
.nx-messages-page{max-width:720px;margin:0 auto;padding:16px 0 110px}
.nx-messages-heading{margin:4px 0 14px;padding:4px 1px 13px;border-bottom:1px solid rgba(128,161,139,.17)}
.nx-messages-heading small{color:#27d49b;font-size:9px;font-weight:900;letter-spacing:.16em}
.nx-messages-heading h1{margin:6px 0;color:#edf5ee;font-size:25px}
.nx-messages-heading p{margin:0;color:#87998d;font-size:11px}
.nx-message-inbox{position:static!important;top:auto!important;right:auto!important;width:100%!important;max-height:none!important;overflow:visible!important;margin-top:12px}
@media(max-width:390px){
 .nx-trade-page{padding-left:0;padding-right:0}
 .nx-trade-chart-panel,.nx-trade-book-panel{min-height:365px}
 .nx-trade-periods{padding:8px 4px;gap:1px}
 .nx-book-row{height:33px;padding:0 3px;}
 .nx-trade-book-head{padding:11px 7px 8px}
 .nx-trade-book-head b{font-size:11px}
 .nx-trade-book-head small{font-size:8px}
 .nx-book-last{padding:8px 7px}
 .nx-book-last b{font-size:10px}
 .nx-book-last small{font-size:7px}
 .nx-trade-multipliers button{font-size:9px;height:44px;border-radius:14px}
}
@media(min-width:761px){
 .nx-trade-action-footer{bottom:14px}
 body.trade-page-active .main{padding-bottom:115px}
 .nx-trade-chart-panel,.nx-trade-book-panel{min-height:430px}
}

/* Mobile quantity input: reserve enough width for the complete decimal value */
@media(max-width:520px){
 body.trade-page-active #app .nx-trade-quantity-card{
  grid-template-columns:minmax(0,.78fr) minmax(0,1.22fr)!important;
  gap:8px!important;
 }
 body.trade-page-active .nx-trade-quantity{
  min-width:0!important;
  grid-template-columns:36px minmax(0,1fr) 36px!important;
 }
 body.trade-page-active .nx-trade-quantity input{
  min-width:0!important;
  padding:0 1px!important;
  font-size:clamp(16px,4.7vw,20px)!important;
  letter-spacing:-.045em!important;
  font-variant-numeric:tabular-nums!important;
 }
 body.trade-page-active .nx-trade-quantity button{font-size:23px!important}
}
@media(max-width:360px){
 body.trade-page-active #app .nx-trade-quantity-card{
  grid-template-columns:minmax(0,.72fr) minmax(0,1.28fr)!important;
  gap:6px!important;
 }
 body.trade-page-active .nx-trade-quantity{
  grid-template-columns:32px minmax(0,1fr) 32px!important;
 }
 body.trade-page-active .nx-trade-quantity input{font-size:16px!important}
}
/* Owner console: readable audit cards on phones */
.owner-console{display:grid;gap:14px;padding-bottom:24px}
.owner-page-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.owner-page-head p,.owner-section-head p,.owner-help{margin:0;color:var(--muted);font-size:12px;line-height:1.5}
.owner-head-actions{display:flex;flex-shrink:0}
.owner-summary-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.owner-summary-card{min-width:0;padding:15px;border:1px solid var(--line);border-radius:16px;background:var(--card)}
.owner-summary-card small,.owner-transaction-summary small,.owner-detail-grid small{display:block;color:var(--muted);font-size:10px;letter-spacing:.04em}
.owner-summary-card strong{display:block;margin:7px 0 3px;font-size:27px;line-height:1.1}
.owner-summary-card span{display:block;color:var(--muted);overflow-wrap:anywhere}
.owner-approved-section,.owner-system-card,.owner-collapsible{min-width:0;padding:15px;border:1px solid var(--line);border-radius:17px;background:var(--card)}
.owner-section-head{display:flex;align-items:flex-start;justify-content:space-between;gap:9px;margin-bottom:12px}
.owner-section-head h2{margin:0 0 4px;}
.owner-count,.owner-inline-status{flex-shrink:0;padding:5px 8px;border-radius:999px;background:var(--soft);font-size:10px;font-weight:700}
.owner-type-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:4px;margin-bottom:10px;border-radius:12px;background:var(--soft)}
.owner-type-tabs button{min-width:0;padding:9px 6px;border:0;border-radius:9px;background:transparent;color:var(--muted);font-size:12px;font-weight:700}
.owner-filter{margin-bottom:12px;border:1px solid var(--line);border-radius:12px}
.owner-filter>summary,.owner-collapsible>summary{cursor:pointer;padding:12px;font-size:12px;font-weight:700;list-style:none}
.owner-filter>summary::-webkit-details-marker,.owner-collapsible>summary::-webkit-details-marker{display:none}
.owner-filter>summary:after,.owner-collapsible>summary:after{content:'＋';float:right;color:var(--muted)}
.owner-filter[open]>summary:after,.owner-collapsible[open]>summary:after{content:'−'}
.owner-filter-form{display:grid;gap:10px;padding:0 12px 12px}
.owner-filter-form label,.owner-system-form label{display:grid;gap:5px;color:var(--muted);font-size:11px}
.owner-filter-form input,.owner-system-form input{width:100%;min-width:0}
.owner-filter-dates{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.owner-filter-actions{display:flex;gap:8px}
.owner-filter-actions button{flex:1}
.owner-transaction-list{display:grid;gap:10px}
.owner-transaction-card{min-width:0;padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--card)}
.owner-transaction-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.owner-transaction-type{color:var(--muted);font-size:9px;font-weight:800;letter-spacing:.1em}
.owner-transaction-top h3{margin:4px 0;font-size:24px;line-height:1.2;overflow-wrap:anywhere}
.owner-transaction-user{color:var(--muted);font-size:11px;overflow-wrap:anywhere}
.owner-approved{flex-shrink:0;padding:6px 9px;border-radius:999px;background:#e9f8ef;color:#168348;font-size:9px;font-weight:800}
.owner-transaction-summary{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:13px;padding-top:11px;border-top:1px solid var(--line)}
.owner-transaction-summary b{display:block;margin-top:4px;font-size:12px;overflow-wrap:anywhere}
.owner-transaction-details{margin-top:12px;border-top:1px solid var(--line)}
.owner-transaction-details>summary{padding:11px 0 2px;cursor:pointer;font-size:12px;font-weight:700;list-style:none}
.owner-transaction-details>summary::-webkit-details-marker{display:none}
.owner-transaction-details>summary:after{content:'Lihat ＋';float:right;color:var(--muted);font-weight:600}
.owner-transaction-details[open]>summary:after{content:'Tutup −'}
.owner-detail-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;padding:12px 0}
.owner-detail-grid>div{display:grid;align-content:start;gap:4px;min-width:0}
.owner-detail-grid b,.owner-detail-grid code,.owner-detail-grid span{font-size:11px;overflow-wrap:anywhere;word-break:break-word}
.owner-detail-grid code{color:var(--text);font-family:ui-monospace,monospace}
.owner-detail-grid span{color:var(--muted)}
.owner-proof-area{display:grid;gap:8px;padding-top:10px;border-top:1px solid var(--line)}
.owner-proof-button{width:100%;padding:11px;border-radius:10px;background:var(--soft);color:var(--text);font-weight:700}
.owner-proof-area img{display:block;width:100%;max-width:100%;max-height:360px;object-fit:contain;border:1px solid var(--line);border-radius:12px;background:#fff}
.owner-proof-note{display:grid;gap:4px;margin-top:8px;padding:11px;background:var(--soft);color:var(--muted);font-size:11px;line-height:1.5}
.owner-proof-note b{color:var(--text)}
.owner-proof-note span{overflow-wrap:anywhere}
.owner-pagination{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;color:var(--muted);font-size:10px}
.owner-pagination>div{display:flex;gap:6px}
.owner-pagination button{padding:8px 10px;font-size:10px}
.owner-empty{padding:22px 12px;text-align:center;color:var(--muted);font-size:12px}
.owner-admin-panel{display:grid;gap:14px;padding:18px;border:1px solid var(--line);border-radius:16px;background:var(--card)}.owner-admin-panel header small{color:var(--muted);font-size:10px;letter-spacing:.08em}.owner-admin-panel h2{margin:4px 0;font-size:17px}.owner-admin-panel p{margin:0;color:var(--muted);font-size:11px}.owner-admin-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr)) auto;gap:10px;align-items:end}.owner-admin-form label{display:grid;gap:5px;color:var(--muted);font-size:11px}.owner-admin-form input{width:100%;min-width:0}.owner-admin-form button{white-space:nowrap}.owner-admin-list{display:grid;gap:8px}.owner-admin-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--line);border-radius:10px}.owner-admin-row>div{display:grid;gap:3px}.owner-admin-row small{color:var(--muted);font-size:10px}.owner-admin-row button{min-height:34px;padding:7px 10px;font-size:11px}@media(max-width:640px){.owner-admin-form{grid-template-columns:1fr}.owner-admin-form button{width:100%}.owner-admin-row{align-items:flex-start}.owner-admin-row button{flex-shrink:0}}.owner-system-card{display:grid;gap:12px}
.owner-system-head{display:flex;justify-content:space-between;gap:10px}
.owner-system-head>div{display:grid;gap:4px}
.owner-system-head small{color:var(--muted);font-size:9px;letter-spacing:.08em}
.owner-system-head span:not(.owner-system-pill){color:var(--muted);font-size:11px}
.owner-system-pill{height:max-content;padding:5px 8px;border-radius:999px;background:var(--soft);font-size:9px;font-weight:800}
.owner-system-form{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end}
.owner-system-form button{min-height:42px;white-space:nowrap}
.owner-collapsible{padding:0}
.owner-collapsible-body{padding:0 12px 12px;min-width:0}
.owner-collapsible-body .overflow-x-auto{max-width:100%}
.owner-audit-row{padding:11px 0;border-top:1px solid var(--line)}
.owner-audit-row>div{display:flex;justify-content:space-between;gap:8px}
.owner-audit-row b{font-size:11px}
.owner-audit-row small,.owner-audit-row p{margin:4px 0 0;color:var(--muted);font-size:10px;overflow-wrap:anywhere}
@media(max-width:520px){
 .owner-console{gap:10px}
 .owner-page-head{align-items:center}
 .owner-page-head .title{font-size:25px}
 .owner-page-head p{max-width:220px;font-size:10px}
 .owner-head-actions{gap:4px}
 .owner-head-actions button{padding:8px;font-size:10px}
 .owner-summary-card{padding:12px}
 .owner-summary-card strong{font-size:23px}
 .owner-approved-section,.owner-system-card{padding:12px}
 .owner-transaction-card{padding:12px}
 .owner-transaction-top h3{font-size:21px}
 .owner-transaction-summary{grid-template-columns:1fr 1fr}
 .owner-detail-grid{grid-template-columns:1fr}
 .owner-system-form{grid-template-columns:1fr}
 .owner-system-form button{width:100%}
 .owner-pagination{align-items:flex-start;flex-direction:column}
 .owner-pagination>div{width:100%}
 .owner-pagination button{flex:1}
 .owner-audit-row>div{flex-direction:column;gap:2px}
}
/* Image 1 visual specification: dark BINER phone UI, turquoise actions, blue asset cards */

body{
 background:
  radial-gradient(ellipse at 14% -12%,rgba(10,99,124,.25),transparent 36%),
  radial-gradient(ellipse at 94% 45%,rgba(27,65,122,.2),transparent 38%),
  linear-gradient(180deg,#061421 0%,#0a1930 62%,#07182a 100%);
}
.top{
 background:rgba(5,17,30,.91);
 border-bottom:1px solid rgba(75,139,180,.23);
 box-shadow:0 8px 28px rgba(0,0,0,.2);
}
.topin{height:68px;min-height:68px}
.nx-logo-lockup{width:clamp(168px,18vw,210px)}
.brand{min-width:0}
.status{background:rgba(16,183,173,.12);border:1px solid rgba(45,216,208,.2);color:#6de9e1}
.pill{background:rgba(12,31,51,.9);border-color:var(--line);color:#c6d8e9}
button{
 
 
 background:linear-gradient(105deg,#16d8be 0%,#12bde4 55%,#267ff1 100%);
 color:#f8ffff;
 box-shadow:0 6px 18px rgba(0,183,203,.17);
}
button:hover{filter:brightness(1.07);box-shadow:0 8px 22px rgba(0,183,203,.22)}
button:active{transform:translateY(1px)}
button.secondary{
 background:linear-gradient(145deg,#203b58,#172d47);
 border:1px solid rgba(105,157,193,.22);
 color:#e5f0fb;box-shadow:none
}
button.ghost{
 background:rgba(16,37,59,.55);
 border:1px solid rgba(105,157,193,.23);
 color:#b8cce0;box-shadow:none
}
button.danger{background:linear-gradient(110deg,#a8324d,#df4b5d);color:white}
input,select,textarea{
 min-height:45px;
 background:linear-gradient(145deg,rgba(19,42,67,.98),rgba(12,29,49,.98));
 border:1px solid rgba(103,151,188,.25);
 border-radius:13px;color:#f4f8ff;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.025);
}
input:focus,select:focus,textarea:focus{border-color:#22d8d0;box-shadow:0 0 0 3px rgba(34,216,208,.12)}
input::placeholder,textarea::placeholder{color:#7f98b1}
label{color:#b4c9dc;font-size:11px;font-weight:700;letter-spacing:.01em}
.main{padding-top:22px;padding-bottom:32px}
.grid{gap:15px}
.card,.owner-summary-card,.owner-approved-section,.owner-system-card,.owner-collapsible{
 background:var(--card);
 border:1px solid rgba(103,151,188,.19);
 border-radius:18px;
 box-shadow:0 13px 34px rgba(0,0,0,.2),inset 0 1px 0 rgba(255,255,255,.025);
}
.card{padding:19px}
.kicker{color:#51e4d6;letter-spacing:.15em}
.title{font-weight:850;letter-spacing:-.035em}
.muted,.tiny{color:var(--muted)}
.tabs{
 gap:6px;padding:4px;border:1px solid rgba(95,145,181,.16);
 border-radius:13px;background:rgba(6,19,33,.62)
}
.tabs button{background:#19324e;color:#a9bfd5;box-shadow:none;border-radius:10px;min-height:38px}
.tabs button.active,.admin-tabs button.active{
 background:linear-gradient(105deg,#10d6ba,#148fde);color:white;border:0;
}
.admin-tabs{
 padding:6px;gap:6px;border:1px solid rgba(95,145,181,.18);
 border-radius:15px;background:rgba(5,18,32,.74);
}
.admin-tabs button{min-height:39px;border-radius:10px}
.notice{
 background:rgba(16,125,145,.13);
 border:1px solid rgba(39,190,198,.25);
 color:#a8e8ec;border-radius:13px;
}
.toast{
 background:rgba(8,28,47,.97);
 border:1px solid rgba(43,201,205,.3);
 border-radius:14px;box-shadow:0 16px 42px rgba(0,0,0,.42)
}
table{font-size:12px}
td,th{padding:11px 9px;border-bottom:1px solid rgba(102,151,188,.14)}
th{color:#9bb5cd;font-weight:750}
.tag{background:rgba(74,123,164,.15);border:1px solid rgba(115,164,199,.16);color:#cce0f2}
.up{color:#2cdda4}.down{color:#ff7587}

/* Splash / login / registration */
body.auth-screen .top{display:none}
.auth{
 width:min(440px,100%);max-width:440px;
 margin:0 auto 24px;padding:26px;
 border-radius:24px;
 background:linear-gradient(158deg,rgba(11,32,53,.98),rgba(7,23,41,.98));
 border:1px solid rgba(100,159,198,.23);
 box-shadow:0 24px 65px rgba(0,0,0,.32),inset 0 1px 0 rgba(255,255,255,.035);
}
.nx-auth-brand{display:flex;justify-content:center;align-items:center;margin:2px auto 24px}

.auth .kicker{text-align:center}
.auth .title{text-align:center;font-size:27px;margin:8px 0}
.auth>p{text-align:center;font-size:12px;line-height:1.6;margin:0 auto 22px;max-width:310px}
.auth .tabs{margin:18px 0}
.auth form{margin-top:16px}
.auth form label{margin:12px 0 6px}
.auth form input{min-height:48px;padding:13px 15px}
.auth form button[type=submit]{width:100%;min-height:49px;margin-top:19px!important;font-weight:850}
.auth .notice{line-height:1.55;margin-top:18px;font-size:11px}

/* User home and wallet surfaces */
.nx-home{max-width:720px;gap:15px;padding-bottom:24px}
.nx-home-header{height:60px;padding:1px 3px 11px;border-bottom-color:rgba(111,164,197,.18)}
.nx-home-logo{
 width:40px;height:40px;border:0;border-radius:0;padding:2px;
 background:transparent;color:transparent;font-size:0;
}
.nx-home-brand{gap:10px}
.nx-home-brand b{color:#f4f9ff;font-size:14px;font-weight:850;letter-spacing:.14em}
.nx-home-brand b i{color:#39ded2}
.nx-home-brand small{color:#91abc0;font-size:10px}
.nx-home-notification{
 background:linear-gradient(145deg,#173956,#102a46);
 border:1px solid rgba(112,166,204,.22);color:#dff4ff;
}
.nx-home-portfolio{
 padding:20px;
 border:1px solid rgba(40,198,210,.36);
 border-radius:21px;
 background:
  radial-gradient(ellipse at 87% 12%,rgba(20,167,205,.35),transparent 49%),
  linear-gradient(135deg,#075a69 0%,#103d65 52%,#132d61 100%);
 box-shadow:0 16px 35px rgba(0,0,0,.25);
}
.nx-home-portfolio>small{color:#b7d6e4}
.nx-home-portfolio>strong{font-size:clamp(28px,7vw,35px);color:#fff}
.nx-home-balances{color:#b8d1e1;gap:16px}
.nx-home-balances b{color:#fff}
.nx-home-status{border-top-color:rgba(222,248,255,.15);color:#b6d1df}
.nx-home-status i{background:#30e5ba;box-shadow:0 0 10px rgba(48,229,186,.75)}
.nx-home-section{gap:10px}
.nx-home-section-title b{font-size:14px;color:#eff7ff}
.nx-home-section-title small{color:#8faac2}
.nx-home-actions{gap:8px}
.nx-home-actions button{
 min-height:96px;padding:10px 4px;
 background:linear-gradient(155deg,#173b5b,#102944);
 border:1px solid rgba(114,172,207,.19);
 border-radius:15px;color:#eff9ff;box-shadow:none;
}
.nx-home-actions i{
 width:35px;height:35px;border-radius:11px;
 background:linear-gradient(140deg,rgba(20,213,190,.22),rgba(41,130,216,.2));
 border:1px solid rgba(53,214,208,.25);color:#55e6dc;
}
.nx-home-actions small{color:#91afc7}
.nx-home-start-trade{
 background:linear-gradient(115deg,#0e3c5b,#142d58);
 border:1px solid rgba(44,206,201,.25);border-radius:16px;
}
.nx-home-start-trade>span:first-child{background:rgba(29,208,198,.15);color:#59e9dd}
.nx-home-start-trade small{color:#72e5dc}
.nx-home-banner{
 border-color:rgba(55,172,198,.23);
 background:
  radial-gradient(circle at 90% 65%,rgba(18,123,189,.28),transparent 43%),
  linear-gradient(110deg,#0d253d,#102f50 68%,#102642);
}
.nx-home-banner>div{max-width:82%}
.nx-home-banner b{color:#f5fbff}
.nx-home-banner p{color:#aec4d7}
.nx-home-ticker{border-color:rgba(103,151,188,.15)}
.nx-home-ticker>small{color:#60dcd5}
.nx-ticker-item{color:#dbeaf7}
.nx-market-list{border:1px solid rgba(100,151,188,.17);border-radius:16px;background:rgba(8,25,43,.7);padding:0 12px}
.nx-market-row{
 border-color:rgba(100,151,188,.14);background:transparent;color:#e9f3fc;
}
.nx-market-row.is-tradable{border-radius:12px;background:rgba(24,63,93,.18)}
.nx-token{background:linear-gradient(145deg,#1e5b78,#142d56);border:1px solid rgba(102,186,206,.2);color:#e6fbff}
.nx-market-name b{color:#eff8ff}
.nx-market-name small,.nx-market-price small{color:#92abc0}
.nx-market-price b{color:#f3f8ff}

/* Deposit, withdrawal, transfer, wallet and transaction history */
.nx-page{max-width:720px;margin:0 auto;padding:8px 0 24px}
.nx-page-title{
 display:flex;align-items:center;justify-content:space-between;gap:10px;
 margin:0 0 15px;padding:2px 2px 13px;
 border-bottom:1px solid rgba(104,153,190,.17);
}
.nx-page-title>span{display:flex;flex-direction:column;gap:4px;min-width:0}
.nx-page-title>span small{color:#62ded7;font-size:9px;font-weight:850;letter-spacing:.15em}
.nx-page-title>span b{color:#f2f7ff;font-size:19px;letter-spacing:-.025em}
.nx-page-title>strong{color:#a7bfd3;font-size:11px}
.nx-page-title>button{width:40px;min-width:40px;height:40px;padding:0;background:#173653;color:#eaf7ff}
.nx-exchange-page{max-width:560px}
.nx-exchange-heading{
 display:flex;align-items:center;justify-content:space-between;gap:10px;margin:5px 0 16px;
}
.nx-exchange-heading h2{font-size:18px}
.nx-exchange-heading>span{font-size:10px;color:#66ddd6;letter-spacing:.1em}
.nx-exchange-card{
 padding:17px;border-radius:17px;border:1px solid rgba(105,159,198,.21);
 background:linear-gradient(150deg,#102b47,#0b1e34);margin:12px 0;
}
.nx-exchange-card-head{display:flex;justify-content:space-between;gap:10px;color:#a9bfd3;font-size:11px}
.nx-exchange-input-row input{background:#07182a;border-color:rgba(94,151,190,.26)}
.nx-exchange-asset{border-radius:11px;background:#183b5a;color:#def7ff}
.nx-exchange-submit{background:linear-gradient(100deg,#11d6ba,#138fe9);color:#fff}
.nx-exchange-switch{border-radius:50%;background:#153c5e;color:#69e5df}
.nx-history-tools{
 padding:14px;border:1px solid rgba(100,151,188,.18);border-radius:16px;
 background:rgba(10,28,47,.78);margin-bottom:13px;
}
.nx-search input{background:#071a2c}
.nx-history-filters{gap:6px;overflow-x:auto}
.nx-history-filters button{
 min-height:34px;padding:7px 12px;white-space:nowrap;
 background:#1a3551;color:#b7cadd;border:1px solid rgba(102,157,197,.2);
 box-shadow:none;
}
.nx-history-filters button.active{
 background:linear-gradient(100deg,#11cdb9,#147dd9);border-color:transparent;color:#fff;
}
.nx-history-list{display:grid;gap:10px}
.nx-history-card{
 border:1px solid rgba(96,147,188,.18);border-radius:15px;
 background:linear-gradient(145deg,#102a45,#0a1c30);
}
.nx-history-card .nx-history-head{border-color:rgba(108,158,196,.14)}
.nx-history-amount{color:#f1f7ff}
.nx-tx-details{color:#bdd0e0}

/* Profile and account settings */
.nx-profile-hero{
 border:1px solid rgba(36,190,201,.28);border-radius:19px;
 background:linear-gradient(140deg,#0d4960,#103b63 68%,#182f62);
}
.nx-profile-logo{width:43px;height:43px;border:0;border-radius:0;background:transparent;color:transparent;font-size:0;padding:2px}
.nx-profile-total{color:#eff9ff}
.nx-profile-panel,.nx-menu-panel{
 border:1px solid rgba(99,150,188,.18);
 border-radius:17px;background:linear-gradient(150deg,#102943,#0b1d32);
}
.nx-panel-heading{border-color:rgba(111,159,196,.14)}
.nx-panel-heading b{color:#ecf5ff}
.nx-profile-row{border-color:rgba(111,159,196,.13)}
.nx-profile-actions button{
 background:linear-gradient(145deg,#173b5b,#102943);
 border:1px solid rgba(104,160,199,.2);color:#eaf7ff;
}
.nx-profile-actions i{color:#59e5dc}
.nx-menu-panel>button{border-color:rgba(106,157,194,.14);color:#e6f2fc}
.nx-menu-panel>button>span:first-child{background:#173c5c;color:#64e3db}
.nx-security{background:rgba(9,25,42,.6);border-color:rgba(102,151,188,.17)}
.nx-security>span{color:#65e4dc}
.nx-logout{background:rgba(157,46,69,.13);border:1px solid rgba(225,74,97,.25);color:#ff8999}

/* Trading terminal */
.nx-trade-page{max-width:900px;padding-top:7px;}
.nx-trade-header{height:62px;border-bottom-color:rgba(104,158,194,.16)}
.nx-trade-brandmark{
 width:41px;height:41px;border:0;border-radius:0;
 background:transparent;color:transparent;font-size:0;padding:2px;
}
.nx-trade-brandcopy b{color:#f4f9ff;font-size:14px;letter-spacing:.13em}
.nx-trade-brandcopy b i{color:#4edfd7}
.nx-trade-brandcopy small{color:#91abc1}
.nx-trade-bell{background:#14324e;border-color:rgba(112,164,202,.2);color:#e8f5ff}
.nx-trade-panel,.nx-trade-chart-panel,.nx-trade-book-panel{
 background:linear-gradient(150deg,#0e2944,#091b30);
 border:1px solid rgba(100,155,195,.2);border-radius:16px;
}
.nx-trade-periods button{
 min-height:31px;padding:6px 9px;border-radius:8px;
 background:#193956;color:#a8c3d9;border:1px solid rgba(109,164,205,.16);box-shadow:none;
}
.nx-trade-multipliers button{
 min-height:37px;background:#1a3652;color:#c0d3e3;border:1px solid rgba(104,156,194,.17);box-shadow:none
}
.nx-trade-open.is-long{background:linear-gradient(105deg,#10c991,#08a980);color:#fff}
.nx-trade-modal{border:1px solid rgba(107,161,201,.22);background:linear-gradient(145deg,#14314f,#0a1e34);border-radius:19px}
.nx-trade-result-box{background:#0d2741;border-color:rgba(102,158,199,.18)}


/* Admin and Owner panels */
.admin-tabs{
 display:flex;flex-wrap:nowrap;overflow-x:auto;overscroll-behavior-x:contain;
 scrollbar-width:thin;
}
[data-admin-panel]{
 border:1px solid rgba(104,157,194,.18);
 border-radius:18px;background:linear-gradient(150deg,#102944,#0a1c30);
}
[data-admin-panel]>.card,[data-admin-panel].card{box-shadow:none}

.owner-page-head .title{color:#f3f8ff}
.owner-summary-card{
 background:linear-gradient(145deg,#103b5c,#102846);
 border-color:rgba(48,191,202,.2);
}
.owner-approved,.owner-system-pill{
 background:rgba(25,200,159,.12);border:1px solid rgba(45,217,176,.2);color:#6ce4c3;
}
.owner-detail-grid>div,.owner-transaction-summary>div{background:rgba(6,20,35,.46);border-color:rgba(110,159,194,.13)}
.owner-collapsible>summary{color:#dbeafa}

/* Bottom navigation mirrors compact phone navigation from reference */
.bottom{
 background:rgba(5,17,30,.96);
 border-top:1px solid rgba(99,153,193,.19);
 box-shadow:0 -10px 30px rgba(0,0,0,.3);
 backdrop-filter:blur(20px);
 padding:8px 9px calc(8px + env(safe-area-inset-bottom));
}
.navbtn{
 min-height:53px;padding:7px 2px;background:transparent;box-shadow:none;
 color:#94aec5;border-radius:13px;font-size:10px;
}
.navbtn b{font-size:18px}
@media(max-width:760px){
 .wrap{padding-left:13px;padding-right:13px}
 .topin{height:60px;min-height:60px}
 .main{padding-top:15px;padding-bottom:24px}
 .card{padding:16px;border-radius:16px}
 .auth-screen #app{min-height:100svh;padding-top:20px;padding-bottom:22px}
 .auth{margin:0 auto 22px;}
 .nx-auth-brand{margin-bottom:20px}
 .nx-home-portfolio{padding:18px;border-radius:18px}
 .nx-home-actions{gap:7px}
 .nx-home-actions button{min-height:88px}
 .nx-page{padding-top:5px}
 .nx-trade-page{padding-top:4px}
 .owner-summary-grid{gap:9px}
 .bottomin{padding:0 2px}
}
@media(max-width:390px){
 .nx-home-header{height:55px}
 .nx-home-brand b{font-size:12px;letter-spacing:.11em}
 .nx-home-portfolio>strong{font-size:27px}
 .nx-home-actions button{min-height:83px}
 .auth{padding:20px 16px}
 
 .owner-page-head .title{font-size:23px}
 .owner-head-actions button{padding:8px 9px;font-size:10px}
}
@media(prefers-reduced-motion:reduce){
 
 .nx-boot-loader{animation-duration:4s}
}

/* Admin console visual refinement */
.nx-admin-console{display:grid;gap:15px;padding:2px 0 28px;min-width:0}
.nx-admin-console>.kicker{padding:0 4px;margin:0 0 -7px;color:#63e6dc;font-size:10px;letter-spacing:.2em}
.nx-admin-console>.row.between{min-width:0;align-items:center;gap:12px;padding:16px 17px;border:1px solid rgba(69,196,205,.2);border-radius:18px;background:radial-gradient(ellipse at 92% 0,rgba(24,153,193,.18),transparent 45%),linear-gradient(145deg,#102d49,#0a1d33);box-shadow:0 12px 28px rgba(0,0,0,.18)}
.nx-admin-console>.row.between>.title{margin:0;font-size:clamp(23px,3vw,31px);letter-spacing:-.04em}
.nx-admin-console>.row.between .actions{display:flex;flex:0 0 auto;gap:7px;margin:0}
.nx-admin-console>.row.between .actions button{min-height:39px;padding:8px 12px;font-size:11px}
.nx-admin-console>.admin-tabs{margin:0;padding:6px;border-radius:15px;background:rgba(5,20,35,.8);border-color:rgba(95,156,195,.2)}
.nx-admin-console>.grid{min-width:0;gap:13px;align-items:start}
.nx-admin-console [data-admin-panel]{padding:18px;border:1px solid rgba(99,158,198,.2);border-radius:18px;background:linear-gradient(150deg,rgba(15,42,68,.98),rgba(8,25,44,.98));box-shadow:0 12px 28px rgba(0,0,0,.16)}
.nx-admin-console [data-admin-panel="dashboard"]{padding:0;border:0;background:transparent;box-shadow:none}
.nx-admin-console [data-admin-panel="dashboard"]>.grid{gap:12px}
.nx-admin-console [data-admin-panel="dashboard"] .card{position:relative;isolation:isolate;overflow:hidden;min-height:108px;padding:16px;border-radius:16px;border-color:rgba(92,167,204,.2);background:radial-gradient(ellipse at 100% 0,rgba(28,160,190,.17),transparent 55%),linear-gradient(145deg,#153a5c,#0c2440);box-shadow:0 10px 22px rgba(0,0,0,.16)}
.nx-admin-console [data-admin-panel="dashboard"] .card:after{content:"";position:absolute;z-index:-1;right:-23px;bottom:-34px;width:105px;height:105px;border:1px solid rgba(94,218,218,.12);border-radius:50%;box-shadow:0 0 0 12px rgba(94,218,218,.025),0 0 0 25px rgba(94,218,218,.02)}
.nx-admin-console [data-admin-panel="dashboard"] .tiny{color:#9bb8cf;font-size:10px;font-weight:750;letter-spacing:.08em;text-transform:uppercase}
.nx-admin-console [data-admin-panel="dashboard"] .balance{position:relative;z-index:1;margin-top:10px;color:#f5fbff;font-size:clamp(22px,3vw,29px)!important;letter-spacing:-.04em}
.nx-admin-console [data-admin-panel] h3{margin:0 0 13px;color:#f3f8ff;font-size:16px;letter-spacing:-.02em}
.nx-admin-console [data-admin-panel] .listrow{border-color:rgba(105,158,195,.14);padding:13px 0}
.nx-admin-console [data-admin-panel] .listrow b{color:#edf6ff}
.nx-admin-console [data-admin-panel] .listrow .tiny{line-height:1.5}
.nx-admin-console [data-admin-panel] .actions{gap:8px}
.nx-admin-console [data-admin-panel] .actions button{min-width:105px;min-height:39px;flex:1;padding:9px 12px;font-size:11px}
.nx-admin-console [data-admin-panel] .pill{background:rgba(24,55,82,.8);border-color:rgba(103,162,199,.2)}
.nx-admin-console [data-admin-panel] .notice{border-color:rgba(47,194,196,.24);background:rgba(13,116,134,.13);color:#b7e8e9}
.nx-admin-console [data-admin-panel] input,.nx-admin-console [data-admin-panel] select{min-width:0}
.nx-admin-console [data-admin-panel] .overflow-x-auto{border:1px solid rgba(95,150,189,.16);border-radius:12px}
.nx-admin-console .admin-tabs button{min-height:41px;border-radius:10px;padding:9px 14px;font-size:11px}

/* Owner console visual refinement */
.owner-console{width:100%;max-width:980px;margin:0 auto;gap:15px;padding:2px 0 30px}
.owner-page-head{align-items:center;padding:17px 18px;border:1px solid rgba(61,192,205,.2);border-radius:19px;background:radial-gradient(ellipse at 92% 0,rgba(20,145,195,.18),transparent 48%),linear-gradient(145deg,#112f4e,#0a1d34);box-shadow:0 12px 28px rgba(0,0,0,.18)}
.owner-page-head .kicker{color:#64e6dc;letter-spacing:.18em}
.owner-page-head .title{margin:5px 0 5px;font-size:clamp(25px,4vw,32px);letter-spacing:-.04em}
.owner-page-head p{color:#a6bfd3;font-size:11px}
.owner-head-actions{gap:7px}
.owner-head-actions button{min-height:39px;padding:8px 12px;border-radius:11px;font-size:11px}
.owner-summary-grid{gap:12px}
.owner-summary-card{position:relative;isolation:isolate;overflow:hidden;min-height:112px;padding:17px;border:1px solid rgba(67,195,204,.23);border-radius:17px;background:radial-gradient(ellipse at 100% 0,rgba(25,171,189,.2),transparent 55%),linear-gradient(145deg,#11526a,#10365c);box-shadow:0 11px 25px rgba(0,0,0,.18)}
.owner-summary-card:nth-child(2){border-color:rgba(87,148,222,.24);background:radial-gradient(ellipse at 100% 0,rgba(57,128,214,.22),transparent 54%),linear-gradient(145deg,#174b72,#132d54)}
.owner-summary-card:after{content:"";position:absolute;z-index:-1;right:-28px;bottom:-48px;width:128px;height:128px;border:1px solid rgba(190,238,255,.12);border-radius:50%;box-shadow:0 0 0 13px rgba(190,238,255,.025),0 0 0 27px rgba(190,238,255,.02)}
.owner-summary-card small{color:#b6d5e6;font-size:9px;font-weight:850;letter-spacing:.13em}
.owner-summary-card strong{margin:10px 0 5px;color:#fff;font-size:29px;letter-spacing:-.045em}
.owner-summary-card span{color:#bad3e4;font-size:11px}
.owner-approved-section,.owner-system-card,.owner-collapsible{border-color:rgba(96,155,196,.2);border-radius:18px;background:linear-gradient(150deg,#102d49,#0a1d33);box-shadow:0 12px 28px rgba(0,0,0,.16)}
.owner-approved-section{padding:17px}
.owner-section-head{align-items:center}
.owner-section-head h2{color:#f3f8ff;font-size:17px}
.owner-section-head p{color:#9fb8cd}
.owner-count,.owner-inline-status{background:rgba(23,177,173,.12);border:1px solid rgba(57,213,204,.18);color:#83e7df}
.owner-type-tabs{background:rgba(5,19,33,.62);border:1px solid rgba(97,151,188,.12)}
.owner-type-tabs button{min-height:39px}
.owner-type-tabs button.active{background:linear-gradient(105deg,#12cdb8,#168cde);color:#fff;box-shadow:none}
.owner-filter,.owner-collapsible{border-color:rgba(100,155,192,.19)}
.owner-filter>summary,.owner-collapsible>summary{color:#e5f0fa}
.owner-filter-form{gap:11px}
.owner-transaction-card{border-color:rgba(99,160,199,.18);border-radius:15px;background:linear-gradient(145deg,#143552,#0c243d);box-shadow:0 8px 18px rgba(0,0,0,.12)}
.owner-transaction-top h3{color:#f5fbff;font-size:23px}
.owner-transaction-summary>div,.owner-detail-grid>div{min-width:0;padding:10px;border:1px solid rgba(111,164,199,.12);border-radius:11px;background:rgba(5,19,34,.38)}
.owner-transaction-summary{border-top-color:rgba(103,158,196,.15)}
.owner-transaction-details{border-top-color:rgba(103,158,196,.15)}
.owner-approved{background:rgba(25,200,159,.14);border:1px solid rgba(45,217,176,.24);color:#76e8c8}
.owner-proof-note{background:rgba(7,22,38,.66);border:1px solid rgba(103,156,193,.14);color:#a7bfd2}
.owner-system-card{padding:17px}
.owner-system-head b{font-size:14px;color:#eaf7ff}
.owner-system-form input{background:#071a2d}
.owner-audit-row{border-top-color:rgba(105,159,195,.15)}
.owner-audit-row b{color:#eaf5ff}
.owner-audit-row small,.owner-audit-row p{color:#95aec4}
@media(max-width:760px){
 .nx-admin-console{gap:12px;padding-bottom:24px}
 .nx-admin-console>.row.between{align-items:flex-start;flex-direction:column;padding:14px}
 .nx-admin-console>.row.between .actions{width:100%}
 .nx-admin-console>.row.between .actions button{flex:1}
 .nx-admin-console>.admin-tabs{margin:0 -1px}
 .nx-admin-console>.grid{gap:10px}
 .nx-admin-console [data-admin-panel]{padding:14px}
 .nx-admin-console [data-admin-panel="dashboard"]{padding:0}
 .nx-admin-console [data-admin-panel="dashboard"]>.grid{gap:9px}
 .nx-admin-console [data-admin-panel="dashboard"] .card{min-height:96px;padding:14px}
 .owner-page-head{align-items:stretch;flex-direction:column;gap:11px;padding:15px}
 .owner-head-actions{width:100%}
 .owner-head-actions button{flex:1}
 .owner-summary-card{min-height:104px;padding:14px}
 .owner-summary-card strong{font-size:25px}
 .owner-approved-section{padding:14px}
 .owner-section-head{align-items:flex-start;flex-direction:column}
 .owner-transaction-summary{grid-template-columns:1fr 1fr;gap:8px}
 .owner-detail-grid{grid-template-columns:1fr 1fr;gap:8px}
 .owner-system-form{grid-template-columns:1fr}
 .owner-system-form button{width:100%}
 .owner-pagination{align-items:stretch;flex-direction:column}
 .owner-pagination>div button{flex:1}
}
@media(max-width:390px){
 .nx-admin-console>.row.between>.title{font-size:23px}
 .nx-admin-console [data-admin-panel]{padding:12px}
 .nx-admin-console [data-admin-panel="dashboard"]{padding:0}
 .owner-summary-grid{grid-template-columns:1fr 1fr}
 .owner-summary-card strong{font-size:23px}
 .owner-transaction-summary,.owner-detail-grid{grid-template-columns:1fr}
}


/* Real cryptocurrency SVG logos (self-hosted in /public/coins) */
.nx-coin-badge{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;border-radius:50%;vertical-align:middle}
.nx-coin-badge img{display:block;width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain}
.nx-token.nx-coin-bnb{background:#f0b90b1c;border:1px solid #f0b90b42}
.nx-token.nx-coin-btc{background:#f7931a1b;border:1px solid #f7931a42}
.nx-token.nx-coin-eth{background:#eef1f5;border:1px solid #aab4c233}
.nx-token.nx-coin-paxg{background:#172b3c;border:1px solid #d9ba3738}
.nx-token.nx-coin-sol{background:#18243a;border:1px solid #8b5cf64a}
.nx-token.nx-coin-xrp{background:#f0f3f7;border:1px solid #c2ccd633}
.nx-token.nx-coin-usdt{background:#50af951c;border:1px solid #50af9540}
.nx-token img{padding:4px}
.nx-token.nx-coin-eth img{padding:6px}
.nx-token.nx-coin-paxg img{padding:2px}
.nx-token.nx-coin-sol img{padding:6px}
.nx-token.nx-coin-xrp img{padding:9px}
.nx-ticker-item{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.nx-ticker-icon{border:1px solid rgba(148,163,184,.15);background:rgba(255,255,255,.06)}
.nx-ticker-icon img{padding:1px}
.nx-ticker-icon.nx-coin-eth,.nx-ticker-icon.nx-coin-xrp{background:#eef1f5}
.nx-home-balance-asset{display:inline-flex;align-items:center;gap:5px}
.nx-inline-coin{background:rgba(80,175,149,.12);border:1px solid rgba(80,175,149,.2)}
.nx-inline-coin img{padding:2px}
.nx-trade-symbol-wrap{display:flex;align-items:center;gap:8px;min-width:0}
.nx-trade-symbol-wrap select{flex:1;min-width:0}
.nx-trade-symbol-logo.nx-coin-eth,.nx-trade-symbol-logo.nx-coin-xrp{background:#eef1f5}
/* Biner Trade terminal alignment */
.nx-trade-symbol-logo{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;flex:0 0 44px!important;border-radius:50%!important}
.nx-trade-symbol-logo img{display:block!important;max-width:100%!important;max-height:100%!important;}
.nx-trade-quote-info{min-width:0;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:12px}
.nx-trade-balance-strip{width:100%;margin:0 0 13px}
.nx-trade-balance{width:100%;min-width:0;min-height:66px;display:flex;flex-direction:column;align-items:flex-end;justify-content:center;gap:2px;padding:11px 16px;border-radius:20px}
.nx-trade-market-grid{grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);gap:9px}
.nx-trade-chart-panel,.nx-trade-book-panel{min-width:0}
.nx-trade-bell svg,.nx-home-notification svg{display:block;width:20px;height:20px;margin:auto}
.nx-trade-bell,.nx-home-notification{display:grid;place-items:center}
@media(max-width:390px){.nx-trade-market-grid{grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:7px}.nx-trade-balance{min-height:62px;padding:10px 13px}.nx-trade-book-head{padding-left:8px;padding-right:8px}.nx-trade-book-labels{font-size:7px;padding-left:7px;padding-right:7px}.nx-book-row{font-size:9px}}

.nx-exchange-asset{display:inline-flex;align-items:center;gap:7px}
.nx-exchange-coin{background:rgba(80,175,149,.12)}
.nx-exchange-coin img{padding:2px}
.nx-exchange-coin.nx-coin-eth,.nx-exchange-coin.nx-coin-xrp{background:#eef1f5}
.nx-tx-instrument{display:flex;align-items:center;gap:7px}
.nx-tx-coin{background:rgba(80,175,149,.12)}
.nx-tx-coin img{padding:2px}
.nx-tx-coin.nx-coin-eth,.nx-tx-coin.nx-coin-xrp{background:#eef1f5}
@media(max-width:390px){
 .nx-tx-coin{width:20px;height:20px}
 .nx-trade-symbol-logo{width:27px;height:27px}
}


/* Owner transaction ledger and proof viewer */
.owner-activity-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}
.owner-activity-item{min-width:0;padding:11px;border:1px solid rgba(111,164,199,.16);border-radius:11px;background:rgba(5,19,34,.42)}
.owner-activity-item small{display:block;color:#9fb8cd;font-size:9px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
.owner-activity-item b{display:block;margin-top:5px;color:#f1f7ff;font-size:12px;line-height:1.45;overflow-wrap:anywhere}
.owner-activity-item span{display:block;margin-top:3px;color:#9fb8cd;font-size:10px;overflow-wrap:anywhere}
.owner-transaction-actions{display:flex;align-items:center;justify-content:flex-start;gap:8px;margin-top:11px}
.owner-proof-button{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:40px;padding:10px 14px;border:1px solid rgba(45,217,176,.3);border-radius:11px;background:rgba(18,157,120,.16);color:#86f0d0;font-size:11px;font-weight:800}
.owner-proof-button span{font-size:14px}
.owner-proof-note{display:inline-flex;padding:10px 12px;border-radius:10px;font-size:10px}
.owner-live-alert,.admin-transaction-alert{display:flex;align-items:center;gap:12px;padding:13px 15px;border:1px solid rgba(74,193,173,.24);border-radius:15px;background:linear-gradient(120deg,rgba(15,92,83,.24),rgba(13,41,63,.6))}
.owner-live-alert.has-activity,.admin-transaction-alert.is-pending{border-color:rgba(240,183,76,.36);background:linear-gradient(120deg,rgba(105,70,18,.25),rgba(18,44,67,.72))}
.owner-live-alert-icon,.admin-transaction-alert-icon{width:34px;height:34px;flex:0 0 34px;display:grid;place-items:center;border-radius:11px;background:rgba(33,195,161,.14);color:#66e4c6;font-size:17px;font-weight:900}
.owner-live-alert.has-activity .owner-live-alert-icon,.admin-transaction-alert.is-pending .admin-transaction-alert-icon{background:rgba(238,185,76,.16);color:#f6cb77}
.owner-live-alert>div,.admin-transaction-alert>div{display:grid;gap:2px;min-width:0;flex:1}
.owner-live-alert small,.admin-transaction-alert small{color:#9dc5d6;font-size:9px;font-weight:900;letter-spacing:.13em}
.owner-live-alert b,.admin-transaction-alert b{color:#f2f8ff;font-size:12px;line-height:1.35}
.owner-live-alert>div>span,.admin-transaction-alert>div>span{color:#9bb4c8;font-size:10px}
.owner-live-alert-state,.admin-transaction-alert-state{flex:0 0 auto;color:#71e5c4;font-size:9px;font-weight:900;letter-spacing:.08em}
.owner-live-alert.has-activity .owner-live-alert-state,.admin-transaction-alert.is-pending .admin-transaction-alert-state{color:#f5c66d}
.owner-proof-modal-backdrop{position:fixed;inset:0;z-index:1200;display:grid;place-items:center;padding:20px;background:rgba(1,8,17,.82);backdrop-filter:blur(9px)}
.owner-proof-modal{width:min(680px,100%);max-height:min(88vh,900px);display:flex;flex-direction:column;gap:12px;padding:15px;border:1px solid rgba(110,178,207,.28);border-radius:18px;background:linear-gradient(145deg,#102b43,#07192b);box-shadow:0 24px 80px rgba(0,0,0,.55)}
.owner-proof-modal header{display:flex;align-items:center;justify-content:space-between;gap:12px;color:#f2f8ff;font-size:13px}
.owner-proof-modal header button{width:36px;height:36px;padding:0;border:1px solid rgba(145,180,206,.2);border-radius:10px;background:rgba(255,255,255,.07);color:#fff;font-size:21px}
.owner-proof-modal img{display:block;width:100%;max-height:calc(88vh - 95px);object-fit:contain;border-radius:11px;background:#fff}
.admin-transaction-alert{margin:12px 0 2px}
.admin-transaction-alert.is-clear{border-color:rgba(73,189,151,.18);background:rgba(15,77,67,.13)}
@media(max-width:560px){
 .owner-activity-grid{grid-template-columns:1fr 1fr;gap:7px}
 .owner-activity-item{padding:9px}
 .owner-activity-item b{font-size:11px}
 .owner-live-alert,.admin-transaction-alert{align-items:flex-start;padding:11px;gap:9px}
 .owner-live-alert-state,.admin-transaction-alert-state{font-size:8px;margin-top:3px}
 .owner-transaction-actions .owner-proof-button{width:100%}
 .owner-proof-modal-backdrop{padding:12px}
 .owner-proof-modal{padding:11px}
}

/* Consistent real SVG asset marks across User, Admin and Owner */
.nx-history-asset-label,.owner-asset-label{display:inline-flex;align-items:center;gap:6px;vertical-align:middle}
.nx-history-coin{border:1px solid rgba(148,163,184,.18);background:rgba(255,255,255,.07)}
.nx-history-coin img{padding:1px}
.nx-history-coin.nx-coin-eth,.nx-history-coin.nx-coin-xrp{background:#eef1f5}
.owner-asset-coin,.admin-asset-coin{width:22px;height:22px;margin-right:5px;border:1px solid rgba(148,163,184,.2);background:rgba(255,255,255,.07)}
.owner-asset-coin img,.admin-asset-coin img{padding:2px}
.owner-asset-coin.nx-coin-eth,.owner-asset-coin.nx-coin-xrp,.admin-asset-coin.nx-coin-eth,.admin-asset-coin.nx-coin-xrp{background:#eef1f5}
.owner-asset-label{white-space:nowrap}


/* Premium Biner landing and User portal motion */
.auth{position:relative;isolation:isolate;overflow:hidden;transform-style:preserve-3d;animation:nx-auth-arrive .62s cubic-bezier(.2,.8,.2,1) both}
.auth::before{content:"";position:absolute;z-index:-1;inset:-45% -25% auto 28%;height:78%;border-radius:50%;background:radial-gradient(ellipse,rgba(27,183,172,.16),transparent 68%);pointer-events:none}
.auth .nx-auth-brand{margin-bottom:17px}
.auth 
.auth .title{font-size:clamp(25px,5vw,30px);letter-spacing:-.035em}
.auth>p{margin-bottom:16px;color:#a8bdcb}
.auth .tabs{display:flex;gap:6px;padding:5px;border:1px solid rgba(105,164,198,.15);border-radius:14px;background:rgba(3,17,31,.56)}
.auth .tabs button{flex:1;min-height:39px;margin:0;border:1px solid transparent;border-radius:10px;background:transparent;color:#9fb4c6;font-size:12px;transition:transform .22s ease,background .22s ease,color .22s ease,box-shadow .22s ease}
.auth .tabs button.active{background:linear-gradient(105deg,#16cdb8,#218fe0);color:#fff;box-shadow:0 7px 20px rgba(17,178,185,.2)}
.auth form input{transition:border-color .2s ease,box-shadow .2s ease,transform .2s ease}
.auth form input:focus{transform:translateY(-1px);box-shadow:0 8px 22px rgba(15,170,184,.1)}
.auth form button[type=submit]{background:linear-gradient(105deg,#16cdb8,#218fe0);color:#fff;box-shadow:0 9px 23px rgba(21,169,190,.2);transition:transform .22s ease,box-shadow .22s ease,filter .22s ease}
.auth form button[type=submit]:hover{transform:translateY(-2px);box-shadow:0 13px 28px rgba(21,169,190,.28);filter:brightness(1.06)}
body.user-portal-active #app{perspective:1200px}
body.user-portal-active .nx-home>*,body.user-portal-active .nx-page>*,body.user-portal-active .nx-profile>*{animation:nx-user-arrive .48s cubic-bezier(.2,.8,.2,1) both}
body.user-portal-active .nx-home>*:nth-child(2),body.user-portal-active .nx-page>*:nth-child(2),body.user-portal-active .nx-profile>*:nth-child(2){animation-delay:.045s}
body.user-portal-active .nx-home>*:nth-child(3),body.user-portal-active .nx-page>*:nth-child(3),body.user-portal-active .nx-profile>*:nth-child(3){animation-delay:.09s}
body.user-portal-active .nx-home-portfolio,body.user-portal-active .nx-profile-hero{position:relative;isolation:isolate;overflow:hidden;transform-style:preserve-3d;animation:nx-user-float 8.5s ease-in-out infinite;box-shadow:0 19px 42px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.08)}
body.user-portal-active .nx-home-portfolio::after,body.user-portal-active .nx-profile-hero::after{content:"";position:absolute;z-index:1;top:-38%;bottom:-38%;left:-38%;width:32%;transform:translateX(-125%) rotate(16deg);background:linear-gradient(90deg,transparent,rgba(220,255,238,.11),transparent);pointer-events:none;animation:nx-user-glint 8s ease-in-out infinite}
body.user-portal-active .nx-home-actions button,body.user-portal-active .nx-home-start-trade,body.user-portal-active .nx-profile-panel,body.user-portal-active .nx-menu-panel,body.user-portal-active .nx-page>.card{transform-style:preserve-3d;transition:transform .28s ease,box-shadow .28s ease,border-color .28s ease}
body.user-portal-active .nx-home-actions button,body.user-portal-active .nx-home-start-trade{box-shadow:0 8px 18px rgba(0,0,0,.12),inset 0 1px 0 rgba(255,255,255,.035)}
@media(hover:hover){body.user-portal-active .nx-home-actions button:hover,body.user-portal-active .nx-home-start-trade:hover,body.user-portal-active .nx-profile-panel:hover,body.user-portal-active .nx-menu-panel:hover,body.user-portal-active .nx-page>.card:hover{transform:perspective(900px) translateY(-3px) rotateX(1deg);box-shadow:0 16px 30px rgba(0,0,0,.2),inset 0 1px 0 rgba(255,255,255,.06);border-color:rgba(68,205,174,.3)}}
@media(max-width:760px){#nx-boot-splash{gap:20px!important}.auth-screen #app{padding-top:13px;padding-bottom:18px}.auth{width:min(440px,calc(100% - 24px));padding:22px 19px;margin-bottom:18px}.auth .nx-auth-brand{margin-bottom:14px}.auth>p{margin-bottom:12px}.nx-boot-progress{width:min(190px,54vw)}}
@media(prefers-reduced-motion:reduce){#nx-boot-splash .nx-boot-logo,#nx-boot-splash .nx-boot-loader,.nx-boot-progress span,.auth,body.user-portal-active .nx-home>*,body.user-portal-active .nx-page>*,body.user-portal-active .nx-profile>*,body.user-portal-active .nx-home-portfolio,body.user-portal-active .nx-profile-hero,body.user-portal-active .nx-home-portfolio::after,body.user-portal-active .nx-profile-hero::after{animation:none!important}body.user-portal-active .nx-home-actions button,body.user-portal-active .nx-home-start-trade,body.user-portal-active .nx-profile-panel,body.user-portal-active .nx-menu-panel,body.user-portal-active .nx-page>.card{transition:none!important;transform:none!important}}

/* Owner activity: Excel-style transaction table */
.owner-data-head{display:grid;grid-template-columns:minmax(235px,.9fr) minmax(0,2fr);align-items:center;gap:18px}
.owner-data-heading .title{font-size:clamp(27px,3vw,36px);margin:3px 0 5px}.owner-data-heading p{margin:0;color:var(--muted);font-size:13px}.owner-data-heading .owner-head-actions{margin-top:10px}
.owner-data-summary{grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.owner-data-summary .owner-summary-card{padding:13px 15px;border-radius:16px;background:linear-gradient(145deg,#0b3046,#0c2239);border-color:#15546a}.owner-data-summary .owner-summary-card small{font-size:10px;color:#a8c6d7;white-space:nowrap}.owner-data-summary .owner-summary-card strong{font-size:clamp(22px,2.4vw,30px);margin:7px 0 0;color:#effcff}
.owner-data-tabs{max-width:800px;margin:0 0 12px;padding:0;background:transparent;gap:10px}.owner-data-tabs button{border:1px solid #1b4d68;border-radius:13px;padding:14px 18px;background:#0b263d;color:#d2e2ef;font-size:15px}.owner-data-tabs button.active{background:linear-gradient(110deg,#11d9bd,#168fe7);border-color:#11d9bd;color:#fff;box-shadow:0 7px 18px #00c8d52b}
.owner-data-filter{display:grid;grid-template-columns:minmax(260px,1.1fr) minmax(220px,.9fr) auto auto;align-items:center;gap:10px;margin:0 0 14px;padding:14px 16px;border:1px solid #1a506c;border-radius:17px;background:linear-gradient(125deg,#0d2b43,#0b2138)}
.owner-data-date-range{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.owner-data-date-range label{display:grid;gap:4px;min-width:0}.owner-data-date-range label span{font-size:10px;color:#94b2c8}.owner-data-date-range input{width:100%;min-width:0;height:44px;padding:9px 11px;border:1px solid #22516b;border-radius:10px;background:#102f48;color:#eaf5ff;color-scheme:dark}
.owner-data-search{display:flex;align-items:center;gap:8px;min-width:0;height:44px;padding:0 12px;border:1px solid #22516b;border-radius:10px;background:#102f48;color:#a9c4d8;font-size:23px}.owner-data-search input{width:100%;min-width:0;height:auto;padding:0;border:0;background:transparent;color:#eaf5ff;font-size:13px;outline:none;box-shadow:none}
.owner-data-filter-button,.owner-data-reset{height:42px;padding:0 14px;border-radius:10px;white-space:nowrap;font-size:12px}.owner-data-filter-button{background:linear-gradient(110deg,#10cfbf,#158edc);color:white}.owner-data-reset{border:1px solid #2b5571;background:#142f48;color:#cfdfeb}
.owner-data-table-panel{min-width:0;overflow:hidden;border:1px solid #1b506a;border-radius:18px;background:#0c2238;box-shadow:0 10px 35px #03101f38}.owner-data-table-scroll{width:100%;overflow-x:auto;overscroll-behavior-x:contain}.owner-data-table{width:100%;min-width:880px;border-collapse:separate;border-spacing:0;color:#edf5fc;font-size:14px}
.owner-data-table thead th{height:58px;padding:13px 15px;border-bottom:1px solid #12b8c4;background:linear-gradient(100deg,#086477,#0a5669);color:#efffff;text-align:left;font-size:13px;font-weight:800;white-space:nowrap}.owner-data-table thead th:first-child{width:62px;text-align:center}.owner-data-table thead th:nth-child(2){min-width:205px}.owner-data-table thead th:nth-child(3){min-width:165px}.owner-data-table thead th:nth-child(4),.owner-data-table thead th:nth-child(5){min-width:150px}.owner-data-table thead th:last-child{min-width:145px;text-align:center}
.owner-data-table tbody td{height:76px;padding:12px 15px;border-bottom:1px solid #24465f;background:linear-gradient(100deg,#0c2035,#0c263d);vertical-align:middle}.owner-data-table tbody tr:last-child td{border-bottom:0}.owner-data-no{text-align:center;font-weight:800;color:#d9e7f2}.owner-data-time{font-size:14px;font-weight:700;white-space:nowrap}.owner-data-kind{display:inline-flex;align-items:center;margin-top:6px;padding:4px 11px;border:1px solid;border-radius:999px;font-size:11px;font-weight:800;white-space:nowrap}.owner-data-kind.is-deposit{border-color:#1b9b6c;background:#07563f;color:#9af0bc}.owner-data-kind.is-withdrawal{border-color:#c77a2c;background:#65401d;color:#ffcb83}
.owner-data-amount{font-size:16px;font-weight:900;white-space:nowrap}.owner-data-amount.is-deposit{color:#7ee89c}.owner-data-amount.is-withdrawal{color:#ffb65a}.owner-data-city{display:block;font-size:14px;font-weight:800;line-height:1.35;white-space:nowrap}.owner-data-ip{display:block;max-width:190px;margin-top:4px;color:#9bb3c7;font-size:7px;line-height:1.35;overflow-wrap:anywhere;word-break:break-all;letter-spacing:.01em}
.owner-data-proof-cell{text-align:center}.owner-table-proof{display:inline-flex;align-items:center;justify-content:center;min-width:130px;height:42px;padding:0 12px;border:1px solid #0fc7c9;border-radius:10px;background:#0b3448;color:#e7ffff;font-size:12px;font-weight:800;white-space:nowrap}.owner-data-empty{height:100px!important;text-align:center;color:var(--muted)}
.owner-data-pagination{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 18px;border-top:1px solid #1b506a;color:#a9bfd1;font-size:12px}.owner-data-pagination nav{display:flex;align-items:center;gap:7px}.owner-page-arrow,.owner-page-number{display:inline-grid;place-items:center;min-width:40px;height:42px;padding:0 10px;border:1px solid #254c68;border-radius:10px;background:#102e47;color:#e4edf5;font-size:13px;font-weight:800}.owner-page-number.active{border-color:#05d9d0;background:linear-gradient(140deg,#13dbc1,#148fe4);color:#052234}.owner-page-arrow:disabled{opacity:.35;cursor:not-allowed}.owner-page-ellipsis{padding:0 4px;color:#dce8f2}
@media(max-width:900px){.owner-data-head{grid-template-columns:1fr;gap:10px}.owner-data-filter{grid-template-columns:1fr 1fr}.owner-data-date-range{grid-column:1/-1}.owner-data-search{grid-column:1/-1}}
@media(max-width:520px){.owner-data-heading .title{font-size:27px}.owner-data-heading p{font-size:11px}.owner-data-summary{gap:6px}.owner-data-summary .owner-summary-card{padding:10px 8px}.owner-data-summary .owner-summary-card small{font-size:8px;letter-spacing:0}.owner-data-summary .owner-summary-card strong{font-size:22px}.owner-data-tabs{gap:6px}.owner-data-tabs button{padding:11px 5px;font-size:11px}.owner-data-filter{grid-template-columns:1fr auto;padding:10px;gap:8px}.owner-data-date-range{grid-column:1/-1;gap:7px}.owner-data-date-range input{height:40px;font-size:12px}.owner-data-search{grid-column:1/-1}.owner-data-filter-button{width:100%}.owner-data-pagination{align-items:flex-start;flex-direction:column;padding:12px}.owner-data-pagination nav{width:100%;gap:4px}.owner-page-arrow,.owner-page-number{flex:1;min-width:30px;height:38px;padding:0 6px}.owner-page-ellipsis{padding:0 1px}.owner-data-ip{max-width:130px;font-size:7px}}

/* Official BINER wordmark and X brand assets */
.nx-logo-lockup{display:block;height:auto;max-height:64px;aspect-ratio:1962/621;object-fit:contain}
.nx-boot-logo{display:block;height:auto;aspect-ratio:1/1;object-fit:contain}

.nx-home-logo img,.nx-profile-logo img,.nx-trade-brandmark img{display:block;width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain}
.nx-home-logo,.nx-profile-logo,.nx-trade-brandmark{overflow:visible;background:transparent;border:0;border-radius:0;padding:2px}
.nx-home-logo img,.nx-profile-logo img,.nx-trade-brandmark img{filter:drop-shadow(0 3px 8px rgba(20,190,198,.14))}
@media(max-width:760px){.nx-logo-lockup{width:clamp(150px,48vw,184px);max-height:58px}}

/* BINER unified shell and mobile-first dashboard carousel */
.sr-only{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.nx-global-header{position:sticky;top:0;z-index:90;background:rgba(5,14,27,.96);border-bottom:1px solid rgba(91,191,205,.16);box-shadow:0 8px 24px rgba(0,0,0,.16);backdrop-filter:blur(18px)}
.nx-global-brand{flex:0 1 auto;line-height:0;text-decoration:none}
.nx-global-actions{gap:12px;flex:0 0 auto}
.nx-global-notification-slot{display:flex;align-items:center}
.nx-global-notification-slot .nx-trade-bell{width:44px;height:44px;border-color:rgba(35,196,203,.34);background:rgba(12,48,68,.5);color:#70e2df}
.nx-global-notification-slot .nx-trade-bell svg{display:block;width:22px;height:22px;margin:auto}
.nx-global-notification-slot .nx-trade-bell-dot{position:absolute;top:-5px;right:-6px;display:grid;place-items:center;min-width:19px;height:19px;padding:0 5px;border:2px solid #071424;border-radius:999px;background:#ef3b50;color:#fff;font-size:9px;font-weight:900;line-height:1}
.nx-global-notifications-root{position:absolute;top:100%;right:max(14px,calc((100vw - 1180px)/2 + 18px));z-index:100}
.nx-global-notifications-root .nx-notifications-panel{position:relative;top:0;right:0}

.nx-home-accountbar{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:58px;padding:3px 3px 10px;border-bottom:1px solid rgba(112,166,204,.16)}.nx-home-balance-summary{display:flex;flex-direction:column;align-items:flex-end;gap:3px;min-width:0;text-align:right}.nx-home-balance-summary small{color:#78d8dc;font-size:8px;font-weight:850;letter-spacing:.12em}.nx-home-balance-summary strong{color:#f4fbff;font-size:clamp(13px,3.5vw,17px);font-variant-numeric:tabular-nums;white-space:nowrap}.nx-home-balance-summary span{color:#a9bacd;font-size:9px;white-space:nowrap}.nx-home-balance-summary b{color:#dcecf5;font-weight:800}
.nx-home-accountcopy{display:flex;flex-direction:column;gap:3px;min-width:0}
.nx-home-accountcopy small{font-size:9px;color:#77dcd9;font-weight:850;letter-spacing:.18em}
.nx-home-accountcopy b{font-size:15px;color:#f2f7ff;overflow-wrap:anywhere}
.nx-home-notification{flex:0 0 42px}
.nx-hero-carousel{position:relative;width:100%;max-width:840px;margin:0 auto;overflow:hidden;border:0;border-radius:24px;background:transparent;box-shadow:none}
.nx-hero-track{display:flex;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch;touch-action:pan-x}
.nx-hero-track::-webkit-scrollbar{display:none}
.nx-hero-slide{position:relative;isolation:isolate;flex:0 0 100%;min-width:100%;aspect-ratio:1200/896;min-height:0;display:block;padding:0;scroll-snap-align:start;overflow:hidden}
.nx-hero-copy{display:none}
.nx-hero-copy>small{display:block;color:#69e3e0;font-size:11px;font-weight:900;letter-spacing:.2em}
.nx-hero-copy h2{max-width:680px;margin:12px 0 12px;color:#f5fbff;font-size:clamp(25px,3.5vw,40px);font-weight:850;line-height:1.08;letter-spacing:-.035em;text-wrap:balance}
.nx-hero-copy p{max-width:560px;margin:0;color:#d7e7f1;font-size:14px;line-height:1.6;text-shadow:0 1px 8px rgba(0,0,0,.24)}
.nx-hero-art{position:absolute;z-index:0;inset:0;overflow:hidden;pointer-events:none}
.nx-hero-art:after{display:none}
.nx-hero-art img{display:block;width:100%;height:100%;max-width:none;max-height:none;object-fit:cover;object-position:center;opacity:1;filter:none}
.nx-hero-controls{position:absolute;z-index:3;left:6.8%;bottom:8.2%;display:flex;justify-content:flex-start;align-items:center;gap:0;padding:0}
.nx-hero-controls>span{display:none}
.nx-hero-indicators{display:flex;align-items:center;gap:7px;padding:4px 7px;border:1px solid rgba(93,202,220,.18);border-radius:20px;background:rgba(4,22,39,.96)}
.nx-hero-indicators button{width:7px;height:7px;min-height:7px;padding:0;border-radius:99px;background:rgba(208,235,245,.35);transition:width .22s ease,background .22s ease}
.nx-hero-indicators button.active{width:23px;background:#5fe0d8}
.nx-trade-header{background:transparent}
.nx-trade-context{display:flex;flex-direction:column;gap:2px}
.nx-trade-context b{color:#eaf7ff;font-size:14px;letter-spacing:.11em}
.nx-trade-context small{color:#80b6c9;font-size:9px;letter-spacing:.15em;font-weight:800}
.nx-invite-allowlist{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:16px 0}.nx-invite-allowlist>div{display:flex;flex-direction:column;gap:4px;padding:14px;border:1px solid rgba(45,193,200,.25);border-radius:14px;background:linear-gradient(145deg,rgba(18,91,112,.3),rgba(16,37,68,.7))}.nx-invite-allowlist b{color:#8beae4;font-size:15px}.nx-invite-allowlist small{color:#9dbbd0;font-size:9px;font-weight:850;letter-spacing:.1em}
@media(max-width:760px){
 .nx-home{gap:14px}
 .nx-hero-slide{min-height:0;padding:0}

 .nx-hero-controls{padding:0}
}
@media(max-width:390px){
 .nx-global-actions{gap:6px}
 .nx-hero-slide{min-height:0;padding:0}

 .nx-hero-copy p{font-size:11px}
 .nx-home-accountcopy b{font-size:13px}
}
@media(prefers-reduced-motion:reduce){
 .nx-hero-indicators button{transition:none}
 .nx-hero-track{scroll-behavior:auto}
}

/* BINER shared header, bottom navigation and premium Trade UI */
body{background:radial-gradient(ellipse at 50% -18%,rgba(7,77,107,.24),transparent 45%),linear-gradient(180deg,#020b18,#030d1b 62%,#010813);color:#f0f7ff}
.nx-global-menu-toggle,.nx-global-profile{width:44px;height:44px;display:grid;place-items:center;padding:0;border:1px solid rgba(108,184,221,.22);border-radius:50%;background:rgba(11,34,56,.8);color:#e9f6ff;transition:color .2s,border-color .2s,box-shadow .2s,transform .2s}
.nx-global-menu-toggle{grid-column:1}
.nx-global-menu-toggle svg,.nx-global-profile svg{width:24px;height:24px;display:block}
.nx-global-brand{grid-column:2;justify-self:center;display:flex;align-items:center;width:100%}

.nx-global-actions{grid-column:3;gap:9px}
.nx-global-notification-slot .nx-trade-bell{width:42px;height:42px;border:1px solid rgba(110,190,224,.22);background:rgba(9,31,52,.84);color:#e4f7ff}
.nx-global-notification-slot .nx-trade-bell svg{width:23px;height:23px}
.nx-global-profile{background:linear-gradient(145deg,#193d5a,#10263e);border-color:rgba(138,193,224,.3)}
.nx-global-menu-panel{position:absolute;top:calc(100% + 8px);left:max(12px,calc((100vw - 1180px)/2 + 18px));z-index:110;width:min(275px,calc(100vw - 24px));padding:9px;border:1px solid rgba(26,229,226,.35);border-radius:18px;background:rgba(3,17,33,.98);box-shadow:0 18px 48px rgba(0,0,0,.55),0 0 22px rgba(0,235,221,.12);backdrop-filter:blur(18px)}
.nx-global-menu-panel[hidden]{display:none!important}
.nx-global-menu-title{display:flex;flex-direction:column;gap:3px;padding:9px 10px 11px;border-bottom:1px solid rgba(112,191,230,.18)}
.nx-global-menu-title b{color:#eff8ff;font-size:12px;letter-spacing:.08em}
.nx-global-menu-title small{color:#87abc2;font-size:10px}
.nx-global-menu-panel button{width:100%;display:flex;align-items:center;gap:12px;margin:3px 0;padding:12px;border:1px solid transparent;border-radius:12px;background:transparent;color:#eaf6ff;text-align:left;font-weight:750}
.nx-global-menu-panel button span:first-child{width:28px;text-align:center;color:#16f0df;font-size:19px}
.nx-global-menu-panel button b{flex:1;font-size:12px}
.nx-global-menu-panel button i{color:#24f0ca;font-size:9px;font-style:normal}
.nx-global-menu-panel button[aria-current="page"]{border-color:rgba(22,240,223,.36);background:rgba(0,220,210,.1);box-shadow:0 0 15px rgba(0,240,220,.1)}
.nx-global-notifications-root{right:max(12px,calc((100vw - 1180px)/2 + 18px));z-index:120}
.nx-global-notifications-root .nx-notifications-panel{border-color:rgba(22,240,223,.35);background:#06192b}
.nx-global-notifications-root .nx-notification-item{background:#0a2137;border-color:rgba(112,191,230,.18);color:#eff8ff}
.bottom{background:rgba(3,16,31,.97);border-top:1px solid rgba(101,181,220,.26);box-shadow:0 -9px 28px rgba(0,0,0,.28),0 -1px 17px rgba(0,220,221,.06)}
.bottomin{max-width:760px;min-height:78px;gap:5px}
.navbtn{min-height:68px;gap:5px;border:1px solid transparent;border-radius:19px;color:#d1e2f1;font-size:11px;font-weight:700;transition:color .2s,border-color .2s,background .2s,box-shadow .2s,transform .2s}
.navbtn svg{width:25px;height:25px;display:block}
.navbtn span{display:block;line-height:1.1}
.navbtn b{display:none}
.navbtn.active{border-color:rgba(16,240,222,.68);background:linear-gradient(145deg,rgba(0,226,202,.2),rgba(1,80,91,.18));color:#42ffe7;box-shadow:0 0 0 1px rgba(0,229,218,.15),0 0 22px rgba(0,236,217,.22),inset 0 0 17px rgba(0,241,221,.09)}
.navbtn.active svg{filter:drop-shadow(0 0 7px rgba(0,255,231,.8))}
.nx-trade-page{position:relative;width:100%;max-width:980px;padding:13px 0 24px;color:#f0f7ff}
.nx-trade-asset span{display:flex;min-width:0;flex-direction:column;gap:3px}
.nx-trade-asset-logo{width:36px;height:36px;flex:0 0 36px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;}
.nx-trade-asset.active{border-color:#28fff0;background:linear-gradient(145deg,rgba(0,103,105,.88),rgba(3,39,57,.98));box-shadow:0 0 0 1px rgba(28,255,240,.38),0 0 25px rgba(0,255,227,.3),inset 0 0 18px rgba(0,241,221,.12);color:#fff}
.nx-trade-asset.active small{color:#38f5d9}
.nx-trade-quote-left{display:flex;flex-direction:column;gap:3px}
.nx-trade-pair-title{gap:8px;color:#f5f9ff;font-size:clamp(16px,3.6vw,22px);font-weight:900}
.nx-trade-pair-title span{font-size:22px;color:#d9e8f5}
.nx-trade-source{display:flex;align-items:center;gap:6px;margin-top:4px;color:#83b4c9;}
.nx-trade-source i{width:6px;height:6px;border-radius:50%;background:#08dfaa;box-shadow:0 0 8px #08dfaa}
.nx-trade-price{font-size:clamp(21px,4.5vw,31px);line-height:1;font-weight:950;}
.nx-trade-change{display:block;margin-top:6px;font-size:clamp(12px,2.4vw,16px);font-weight:850}
.nx-trade-quote-spark{height:20px;opacity:.95}
.nx-trade-quote-spark svg{overflow:visible}
.nx-trade-spark-empty{color:#1be8d0}
.nx-trade-panel{min-width:0;overflow:hidden;border:1px solid rgba(104,175,216,.45);border-radius:18px;background:linear-gradient(155deg,#031426,#020f20);box-shadow:inset 0 1px 0 rgba(255,255,255,.045),0 12px 28px rgba(0,0,0,.2)}
.nx-trade-chart-panel{position:relative;}
.nx-trade-periods{flex:1;gap:3px;scrollbar-width:none}
.nx-trade-periods::-webkit-scrollbar{display:none}
.nx-trade-periods button{flex:1 0 auto;min-width:37px;padding:8px 6px;border-radius:11px;color:#c2d4e5;font-size:11px;font-weight:750;white-space:nowrap;transition:color .2s,background .2s,box-shadow .2s}
.nx-trade-chart-tools{align-items:center;}
.nx-trade-chart-mode,.nx-trade-fullscreen{width:38px;height:35px;display:grid;place-items:center;border:1px solid rgba(109,176,212,.35);background:rgba(13,40,62,.9);color:#e1f3ff;font-size:20px}
.nx-trade-chart-mode.active{border-color:#0ff2d5;color:#26ffdf;box-shadow:0 0 14px rgba(0,240,215,.24)}
.nx-trade-fullscreen{width:33px;background:transparent;border-color:transparent;font-size:25px}
.nx-trade-chart{position:relative;height:clamp(260px,48vw,410px);min-height:260px;padding:0;background:linear-gradient(180deg,rgba(6,30,52,.22),rgba(1,12,26,.14))}
.nx-trade-chart .chart{display:block;border:0;border-radius:0;background:transparent}
.nx-trade-chart .empty{height:100%;display:grid;place-items:center;padding:16px;color:#8fb2c7;font-size:12px}
.nx-trade-chart-foot{align-items:center;padding:7px 12px;border-top:1px solid rgba(100,171,210,.16);color:#88a9bd;letter-spacing:.09em}
.nx-trade-chart-foot b{color:#19e6c0;font-size:13px;font-variant-numeric:tabular-nums}
.nx-trade-chart-panel.is-expanded{position:fixed;z-index:150;inset:10px;display:flex;flex-direction:column;margin:0;border-color:#18f4df;box-shadow:0 0 0 1px rgba(24,244,223,.4),0 0 36px rgba(0,238,225,.25),0 22px 60px rgba(0,0,0,.8)}
.nx-trade-chart-panel.is-expanded .nx-trade-chart{flex:1;height:auto;min-height:0}
.nx-trade-balance-card b{color:#f2f8ff;font-size:clamp(13px,3.4vw,19px);font-weight:900;overflow-wrap:anywhere}
.nx-trade-metric-icon{width:37px;height:37px;flex:0 0 37px;display:grid;place-items:center;border:1px solid rgba(0,234,218,.32);border-radius:50%;color:#21f0d8;font-size:21px}
.nx-trade-control-card{min-width:0;padding:13px 14px;border:1px solid rgba(106,176,216,.4);border-radius:17px;background:linear-gradient(140deg,rgba(8,29,48,.98),rgba(3,17,34,.98));box-shadow:0 9px 20px rgba(0,0,0,.14)}
.nx-trade-side{min-height:42px;border:1px solid rgba(128,190,221,.38);background:linear-gradient(145deg,#102d48,#071c32);color:#dcecf8;font-size:13px;font-weight:850;transition:transform .2s,border-color .2s,box-shadow .2s}
.nx-trade-multipliers button{height:45px;padding:4px 2px;border:1px solid rgba(123,184,218,.42);border-radius:12px;background:linear-gradient(145deg,#102d48,#071c32);color:#e8f5ff;font-size:clamp(10px,2.3vw,14px);font-weight:850;white-space:nowrap;transition:transform .2s,border-color .2s,box-shadow .2s,background .2s}
.nx-trade-quantity-card{display:grid;grid-template-columns:minmax(0,1fr) minmax(150px,.85fr);gap:10px}
.nx-trade-quantity-label{display:flex;align-items:center;gap:9px;min-width:0}
.nx-trade-quantity-label>span:last-child{display:flex;flex-direction:column;gap:3px}
.nx-trade-quantity-label b{color:#eff8ff;font-size:14px}
.nx-trade-quantity-label b small{color:#bbd3e6;font-size:13px}
.nx-trade-quantity-label>span:last-child>small{color:#b7ccde;font-size:11px}
.nx-trade-quantity{height:54px;display:grid;grid-template-columns:44px minmax(0,1fr) 44px;overflow:hidden;border:1px solid rgba(128,190,221,.65);border-radius:13px;background:#051529;box-shadow:inset 0 0 17px rgba(0,0,0,.25)}
.nx-trade-quantity button{border:0;border-radius:0;background:rgba(21,65,93,.75);color:#f2fbff;font-size:27px;font-weight:550}
.nx-trade-quantity input{width:100%;height:100%;padding:0 3px;border:0;border-radius:0;background:transparent;color:#f6fbff;text-align:center;font-weight:900;font-variant-numeric:tabular-nums;box-shadow:none}
.nx-trade-estimate div{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border:1px solid rgba(117,179,218,.42);border-radius:14px;background:linear-gradient(135deg,#0e2a45,#06182b)}
.nx-trade-estimate b{color:#f2f8ff;font-size:clamp(13px,3.1vw,18px);font-weight:900;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.nx-trade-required-row{align-items:center;padding:10px 12px;border:1px solid rgba(117,179,218,.25);border-radius:13px;background:rgba(5,20,36,.7);color:#b9cfdf;font-size:11px}
.nx-trade-required-row b{color:#21ebcd;text-align:right;font-variant-numeric:tabular-nums}
.nx-trade-book-details{margin:11px 0 0;color:#e9f5ff}
.nx-trade-book-details summary{gap:9px;padding:12px;border:1px solid rgba(106,176,216,.4);border-radius:14px;background:linear-gradient(140deg,#0b2842,#06192d);cursor:pointer;list-style:none}
.nx-trade-book-details summary::-webkit-details-marker{display:none}
.nx-trade-book-details summary small{flex:1;color:#8fb4c9;font-size:9px;}
.nx-trade-book-details summary>b{color:#23ebdc;font-size:16px}
.nx-trade-book-details[open] summary{border-radius:14px 14px 0 0}
.nx-trade-book-columns{border:1px solid rgba(106,176,216,.38);border-top:0;border-radius:0 0 14px 14px;background:rgba(5,22,39,.94)}
.nx-trade-book-details .nx-trade-book-labels{display:grid;gap:3px;padding:8px 9px;color:#87a9be;font-size:9px}
.nx-trade-book-details .nx-trade-book-labels span:last-child{text-align:right}
.nx-trade-book-details .nx-book-rows{padding:0 7px 6px}
.nx-trade-book-details .nx-book-row span:last-of-type{font-size:8px}
.nx-trade-book-details .nx-book-last{padding:9px 13px;border:1px solid rgba(106,176,216,.38);border-top:0;border-radius:0 0 14px 14px;background:#06182b}
.nx-trade-positions{margin:12px 0 0;padding:13px 15px;border:1px solid rgba(106,176,216,.4);border-radius:17px;background:linear-gradient(135deg,#091e34,#061529)}
.nx-trade-position{padding:10px 0;border-top:1px solid rgba(116,175,207,.18)}
.nx-trade-position-main{display:flex;justify-content:space-between;gap:8px}
.nx-trade-position-state{padding:4px 8px;border-radius:20px;font-size:8px;font-weight:850}
.nx-trade-position-state.pending{background:rgba(230,176,65,.14);color:#edc66b}
.nx-trade-position-state.settled{background:rgba(0,223,164,.12);color:#34e8b2}
.nx-trade-position-meta{margin-top:5px;color:#a6bfd1;font-size:10px}
.nx-trade-position-meta span{color:#5f859e}
.nx-trade-position-pnl{margin-top:5px;font-size:10px;font-weight:800}
.nx-trade-open{min-width:0;min-height:76px;display:flex;flex-direction:row;align-items:center;justify-content:center;gap:14px;padding:11px;border:1px solid rgba(255,255,255,.4);border-radius:20px;color:#fff;font-size:clamp(15px,2.8vw,19px);font-weight:950;text-align:center;box-shadow:0 8px 21px rgba(0,0,0,.27),inset 0 1px 0 rgba(255,255,255,.24);transition:transform .2s,filter .2s,box-shadow .2s}
.nx-trade-open.is-long{background:linear-gradient(145deg,#00a879,#00ce8a 58%,#007a61);box-shadow:0 0 18px rgba(0,233,159,.23),0 9px 22px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.35)}
.nx-trade-action-arrow{font-size:34px;line-height:1}
.nx-trade-open small{display:block;font-size:.78em;font-weight:750}
.nx-trade-open:disabled{opacity:.52;filter:saturate(.65);box-shadow:none}
.nx-trade-modal{border-color:rgba(28,235,224,.45);background:linear-gradient(145deg,#0d2b44,#031426);box-shadow:0 0 30px rgba(0,225,216,.14),0 25px 80px rgba(0,0,0,.7)}
.nx-trade-modal-backdrop{z-index:160}
@media(max-width:760px){
 .nx-global-header .topin{height:83px;padding-left:12px;padding-right:12px;grid-template-columns:37px minmax(0,1fr) auto;}
 .nx-global-menu-toggle,.nx-global-profile{width:36px;height:36px}
 .nx-global-menu-toggle svg,.nx-global-profile svg{width:20px;height:20px}
 .nx-global-notification-slot .nx-trade-bell{width:36px;height:36px}
 .nx-global-notification-slot .nx-trade-bell svg{width:20px;height:20px}
 .nx-global-menu-panel{left:10px;top:calc(100% + 6px)}
 .bottom{display:block;padding:7px 7px calc(7px + env(safe-area-inset-bottom))}
 .bottomin{min-height:70px;gap:4px}
 .navbtn{min-height:61px;padding:7px 2px;font-size:10px}
 .navbtn svg{width:23px;height:23px}
 .nx-trade-asset{min-height:67px;gap:3px;border-radius:14px;}
 .nx-trade-asset-logo{width:29px;height:29px;flex-basis:29px}
 .nx-trade-chart-toolbar{gap:3px;padding:7px 6px}
 .nx-trade-periods{gap:1px}
 .nx-trade-periods button{min-width:31px;padding:7px 4px;font-size:9px}
 .nx-trade-chart-mode{width:31px;height:32px;font-size:17px}
 .nx-trade-fullscreen{width:27px;height:32px;font-size:22px}
 .nx-trade-field-head b,.nx-trade-quantity-label b{font-size:13px}
 .nx-trade-multipliers button{height:42px;border-radius:10px;font-size:10px}
 .nx-trade-quantity-card{grid-template-columns:minmax(0,1fr);gap:8px}
 .nx-trade-estimate div{padding:9px}
 .nx-trade-hint{font-size:9px}
 .nx-trade-action-footer{margin-top:11px}
 .nx-trade-open{min-height:68px;border-radius:16px}
 .nx-trade-action-arrow{font-size:27px}
 .nx-trade-position-main{align-items:flex-start;flex-direction:column;gap:5px}
 .nx-trade-book-details summary{gap:6px;padding:11px}
 .nx-trade-book-details summary small{font-size:8px}
}
@media(max-width:390px){
 .nx-global-header .topin{height:76px;padding-left:8px;padding-right:8px;grid-template-columns:32px minmax(0,1fr) auto;gap:3px}
 .nx-global-menu-toggle,.nx-global-profile{width:32px;height:32px}
 .nx-global-menu-toggle svg,.nx-global-profile svg{width:18px;height:18px}
 .nx-global-notification-slot .nx-trade-bell{width:32px;height:32px}
 .nx-trade-periods button{min-width:27px;padding:6px 3px;}
}
@media(hover:hover){
 .nx-global-menu-toggle:hover,.nx-global-profile:hover,.nx-global-notification-slot .nx-trade-bell:hover{border-color:#1cf4e1;color:#53fff0;box-shadow:0 0 0 1px rgba(28,244,225,.25),0 0 22px rgba(0,239,219,.3),inset 0 0 12px rgba(0,245,221,.1);transform:translateY(-1px)}
 .nx-global-menu-panel button:hover,.nx-global-menu-panel button:focus-visible,.nx-trade-asset:hover,.nx-trade-chart-mode:hover,.nx-trade-fullscreen:hover,.nx-trade-periods button:hover,.nx-trade-multipliers button:hover,.nx-trade-side:hover,.nx-trade-quantity button:hover,.navbtn:hover{border-color:#18f2df;color:#65fff1;box-shadow:0 0 17px rgba(0,236,219,.3),inset 0 0 13px rgba(0,235,219,.08);transform:translateY(-1px)}
 .nx-trade-open:not(:disabled):hover{filter:brightness(1.12);transform:translateY(-2px);box-shadow:0 0 25px rgba(0,237,209,.36),0 12px 25px rgba(0,0,0,.3)}
}
.nx-trade-open:focus-visible,.nx-trade-multipliers button:focus-visible,.nx-trade-side:focus-visible,.nx-trade-asset:focus-visible,.nx-trade-chart-tools button:focus-visible,.nx-trade-periods button:focus-visible,.navbtn:focus-visible{outline:2px solid #32fff0;outline-offset:2px}
@media(prefers-reduced-motion:reduce){
 .nx-global-menu-toggle,.nx-global-profile,.nx-trade-asset,.nx-trade-periods button,.nx-trade-multipliers button,.nx-trade-open,.nx-trade-side,.navbtn{transition:none}
}

/* Final reference-aligned Trade layout: compact mobile terminal */
body.trade-page-active .main{padding-bottom:28px!important}
.nx-trade-asset{min-height:74px!important;flex-direction:row!important;gap:7px!important;padding:7px 5px!important;border-radius:15px!important;text-align:left!important}
.nx-trade-asset-logo{width:34px!important;height:34px!important;min-width:34px!important;min-height:34px!important;flex:0 0 34px!important;overflow:hidden!important;border:0!important;background:transparent!important}
.nx-trade-asset>span{min-width:0!important;gap:3px!important}
.nx-trade-quote-left{min-width:0!important;gap:2px!important}
.nx-trade-pair-title .nx-trade-symbol-logo{display:none!important}
.nx-trade-source{margin-top:2px!important;font-size:8px!important;}
.nx-trade-quote-right{min-width:0!important;}
.nx-trade-periods{display:flex!important;overflow-x:auto!important}
.nx-trade-periods button{flex:1 0 0!important;padding:7px 3px!important;font-size:10px!important}
.nx-trade-chart-mode{width:34px!important;height:33px!important;font-size:18px!important}
.nx-trade-fullscreen{width:30px!important;height:33px!important;font-size:22px!important}
.nx-trade-chart-foot b{font-size:12px!important}
.nx-trade-balance-strip{grid-template-columns:1fr 1fr!important;gap:0!important;overflow:hidden!important;margin:0 0 10px!important;padding:0!important;border:1px solid rgba(119,183,218,.48)!important;border-radius:16px!important;background:linear-gradient(125deg,rgba(10,35,56,.98),rgba(4,19,37,.98))!important}
.nx-trade-balance-card{padding:8px 10px!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important}
.nx-trade-balance-card+ .nx-trade-balance-card{border-left:1px solid rgba(119,183,218,.42)!important}
.nx-trade-balance-card>div{min-width:0!important;gap:2px!important}
.nx-trade-balance-card small{font-size:9px!important;white-space:nowrap!important}
.nx-trade-balance-card b{font-size:clamp(11px,3.1vw,15px)!important;line-height:1.25!important}
.nx-trade-metric-icon{width:29px!important;height:29px!important;flex:0 0 29px!important;font-size:15px!important}
.nx-trade-controls{gap:8px!important;margin:0!important}
.nx-trade-field-head{margin-bottom:7px!important}
.nx-trade-field-head small{font-size:9px!important}
.nx-trade-quantity-card{grid-template-columns:minmax(0,1fr) minmax(125px,.82fr)!important;align-items:center!important;gap:8px!important}
.nx-trade-quantity-label{gap:7px!important}
.nx-trade-quantity-label b{font-size:12px!important;white-space:nowrap!important}
.nx-trade-quantity-label b small{font-size:11px!important}
.nx-trade-quantity-label>span:last-child>small{font-size:9px!important;white-space:nowrap!important}
.nx-trade-quantity{height:47px!important;grid-template-columns:33px minmax(0,1fr) 33px!important}
.nx-trade-quantity button{padding:0!important;font-size:22px!important}
.nx-trade-estimate div{min-width:0!important;padding:9px 10px!important;border-radius:13px!important}
.nx-trade-estimate b{font-size:clamp(11px,3vw,14px)!important;line-height:1.3!important}
.nx-trade-required-row{padding:8px 10px!important;font-size:10px!important;}
.nx-trade-direction-card{margin:9px 0 0!important;padding:10px 11px!important;border:1px solid rgba(106,176,216,.4)!important;border-radius:15px!important;background:linear-gradient(140deg,rgba(8,29,48,.98),rgba(3,17,34,.98))!important;box-shadow:0 9px 20px rgba(0,0,0,.14)!important}
.nx-trade-side{min-height:46px!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;padding:6px!important;font-size:12px!important;border-radius:12px!important}
.nx-trade-side>span{font-size:18px!important;line-height:1!important}
.nx-trade-action-footer{margin:9px 0 10px!important;border-radius:0!important;backdrop-filter:none!important}
.nx-trade-open{min-height:61px!important;font-size:15px!important}
.nx-trade-action-arrow{font-size:26px!important}
.nx-trade-position{padding:8px 0!important}
.nx-trade-position-main{align-items:center!important;flex-direction:row!important;gap:6px!important}
.nx-trade-position-main>b{font-size:10px!important}
.nx-trade-position-state{font-size:7px!important}
.nx-trade-position-meta,.nx-trade-position-pnl{font-size:9px!important}
.nx-trade-empty-position{padding:10px 4px!important;font-size:10px!important}
.nx-trade-book-details summary span{font-size:12px!important}
.nx-trade-book-columns>div+div{border-top:0!important;border-left:1px solid rgba(113,177,212,.2)!important}
.nx-trade-book-details .nx-trade-book-labels{grid-template-columns:1fr 1fr!important;padding:7px 6px!important;font-size:8px!important}
.nx-trade-book-details .nx-book-row{height:27px!important;font-size:9px!important}
@media(max-width:390px){
 .nx-trade-asset{gap:4px!important;padding:5px 3px!important}
 .nx-trade-asset-logo{width:25px!important;height:25px!important;min-width:25px!important;min-height:25px!important;flex-basis:25px!important}
 .nx-trade-asset b{font-size:11px!important}
 .nx-trade-quote{min-height:82px!important;padding:8px 9px!important}
 .nx-trade-chart{height:210px!important;min-height:210px!important}
 .nx-trade-periods button{padding:6px 2px!important;font-size:9px!important}
 .nx-trade-balance-card{gap:5px!important;padding:7px 6px!important}
 .nx-trade-balance-card b{font-size:10px!important}
 .nx-trade-quantity-card{grid-template-columns:minmax(0,1fr) minmax(112px,.8fr)!important;gap:5px!important}
 .nx-trade-quantity{grid-template-columns:29px minmax(0,1fr) 29px!important;height:43px!important}
 .nx-trade-quantity input{font-size:17px!important}
 .nx-trade-multipliers{gap:3px!important}
 .nx-trade-side{font-size:10px!important}
 .nx-trade-book-columns{grid-template-columns:1fr!important}
 .nx-trade-book-columns>div+div{border-top:1px solid rgba(113,177,212,.2)!important;border-left:0!important}
}
@media(min-width:761px){
 body.trade-page-active .nx-trade-page{max-width:980px!important}
 .nx-trade-assets{grid-template-columns:repeat(4,minmax(0,1fr))!important}
 .nx-trade-asset{min-height:83px!important}
 .nx-trade-direction-card{margin-top:10px!important}
}
@media(hover:hover){
 .nx-trade-asset:hover,.nx-trade-side:hover,.nx-trade-periods button:hover,.nx-trade-multipliers button:hover,.nx-trade-quantity button:hover{border-color:#20f5df!important;box-shadow:0 0 17px rgba(0,236,219,.28),inset 0 0 12px rgba(0,235,219,.08)!important;transform:translateY(-1px)}
}

.nx-trade-symbol-logo{width:27px!important;height:27px!important;min-width:27px!important;flex:0 0 27px!important;overflow:hidden!important;border:0!important;background:transparent!important}.nx-trade-symbol-logo img{width:100%!important;height:100%!important;object-fit:contain!important;padding:0!important}
/* BINER Trade reference v2 visual-only alignment */
body.trade-page-active{background:radial-gradient(ellipse at 50% -12%,rgba(14,105,139,.22),transparent 44%),#020b18!important;color:#edf6ff}
body.trade-page-active .main{padding-top:0!important;padding-bottom:calc(210px + env(safe-area-inset-bottom))!important}
body.trade-page-active .bottom{background:linear-gradient(180deg,rgba(5,23,41,.96),rgba(2,12,25,.99))!important;border-color:rgba(37,222,221,.34)!important}
.nx-trade-asset{min-height:82px!important;justify-content:flex-start!important;gap:12px!important;padding:10px 13px!important;border-color:rgba(112,177,218,.55)!important;border-radius:19px!important;background:linear-gradient(145deg,#102c47,#071a30)!important;color:#f3f8ff!important;transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease,filter .18s ease!important}
.nx-trade-asset:hover,.nx-trade-asset:focus-visible{transform:translateY(-2px);border-color:#25f5e6!important;box-shadow:0 0 0 1px rgba(37,245,230,.35),0 0 24px rgba(0,236,220,.24),inset 0 0 18px rgba(0,241,221,.1)!important;filter:brightness(1.12)}
.nx-trade-asset-logo,.nx-trade-asset-logo.nx-coin-badge{width:42px!important;height:42px!important;min-width:42px!important;max-width:42px!important;flex:0 0 42px!important;border:0!important;border-radius:50%!important;background:transparent!important}
.nx-trade-asset-logo img{padding:0!important}
.nx-trade-quote{grid-template-columns:minmax(0,1.05fr) minmax(0,.9fr) minmax(120px,.9fr)!important;gap:12px!important;min-height:92px!important;margin-bottom:12px!important;padding:12px 18px!important;border-color:rgba(113,178,217,.55)!important;border-radius:20px!important;background:linear-gradient(110deg,#0b2239,#06182c)!important}
.nx-trade-quote-left{min-width:0}
.nx-trade-quote-spark{grid-column:auto!important;height:48px!important;align-self:center!important}
.nx-trade-panel,.nx-trade-control-card,.nx-trade-direction-card,.nx-trade-positions{border-color:rgba(104,175,216,.48)!important;background:linear-gradient(150deg,#0b2036,#041427)!important;box-shadow:0 9px 26px rgba(0,0,0,.2)!important}
.nx-trade-chart-panel{margin-bottom:12px!important}
.nx-trade-chart-tools button{min-width:43px!important;height:40px!important;border:1px solid rgba(104,175,216,.38)!important;border-radius:13px!important;background:#0b2842!important;color:#e6f4ff!important}
.nx-trade-chart-tools button.active{border-color:#13e9d2!important;color:#26f5df!important;box-shadow:0 0 14px rgba(0,240,220,.25)!important}
.nx-trade-chart .chart{height:100%!important;width:100%!important}
.nx-trade-chart-foot{min-height:37px!important;padding:7px 14px!important;border-top:1px solid rgba(104,175,216,.2)!important;color:#a9c4d7!important}
.nx-trade-chart-foot b{color:#22e4bd!important}
.nx-trade-balance-card{min-height:76px!important;flex-direction:row!important;justify-content:flex-start!important;gap:12px!important;padding:12px 16px!important;border:1px solid rgba(104,175,216,.48)!important;border-radius:20px!important;background:linear-gradient(145deg,#0d2943,#06192e)!important}
.nx-trade-balance-card>div{min-width:0;display:flex;flex-direction:column;gap:3px}
.nx-trade-balance-card small{color:#c0d5e5!important;font-size:clamp(10px,1.6vw,14px)!important}
.nx-trade-balance-card b{color:#f3f8ff!important;font-size:clamp(13px,2vw,21px)!important;white-space:nowrap}
.nx-trade-metric-icon{width:42px!important;height:42px!important;flex:0 0 42px!important;border-color:rgba(48,218,224,.5)!important;background:#0b263e!important;color:#4cf5e3!important}
.nx-trade-control-card{padding:13px 15px!important;border-color:rgba(104,175,216,.42)!important;border-radius:18px!important;background:linear-gradient(145deg,#0b2036,#06172b)!important}
.nx-trade-field-head b{color:#f1f7ff!important;font-size:clamp(14px,2.1vw,19px)!important}
.nx-trade-multipliers button{height:48px!important;border-color:rgba(104,175,216,.48)!important;border-radius:14px!important;background:linear-gradient(145deg,#102d49,#071c32)!important;color:#e2eef8!important;font-size:clamp(10px,1.7vw,16px)!important;transition:box-shadow .18s ease,border-color .18s ease,transform .18s ease!important}
.nx-trade-multipliers button:hover,.nx-trade-multipliers button:focus-visible{border-color:#27f4df!important;box-shadow:0 0 16px rgba(0,237,220,.28)!important;transform:translateY(-1px)}
.nx-trade-quantity{height:64px!important;border-color:rgba(112,181,220,.55)!important;border-radius:17px!important;background:#04172a!important}
.nx-trade-quantity button{background:#10334f!important;color:#e9f6ff!important;transition:background .18s ease,box-shadow .18s ease!important}
.nx-trade-quantity button:hover{background:#14506a!important;box-shadow:inset 0 0 16px rgba(32,237,223,.2)!important}
.nx-trade-quantity input{font-size:23px!important}
.nx-trade-estimate{gap:9px!important;margin-top:10px!important;padding:12px!important;border-color:rgba(104,175,216,.4)!important;border-radius:17px!important;background:#071b30!important}
.nx-trade-estimate>div{min-height:58px;display:flex!important;flex-direction:column!important;justify-content:center!important;gap:4px!important;padding:7px 10px!important;border:1px solid rgba(104,175,216,.42)!important;border-radius:13px!important;background:linear-gradient(145deg,#102c46,#071a30)!important}
.nx-trade-estimate span{color:#b9ccdc!important;font-size:11px!important}
.nx-trade-estimate b{color:#f3f8ff!important;font-size:clamp(12px,1.8vw,18px)!important;text-align:left!important}
.nx-trade-required-row{padding:11px 13px!important;border-color:rgba(104,175,216,.32)!important;border-radius:15px!important;background:#06172a!important}
.nx-trade-required-row b{color:#28e8cb!important}
.nx-trade-hint{margin:9px 0 0!important;padding:11px 13px!important;border:1px solid rgba(91,205,239,.65)!important;border-radius:14px!important;background:linear-gradient(110deg,#0c3657,#092640)!important;color:#e1f0fa!important;font-size:clamp(10px,1.6vw,14px)!important;}
.nx-trade-direction-card{margin:10px 0 0!important;padding:13px 15px!important;border-radius:18px!important}
.nx-trade-side{min-height:58px!important;border-radius:16px!important;font-size:clamp(13px,2vw,18px)!important}
.nx-trade-side.is-long{border-color:#14e8ac!important;background:linear-gradient(135deg,#087c55,#06432f)!important;color:#f1fff8!important;box-shadow:0 0 17px rgba(0,232,170,.28)!important}
.nx-trade-side.is-short{border-color:#ff5a70!important;background:linear-gradient(135deg,#e92b49,#9e1b36)!important;color:#fff!important;box-shadow:0 0 17px rgba(255,64,91,.25)!important}
.nx-trade-side:hover{filter:brightness(1.12);box-shadow:0 0 20px rgba(35,232,219,.2)!important}
.nx-trade-open.is-short{background:linear-gradient(110deg,#d91f43,#ff3f58)!important;box-shadow:0 0 20px rgba(255,55,84,.22)!important}
.nx-trade-open:hover:not(:disabled){filter:brightness(1.1);box-shadow:0 0 25px rgba(0,232,220,.28)!important}
.nx-trade-positions{margin-top:13px!important;padding:14px 16px!important;border-radius:18px!important}
.nx-trade-book-details{margin-top:12px!important;border-color:rgba(104,175,216,.48)!important;border-radius:18px!important;background:linear-gradient(145deg,#0b2036,#06172b)!important}
.nx-trade-book-columns{grid-template-columns:1fr 1fr!important;gap:8px!important}
.nx-book-row.is-ask span:first-of-type{color:#ff7180!important}
.nx-trade-modal{background:linear-gradient(145deg,#102b45,#06172a)!important;border-color:rgba(104,175,216,.45)!important}
.nx-trade-modal-actions button:last-child,.nx-trade-result>button{background:#08b98a!important;border-color:#22e4c5!important;color:#031b20!important}
@media(max-width:760px){
 .nx-trade-pair-title{font-size:clamp(14px,3.7vw,19px)!important}
 .nx-trade-quote-left>small{font-size:10px!important}
 .nx-trade-price{font-size:clamp(17px,4vw,23px)!important}
 .nx-trade-change{font-size:11px!important}
 .nx-trade-periods button{font-size:clamp(8px,2.1vw,11px)!important;min-height:36px!important}
 .nx-trade-chart-tools button{min-width:34px!important;height:36px!important}
 .nx-trade-balance-strip{gap:7px!important}
 .nx-trade-balance-card{min-height:72px!important;gap:7px!important;padding:9px 8px!important}
 .nx-trade-metric-icon{width:34px!important;height:34px!important;flex-basis:34px!important;font-size:17px!important}
 .nx-trade-balance-card small{font-size:9px!important}
 .nx-trade-balance-card b{font-size:clamp(10px,2.8vw,14px)!important}
 .nx-trade-control-card{padding:11px 10px!important}
 .nx-trade-multipliers button{height:43px!important;font-size:clamp(9px,2.5vw,12px)!important}
 .nx-trade-quantity{height:58px!important;grid-template-columns:48px minmax(0,1fr) 48px!important}
 .nx-trade-estimate{padding:8px!important;gap:6px!important}
 .nx-trade-estimate>div{min-height:59px;padding:7px!important}
 .nx-trade-estimate span{font-size:9px!important}
 .nx-trade-estimate b{font-size:clamp(10px,2.7vw,13px)!important}
 .nx-trade-side{min-height:54px!important;font-size:12px!important}
 .nx-trade-action-footer{bottom:calc(78px + env(safe-area-inset-bottom))!important;padding:8px 13px 10px!important}
 .nx-trade-open{min-height:54px!important;font-size:13px!important}
}
@media(max-width:360px){
 .nx-trade-quote{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important}
 .nx-trade-quote-spark{display:none!important}
 .nx-trade-asset-logo,.nx-trade-asset-logo.nx-coin-badge{width:32px!important;height:32px!important;min-width:32px!important;max-width:32px!important;flex-basis:32px!important}
 .nx-trade-asset{min-height:76px!important}
 .nx-trade-book-columns{grid-template-columns:1fr!important}
}
@media(hover:none){.nx-trade-asset:hover,.nx-trade-multipliers button:hover,.nx-trade-side:hover{transform:none;filter:none}}


/* Final audit refinements: live estimate synchronization and reference chart sizing */
.nx-trade-candlestick-svg{display:block;width:100%;height:100%;overflow:hidden}
.nx-trade-asset-logo img{display:block!important;}
.nx-trade-symbol-logo{display:none!important}
@media(max-width:760px){
 .nx-trade-assets{grid-template-columns:repeat(4,minmax(0,1fr))!important;}
 .nx-trade-asset{height:82px!important;min-height:82px!important;max-height:82px!important;flex-direction:column!important;justify-content:center!important;gap:5px!important;text-align:center!important}
 .nx-trade-asset-logo,.nx-trade-asset-logo.nx-coin-badge{width:32px!important;height:32px!important;min-width:32px!important;max-width:32px!important;min-height:32px!important;max-height:32px!important;flex:0 0 32px!important}
 .nx-trade-asset>span:last-child{align-items:center!important;gap:3px!important}
 .nx-trade-asset b{font-size:clamp(10px,2.8vw,14px)!important}
 .nx-trade-asset small{font-size:clamp(7px,2vw,10px)!important;white-space:normal!important;line-height:1.1!important}
 .nx-trade-quote{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(58px,.7fr)!important;gap:6px!important;min-height:84px!important;padding:8px 10px!important}
 .nx-trade-quote-spark{height:35px!important}
 .nx-trade-chart .chart{height:100%!important}
 .nx-trade-chart-toolbar{min-width:0!important}
 .nx-trade-periods{min-width:0!important}
 .nx-trade-periods button{min-width:0!important}
 .nx-trade-quantity-card{grid-template-columns:minmax(0,1fr) minmax(112px,.82fr)!important}
}
@media(max-width:390px){
 .nx-trade-asset{height:76px!important;min-height:76px!important;max-height:76px!important}
 .nx-trade-asset small{font-size:7px!important}
 .nx-trade-quote{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;min-height:80px!important}
 .nx-trade-quote-spark{display:none!important}
 .nx-trade-periods button{padding-left:1px!important;padding-right:1px!important}
 .nx-trade-chart-mode{width:29px!important}
 .nx-trade-fullscreen{width:25px!important}
}


/* Final Trade shell spacing: reserve only the shared bottom navigation height. */


/* Consolidated Biner visual system v3: neon blue, full-width shell, compact responsive Trade */


html,body{background:#030b18}
#app,.top,.nx-global-header,.main,.bottom{width:100%!important;max-width:none!important;margin-left:0!important;margin-right:0!important}
.nx-global-header{background:rgba(3,13,27,.97)!important;border-bottom:1px solid rgba(25,231,242,.28)!important;box-shadow:0 8px 28px rgba(0,0,0,.32)!important}
.nx-global-header .topin{width:100%!important;max-width:1180px!important;min-width:0!important;height:72px!important;margin:0 auto!important;padding-inline:clamp(12px,3vw,24px)!important;display:grid!important;grid-template-columns:44px minmax(0,1fr) auto!important;align-items:center!important;gap:clamp(8px,2vw,18px)!important}
.nx-global-brand{min-width:0!important;justify-content:center!important}

.nx-global-menu-toggle,.nx-global-profile,.nx-global-notification-slot .nx-trade-bell{width:40px!important;height:40px!important;border:1px solid rgba(38,213,237,.42)!important;border-radius:50%!important;background:linear-gradient(145deg,#102c49,#07182d)!important;color:#38eff2!important;box-shadow:0 0 15px rgba(16,155,255,.1),inset 0 1px 0 rgba(255,255,255,.05)!important}
.nx-global-actions{display:flex!important;align-items:center!important;gap:8px!important}
.nx-global-menu-panel{background:rgba(5,19,37,.98)!important;border:1px solid rgba(38,213,237,.35)!important}
body,body.trade-page-active{background:radial-gradient(ellipse at 50% -15%,rgba(10,105,180,.22),transparent 48%),#030b18!important;color:#edf6ff!important}
body.trade-page-active .top{display:block!important}
body.trade-page-active .main{width:100%!important;max-width:none!important;padding:0 0 calc(104px + env(safe-area-inset-bottom))!important;min-width:0!important}
.nx-trade-page{width:min(100%,1000px)!important;max-width:1000px!important;min-width:0!important;margin:0 auto!important;padding:12px clamp(12px,3vw,24px) 24px!important;color:#edf6ff!important;background:transparent!important}
.nx-trade-assets{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:9px!important;margin:0 0 12px!important}
.nx-trade-asset{min-width:0!important;min-height:76px!important;height:auto!important;max-height:none!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:5px!important;padding:8px 4px!important;overflow:hidden!important;border:1px solid rgba(83,157,214,.38)!important;border-radius:17px!important;background:linear-gradient(145deg,#102b47,#07182d)!important;color:#eff8ff!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 7px 18px rgba(0,0,0,.2)!important}
.nx-trade-asset.active{border-color:#18e8f2!important;background:linear-gradient(145deg,#123e60,#09233d)!important;box-shadow:0 0 0 1px rgba(24,232,242,.25),0 0 18px rgba(0,166,255,.2)!important}
.nx-trade-asset-logo,.nx-trade-asset-logo.nx-coin-badge{width:36px!important;height:36px!important;min-width:36px!important;max-width:36px!important;min-height:36px!important;max-height:36px!important;flex:0 0 36px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;overflow:hidden!important}
.nx-trade-asset-logo img{width:100%!important;height:100%!important;max-width:100%!important;max-height:100%!important;object-fit:contain!important}
.nx-trade-asset>span:last-child{display:flex!important;flex-direction:column!important;align-items:center!important;gap:2px!important;min-width:0!important}
.nx-trade-asset b{font-size:clamp(10px,2.6vw,14px)!important;line-height:1.15!important}
.nx-trade-asset small{font-size:clamp(7px,1.8vw,9px)!important;color:#a9c6dc!important;line-height:1.15!important;white-space:normal!important}
.nx-trade-quote{position:relative!important;display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:center!important;gap:8px 12px!important;width:100%!important;min-width:0!important;min-height:94px!important;height:auto!important;margin:0 0 12px!important;padding:13px 15px!important;overflow:hidden!important;border:1px solid rgba(67,157,219,.42)!important;border-radius:18px!important;background:linear-gradient(120deg,#0c2946,#06172b)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.04),0 9px 25px rgba(0,0,0,.2)!important}
.nx-trade-quote-left,.nx-trade-quote-right{min-width:0!important;max-width:100%!important}
.nx-trade-pair-title{display:flex!important;align-items:center!important;gap:6px!important;min-width:0!important;font-size:clamp(14px,3.8vw,19px)!important;color:#f1f8ff!important}
.nx-trade-pair-title .nx-trade-symbol-logo,.nx-trade-symbol-logo{display:none!important}
.nx-trade-quote-left>small{font-size:11px!important;color:#b5cce0!important}
.nx-trade-source{max-width:100%!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;color:#91b8d4!important;font-size:9px!important}
.nx-trade-source i{background:#19e5c1!important;box-shadow:0 0 9px rgba(25,229,193,.7)!important}
.nx-trade-quote-right{text-align:right!important}
.nx-trade-price{display:block!important;max-width:100%!important;font-size:clamp(17px,4.8vw,25px)!important;line-height:1.1!important;white-space:nowrap!important;color:#f4f9ff!important;font-variant-numeric:tabular-nums!important}
.nx-trade-change{margin-top:4px!important;font-size:11px!important}
.nx-trade-quote-spark{grid-column:1/-1!important;width:100%!important;height:16px!important;min-width:0!important;max-width:100%!important;overflow:hidden!important}
.nx-trade-quote-spark svg{display:block!important;width:100%!important;height:100%!important}
.nx-trade-panel,.nx-trade-chart-panel,.nx-trade-book-panel,.nx-trade-control-card,.nx-trade-direction-card,.nx-trade-positions{min-width:0!important;border:1px solid rgba(75,153,210,.34)!important;border-radius:18px!important;background:linear-gradient(150deg,#0b2139,#041326)!important;box-shadow:0 9px 26px rgba(0,0,0,.22)!important}
.nx-trade-chart-panel{display:flex!important;flex-direction:column!important;min-height:0!important;height:auto!important;margin:0 0 12px!important;overflow:hidden!important}
.nx-trade-chart-toolbar{display:flex!important;align-items:center!important;gap:7px!important;min-width:0!important;padding:8px!important;border-bottom:1px solid rgba(77,161,216,.25)!important}
.nx-trade-periods{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;flex:1 1 auto!important;min-width:0!important;gap:2px!important;padding:0!important;overflow:hidden!important;border:0!important}
.nx-trade-periods button{min-width:0!important;min-height:36px!important;padding:5px 1px!important;border:1px solid transparent!important;border-radius:10px!important;background:transparent!important;color:#b4cbe0!important;font-size:clamp(8px,2.2vw,11px)!important}
.nx-trade-periods button.active{border-color:rgba(25,231,242,.65)!important;background:rgba(17,139,211,.24)!important;color:#35f1f2!important;box-shadow:0 0 12px rgba(22,175,255,.16)!important}
.nx-trade-chart-tools{display:flex!important;flex:0 0 auto!important;gap:4px!important}
.nx-trade-chart-mode,.nx-trade-fullscreen{width:35px!important;height:36px!important;min-width:35px!important;padding:0!important;border:1px solid rgba(45,163,221,.45)!important;border-radius:11px!important;background:#0b2946!important;color:#31eaf0!important}
.nx-trade-chart-mode.active{border-color:#18e8f2!important;box-shadow:0 0 14px rgba(24,232,242,.22)!important}
.nx-trade-chart{width:100%!important;height:clamp(205px,56vw,330px)!important;min-height:205px!important;max-height:360px!important;padding:5px 0 0!important;overflow:hidden!important;background:linear-gradient(180deg,rgba(10,65,105,.14),rgba(2,13,27,.12))!important}
.nx-trade-chart svg,.nx-trade-chart .chart{display:block!important;width:100%!important;height:100%!important;max-width:100%!important;overflow:hidden!important}
.nx-trade-chart-foot{display:flex!important;justify-content:space-between!important;gap:8px!important;padding:8px 12px!important;border-top:1px solid rgba(77,161,216,.2)!important;color:#9bbbd3!important;font-size:9px!important}
.nx-trade-balance-strip{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important;margin:0 0 12px!important}
.nx-trade-balance-card{display:flex!important;align-items:center!important;gap:8px!important;min-width:0!important;min-height:66px!important;padding:10px!important;border:1px solid rgba(75,153,210,.32)!important;border-radius:15px!important;background:linear-gradient(145deg,#0c2945,#06172b)!important}
.nx-trade-balance-card small,.nx-trade-estimate span,.nx-trade-required-row span{color:#9bb9d1!important}
.nx-trade-balance-card b{color:#f1f8ff!important;font-size:clamp(10px,2.8vw,14px)!important;font-variant-numeric:tabular-nums!important}
.nx-trade-metric-icon{flex:0 0 32px!important;width:32px!important;height:32px!important;border:1px solid rgba(25,231,242,.28)!important;background:rgba(16,147,210,.12)!important;color:#31eaf0!important}
.nx-trade-controls{display:grid!important;gap:10px!important;min-width:0!important}
.nx-trade-control-card{padding:12px!important}
.nx-trade-field-head{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important}
.nx-trade-field-head b{color:#edf7ff!important}
.nx-trade-field-head small{color:#91b2cb!important}
.nx-trade-multipliers{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:5px!important;margin-top:10px!important}
.nx-trade-multipliers button{min-width:0!important;height:42px!important;padding:4px 1px!important;border:1px solid rgba(74,152,208,.38)!important;border-radius:10px!important;background:#0a2743!important;color:#bdd2e5!important;font-size:clamp(9px,2.4vw,12px)!important}
.nx-trade-multipliers button.active{border-color:#1ce9f1!important;background:linear-gradient(145deg,#10517b,#0a2e50)!important;color:#48f2f2!important;box-shadow:0 0 14px rgba(24,218,242,.2)!important}
.nx-trade-quantity{min-width:0!important;border-color:rgba(74,152,208,.42)!important;background:#041529!important}
.nx-trade-quantity button{background:#0d3a60!important;color:#35eaf0!important}
.nx-trade-quantity input{min-width:0!important;color:#f4f9ff!important}
.nx-trade-estimate{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:7px!important;padding:10px!important;border:1px solid rgba(75,153,210,.28)!important;border-radius:14px!important;background:#061a2e!important}
.nx-trade-estimate>div{min-width:0!important}
.nx-trade-estimate b,.nx-trade-required-row b{color:#f0f8ff!important;font-size:clamp(10px,2.8vw,14px)!important}
.nx-trade-required-row{display:flex!important;justify-content:space-between!important;gap:8px!important;padding:9px 10px!important;border:1px solid rgba(75,153,210,.25)!important;border-radius:12px!important;background:#071b30!important}
.nx-trade-hint{color:#9bb6cc!important;line-height:1.5!important}
.nx-trade-direction-card{margin:12px 0!important;padding:12px!important}
.nx-trade-side-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important;margin-top:10px!important}
.nx-trade-side{min-width:0!important;min-height:52px!important;border:1px solid rgba(75,153,210,.4)!important;border-radius:13px!important;background:#0b2a46!important;color:#d8e9f8!important}
.nx-trade-side.is-long{border-color:#19dfb4!important;background:linear-gradient(135deg,#075b62,#0b3858)!important;color:#a6fff1!important}
.nx-trade-side.is-short{border-color:#ff687d!important;background:linear-gradient(135deg,#70263c,#311a32)!important;color:#ffe8ed!important}
.nx-trade-action-footer{position:relative!important;z-index:1!important;display:block!important;bottom:auto!important;left:auto!important;right:auto!important;margin:12px 0!important;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important}
.nx-trade-open{width:100%!important;min-height:58px!important;border:1px solid rgba(255,255,255,.2)!important;border-radius:15px!important;background:linear-gradient(100deg,#087cbd,#08b9cf)!important;color:#021a2b!important;font-weight:900!important;box-shadow:0 0 20px rgba(0,171,255,.2)!important}
.nx-trade-open.is-short{background:linear-gradient(100deg,#9c2d50,#e34c6a)!important;color:#fff!important}
.nx-trade-positions{margin:12px 0!important;padding:13px!important}
.nx-trade-positions-title{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;margin-bottom:7px!important}
.nx-trade-positions-title b{color:#f1f8ff!important;font-size:14px!important}
.nx-trade-positions-title span{color:#9bbbd3!important;font-size:11px!important}
.nx-trade-empty-position{padding:14px 5px!important;color:#9bbbd3!important;text-align:center!important}
.nx-trade-book-details{display:block!important;min-width:0!important;margin:12px 0!important;overflow:hidden!important;border:1px solid rgba(75,153,210,.4)!important;border-radius:17px!important;background:linear-gradient(145deg,#0b2139,#06172a)!important}
.nx-trade-book-details summary{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;padding:13px!important;color:#eff7ff!important}
.nx-trade-book-details summary span{font-weight:900!important}
.nx-trade-book-details summary small{min-width:0!important;color:#9bbbd3!important;font-size:clamp(8px,2vw,10px)!important;text-align:right!important}
.nx-trade-book-details summary b{color:#22e8ed!important}
.nx-trade-book-columns{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;min-width:0!important}
.nx-trade-book-columns>div{min-width:0!important;padding-bottom:5px!important}
.nx-trade-book-columns>div+div{border-left:1px solid rgba(75,153,210,.2)!important}
.nx-trade-book-labels{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;gap:5px!important;padding:8px!important;color:#9bbbd3!important;font-size:9px!important}
.nx-book-rows{min-width:0!important;padding:0 6px!important}
.nx-book-row{min-width:0!important;height:34px!important;grid-template-columns:minmax(0,1fr) auto!important;gap:4px!important;padding:0 5px!important;font-size:clamp(9px,2.2vw,11px)!important}
.nx-book-row span{min-width:0!important;overflow:hidden!important;text-overflow:ellipsis!important}
.nx-book-row span:first-of-type{color:#ff7586!important}
.nx-book-row.is-bid span:first-of-type{color:#24e3bd!important}
.nx-book-row span:last-of-type{font-size:clamp(8px,1.9vw,10px)!important}
.nx-book-last{display:flex!important;align-items:center!important;justify-content:space-between!important;padding:10px 12px!important;border-top:1px solid rgba(75,153,210,.25)!important;background:rgba(9,40,66,.65)!important}
.nx-book-last b{color:#ff7888!important}
.bottom{width:100%!important;background:rgba(3,13,27,.98)!important;border-color:rgba(25,231,242,.3)!important;box-shadow:0 -8px 24px rgba(0,0,0,.32)!important}
.bottomin{width:100%!important;max-width:720px!important;min-height:68px!important;margin:0 auto!important}
.navbtn{color:#9bb6cc!important}
.navbtn.active,body.trade-page-active .navbtn.active{color:#31f0ef!important;background:linear-gradient(145deg,rgba(0,160,255,.2),rgba(0,224,225,.12))!important;box-shadow:inset 0 0 0 1px rgba(24,232,242,.55),0 0 18px rgba(0,184,255,.2)!important}
@media(max-width:760px){
 .nx-global-header .topin{height:66px!important;grid-template-columns:38px minmax(0,1fr) auto!important;gap:6px!important;padding-inline:10px!important}
 .nx-global-menu-toggle,.nx-global-profile,.nx-global-notification-slot .nx-trade-bell{width:36px!important;height:36px!important}
 
 .nx-global-actions{gap:5px!important}
 .nx-trade-page{padding:9px 12px 20px!important}
 .nx-trade-assets{gap:6px!important}
 .nx-trade-asset{min-height:70px!important;padding:6px 2px!important}
 .nx-trade-asset-logo,.nx-trade-asset-logo.nx-coin-badge{width:31px!important;height:31px!important;min-width:31px!important;max-width:31px!important;min-height:31px!important;max-height:31px!important;flex-basis:31px!important}
 .nx-trade-quote{min-height:88px!important;padding:10px!important}
 .nx-trade-chart{height:clamp(205px,58vw,280px)!important;min-height:205px!important}
 .nx-trade-chart-tools{gap:3px!important}
 .nx-trade-chart-mode,.nx-trade-fullscreen{width:32px!important;min-width:32px!important;height:34px!important}
 .nx-trade-periods button{min-height:34px!important}
 .nx-trade-multipliers{gap:3px!important}
 .nx-trade-multipliers button{height:39px!important}
 .nx-trade-book-columns{grid-template-columns:1fr!important}
 .nx-trade-book-columns>div+div{border-left:0!important;border-top:1px solid rgba(75,153,210,.2)!important;padding-top:5px!important}
 body.trade-page-active .main{padding-bottom:calc(96px + env(safe-area-inset-bottom))!important}
}
@media(max-width:390px){
 .nx-global-header .topin{grid-template-columns:34px minmax(0,1fr) auto!important;gap:4px!important;padding-inline:7px!important}
 
 .nx-global-menu-toggle,.nx-global-profile,.nx-global-notification-slot .nx-trade-bell{width:33px!important;height:33px!important}
 .nx-trade-page{padding-inline:10px!important}
 .nx-trade-asset{min-height:65px!important}
 .nx-trade-asset-logo,.nx-trade-asset-logo.nx-coin-badge{width:27px!important;height:27px!important;min-width:27px!important;max-width:27px!important;min-height:27px!important;max-height:27px!important;flex-basis:27px!important}
 .nx-trade-quote{grid-template-columns:minmax(0,1fr) auto!important;gap:6px!important}
 .nx-trade-price{font-size:clamp(15px,4.5vw,19px)!important}
 .nx-trade-chart-toolbar{gap:3px!important;padding:6px!important}
 .nx-trade-periods button{font-size:8px!important;padding-inline:0!important}
 .nx-trade-chart-mode,.nx-trade-fullscreen{width:29px!important;min-width:29px!important;height:31px!important}
 .nx-trade-multipliers button{font-size:8px!important}
 .nx-trade-book-labels{font-size:8px!important;padding-inline:6px!important}
}
@media(min-width:761px){
 .nx-trade-page{padding:16px 20px 28px!important}
 .nx-trade-chart{height:320px!important;min-height:320px!important}
}
@media(hover:hover){
 .nx-trade-asset:hover,.nx-trade-multipliers button:hover,.nx-trade-side:hover,.nx-trade-chart-mode:hover,.nx-trade-fullscreen:hover{border-color:#20edf2!important;box-shadow:0 0 17px rgba(0,201,255,.26)!important}
}
@media(prefers-reduced-motion:reduce){
 .nx-trade-asset,.nx-trade-multipliers button,.nx-trade-side,.navbtn{transition:none!important}
}

/* Trade logo containment across desktop and mobile */
body.trade-page-active .nx-trade-assets .nx-coin-badge{width:42px!important;height:42px!important;min-width:42px!important;max-width:42px!important;min-height:42px!important;max-height:42px!important;flex:0 0 42px!important;}
body.trade-page-active .nx-trade-assets .nx-coin-badge img{display:block!important;width:100%!important;height:100%!important;max-width:100%!important;max-height:100%!important;object-fit:contain!important}
body.trade-page-active .nx-trade-quote .nx-coin-badge{display:none!important;width:0!important;height:0!important;min-width:0!important;max-width:0!important;flex:0 0 0!important;overflow:hidden!important}
@media(max-width:760px){
 body.trade-page-active .nx-trade-assets .nx-coin-badge{width:30px!important;height:30px!important;min-width:30px!important;max-width:30px!important;min-height:30px!important;max-height:30px!important;flex:0 0 30px!important}
 body.trade-page-active .nx-trade-asset{height:76px!important;min-height:76px!important;max-height:76px!important;gap:4px!important;padding:6px 2px!important}
 body.trade-page-active .nx-trade-quote{min-height:80px!important}
}
@media(max-width:390px){
 body.trade-page-active .nx-trade-assets .nx-coin-badge{width:24px!important;height:24px!important;min-width:24px!important;max-width:24px!important;min-height:24px!important;max-height:24px!important;flex:0 0 24px!important}
 body.trade-page-active .nx-trade-asset small{font-size:8px!important;line-height:1.1!important}
 body.trade-page-active .nx-trade-chart{height:210px!important;min-height:210px!important}
}


/* BINER TRADE VISUAL REPAIR — consolidated final mobile layout */

body.trade-page-active{background:radial-gradient(ellipse at 50% -12%,rgba(0,151,255,.18),transparent 48%),#030916!important;color:#edf7ff!important}
body.trade-page-active .top,body.trade-page-active .nx-global-header{background:rgba(3,12,27,.97)!important;border-color:rgba(20,190,255,.28)!important}
body.trade-page-active .nx-global-header .topin{width:100%!important;max-width:1180px!important;min-width:0!important;margin:0 auto!important;box-sizing:border-box!important}
body.trade-page-active 
body.trade-page-active .nx-global-menu-toggle,body.trade-page-active .nx-global-profile,body.trade-page-active .nx-global-notification-slot .nx-trade-bell{border:1px solid rgba(25,208,255,.42)!important;background:linear-gradient(145deg,#0c2b49,#07172b)!important;color:#49eaff!important;box-shadow:0 0 12px rgba(0,170,255,.1)!important}
body.trade-page-active .nx-trade-page{display:flex!important;flex-direction:column!important;gap:0!important;width:100%!important;max-width:1000px!important;min-width:0!important;margin:0 auto!important;padding:10px clamp(10px,2.8vw,22px) 26px!important;overflow:visible!important}
body.trade-page-active .nx-trade-assets{width:100%!important;min-width:0!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:7px!important;margin:2px 0 12px!important}
body.trade-page-active .nx-trade-asset{min-width:0!important;max-width:100%!important;min-height:70px!important;height:auto!important;max-height:none!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:4px!important;padding:7px 3px!important;overflow:hidden!important;border:1px solid rgba(65,157,218,.38)!important;border-radius:15px!important;background:linear-gradient(145deg,#0b2947,#06172b)!important;color:#eaf7ff!important}
body.trade-page-active .nx-trade-asset.active{border-color:#20e8ff!important;background:linear-gradient(145deg,#0b4b70,#082846)!important;color:#fff!important;box-shadow:0 0 0 1px rgba(32,232,255,.34),0 0 16px rgba(0,174,255,.2)!important}
body.trade-page-active .nx-trade-assets .nx-coin-badge{display:inline-flex!important;align-items:center!important;justify-content:center!important;width:32px!important;height:32px!important;min-width:32px!important;max-width:32px!important;min-height:32px!important;max-height:32px!important;flex:0 0 32px!important;overflow:hidden!important}
body.trade-page-active .nx-trade-asset span{min-width:0!important;max-width:100%!important;text-align:center!important}
body.trade-page-active .nx-trade-asset b{font-size:clamp(10px,2.6vw,13px)!important;line-height:1.1!important}
body.trade-page-active .nx-trade-asset small{max-width:100%!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;font-size:clamp(7px,1.8vw,9px)!important}
body.trade-page-active .nx-trade-quote{position:relative!important;display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:center!important;gap:5px 12px!important;width:100%!important;min-width:0!important;min-height:86px!important;height:auto!important;max-height:none!important;margin:0 0 12px!important;padding:12px!important;overflow:hidden!important;border:1px solid rgba(48,164,226,.42)!important;border-radius:17px!important;background:linear-gradient(125deg,#0b2947,#06172b)!important;box-shadow:0 8px 24px rgba(0,0,0,.2)!important}
body.trade-page-active .nx-trade-quote-left,body.trade-page-active .nx-trade-quote-right{min-width:0!important;max-width:100%!important}
body.trade-page-active .nx-trade-pair-title{display:flex!important;align-items:center!important;gap:5px!important;min-width:0!important;font-size:clamp(14px,3.6vw,18px)!important}
body.trade-page-active .nx-trade-pair-title .nx-coin-badge,body.trade-page-active .nx-trade-symbol-logo{display:none!important;width:0!important;height:0!important;min-width:0!important;max-width:0!important;flex:0 0 0!important;overflow:hidden!important}
body.trade-page-active .nx-trade-quote-left>small{font-size:11px!important;color:#a9c8df!important}
body.trade-page-active .nx-trade-source{max-width:100%!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;color:#8db7d3!important;font-size:9px!important}
body.trade-page-active .nx-trade-quote-right{text-align:right!important}
body.trade-page-active .nx-trade-price{display:block!important;max-width:100%!important;font-size:clamp(15px,4vw,23px)!important;line-height:1.12!important;white-space:nowrap!important;color:#f1f9ff!important;font-variant-numeric:tabular-nums!important}
body.trade-page-active .nx-trade-change{display:block!important;margin-top:4px!important;font-size:11px!important}
body.trade-page-active .nx-trade-quote-spark{grid-column:1/-1!important;width:100%!important;height:13px!important;min-width:0!important;max-width:100%!important;overflow:hidden!important}
body.trade-page-active .nx-trade-quote-spark svg{display:block!important;width:100%!important;height:100%!important}
body.trade-page-active .nx-trade-chart-panel{display:flex!important;flex-direction:column!important;min-width:0!important;min-height:0!important;height:auto!important;margin:0 0 12px!important;overflow:hidden!important}
body.trade-page-active .nx-trade-chart-toolbar{display:flex!important;align-items:center!important;gap:4px!important;min-width:0!important;padding:7px!important}
body.trade-page-active .nx-trade-periods{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;flex:1 1 auto!important;min-width:0!important;gap:1px!important;overflow:hidden!important}
body.trade-page-active .nx-trade-periods button{min-width:0!important;min-height:34px!important;padding:4px 1px!important;font-size:clamp(8px,2.1vw,10px)!important}
body.trade-page-active .nx-trade-chart-tools{display:flex!important;flex:0 0 auto!important;gap:3px!important}
body.trade-page-active .nx-trade-chart-mode,body.trade-page-active .nx-trade-fullscreen{width:32px!important;min-width:32px!important;height:34px!important;padding:0!important;border:1px solid rgba(35,183,237,.45)!important;border-radius:10px!important;background:#0a2947!important;color:#30e9ff!important}
body.trade-page-active .nx-trade-chart{position:relative!important;width:100%!important;height:clamp(210px,58vw,320px)!important;min-height:210px!important;max-height:340px!important;padding:5px 0 0!important;overflow:hidden!important;background:linear-gradient(180deg,rgba(8,71,115,.12),rgba(2,13,27,.1))!important}
body.trade-page-active .nx-trade-chart svg,body.trade-page-active .nx-trade-chart .chart{display:block!important;width:100%!important;height:100%!important;max-width:100%!important;overflow:hidden!important}
body.trade-page-active .nx-trade-positions{min-width:0!important;margin:12px 0!important;padding:13px!important;border:1px solid rgba(65,157,218,.34)!important;border-radius:16px!important;background:linear-gradient(145deg,#0a2440,#06172b)!important}
body.trade-page-active .nx-trade-empty-position{padding:14px 5px!important;color:#a5c4dc!important}
body.trade-page-active .nx-trade-book-details{display:block!important;min-width:0!important;margin:0 0 14px!important;overflow:hidden!important;border:1px solid rgba(65,157,218,.42)!important;border-radius:16px!important;background:linear-gradient(145deg,#0a2440,#06172b)!important}
body.trade-page-active .nx-trade-book-details summary{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;min-width:0!important;padding:12px!important}
body.trade-page-active .nx-trade-book-details summary small{min-width:0!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;font-size:clamp(8px,2vw,10px)!important}
body.trade-page-active .nx-trade-book-columns{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;min-width:0!important}
body.trade-page-active .nx-trade-book-columns>div{min-width:0!important}
body.trade-page-active .nx-book-row{min-width:0!important;grid-template-columns:minmax(0,1fr) auto!important;gap:4px!important}
body.trade-page-active .nx-book-row span{min-width:0!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important}
body.trade-page-active .nx-trade-book-details .nx-book-last{padding:10px 12px!important}
body.trade-page-active .bottom{background:rgba(3,12,27,.98)!important;border-top:1px solid rgba(26,204,255,.3)!important}
body.trade-page-active .navbtn{color:#91abc1!important}
body.trade-page-active .navbtn.active{color:#3beaff!important;background:linear-gradient(145deg,rgba(0,157,255,.2),rgba(0,218,240,.12))!important;box-shadow:inset 0 0 0 1px rgba(32,232,255,.55),0 0 17px rgba(0,174,255,.2)!important}
@media(max-width:520px){
 body.trade-page-active .nx-global-header .topin{height:70px!important;grid-template-columns:36px minmax(0,1fr) auto!important;gap:5px!important;padding-inline:9px!important}
 body.trade-page-active 
 body.trade-page-active .nx-global-actions{gap:4px!important}
 body.trade-page-active .nx-global-menu-toggle,body.trade-page-active .nx-global-profile,body.trade-page-active .nx-global-notification-slot .nx-trade-bell{width:33px!important;height:33px!important;min-width:33px!important;padding:0!important}
 body.trade-page-active .nx-trade-page{padding:9px 10px 24px!important}
 body.trade-page-active .nx-trade-assets{gap:5px!important}
 body.trade-page-active .nx-trade-asset{min-height:66px!important;padding:6px 2px!important}
 body.trade-page-active .nx-trade-assets .nx-coin-badge{width:27px!important;height:27px!important;min-width:27px!important;max-width:27px!important;min-height:27px!important;max-height:27px!important;flex-basis:27px!important}
 body.trade-page-active .nx-trade-quote{grid-template-columns:minmax(0,1fr) auto!important;gap:4px 7px!important;padding:10px!important}
 body.trade-page-active .nx-trade-price{font-size:clamp(14px,3.9vw,18px)!important}
 body.trade-page-active .nx-trade-chart{height:clamp(205px,60vw,270px)!important;min-height:205px!important}
 body.trade-page-active .nx-trade-chart-toolbar{gap:2px!important;padding:6px!important}
 body.trade-page-active .nx-trade-chart-mode,body.trade-page-active .nx-trade-fullscreen{width:29px!important;min-width:29px!important;height:31px!important}
 body.trade-page-active .nx-trade-book-columns{grid-template-columns:1fr!important}
 body.trade-page-active .nx-trade-book-columns>div+div{border-left:0!important;border-top:1px solid rgba(65,157,218,.2)!important;padding-top:5px!important}
}

/* Trade actions stay directly below the form; bottom navigation owns the viewport edge. */

body.trade-page-active .nx-trade-action-footer{
 
 z-index:auto!important;
 
 margin:12px 0 0!important;
 
}
body.trade-page-active .nx-trade-action-footer .nx-trade-open{
 display:flex!important;align-items:center!important;justify-content:center!important;
 gap:8px!important;padding:8px 5px!important;border:1px solid rgba(30,221,255,.65)!important;border-radius:13px!important;
 background:linear-gradient(110deg,#087fc4,#08b8d0)!important;color:#03182a!important;font-size:clamp(13px,3.3vw,16px)!important;
 font-weight:900!important;box-shadow:0 0 15px rgba(0,181,255,.2)!important
}
body.trade-page-active .nx-trade-action-footer .nx-trade-open.is-short{
 border-color:rgba(255,112,145,.8)!important;background:linear-gradient(110deg,#a52b58,#e34c72)!important;color:#fff!important;
 box-shadow:0 0 15px rgba(255,65,112,.17)!important
}
body.trade-page-active .nx-trade-action-footer .nx-trade-open:disabled{opacity:.42!important;filter:saturate(.45)!important;box-shadow:none!important}
body.trade-page-active .nx-trade-action-footer .nx-trade-open small{font-size:.78em!important;font-weight:700!important}
@media(max-width:520px){body.trade-page-active .nx-trade-action-footer{gap:8px!important;margin-top:10px!important}body.trade-page-active .nx-trade-action-footer .nx-trade-open{min-height:56px!important;border-radius:12px!important;font-size:13px!important}}

/* Transaction history: consistent neon-blue search field with a single aligned input */
.nx-history-tools{width:100%;min-width:0}
.nx-search{
 display:flex;align-items:center;gap:12px;width:100%;min-width:0;height:54px;
 padding:0 16px;border:1px solid rgba(34,211,238,.34);border-radius:16px;
 background:linear-gradient(135deg,#0b2038,#07172a);box-shadow:inset 0 0 18px rgba(0,0,0,.16)
}
.nx-search>span{display:grid;place-items:center;flex:0 0 24px;width:24px;height:24px;
 color:#22d3ee;font-size:25px;line-height:1}
.nx-search input,.nx-search input[type="search"]{
 display:block;flex:1 1 auto;width:100%;min-width:0;height:100%;margin:0;padding:0 2px;
 border:0!important;border-radius:0!important;outline:0;background:transparent!important;
 color:#edf7ff;font-size:14px;line-height:1.3;box-shadow:none!important;
 -webkit-appearance:none;appearance:none
}
.nx-search input::placeholder{color:#829bb5;opacity:1}
.nx-search input:focus{border:0!important;outline:0;box-shadow:none!important}
.nx-history-filters{min-width:0;max-width:100%;padding-bottom:4px}
@media(max-width:480px){
 .nx-search{height:52px;padding:0 13px;gap:10px}
 .nx-search input,.nx-search input[type="search"]{font-size:13px}
}

/* Trade asset selector: four visible cards, three-card paging */
.nx-trade-assets-shell{margin:0 0 12px;min-width:0}
.nx-trade-assets-controls{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 1px 7px}
.nx-trade-assets-controls>small{color:#91b6cb;font-size:9px;font-weight:900;letter-spacing:.16em}
.nx-trade-assets-controls>div{display:flex;gap:6px}
.nx-trade-assets-arrow{width:31px;height:29px;display:grid;place-items:center;padding:0;border:1px solid rgba(113,178,217,.45);border-radius:9px;background:#09213a;color:#eaf8ff;font-size:23px;line-height:1}
.nx-trade-assets-arrow:disabled{opacity:.3;cursor:default}
.nx-trade-assets-viewport{overflow:hidden;width:100%;min-width:0}
.nx-trade-assets{display:flex!important;flex-wrap:nowrap!important;gap:8px!important;width:100%;margin:0!important;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;scroll-snap-type:x mandatory;scroll-behavior:smooth}
.nx-trade-assets::-webkit-scrollbar{display:none}
.nx-trade-assets .nx-trade-asset{flex:0 0 calc((100% - 24px)/4)!important;width:calc((100% - 24px)/4)!important;scroll-snap-align:start}
@media(max-width:390px){.nx-trade-assets{gap:5px!important}.nx-trade-assets .nx-trade-asset{flex-basis:calc((100% - 15px)/4)!important;width:calc((100% - 15px)/4)!important}.nx-trade-assets-arrow{width:29px;height:28px}}

/* Biner Admin: clean mobile-first operations console */
body:has(.nx-admin-console){background:#f3f6fb!important;color:#172033!important;color-scheme:light;padding-bottom:92px}
.nx-admin-console{max-width:1120px;color:#172033;font-family:Inter,ui-sans-serif,system-ui,sans-serif}
.nx-admin-console .kicker{color:#2463eb;letter-spacing:.12em}
.nx-admin-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;margin:0 0 15px;border-radius:18px;background:#10213b;color:#fff;box-shadow:0 8px 24px #172b4d22}
.nx-admin-brand{display:flex;align-items:center;gap:10px;font-weight:850;font-size:17px}
.nx-admin-brandmark{width:38px;height:38px;display:grid;place-items:center;border-radius:12px;background:linear-gradient(140deg,#36a1ff,#1655dc);color:white;font-size:19px}
.nx-admin-brand small{display:block;color:#b8c8e1;font-size:10px;font-weight:500;letter-spacing:0}
.nx-admin-head-actions{display:flex;align-items:center;gap:8px}
.nx-admin-bell{width:42px;height:42px;padding:0;border:1px solid #ffffff2b;border-radius:50%;background:#ffffff12;color:#fff;font-size:19px}
.nx-admin-bell-count{right:-3px;top:-4px;padding:1px 5px;border-radius:20px;background:#ef3348;color:white;line-height:17px}
.nx-admin-notice-panel{margin:-5px 0 14px;padding:12px;border:1px solid #d9e2f1;border-radius:15px;background:white;box-shadow:0 8px 24px #20345412}

.nx-admin-notice-item{padding:10px 2px;border-bottom:1px solid #edf1f7;font-size:12px}
.nx-admin-notice-item:last-child{border:0}
.nx-admin-console .title{margin:2px 0 4px;color:#14213a;font-size:27px}
.nx-admin-subtitle{margin:0 0 14px;color:#64748b;font-size:12px}
.nx-admin-console .card{background:#fff!important;border:1px solid #e1e8f2!important;border-radius:16px!important;padding:15px!important;box-shadow:0 5px 18px #2338580b!important;color:#172033}
.nx-admin-console .card h3{margin:0 0 12px;color:#172033;font-size:15px}
.nx-admin-console .tiny,.nx-admin-console .muted{color:#718096}
.nx-admin-console .listrow{border-color:#edf1f6}
.nx-admin-console .pill,.nx-admin-console .tag{background:#edf3ff;color:#315b9e;border-color:#dce7fb}
.nx-admin-console input,.nx-admin-console select{background:#fff;color:#172033;border-color:#d6deea}
.nx-admin-console label{color:#64748b}
.nx-admin-console button{border-radius:10px}
.nx-admin-stat-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:14px}
.nx-admin-stat{min-width:0;padding:14px;border:1px solid #e0e8f3;border-radius:15px;background:#fff;box-shadow:0 4px 14px #2236550a}
.nx-admin-stat-label{display:flex;align-items:center;gap:7px;color:#64748b;font-size:11px}
.nx-admin-stat-icon{width:29px;height:29px;display:grid;place-items:center;border-radius:10px;background:#edf4ff;color:#2463eb;font-size:15px}
.nx-admin-stat strong{display:block;margin-top:9px;color:#15233d;font-size:clamp(18px,3vw,25px);font-weight:850;overflow-wrap:anywhere}
.nx-admin-stat small{display:block;margin-top:4px;color:#718096;font-size:10px}
.nx-admin-alert{display:flex;align-items:center;gap:10px;margin:0 0 14px;padding:12px 14px;border:1px solid #f1d99a;border-radius:14px;background:#fff9e9;color:#694b0d}
.nx-admin-alert-icon{width:32px;height:32px;display:grid;place-items:center;border-radius:50%;background:#ffedbd;color:#a46600;font-weight:900}
.nx-admin-alert div{display:flex;flex:1;flex-direction:column;gap:3px}
.nx-admin-alert small{font-size:9px;font-weight:800;letter-spacing:.1em}
.nx-admin-alert b{font-size:12px}
.nx-admin-alert span:last-child{font-size:9px;font-weight:800}
.nx-admin-table-wrap{max-width:100%;overflow-x:auto;border:1px solid #e5ebf3;border-radius:12px}
.nx-admin-console table{min-width:540px;background:#fff;color:#26344b;font-size:11px}
.nx-admin-console th{background:#f1f5fb;color:#475569;font-weight:800;white-space:nowrap}
.nx-admin-console td,.nx-admin-console th{padding:11px 9px;border-bottom:1px solid #e9eef5}
.nx-admin-console .admin-tabs{display:none}
.nx-admin-bottom{position:fixed;z-index:90;left:0;right:0;bottom:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;padding:7px 8px calc(7px + env(safe-area-inset-bottom));border-top:1px solid #dce4ef;background:#ffffffed;backdrop-filter:blur(18px);box-shadow:0 -6px 22px #263b5a0d}
.nx-admin-bottom button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:55px;padding:5px 2px;border-radius:11px;color:#64748b;font-size:9px;font-weight:650}
.nx-admin-bottom button b{font-size:17px;line-height:1}
.nx-admin-bottom button.active{background:#eaf1ff;color:#1758df}
.nx-admin-more-menu{display:none;position:fixed;z-index:89;right:10px;bottom:78px;width:min(230px,calc(100vw - 20px));padding:7px;border:1px solid #dce4ef;border-radius:15px;background:white;box-shadow:0 14px 38px #1c2e4d26}
.nx-admin-more-menu.is-open{display:grid;grid-template-columns:1fr 1fr;gap:5px}
.nx-admin-more-menu button{background:#f3f6fb;color:#334155;font-size:11px;padding:10px 7px}
@media(min-width:761px){body:has(.nx-admin-console){padding-bottom:25px}.nx-admin-console{padding:10px 8px}.nx-admin-bottom{position:static;max-width:760px;margin:18px auto 0;border:1px solid #e1e8f2;border-radius:15px;box-shadow:none}.nx-admin-more-menu{position:absolute;bottom:auto;top:150px;right:max(20px,calc((100vw - 1120px)/2))}}
@media(max-width:760px){.nx-admin-console .grid{display:grid;grid-template-columns:1fr;gap:10px}.nx-admin-console .span12,.nx-admin-console .span8,.nx-admin-console .span7,.nx-admin-console .span6,.nx-admin-console .span5,.nx-admin-console .span4{grid-column:1/-1}.nx-admin-stat-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.nx-admin-stat{padding:12px}.nx-admin-console .title{font-size:24px}.nx-admin-console .card{padding:13px!important}.nx-admin-head{border-radius:0 0 17px 17px;margin:0 -13px 13px;padding:12px 14px}.nx-admin-bottom{left:0;right:0}}
@media(max-width:360px){.nx-admin-stat-grid{gap:7px}.nx-admin-stat strong{font-size:17px}.nx-admin-brand{font-size:15px}}

.nx-admin-console .nx-admin-toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 18px;padding:12px 15px;border:1px solid #dce5f1;border-radius:14px;background:#fff;box-shadow:0 4px 14px #1b31500b}
.nx-admin-toolbar>div:first-child{display:flex;flex-direction:column;gap:3px}
.nx-admin-toolbar small{color:#64748b;font-size:9px;font-weight:800;letter-spacing:.13em}
.nx-admin-toolbar b{color:#15233d;font-size:14px;letter-spacing:.03em}
.nx-admin-refresh{width:42px;height:42px;border:1px solid #dce5f1;border-radius:10px;background:#f4f7fc;color:#1758df;font-size:22px}
.nx-admin-console .admin-transaction-alert,.nx-admin-console .admin-transaction-alert.is-clear{display:flex;align-items:center;gap:12px;margin:12px 0 16px;padding:14px;border:1px solid #b8e5d6;border-radius:15px;background:#ecfaf4!important;color:#174d3d!important;opacity:1!important}
.nx-admin-console .admin-transaction-alert b,.nx-admin-console .admin-transaction-alert small,.nx-admin-console .admin-transaction-alert span{color:inherit!important;opacity:1!important}
.nx-admin-console .admin-transaction-alert.is-pending{background:#fff7e8!important;border-color:#f1d49a;color:#754b08!important}
.nx-admin-console .listrow b{color:#172033!important;font-weight:750}.nx-admin-console .listrow .tiny{color:#64748b!important}
.nx-admin-console .listrow.row.between{align-items:flex-start;gap:12px;flex-wrap:wrap}.nx-admin-console .listrow .actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.nx-admin-console .nx-admin-more-menu{background:#fff!important;opacity:1!important;backdrop-filter:none!important}.nx-admin-console .nx-admin-more-menu button{background:#f3f6fb!important;color:#26344b!important}
.nx-admin-console .nx-mou-form textarea{width:100%;min-height:220px;padding:13px;border:1px solid #d6deea;border-radius:12px;background:#fff;color:#172033;font:inherit;line-height:1.65;resize:vertical}.nx-admin-console .nx-mou-form .tiny{display:block;margin-top:6px}
.nx-admin-console .nx-mou-admin-row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.nx-mou-review-backdrop{position:fixed;inset:0;z-index:10050;display:grid;place-items:center;padding:12px;background:rgba(2,6,11,.84);backdrop-filter:blur(7px)}.nx-mou-review-dialog{display:flex;flex-direction:column;width:min(1120px,100%);height:min(94vh,1000px);max-height:calc(100dvh - 24px);overflow:hidden;border:1px solid #d4af37;border-radius:18px;background:#07111f;box-shadow:0 24px 80px #0009}.nx-mou-review-dialog>header,.nx-mou-review-dialog>footer{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 16px;color:#f8fafc}.nx-mou-review-dialog>header{border-bottom:1px solid #d4af3755}.nx-mou-review-dialog>header small{display:block;color:#d4af37;font-size:10px;letter-spacing:.12em}.nx-mou-review-dialog>header b{display:block;margin-top:4px}.nx-mou-review-dialog>footer{border-top:1px solid #d4af3755;flex:0 0 auto;position:relative;z-index:3;min-height:76px;background:#07111f;flex-wrap:wrap}.nx-mou-review-dialog>footer span{font-size:12px;color:#cbd5e1}.nx-mou-review-dialog>footer>div{display:flex;gap:8px;flex-wrap:wrap;position:relative;z-index:4}.nx-mou-review-dialog>footer button{display:inline-flex;align-items:center;justify-content:center;min-height:46px;visibility:visible;opacity:1;pointer-events:auto}.nx-mou-review-frame{flex:1 1 auto;width:100%;min-height:0;border:0;background:#02060b;position:relative;z-index:1}@media(max-width:600px){.nx-mou-review-backdrop{padding:0;place-items:stretch}.nx-mou-review-dialog{width:100%;height:100vh;height:100dvh;max-height:100dvh;border-radius:0}.nx-mou-review-dialog>header{flex:0 0 auto;padding:10px 12px}.nx-mou-review-dialog>footer{align-items:stretch;flex:0 0 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:#07111f}.nx-mou-review-dialog>footer span{font-size:11px;line-height:1.35}.nx-mou-review-dialog>footer>div{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:8px}.nx-mou-review-dialog>footer button{width:100%;min-height:44px;padding:9px 6px;font-size:12px;white-space:normal}.nx-mou-review-frame{min-height:0;flex:1 1 0}}.nx-admin-console .tag.success,.nx-user-mou .tag.success{background:#e9f8f0;color:#16744a;border-color:#bfe9d2}.nx-admin-console .tag.warning,.nx-user-mou .tag.warning{background:#fff6e5;color:#94620a;border-color:#f0dfb6}
.nx-user-mou{max-width:900px;margin:0 auto;padding:18px 0 110px;color:#172033}.nx-user-mou-heading{margin:8px 0 20px}
.nx-user-mou-heading small{color:#2463eb;font-weight:850;letter-spacing:.12em;font-size:10px}.nx-user-mou-heading h1{margin:8px 0;color:#17233b;font-size:28px}.nx-user-mou-heading p{color:#64748b}
.nx-user-mou-card{margin:0 0 16px;padding:18px;border:1px solid #dce5f1;border-radius:18px;background:#fff;box-shadow:0 6px 22px #1b31500b}.nx-user-mou-card h2{margin:6px 0;color:#17233b;font-size:18px}
.nx-user-mou-card>div:first-child small{color:#64748b;font-size:10px;font-weight:800;letter-spacing:.1em}.nx-user-mou-body{max-height:52vh;overflow:auto;margin:16px 0;padding:16px;border:1px solid #e5ebf3;border-radius:12px;background:#f8fafd;color:#26344b;font:13px/1.8 ui-sans-serif,system-ui,sans-serif;white-space:pre-wrap;overflow-wrap:anywhere}
.nx-mou-sign-form{display:grid;gap:11px}.nx-mou-sign-form label{color:#475569;font-size:12px;font-weight:700}.nx-mou-sign-form input:not([type=checkbox]){width:100%;min-height:46px;padding:11px 13px;border:1px solid #d6deea;border-radius:11px;background:#fff;color:#172033}
.nx-mou-consent{display:flex;align-items:flex-start;gap:10px;padding:12px;border:1px solid #dce5f1;border-radius:12px;background:#f7f9fc;line-height:1.55}.nx-mou-consent input{width:18px;height:18px;flex:0 0 auto;margin-top:2px;accent-color:#1762df}
.nx-mou-sign-form button{min-height:48px}.nx-mou-signed{display:grid;gap:4px;padding:13px;border:1px solid #bfe9d2;border-radius:12px;background:#effaf4;color:#16744a}.nx-mou-signed span{font-size:11px}.nx-admin-console .nx-admin-notice-panel{background:#fff!important;opacity:1!important;backdrop-filter:none!important}
@media(max-width:760px){.nx-admin-console .nx-admin-toolbar{margin:0 -2px 15px}.nx-admin-console .listrow.row.between{display:flex}.nx-admin-console .listrow .actions{width:100%}.nx-user-mou{padding-top:12px}}
.nx-global-menu-panel{background:#031121!important;opacity:1!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}.nx-global-menu-panel button{background:#071a2b!important}.nx-global-menu-panel button[aria-current="page"]{background:#0b3444!important}

.nx-global-menu-admin .nx-admin-hamburger-grid{display:grid;grid-template-columns:1fr 1fr;margin:12px 0}
.nx-global-menu-admin .nx-admin-hamburger-grid button{gap:10px;min-height:46px;padding:9px 10px;border:1px solid #1d4152;border-radius:10px;background:#071a2b!important;color:#eaf5ff!important}
.nx-global-menu-admin .nx-admin-hamburger-grid button span{width:25px;flex:0 0 25px;color:#20e0d2;}

.nx-global-menu-admin .nx-admin-hamburger-grid button[aria-current="page"]{background:#0b3444!important;border-color:#1bc9c5}
.nx-admin-bell{position:relative}
.nx-admin-bell-count{position:absolute;right:-5px;top:-6px;display:grid;place-items:center;min-width:19px;height:19px;padding:0 5px;border:2px solid #fff;border-radius:999px;background:#e11d48;color:#fff;font-size:10px;font-weight:900;line-height:1}
.nx-admin-bell.has-alert{color:#d71945}
.nx-admin-bell:not(.has-alert) .nx-admin-bell-count{display:none}
.nx-admin-notice-panel{display:none}
.nx-admin-notice-panel.is-open{display:block}
.nx-admin-notice-item{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;padding:12px;margin-top:7px;border:1px solid #e2e8f0;border-radius:11px;background:#f8fafc;color:#1e293b;text-align:left}
.nx-admin-notice-item small{color:#64748b}
.nx-mou-form textarea{width:100%;min-height:74px;padding:12px;border:1px solid #d6deea;border-radius:12px;background:#fff;color:#172033;font:inherit;resize:vertical}
.nx-mou-legal-note{padding:11px 13px;border:1px solid #ead9aa;border-radius:11px;background:#fff9e9;color:#73551b;font-size:11px;line-height:1.6}
.nx-mou-admin-row{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}
.nx-mou-admin-main{min-width:0;flex:1}
.nx-mou-admin-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.nx-mou-signature-preview{display:block;width:min(260px,100%);height:90px;margin-top:9px;padding:6px;border:1px solid #cbd5e1;border-radius:9px;background:#07111f;object-fit:contain}
.nx-mou-frame{display:block;width:100%;height:1400px;border:0;border-radius:12px;background:#02060b;overflow:hidden}
.nx-user-mou-card{overflow:hidden}
@media(max-width:760px){.nx-user-mou.nx-user-mou-fullscreen{width:100%;max-width:none;margin:0;padding:0 0 calc(78px + env(safe-area-inset-bottom));}.nx-user-mou-fullscreen .nx-user-mou-heading{display:none}.nx-user-mou-fullscreen .nx-user-mou-card{margin:0;padding:0;border:0;border-radius:0;box-shadow:none;background:transparent}.nx-user-mou-fullscreen .nx-user-mou-card>div:first-child{display:none}.nx-user-mou-fullscreen .nx-mou-frame{height:calc(100dvh - 160px - env(safe-area-inset-bottom));min-height:420px;border:0;border-radius:0;background:#03060b}.nx-user-mou-fullscreen .nx-mou-signed{margin:8px 12px}.nx-user-mou-fullscreen>[data-page=home]{margin:10px 12px}}
@media(max-width:760px){.nx-admin-console{font-size:14px!important}.nx-admin-console .nx-admin-stat-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}.nx-admin-console .nx-admin-stat-label{font-size:12px!important}.nx-admin-console .nx-admin-stat small{font-size:11px!important}.nx-admin-console .nx-admin-subtitle{font-size:13px!important}.nx-admin-console .nx-admin-toolbar small{font-size:10px!important}.nx-admin-console .nx-admin-toolbar b{font-size:15px!important}.nx-admin-console .nx-admin-alert small,.nx-admin-console .nx-admin-alert span:last-child{font-size:10px!important}.nx-admin-console .nx-admin-alert b{font-size:13px!important}.nx-admin-console .nx-admin-bottom button{font-size:11px!important;min-height:60px!important}.nx-admin-console .nx-admin-bottom button b{font-size:19px!important}.nx-admin-console .card{padding:14px!important}}

@media(max-width:680px){.nx-global-menu-admin .nx-admin-hamburger-grid{grid-template-columns:1fr 1fr}.nx-mou-frame{height:1700px}.nx-mou-admin-actions{width:100%}}
.nx-admin-console .nx-admin-trade-card{margin:12px 0;padding:15px;border:1px solid #dce5f1;border-radius:16px;background:#fff;box-shadow:0 5px 18px #20385a0a;min-width:0}
.nx-admin-trade-heading{display:flex;align-items:center;gap:11px;min-width:0}
.nx-admin-trade-coin{width:48px;height:48px;flex:0 0 48px;display:grid;place-items:center;overflow:hidden;border-radius:13px;background:#f3f7fc}
.nx-admin-trade-coin img,.nx-admin-trade-coin svg,.nx-admin-trade-coin .admin-asset-coin{display:block;width:38px!important;height:38px!important;max-width:38px!important;max-height:38px!important;object-fit:contain!important}
.nx-admin-trade-identity{display:grid;gap:3px;min-width:0;flex:1}
.nx-admin-trade-identity b{overflow-wrap:anywhere;color:#172033;font-size:14px}
.nx-admin-trade-identity span{color:#64748b;font-size:12px}
.nx-admin-trade-status{flex:0 0 auto;padding:5px 8px;border-radius:999px;background:#fff4d9;color:#8b5a00;font-size:9px;font-weight:850}
.nx-admin-trade-meta{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:14px 0}
.nx-admin-trade-meta span{display:flex;flex-direction:column;gap:3px;padding:9px;border-radius:10px;background:#f6f8fc;color:#64748b;font-size:10px;min-width:0}
.nx-admin-trade-meta b{color:#172033;font-size:12px;overflow-wrap:anywhere}
.nx-admin-settlement-limits{display:grid;gap:7px;padding:12px;border:1px solid #d9e8fb;border-radius:12px;background:#f5f9ff;color:#334155}
.nx-admin-settlement-limits>b{font-size:12px;color:#174b93}
.nx-admin-settlement-limits>div{display:flex;justify-content:space-between;gap:10px;font-size:11px}
.nx-admin-settlement-limits strong{color:#172033;text-align:right}
.nx-admin-settlement-limits small,.nx-admin-settlement-form small{color:#64748b;font-size:10px;line-height:1.45}
.nx-admin-settlement-form{display:grid;gap:11px;margin-top:13px}
.nx-admin-settlement-form>div{min-width:0}
.nx-admin-settlement-form input{min-width:0;width:100%;height:52px;background:#fff;color:#172033;border:1px solid #d6deea;border-radius:12px;padding:12px 14px;font-size:16px}
.nx-admin-settlement-form button{width:100%;min-height:52px;border-radius:12px;background:linear-gradient(100deg,#10cbb5,#2782f5);color:#fff;font-size:14px;font-weight:850}
.nx-admin-console{padding-bottom:calc(86px + env(safe-area-inset-bottom))}
.nx-admin-console .nx-admin-bottom{padding-bottom:calc(7px + env(safe-area-inset-bottom))}
@media(min-width:761px){.nx-admin-console{padding-bottom:10px}.nx-admin-console .nx-admin-bottom{position:static}}
@media(max-width:760px){.nx-admin-console .nx-admin-bottom{position:fixed;left:0;right:0;bottom:0;z-index:90}.nx-admin-console .nx-admin-trade-card{padding:12px}.nx-admin-trade-meta{gap:7px}.nx-admin-trade-coin{width:44px;height:44px;flex-basis:44px}}



/* BINER public landing: reference-matched mobile-first composition */
body.landing-screen{padding-bottom:0!important;overflow-x:hidden!important;background:#06122b!important;color:#0a1d3e!important}
body.landing-screen .main{width:100%!important;max-width:none!important;margin:0!important;padding:0!important}
body.landing-screen .nx-global-header,body.landing-screen #bottom{display:none!important}
body.landing-screen #app{width:min(100%,430px)!important;max-width:430px!important;min-height:100dvh!important;margin:0 auto!important;padding:0!important;overflow:hidden!important;background:#eef5ff!important}
.nx-public-landing{--blue:#08bdf5;--cyan:#11dff0;max-width:430px;min-height:100vh;margin:0 auto;overflow:hidden;background:linear-gradient(180deg,#087fc9 0,#075fae 21%,#edf5ff 25%,#f4f8ff 100%);color:#0b1e40;font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
body.landing-screen #app .nx-public-landing{max-width:430px!important;}
.nx-public-hero{position:relative;padding:20px 16px 17px;overflow:hidden;background:radial-gradient(ellipse at 80% 68%,rgba(8,189,245,.42),transparent 47%),linear-gradient(112deg,#087fc9 0,#086bb8 68%,#075fae 100%);color:#fff}
.nx-public-hero:after{content:"";position:absolute;left:-10%;right:-10%;bottom:-27px;height:54px;border-radius:50% 50% 0 0/45% 45% 0 0;background:linear-gradient(90deg,#08bdf5,#18dff0 48%,#087fc9);filter:blur(10px);opacity:.75}
.nx-public-hero-stage{position:relative;min-height:232px;isolation:isolate}
.nx-public-hero-copy{position:relative;z-index:2;padding-top:4px}
.nx-public-hero h1{max-width:330px;margin:0 0 12px;color:#f7fbff;font-size:clamp(27px,6.3vw,35px);font-weight:950;line-height:1.03;letter-spacing:-1.2px}
.nx-public-hero h1 span{color:#14e4ec}
.nx-public-lead{max-width:207px;margin:0;color:#e5efff;font-size:13px;line-height:1.35;font-weight:450}
.nx-public-hero-art{position:absolute;z-index:1;right:-8px;top:-10px;width:47%;height:226px;object-fit:contain;object-position:center right;filter:drop-shadow(0 10px 26px rgba(0,112,255,.36));pointer-events:none}
.nx-public-hero-actions{position:relative;z-index:4;display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:1px}
.nx-public-btn{min-width:0;min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:0 10px;border:1px solid transparent;border-radius:15px;text-decoration:none;font-size:12px;font-weight:900;white-space:nowrap;box-shadow:0 7px 18px rgba(6,40,110,.16)}
.nx-public-btn.primary{background:linear-gradient(105deg,#16d8be 0%,#08bdf5 55%,#267ff1 100%);color:#fff;box-shadow:0 7px 20px rgba(0,111,255,.32)}
.nx-public-btn.secondary{background:linear-gradient(180deg,#fff,#edf3ff);color:#081b3e;border-color:rgba(255,255,255,.86)}
.nx-public-trust{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;padding:14px 12px 13px;background:linear-gradient(180deg,#f1f7ff,#eaf3ff);color:#0a2145}
.nx-public-trust-item{min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:2px 5px;text-align:center;border-right:1px solid rgba(34,105,195,.13)}
.nx-public-trust-item:last-child{border-right:0}
.nx-public-trust-item svg{width:25px;height:25px;stroke:#0965f6;fill:none;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round}
.nx-public-trust-item b{font-size:10px;font-weight:850;line-height:1.16}
.nx-public-market{padding:4px 15px 0;background:#eef5ff}
.nx-public-market-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 1px 8px;color:#6a80a1;font-size:8px;font-weight:900;letter-spacing:.13em}
.nx-public-market-head span:last-child{display:inline-flex;align-items:center;gap:5px;color:#087dcb;letter-spacing:.04em}
.nx-public-market-head i{width:6px;height:6px;border-radius:50%;background:#13bf78;box-shadow:0 0 8px #13bf78}
.nx-public-tickers{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;padding:8px 5px;border:1px solid rgba(40,114,209,.10);border-radius:17px;background:linear-gradient(145deg,#fff,#f7faff);box-shadow:0 7px 17px rgba(26,87,163,.13)}
.nx-public-ticker{min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:4px 2px;border-right:1px solid rgba(28,103,194,.10);text-align:center}
.nx-public-ticker:last-child{border-right:0}
.nx-public-ticker-head{display:flex;align-items:center;justify-content:center;gap:5px;color:#10264a;font-size:11px;font-weight:900}
.nx-public-ticker .nx-coin-badge{width:25px;height:25px;flex:0 0 25px;display:inline-grid;place-items:center}
.nx-public-ticker .nx-coin-badge img{width:100%;height:100%;object-fit:contain}
.nx-public-ticker strong{display:block;color:#101c34;font-size:12px;font-weight:950;letter-spacing:-.25px;white-space:nowrap;font-variant-numeric:tabular-nums}
.nx-public-ticker small{font-size:10px;font-weight:850;font-variant-numeric:tabular-nums}
.nx-public-ticker small.up{color:#10a95a}
.nx-public-ticker small.down{color:#e04455}
.nx-public-promo-wrap{padding:17px 15px 7px;background:#eef5ff}
.nx-public-promo{position:relative;min-height:156px;overflow:hidden;display:flex;align-items:center;padding:17px 16px;border-radius:19px;background:radial-gradient(ellipse at 73% 40%,rgba(8,189,245,.38),transparent 45%),linear-gradient(105deg,#087fc9,#086bb8 65%,#075fae);box-shadow:0 8px 19px rgba(10,40,88,.16);color:#fff}
.nx-public-promo:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(3,14,36,.15),transparent 62%);pointer-events:none}
.nx-public-promo-copy{position:relative;z-index:2;width:62%;min-width:0}
.nx-public-promo-brand{display:block;margin-bottom:7px;color:#fff;font-size:16px;font-weight:950;letter-spacing:-.6px}
.nx-public-promo-brand span{display:block;margin-top:-1px;font-size:9px;font-weight:800}
.nx-public-promo h2{margin:0 0 7px;color:#fff;font-size:22px;font-weight:950;line-height:1.04;letter-spacing:-.65px}
.nx-public-promo p{margin:0;color:#dceaff;font-size:10px;line-height:1.5;font-weight:650}
.nx-public-promo-art{position:absolute;right:-8px;bottom:-13px;width:54%;height:100%;object-fit:contain;object-position:right bottom;filter:drop-shadow(0 8px 15px rgba(0,115,255,.26))}
.nx-public-dots{display:flex;justify-content:center;gap:7px;padding:9px 0 0}
.nx-public-dots i{width:10px;height:10px;border-radius:50%;background:#d4e4fb}
.nx-public-dots i:first-child{background:#096bfa}
.nx-public-section{padding:18px 15px 17px;background:#eef5ff}
.nx-public-section-head{text-align:center;margin:0 auto 16px;max-width:470px}
.nx-public-section-head small{display:inline-flex;align-items:center;gap:9px;color:#0966ed;font-size:10px;font-weight:950;letter-spacing:.17em}
.nx-public-section-head small:before,.nx-public-section-head small:after{content:"";width:22px;height:2px;background:#1475ff;border-radius:2px}
.nx-public-section-head h2{margin:7px 0 7px;color:#071b3e;font-size:clamp(24px,5.7vw,30px);font-weight:950;line-height:1.06;letter-spacing:-.8px}
.nx-public-section-head p{max-width:400px;margin:0 auto;color:#435a79;font-size:12px;line-height:1.45}
.nx-public-features{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.nx-public-feature{min-width:0;min-height:72px;display:grid;grid-template-columns:36px minmax(0,1fr) 15px;align-items:center;gap:8px;padding:10px 9px;border:1px solid rgba(39,111,194,.09);border-radius:16px;background:linear-gradient(145deg,#fff,#f9fbff);box-shadow:0 5px 13px rgba(25,75,139,.10)}
.nx-public-feature-icon{width:34px;height:34px;display:grid;place-items:center;color:#0875ff}
.nx-public-feature-icon svg{width:31px;height:31px;stroke:currentColor;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.nx-public-feature:nth-child(3) .nx-public-feature-icon{color:#0bb37d}
.nx-public-feature h3{margin:0 0 3px;color:#091b3a;font-size:11px;font-weight:950;line-height:1.15}
.nx-public-feature p{margin:0;color:#304762;font-size:9px;line-height:1.25}
.nx-public-feature-arrow{color:#086bfa;font-size:24px;line-height:1;font-weight:500}
.nx-public-cta-wrap{padding:5px 15px 15px;background:#eef5ff}
.nx-public-cta{position:relative;min-height:146px;display:flex;align-items:center;overflow:hidden;padding:17px 16px;border-radius:18px;background:radial-gradient(ellipse at 85% 52%,rgba(8,189,245,.48),transparent 42%),linear-gradient(110deg,#087fc9,#086bb8 58%,#075fae);box-shadow:0 8px 20px rgba(9,59,130,.19);color:#fff}
.nx-public-cta-copy{position:relative;z-index:2;width:62%}
.nx-public-cta h2{max-width:245px;margin:0 0 7px;color:#fff;font-size:22px;font-weight:950;line-height:1.02;letter-spacing:-.7px}
.nx-public-cta p{max-width:240px;margin:0;color:#e3efff;font-size:10px;line-height:1.38}
.nx-public-cta-buttons{display:flex;gap:7px;margin-top:11px}
.nx-public-cta-buttons .nx-public-btn{min-height:38px;min-width:0;padding:0 11px;border-radius:12px;font-size:10px}
.nx-public-cta-art{position:absolute;right:-1px;bottom:-14px;width:47%;height:100%;object-fit:contain;object-position:right bottom;filter:drop-shadow(0 8px 16px rgba(0,173,255,.35))}
.nx-public-benefits{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;padding:0 12px 16px;background:#eef5ff}
.nx-public-benefit{display:flex;flex-direction:column;align-items:center;gap:5px;padding:3px 5px;text-align:center;border-right:1px solid rgba(39,111,194,.12)}
.nx-public-benefit:last-child{border:0}
.nx-public-benefit svg{width:25px;height:25px;stroke:#0b69f6;fill:none;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round}
.nx-public-benefit b{color:#14284a;font-size:9px;font-weight:850;line-height:1.2}
.nx-public-landing .run-block{position:relative;max-width:430px;min-height:78px;margin:0 auto;padding:10px 0 13px;display:flex;align-items:center;gap:20px;overflow:hidden;box-sizing:border-box;user-select:none;background:linear-gradient(110deg,#087fc9,#086bb8 52%,#087fc9);border-top:1px solid rgba(32,159,255,.35);border-bottom:1px solid rgba(20,109,236,.22)}
.nx-public-landing .run-block:before,.nx-public-landing .run-block:after{content:"";position:absolute;z-index:2;top:0;width:9%;height:100%;pointer-events:none}
.nx-public-landing .run-block:before{left:0;background:linear-gradient(90deg,#087fc9 0%,rgba(8,127,201,0) 100%)}
.nx-public-landing .run-block:after{right:0;background:linear-gradient(90deg,rgba(8,127,201,0) 0%,#087fc9 100%)}
.nx-public-landing .run-block__list{width:max-content;flex:0 0 auto;display:flex;align-items:center;gap:22px}
.nx-public-landing .run-block__list-item{position:relative;min-width:118px;padding:0 27px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:4px;color:#d9e8ff;text-align:center;transition:color .18s ease}
.nx-public-landing .run-block__list-item:before,.nx-public-landing .run-block__list-item:after{content:"";position:absolute;top:0;width:23px;height:100%;background-repeat:no-repeat;background-position:center;background-size:contain;opacity:.85;transition:background-image .25s,opacity .25s}
.nx-public-landing .run-block__list-item:before{right:0;background-image:url(/run-block/assets/list.svg)}
.nx-public-landing .run-block__list-item:after{left:0;transform:scaleX(-1);background-image:url(/run-block/assets/list.svg)}
.nx-public-landing .run-block__list-item:hover{color:#22e4e0}
.nx-public-landing .run-block__list-item:hover:before,.nx-public-landing .run-block__list-item:hover:after{background-image:url(/run-block/assets/list-hover.svg);opacity:1}
.nx-public-landing .run-block__item-title{font-size:11px;font-weight:750;line-height:1.15;white-space:nowrap}
.nx-public-landing .run-block__item-desc{font-size:10px;font-weight:650;color:#89baf5;line-height:1.1}
.nx-public-landing .run-block .marquee{animation:nx-run-block-scroll 30s linear infinite}
.nx-public-landing .run-block:hover .marquee{animation-play-state:paused}
@keyframes nx-run-block-scroll{from{transform:translateX(0)}to{transform:translateX(calc(-100% - 20px))}}
@media(max-width:390px){.nx-public-landing .run-block{min-height:72px;padding:8px 0 10px}.nx-public-landing .run-block__list{gap:17px}.nx-public-landing .run-block__list-item{min-width:104px;padding:0 23px}.nx-public-landing .run-block__list-item:before,.nx-public-landing .run-block__list-item:after{width:20px}.nx-public-landing .run-block__item-title{font-size:10px}.nx-public-landing .run-block__item-desc{font-size:9px}}
@media(max-width:390px){
 .nx-public-logo-word{font-size:25px}
 .nx-public-hero{padding-right:13px;padding-left:13px}
 .nx-public-hero-stage{min-height:232px}
 .nx-public-hero-copy{width:52%}
 .nx-public-hero h1{font-size:27px}
 .nx-public-lead{font-size:12px;max-width:188px}
 .nx-public-hero-art{right:-8px;top:-10px;width:47%;height:226px}
 .nx-public-hero-actions{gap:8px}
 .nx-public-trust{padding-right:8px;padding-left:8px}
 .nx-public-trust-item b{font-size:9px}
 .nx-public-market{padding-right:10px;padding-left:10px}
 .nx-public-tickers{gap:2px;padding-right:3px;padding-left:3px}
 .nx-public-ticker strong{font-size:10px}
 .nx-public-ticker .nx-coin-badge{width:22px;height:22px;flex-basis:22px}
 .nx-public-promo-wrap,.nx-public-section,.nx-public-cta-wrap{padding-right:11px;padding-left:11px}
 .nx-public-promo{min-height:143px;padding:13px}
 .nx-public-promo-copy{width:65%}
 .nx-public-promo h2{font-size:19px}
 .nx-public-promo-art{width:53%}
 .nx-public-feature{grid-template-columns:30px minmax(0,1fr) 11px;gap:5px;padding:8px 6px}
 .nx-public-feature-icon{width:29px;height:30px}
 .nx-public-feature-icon svg{width:27px;height:27px}
 .nx-public-feature h3{font-size:10px}
 .nx-public-feature p{font-size:8px}
 .nx-public-cta{min-height:138px;padding:13px}
 .nx-public-cta-copy{width:66%}
 .nx-public-cta h2{font-size:20px}
 .nx-public-cta-art{width:45%}
 .nx-public-benefit b{font-size:8px}
}
@media(prefers-reduced-motion:reduce){.nx-public-landing *{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
.nx-admin-users-scroll{width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}.nx-admin-users-table{min-width:980px;width:100%;border-collapse:separate;border-spacing:0;font-size:12px}.nx-admin-users-table th{position:sticky;top:0;background:#142039;color:#c5d4e9;font-size:10px;letter-spacing:.05em;white-space:nowrap}.nx-admin-users-table td{vertical-align:middle;padding:11px 9px;white-space:nowrap}.nx-admin-users-table td:first-child{white-space:normal;min-width:145px}.nx-admin-users-table td small{display:block;margin-top:4px;color:var(--muted);font-size:10px;white-space:normal}.nx-admin-users-table code{font-size:10px;color:#9fb7d9}.nx-admin-users-table button{padding:7px 10px;font-size:10px}/* Admin portal: one mobile-first layout and one navigation source */
.nx-admin-console{max-width:720px!important;padding:10px 0 28px!important;gap:14px!important}
.nx-admin-console .grid{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:12px!important}
.nx-admin-console .span12,.nx-admin-console .span8,.nx-admin-console .span7,.nx-admin-console .span6,.nx-admin-console .span5,.nx-admin-console .span4{grid-column:1/-1!important}
.nx-admin-stat-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}
.nx-admin-console [data-admin-panel]{width:100%;min-width:0}
.nx-global-menu-panel{left:8px!important;right:8px!important;width:auto!important;max-width:704px!important;margin:0 auto!important;background:#f7f9fd!important;border:1px solid #d9e3f0!important;box-shadow:0 16px 40px rgba(17,35,62,.2)!important}
.nx-global-menu-admin .nx-global-menu-title{border-bottom:1px solid #dce5f1!important}
.nx-global-menu-admin .nx-global-menu-title b{color:#172640!important}
.nx-global-menu-admin .nx-global-menu-title small{color:#64748b!important}
.nx-global-menu-admin .nx-admin-hamburger-grid{padding:2px 1px 8px!important;overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:thin!important;overscroll-behavior-x:contain}
.nx-global-menu-admin .nx-admin-hamburger-grid button{gap:7px!important;width:auto!important;min-height:42px!important;padding:8px 11px!important;white-space:nowrap!important}
.nx-global-menu-admin .nx-admin-hamburger-grid button span{width:auto!important;flex:0 0 auto!important;font-size:16px!important}
.nx-global-menu-admin .nx-admin-hamburger-grid button b{flex:0 0 auto!important;font-size:11px!important;white-space:nowrap!important}
.nx-global-menu-admin .nx-admin-hamburger-grid button[aria-current="page"]{color:#075d69!important}
.nx-global-menu-admin>button{width:100%!important;min-height:42px!important;margin:4px 0!important;padding:10px 12px!important;border:1px solid #d7e1ee!important;background:#fff!important;color:#243650!important}
.nx-admin-console .nx-admin-toolbar{margin-bottom:12px!important}
.nx-admin-console .nx-admin-table-wrap{width:100%;overflow-x:auto}
.nx-admin-console .nx-admin-table-wrap table{min-width:520px}
.nx-admin-console .formgrid{grid-template-columns:minmax(0,1fr)!important}
.nx-admin-console .formgrid>div{min-width:0}
.nx-admin-console .formgrid button{width:100%;min-height:44px}
@media(min-width:761px){body:has(.nx-admin-console){padding-bottom:0!important}.nx-admin-console{padding:16px 12px 28px!important}.nx-admin-console .grid{grid-template-columns:minmax(0,1fr)!important}}
@media(max-width:390px){.nx-admin-stat-grid{gap:7px!important}.nx-admin-stat{padding:10px!important}.nx-admin-stat strong{font-size:17px!important}.nx-global-menu-admin .nx-admin-hamburger-grid button{padding:8px 9px!important}}

/* BINER MOBILE-ONLY CANVAS: shared by public, user, admin and owner portals */
html{width:100%!important;min-width:0!important;overflow-x:hidden!important}
body{width:100%!important;min-width:0!important;max-width:100%!important;overflow-x:hidden!important}
#app{display:block!important;width:min(100%,430px)!important;max-width:430px!important;min-width:0!important;min-height:100dvh!important;margin-left:auto!important;margin-right:auto!important;padding-left:0!important;padding-right:0!important;overflow-x:clip!important}
#app *{min-width:0}
#app .wrap,#app .nx-public-shell,#app .nx-admin-console,#app .nx-trade-page,#app .nx-user-mou{width:100%!important;max-width:430px!important;margin-left:auto!important;margin-right:auto!important}
#app .wrap{padding-left:12px!important;padding-right:12px!important}
#app .grid{grid-template-columns:minmax(0,1fr)!important}
#app .grid>.span12,#app .grid>.span8,#app .grid>.span7,#app .grid>.span6,#app .grid>.span5,#app .grid>.span4{grid-column:1/-1!important}
#app .card{max-width:100%!important}
#app .formgrid{grid-template-columns:minmax(0,1fr)!important}
#app .nx-trade-page{padding-left:10px!important;padding-right:10px!important}
#app .nx-admin-console{padding-left:0!important;padding-right:0!important}
#app .nx-user-mou{padding-left:0!important;padding-right:0!important}
#app .nx-public-terminal{width:100%!important;max-width:100%!important;transform:none!important}
#app .nx-public-landing{width:100%!important;max-width:430px!important;overflow:hidden!important}
#app .nx-global-header .topin,#app .topin{width:100%!important;max-width:430px!important;padding-left:12px!important;padding-right:12px!important}.nx-global-header{width:min(100%,430px)!important;max-width:430px!important;margin-left:auto!important;margin-right:auto!important}
#app .nx-admin-users-scroll,#app .nx-admin-console .nx-admin-table-wrap,#app .overflow-x-auto{max-width:100%!important;overflow-x:auto!important;overscroll-behavior-x:contain!important}
#app .nx-admin-users-table{min-width:620px!important;max-width:none!important}
#app .nx-admin-console .nx-admin-table-wrap table{min-width:520px!important;max-width:none!important}
.bottom,#app .nx-admin-bottom{position:fixed!important;left:50%!important;right:auto!important;bottom:0!important;width:min(100vw,430px)!important;max-width:430px!important;transform:translateX(-50%)!important}
#app .bottomin{width:100%!important;max-width:430px!important}
#app .nx-global-menu-panel:has(.nx-global-menu-admin){width:min(340px,88vw)!important;max-width:88vw!important}
#app .nx-mou-review-dialog,#app .owner-proof-modal{width:min(100%,406px)!important;max-width:406px!important;max-height:calc(100dvh - 24px)!important}
#app .nx-mou-review-backdrop{padding:12px!important}
#app img,#app video,#app canvas,#app svg{max-width:100%}
#app input,#app select,#app textarea,#app button{max-width:100%}
#app .nx-trade-page *,#app .nx-admin-console *,#app .nx-page *{overflow-wrap:anywhere}
@media(min-width:431px){
 body{background-color:#050a12!important}
 #app{box-shadow:0 0 0 1px rgba(148,163,184,.12),0 18px 70px rgba(0,0,0,.32)!important}
}
@media(max-width:360px){
 #app .wrap{padding-left:9px!important;padding-right:9px!important}
 #app .card{padding:12px!important}
 #app .nx-trade-page{padding-left:8px!important;padding-right:8px!important}
}

/* Admin hamburger: vertical drawer with an explicit close control */
.nx-global-menu-panel:has(.nx-global-menu-admin){position:fixed!important;inset:0 auto 0 0!important;top:0!important;left:0!important;right:auto!important;bottom:0!important;width:min(340px,88vw)!important;max-width:88vw!important;height:100vh!important;height:100dvh!important;max-height:100dvh!important;margin:0!important;padding:18px 14px calc(18px + env(safe-area-inset-bottom))!important;overflow-y:auto!important;overflow-x:hidden!important;border:0!important;border-right:1px solid #d7e1ee!important;border-radius:0 20px 20px 0!important;background:#f7f9fd!important;box-shadow:18px 0 48px rgba(3,15,32,.32)!important;z-index:10020!important}
.nx-global-menu-admin{position:relative!important;display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:7px!important;width:100%!important;min-width:0!important}
.nx-global-menu-admin .nx-global-menu-close{display:grid!important;place-items:center!important;align-self:flex-end!important;width:40px!important;height:40px!important;min-height:40px!important;margin:0 0 5px!important;padding:0!important;border:1px solid #d5dfeb!important;border-radius:12px!important;background:#fff!important;color:#263650!important;font-size:28px!important;font-weight:500!important;line-height:1!important}
.nx-global-menu-admin .nx-global-menu-title{width:100%!important;padding:8px 4px 14px!important}
.nx-global-menu-admin .nx-admin-hamburger-grid{display:flex!important;flex-direction:column!important;flex-wrap:nowrap!important;align-items:stretch!important;gap:7px!important;width:100%!important;margin:10px 0!important;padding:0!important;overflow:visible!important}
.nx-global-menu-admin .nx-admin-hamburger-grid button{display:flex!important;flex:0 0 auto!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;gap:11px!important;width:100%!important;min-height:48px!important;height:auto!important;padding:10px 12px!important;border:1px solid #d7e1ee!important;border-radius:11px!important;background:#fff!important;color:#243650!important;text-align:left!important;white-space:normal!important}
.nx-global-menu-admin .nx-admin-hamburger-grid button span{width:27px!important;min-width:27px!important;flex:0 0 27px!important;color:#087e91!important;font-size:18px!important;text-align:center!important}
.nx-global-menu-admin .nx-admin-hamburger-grid button b{flex:1 1 auto!important;color:inherit!important;font-size:12px!important;text-align:left!important;white-space:normal!important}
.nx-global-menu-admin .nx-admin-hamburger-grid button[aria-current="page"]{background:#e5f4f5!important;border-color:#0b9aa3!important;color:#17465b!important}
.nx-global-menu-admin>button:not(.nx-global-menu-close){display:flex!important;flex:0 0 auto!important;align-items:center!important;justify-content:flex-start!important;width:100%!important;min-height:46px!important;margin:3px 0!important;padding:10px 12px!important;border:1px solid #d7e1ee!important;border-radius:11px!important;background:#fff!important;color:#243650!important}
@media(min-width:761px){.nx-global-menu-panel:has(.nx-global-menu-admin){width:340px!important;max-width:340px!important}}
/* Keep Admin trade asset artwork inside its compact logo slot on every screen */
#app .nx-admin-console [data-admin-panel="trading"] .nx-coin-badge.admin-asset-coin{display:inline-flex!important;width:22px!important;height:22px!important;min-width:22px!important;min-height:22px!important;max-width:22px!important;max-height:22px!important;flex:0 0 22px!important;overflow:hidden!important;vertical-align:middle!important}
#app .nx-admin-console [data-admin-panel="trading"] .nx-coin-badge.admin-asset-coin img{display:block!important;width:100%!important;height:100%!important;max-width:100%!important;max-height:100%!important;object-fit:contain!important}
#app .nx-admin-console .nx-admin-trade-coin .nx-coin-badge.admin-asset-coin{width:38px!important;height:38px!important;min-width:38px!important;min-height:38px!important;max-width:38px!important;max-height:38px!important;flex:0 0 38px!important}
#app .nx-admin-console .nx-admin-trade-coin .nx-coin-badge.admin-asset-coin img{width:100%!important;height:100%!important;max-width:100%!important;max-height:100%!important;object-fit:contain!important}
/* Final logo sizing guard: every coin mark stays inside its role-specific compact slot */
.nx-coin-badge{box-sizing:border-box;max-width:48px;max-height:48px;overflow:hidden}
.nx-coin-badge>img{display:block;width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain}
.nx-coin-badge.owner-asset-coin,.nx-coin-badge.admin-asset-coin{display:inline-flex!important;width:22px!important;height:22px!important;min-width:22px!important;min-height:22px!important;max-width:22px!important;max-height:22px!important;flex:0 0 22px!important;vertical-align:middle!important}
.nx-admin-trade-coin .nx-coin-badge.admin-asset-coin{width:38px!important;height:38px!important;min-width:38px!important;min-height:38px!important;max-width:38px!important;max-height:38px!important;flex:0 0 38px!important}
.nx-token{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;max-width:44px!important;max-height:44px!important;flex:0 0 44px!important}
.nx-ticker-icon{width:17px!important;height:17px!important;min-width:17px!important;min-height:17px!important;max-width:17px!important;max-height:17px!important;flex:0 0 17px!important}
.nx-inline-coin{width:18px!important;height:18px!important;min-width:18px!important;min-height:18px!important;max-width:18px!important;max-height:18px!important;flex:0 0 18px!important}
.nx-exchange-coin{width:24px!important;height:24px!important;min-width:24px!important;min-height:24px!important;max-width:24px!important;max-height:24px!important;flex:0 0 24px!important}
.nx-tx-coin{width:22px!important;height:22px!important;min-width:22px!important;min-height:22px!important;max-width:22px!important;max-height:22px!important;flex:0 0 22px!important}
.nx-history-coin{width:17px!important;height:17px!important;min-width:17px!important;min-height:17px!important;max-width:17px!important;max-height:17px!important;flex:0 0 17px!important}



/* Keep the final account actions clear of the fixed mobile navigation. */
@media(max-width:760px){
 body.user-portal-active .main{padding-bottom:calc(124px + env(safe-area-inset-bottom))!important}
 body.user-portal-active .nx-page{padding-bottom:30px!important}
 body.user-portal-active .nx-profile-actions button{min-height:52px}
 body.user-portal-active .nx-menu-panel>button{min-height:56px}
 body.user-portal-active .nx-empty-account button{min-height:44px}
 body.user-portal-active .nx-logout{min-height:50px}
}

/* BINER owner portal: four focused sections and a persistent mobile bottom bar */
body.owner-portal-active .main{width:min(100%,980px)!important;max-width:980px!important;padding:18px 14px calc(112px + env(safe-area-inset-bottom))!important}
.owner-console-shell{display:flex;flex-direction:column;gap:16px;min-width:0;padding-bottom:12px}
.owner-shell-header{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:8px 2px 16px;border-bottom:1px solid rgba(72,158,188,.24)}
.owner-shell-header .title{margin:5px 0;font-size:clamp(24px,4vw,34px)}
.owner-shell-header p{margin:0;color:#9bb6c9;font-size:12px;line-height:1.5}
.owner-shell-header>.ghost{flex:0 0 auto;min-width:74px;min-height:40px}
.owner-tab-panel{min-width:0;animation:owner-panel-in .16s ease-out}
.owner-tab-panel[hidden]{display:none!important}
@keyframes owner-panel-in{from{opacity:.72;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
.owner-home-grid{display:grid;gap:13px}
.owner-home-cards{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.owner-home-cards .owner-summary-card{min-width:0;min-height:124px;padding:15px;border:1px solid #1b506a;border-radius:17px;background:linear-gradient(145deg,#0b3046,#0c2239);overflow-wrap:anywhere}
.owner-home-cards .owner-summary-card small{display:block;margin-bottom:10px;color:#9dc5d7;font-size:10px;font-weight:800;letter-spacing:.07em}
.owner-home-cards .owner-summary-card strong{display:block;color:#f0f9ff;font-size:clamp(20px,5vw,28px);line-height:1.2}
.owner-home-cards .owner-summary-card span{display:block;margin-top:8px;color:#a9bfd1;font-size:11px;line-height:1.45}
.owner-home-cards .owner-system-summary strong{font-size:20px}
.owner-home-cards .owner-system-summary strong.is-active{color:#69e3ac}
.owner-home-cards .owner-system-summary strong.is-paused{color:#ffad69}
.owner-transactions-section{display:grid;gap:12px;min-width:0}
.owner-section-heading{display:flex;align-items:center;justify-content:space-between;gap:12px}
.owner-section-heading small{color:#70d7d5;font-size:10px;font-weight:800;letter-spacing:.1em}
.owner-section-heading h2{margin:4px 0;font-size:20px;color:#eef8ff}
.owner-section-heading p{margin:0;color:#9bb6c9;font-size:11px;line-height:1.5}
.owner-section-heading .ghost{flex:0 0 auto}
.owner-bottom-nav{position:fixed;z-index:90;left:50%;right:auto;bottom:0;transform:translateX(-50%);width:min(100%,980px);display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding:7px 9px calc(7px + env(safe-area-inset-bottom));border-top:1px solid rgba(46,190,205,.28);background:rgba(4,18,32,.97);box-shadow:0 -8px 24px rgba(0,0,0,.3);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
.owner-bottom-nav button{display:flex;min-width:0;min-height:59px;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:5px 2px;border:1px solid transparent;border-radius:12px;background:transparent;color:#9bb3c8;font-size:clamp(9px,2.5vw,11px);font-weight:800;line-height:1.2;text-align:center;touch-action:manipulation}
.owner-bottom-nav button i{font-size:19px;font-style:normal;line-height:1}
.owner-bottom-nav button span{max-width:100%;overflow-wrap:anywhere}
.owner-bottom-nav button.active{border-color:rgba(34,216,210,.28);background:linear-gradient(145deg,rgba(14,126,143,.28),rgba(9,70,98,.4));color:#eaffff;box-shadow:inset 0 0 15px rgba(17,215,205,.08)}
@media(min-width:760px){body.owner-portal-active .main{padding-top:25px!important}.owner-home-cards{grid-template-columns:repeat(3,minmax(0,1fr))}.owner-home-cards .owner-system-summary{grid-column:span 1}}
@media(max-width:420px){body.owner-portal-active .main{padding-left:10px!important;padding-right:10px!important}.owner-home-cards{gap:7px}.owner-home-cards .owner-summary-card{padding:12px 10px;min-height:116px}.owner-section-heading{align-items:flex-start}.owner-section-heading .ghost{padding:8px 10px;font-size:10px}.owner-bottom-nav button{min-height:56px;font-size:9px}}

/* User navigation drawer: vertical, fixed to the viewport, with a close affordance */
body.nx-user-drawer-open:before{content:"";position:fixed;inset:0;z-index:129;background:rgba(1,9,19,.72);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
body.nx-user-drawer-open #global-menu-panel{position:fixed!important;top:0!important;right:auto!important;bottom:0!important;left:0!important;z-index:130!important;width:min(340px,88vw)!important;height:100vh!important;height:100dvh!important;max-height:100dvh!important;margin:0!important;padding:18px!important;overflow-x:hidden!important;overflow-y:auto!important;border:1px solid rgba(41,214,210,.32)!important;border-left:0!important;border-radius:0 22px 22px 0!important;background:linear-gradient(160deg,#071d30,#03111f)!important;box-shadow:18px 0 54px rgba(0,0,0,.48)!important;backdrop-filter:none!important}
body.nx-user-drawer-open #global-menu-panel[hidden]{display:none!important}
.nx-user-navigation-drawer{position:relative;display:flex;min-height:100%;flex-direction:column;gap:9px;padding-top:56px}
.nx-user-navigation-drawer .nx-global-menu-close{position:absolute!important;top:0!important;right:0!important;width:40px!important;height:40px!important;min-height:40px!important;display:grid!important;place-items:center!important;margin:0!important;padding:0!important;border:1px solid rgba(104,180,211,.26)!important;border-radius:50%!important;background:#0d2b42!important;color:#e8f8ff!important;font-size:25px!important}
.nx-user-navigation-drawer .nx-global-menu-title{display:flex;flex-direction:column;gap:5px;padding:8px 3px 16px;border-bottom:1px solid rgba(114,185,213,.2)}
.nx-user-navigation-drawer .nx-global-menu-title b{color:#effbff;font-size:14px;letter-spacing:.11em}
.nx-user-navigation-drawer .nx-global-menu-title small{color:#8eafc5;font-size:11px}
.nx-user-navigation-links{display:flex;flex-direction:column;gap:7px}
.nx-user-navigation-links button{width:100%!important;min-height:54px!important;display:flex!important;align-items:center!important;gap:13px!important;margin:0!important;padding:11px 13px!important;border:1px solid rgba(97,160,190,.18)!important;border-radius:13px!important;background:rgba(9,38,59,.76)!important;color:#eaf7ff!important;text-align:left!important}
.nx-user-navigation-links button>span{width:27px;flex:0 0 27px;color:#29dfd0;font-size:21px;text-align:center}
.nx-user-navigation-links button>b{flex:1;font-size:13px}
.nx-user-navigation-links button>i{color:#56e6cc;font-size:10px;font-style:normal}
.nx-user-navigation-links button[aria-current="page"]{border-color:rgba(42,225,211,.55)!important;background:linear-gradient(110deg,rgba(5,115,121,.42),rgba(12,72,107,.48))!important;box-shadow:inset 0 0 18px rgba(25,219,204,.08)}
.nx-user-drawer-footer{margin-top:auto;padding:16px 2px 5px;border-top:1px solid rgba(114,185,213,.16);color:#66879d;font-size:9px;letter-spacing:.06em}

/* Trade layout: one compact content flow plus the persistent bottom navigation. */
body.trade-page-active .main{padding-bottom:calc(92px + env(safe-area-inset-bottom))!important}


.nx-trade-sheet-backdrop{z-index:150;padding:0;background:rgba(0,0,0,.72);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px)}
.nx-trade-sheet{width:min(100%,720px);margin:0;border:1px solid rgba(125,165,137,.28);padding:12px 18px calc(20px + env(safe-area-inset-bottom));background:linear-gradient(145deg,#10241a,#08140d);}
.nx-trade-sheet-handle{width:42px;height:4px;margin:1px auto 15px;border-radius:8px;background:rgba(202,224,207,.38)}
.nx-trade-sheet .nx-trade-modal-actions{padding-top:10px;background:linear-gradient(180deg,rgba(8,20,13,0),#08140d 28%)}
@keyframes nx-trade-sheet-enter{from{transform:translateY(100%)}to{transform:translateY(0)}}
@media(min-width:720px){.nx-trade-sheet{border-bottom:1px solid rgba(125,165,137,.28);border-radius:24px 24px 0 0}}
body.user-portal-active,body.owner-portal-active{padding-bottom:12px!important}
/* Keep the fixed user drawer above its backdrop despite the header stacking context. */
body.nx-user-drawer-open{overflow:hidden!important;overscroll-behavior:none!important}
body.nx-user-drawer-open .nx-global-header{z-index:131!important}
body.nx-user-drawer-open #global-menu-panel{z-index:132!important;pointer-events:auto!important;touch-action:pan-y}
/* Owner keeps the shared header brand and notifications, without the unused menu/profile controls. */


/* User bottom navigation: Home, Arena, Log and Profil. */


body.user-portal-active #bottom .navbtn{min-height:58px;padding:7px 4px}
body.user-portal-active #bottom .navbtn svg{width:21px;height:21px}
/* Compact transaction rows and strictly constrain coin logos inside each row. */
.nx-coin-badge.nx-history-coin{display:inline-flex!important;flex:0 0 14px!important;width:14px!important;height:14px!important;min-width:14px!important;min-height:14px!important;max-width:14px!important;max-height:14px!important;overflow:hidden!important;vertical-align:middle}
.nx-coin-badge.nx-history-coin>img{display:block!important;width:100%!important;height:100%!important;max-width:100%!important;max-height:100%!important;object-fit:contain!important}
.nx-history-summary{padding:10px 12px!important}
.nx-history-amount{margin-top:6px!important}
.nx-history-summary-foot{margin-top:7px!important;padding-top:7px!important}
.nx-history-accordion-body{padding:0 12px 11px!important}
/* One predictable confirmation sheet layout across phone and desktop widths. */

.nx-trade-sheet{background:linear-gradient(145deg,#102b45,#06172a)!important;box-shadow:0 -18px 64px rgba(0,0,0,.54)!important}
.nx-trade-sheet .nx-trade-modal-actions{background:linear-gradient(180deg,rgba(6,23,42,0),#06172a 28%)!important}
.nx-trade-sheet .nx-trade-modal-actions button{font-weight:800!important}
@media(min-width:761px){.nx-trade-sheet-backdrop{padding:0 24px!important}.nx-trade-sheet{max-height:min(82dvh,740px)!important}}

/* BINER targeted UI finalization: keep role controls and compact history deterministic. */
body.owner-portal-active .nx-global-menu-toggle,
body.owner-portal-active .nx-global-profile{display:none!important}
body.owner-portal-active .nx-global-header .topin{grid-template-columns:minmax(0,1fr) auto!important}
body.user-portal-active #bottom{display:flex!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important}
body.user-portal-active #bottom .bottomin{grid-template-columns:repeat(4,minmax(0,1fr))!important}
body.user-portal-active #bottom .navbtn{display:flex!important;min-width:0!important}
#tx-results .nx-history-card{min-height:0!important}
#tx-results .nx-history-summary{padding:11px 13px!important}
#tx-results .nx-history-head{min-height:22px!important}
#tx-results .nx-history-amount{min-height:24px!important;margin-top:6px!important;align-items:center!important}
#tx-results .nx-history-asset-label{display:inline-flex!important;flex:0 1 auto!important;min-width:0!important;max-width:56%!important;overflow:hidden!important;white-space:nowrap!important;text-overflow:ellipsis!important;font-size:10px!important;line-height:1.2!important}
#tx-results .nx-history-asset-label>.nx-coin-badge.nx-history-coin{display:inline-flex!important;flex:0 0 20px!important;width:20px!important;height:20px!important;min-width:20px!important;min-height:20px!important;max-width:20px!important;max-height:20px!important;overflow:hidden!important;border-radius:50%!important;vertical-align:middle!important}
#tx-results .nx-history-asset-label>.nx-coin-badge.nx-history-coin>img{display:block!important;width:100%!important;height:100%!important;max-width:100%!important;max-height:100%!important;object-fit:contain!important}
#tx-results .nx-history-summary-foot{margin-top:7px!important;padding-top:7px!important}
/* One confirmation-sheet geometry, hierarchy and colour system at every viewport size. */
.nx-trade-sheet-backdrop{position:fixed!important;inset:0!important;z-index:160!important;background:rgba(1,8,18,.76)!important;}
.nx-trade-sheet{display:block!important;flex:0 1 620px!important;max-height:min(86dvh,740px)!important;margin:0 auto!important;padding:15px 18px calc(18px + env(safe-area-inset-bottom))!important;border:1px solid rgba(104,175,216,.45)!important;border-bottom:0!important;border-radius:24px 24px 0 0!important;background:linear-gradient(145deg,#14314f,#071b30)!important;color:#eff7ff!important;box-shadow:0 -18px 64px rgba(0,0,0,.56)!important;animation:nx-trade-sheet-enter .2s ease-out!important}
.nx-trade-sheet h3{margin:0!important;color:#f3f8ff!important;text-align:center!important;font-size:18px!important;font-weight:850!important;line-height:1.3!important}
.nx-trade-sheet .nx-trade-sheet-handle{width:42px!important;height:5px!important;margin:1px auto 16px!important;border-radius:8px!important;background:rgba(194,220,240,.4)!important}
.nx-trade-sheet .nx-trade-modal-symbol{margin:9px 0 16px!important;color:#e8c45e!important;text-align:center!important;font-size:13px!important;font-weight:850!important}
.nx-trade-sheet .nx-trade-modal-details{display:flex!important;flex-direction:column!important;gap:12px!important;margin:0!important;padding:14px!important;border:1px solid rgba(119,173,210,.22)!important;border-radius:16px!important;background:#071a2b!important}
.nx-trade-sheet .nx-trade-modal-details>div{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;min-height:22px!important;font-size:12px!important}
.nx-trade-sheet .nx-trade-modal-details span{color:#9db2c6!important;font-size:12px!important}
.nx-trade-sheet .nx-trade-modal-details b{color:#eef6ff!important;font-size:12px!important;font-weight:800!important;text-align:right!important}
.nx-trade-sheet .nx-trade-modal-details b.up{color:#27d6a3!important}
.nx-trade-sheet .nx-trade-modal-details b.down{color:#ff7a85!important}
.nx-trade-sheet .nx-trade-modal-actions{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important;margin-top:14px!important;}
.nx-trade-sheet .nx-trade-modal-actions button{min-width:0!important;border:1px solid rgba(126,174,206,.25)!important;border-radius:13px!important;background:#173651!important;color:#eaf5ff!important;font-size:12px!important;font-weight:850!important}
.nx-trade-sheet .nx-trade-modal-actions button[data-trade-confirm]{border-color:rgba(35,218,192,.45)!important;background:linear-gradient(110deg,#0da98f,#087eaa)!important;color:#fff!important}
.nx-trade-sheet .nx-trade-modal-actions button:disabled{opacity:.55!important}
@media(max-width:420px){
 #tx-results .nx-history-summary{padding:10px 11px!important}
 #tx-results .nx-history-asset-label>.nx-coin-badge.nx-history-coin{flex-basis:18px!important;width:18px!important;height:18px!important;min-width:18px!important;min-height:18px!important;max-width:18px!important;max-height:18px!important}
 .nx-trade-sheet{padding:14px 14px calc(16px + env(safe-area-inset-bottom))!important}
 .nx-trade-sheet .nx-trade-modal-details{gap:10px!important;padding:13px!important}
}

/* FINAL USER TRADE + HISTORY LAYOUT: fixed direction dock above the persistent bottom navigation. */
body.trade-page-active .main{padding-bottom:calc(174px + env(safe-area-inset-bottom))!important}
body.trade-page-active .nx-trade-page{padding-bottom:0!important}
body.trade-page-active .nx-trade-action-footer{
 position:fixed!important;left:50%!important;
 bottom:calc(94px + env(safe-area-inset-bottom))!important;transform:translateX(-50%)!important;
 z-index:79!important;width:min(720px,calc(100% - 26px))!important;max-width:720px!important;
 
 margin:0!important;
 
 pointer-events:none!important
}

@media(max-width:760px){
 body.trade-page-active .main{padding-bottom:calc(164px + env(safe-area-inset-bottom))!important}
 body.trade-page-active .nx-trade-action-footer{bottom:calc(84px + env(safe-area-inset-bottom))!important;width:calc(100% - 26px)!important}
}
body.trade-sheet-open .nx-trade-action-footer{visibility:hidden!important;pointer-events:none!important}
.nx-trade-sheet-backdrop,.nx-trade-modal-backdrop{
 position:fixed!important;inset:0!important;z-index:20000!important;isolation:isolate!important
}
.nx-trade-sheet-backdrop{
 display:flex!important;align-items:flex-end!important;justify-content:center!important;padding:0 10px!important;
 background:rgba(1,8,18,.78)!important;backdrop-filter:blur(8px)!important;-webkit-backdrop-filter:blur(8px)!important
}
.nx-trade-modal-backdrop{
 display:grid!important;place-items:center!important;padding:16px!important;background:rgba(1,8,18,.82)!important;
 backdrop-filter:blur(8px)!important;-webkit-backdrop-filter:blur(8px)!important
}
.nx-trade-sheet{
 display:flex!important;flex-direction:column!important;box-sizing:border-box!important;
 width:min(100%,620px)!important;max-width:620px!important;max-height:min(88dvh,760px)!important;
 overflow-y:auto!important;overscroll-behavior:contain!important
}
.nx-trade-sheet .nx-trade-modal-actions{
 position:sticky!important;z-index:2!important;bottom:0!important;flex:0 0 auto!important;
 padding-top:12px!important;padding-bottom:calc(6px + env(safe-area-inset-bottom))!important;
 background:linear-gradient(180deg,rgba(7,27,48,0),#071b30 28%)!important
}
.nx-trade-sheet .nx-trade-modal-actions button{min-height:48px!important;height:48px!important}
.nx-trade-result{width:min(100%,400px)!important;max-height:calc(100dvh - 32px)!important;overflow-y:auto!important}

/* Compact transaction cards and force all coin artwork into a real 18px slot. */
#app #tx-results .nx-history-list{display:flex!important;flex-direction:column!important;gap:8px!important}
#app #tx-results .nx-history-card{width:100%!important;min-height:0!important;height:auto!important;margin:0!important;overflow:hidden!important}
#app #tx-results .nx-history-summary{display:block!important;min-height:0!important;height:auto!important;padding:9px 11px!important}
#app #tx-results .nx-history-head{min-height:0!important;height:auto!important;line-height:1.2!important}
#app #tx-results .nx-history-amount{min-height:0!important;height:auto!important;margin-top:4px!important;align-items:center!important;gap:8px!important}
#app #tx-results .nx-history-asset-label{
 display:inline-flex!important;flex:0 1 auto!important;min-width:0!important;max-width:56%!important;
 overflow:hidden!important;white-space:nowrap!important;text-overflow:ellipsis!important;align-items:center!important;gap:4px!important;
 font-size:10px!important;line-height:1.2!important
}
#app #tx-results .nx-history-asset-label .nx-coin-badge.nx-history-coin{
 display:inline-flex!important;box-sizing:border-box!important;flex:0 0 18px!important;
 width:18px!important;height:18px!important;min-width:18px!important;min-height:18px!important;
 max-width:18px!important;max-height:18px!important;overflow:hidden!important;border-radius:50%!important;
}
#app #tx-results .nx-history-asset-label .nx-coin-badge.nx-history-coin>img{
 display:block!important;width:100%!important;height:100%!important;max-width:100%!important;max-height:100%!important;
 object-fit:contain!important;flex:0 0 100%!important
}
#app #tx-results .nx-history-summary-foot{min-height:0!important;margin-top:5px!important;padding-top:6px!important}
#app #tx-results .nx-history-accordion-body{padding:0 11px 9px!important}


body.auth-screen.auth-user-screen .auth-user,
body.auth-screen .auth-control{
  width:min(100%,460px)!important;
  max-width:460px!important;
  margin:0 auto!important;
  padding:28px 26px 25px!important;
  border:1px solid #d8e6f6!important;
  border-radius:24px!important;
  background:rgba(255,255,255,.97)!important;
  color:#0b1e40!important;
  box-shadow:0 22px 58px rgba(27,77,136,.13),inset 0 1px 0 #fff!important;
}
.auth-user .nx-auth-brand,
.auth-control .nx-auth-brand{
  display:flex!important;
  justify-content:center;
  align-items:center;
  margin:0 auto 20px!important;
}

.auth-user .kicker,
.auth-control .kicker{
  display:block!important;
  margin:0 0 8px;
  color:#087fc9!important;
  text-align:center;
  font-size:10px;
  font-weight:900;
  letter-spacing:.18em;
}
.auth-user .title,
.auth-control .title{
  margin:0 0 9px!important;
  color:#0b1e40!important;
  text-align:center;
  font-size:clamp(29px,7vw,36px)!important;
  line-height:1.12;
  font-weight:850;
  letter-spacing:-.04em;
}
.auth-user .auth-subtitle,
.auth-control .auth-subtitle{
  display:block!important;
  max-width:340px;
  margin:0 auto 23px!important;
  color:#647995!important;
  text-align:center;
  font-size:13px!important;
  line-height:1.55;
}
.auth-user .auth-form,
.auth-control form{
  display:flex;
  flex-direction:column;
  gap:0;
  margin:0!important;
}
.auth-user .auth-form label,
.auth-control form label{
  display:block;
  margin:13px 0 7px!important;
  color:#244261!important;
  font-size:13px!important;
  font-weight:700;
}
.auth-user .auth-form input,
.auth-control form input{
  width:100%;
  min-height:54px!important;
  padding:13px 15px!important;
  border:1px solid #d4e2f2!important;
  border-radius:13px!important;
  background:#f7faff!important;
  color:#0b1e40!important;
  font-size:15px;
  box-shadow:none!important;
}
.auth-user .auth-form input::placeholder,
.auth-control form input::placeholder{color:#9aaac0}
.auth-user .auth-form input:focus,
.auth-control form input:focus{
  border-color:#087fc9!important;
  background:#fff!important;
  box-shadow:0 0 0 3px rgba(8,127,201,.12)!important;
}
.auth-user .auth-password-field{position:relative;display:flex;align-items:center}
.auth-user .auth-password-field input{padding-right:58px!important}
.auth-user .auth-eye{
  position:absolute;
  right:7px;
  top:5px;
  width:44px;
  height:44px;
  padding:0;
  border:0;
  border-radius:10px;
  background:transparent!important;
  color:#647995!important;
  font-size:20px;
  box-shadow:none!important;
}
.auth-user .auth-hint{
  margin:7px 0 0!important;
  color:#71839d!important;
  font-size:11px!important;
  line-height:1.5;
}
.auth-user .auth-submit,
.auth-control form button[type=submit]{
  width:100%;
  min-height:55px!important;
  margin:22px 0 0!important;
  border:0!important;
  border-radius:14px!important;
  background:linear-gradient(105deg,#087fc9 0%,#096bfa 100%)!important;
  color:#fff!important;
  font-size:15px!important;
  font-weight:850!important;
  box-shadow:0 9px 22px rgba(8,107,201,.2)!important;
}
.auth-user .auth-submit:disabled,
.auth-control form button[type=submit]:disabled{opacity:.55}
.auth-user .auth-google-separator{
  display:flex;
  align-items:center;
  gap:13px;
  margin:21px 0 14px!important;
  color:#8292a8!important;
  font-size:10px!important;
  letter-spacing:.12em;
  font-weight:800;
}
.auth-user .auth-google-separator span{height:1px;flex:1;background:#e0e9f4}
.auth-user .auth-google{
  width:100%;
  min-height:53px;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:11px;
  border:1px solid #d5e2f1!important;
  border-radius:13px!important;
  background:#fff!important;
  color:#1b3655!important;
  text-decoration:none;
  font-size:14px;
  font-weight:750;
  box-shadow:0 3px 10px rgba(27,77,136,.04);
}
.auth-user .auth-google:active{background:#f4f8fd!important}
.auth-user .auth-google-error{
  margin:13px 0 0!important;
  padding:12px;
  border:1px solid #f0c9c3!important;
  border-radius:12px;
  background:#fff4f2!important;
  color:#993a2b!important;
  font-size:12px;
}
.auth-user .auth-footer{
  margin:23px 0 0!important;
  color:#536985!important;
  text-align:center;
  font-size:13px!important;
}
.auth-user .auth-footer button{
  padding:0;
  border:0;
  background:transparent!important;
  color:#087fc9!important;
  font-weight:850!important;
  text-decoration:none!important;
}
.auth-user .auth-legal{
  max-width:380px;
  margin:15px auto 0!important;
  color:#8191a7!important;
  font-size:10px!important;
  line-height:1.6;
  text-align:center;
}
.auth-user .auth-legal a{color:#087fc9!important;text-decoration:underline;text-underline-offset:2px}
.auth-control .notice{
  margin-top:18px;
  border:1px solid #d9e8f5!important;
  border-radius:13px;
  background:#f0f8ff!important;
  color:#45617f!important;
}

.auth-user .auth-form label:not(:first-child){margin-top:15px!important}
.auth-user .auth-submit:focus-visible,
.auth-user .auth-google:focus-visible,
.auth-user .auth-footer button:focus-visible,
.auth-user .auth-eye:focus-visible,
.auth-control form button:focus-visible,
.nx-public-landing a:focus-visible{
  outline:3px solid rgba(8,127,201,.34)!important;
  outline-offset:3px!important;
}


@media(max-width:520px){
  body.auth-screen.auth-user-screen .auth-user,
  body.auth-screen .auth-control{
    width:100%!important;
    padding:23px 19px 22px!important;
    border-radius:21px!important;
  }
  .auth-user .nx-auth-brand,
  .auth-control .nx-auth-brand{margin-bottom:16px!important}
  
  .auth-user .title,
  .auth-control .title{font-size:30px!important}
  .auth-user .auth-subtitle,
  .auth-control .auth-subtitle{margin-bottom:18px!important}
}
@media(prefers-reduced-motion:reduce){
  body.auth-screen *,
  body.landing-screen *{scroll-behavior:auto!important;transition:none!important;animation:none!important}
}


${PUBLIC_SHELL_CSS}
.nx-dipay-invoice{display:flex;flex-direction:column;gap:15px}.nx-dipay-qr{display:flex;flex-direction:column;align-items:center;gap:9px;padding:18px;border:1px solid rgba(201,166,81,.22);border-radius:18px;background:#fff}.nx-dipay-qr img{display:block;width:min(100%,300px);height:auto;aspect-ratio:1;object-fit:contain}.nx-dipay-qr small{color:#425267;text-align:center;font-size:10px}.nx-dipay-info{display:flex;flex-direction:column;gap:9px;padding:14px;border:1px solid var(--line);border-radius:14px;background:#0a1423}.nx-dipay-info>div,.nx-dipay-meta{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:11px}.nx-dipay-info span,.nx-dipay-meta span{color:var(--muted)}.nx-dipay-info b,.nx-dipay-meta b{font-size:11px;text-align:right}.nx-dipay-info .total{padding-top:10px;border-top:1px solid var(--line);color:var(--gold)}.nx-dipay-info .total b{font-size:17px;color:var(--gold)}.nx-dipay-meta{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding:12px;border:1px solid var(--line);border-radius:13px}.nx-dipay-pay-link{display:flex;flex:1;align-items:center;justify-content:center;min-height:43px;padding:9px 12px;border-radius:12px;background:var(--gold);color:#1a1b20;font-size:11px;font-weight:800;text-decoration:none;text-align:center}
/* Account settings and trade-mode disclosure. */
.nx-profile-settings-form{display:grid;gap:9px;margin-top:8px;min-width:0}
.nx-profile-settings-form label{margin:0;color:#a8c2d7;font-size:10px;font-weight:750}
.nx-profile-settings-form input{width:100%;min-width:0;min-height:44px;padding:11px 12px;border:1px solid rgba(83,172,208,.3);border-radius:11px;background:#071a2b;color:#f1f8ff;font-size:14px}
.nx-profile-settings-form input:focus{outline:2px solid rgba(26,215,220,.28);border-color:#24cbd3}
.nx-profile-settings-form button{width:100%;min-height:44px;margin-top:3px;background:linear-gradient(110deg,#10c9c5,#147ed8);color:#fff;font-size:12px;font-weight:800}
.nx-profile-settings-note{display:block;margin-top:9px;color:#9ab4c9;font-size:10px;line-height:1.5}
.nx-trade-disclosure{display:flex;gap:10px;align-items:flex-start;margin:7px 0 12px;padding:11px 13px;border:1px solid rgba(246,190,79,.25);border-radius:12px;background:rgba(115,79,20,.14);color:#d9e9f7}
.nx-trade-disclosure b{flex:0 0 auto;color:#f0c66c;font-size:9px;letter-spacing:.1em}
.nx-trade-disclosure span{font-size:10px;line-height:1.5;color:#a9c1d5}
@media(max-width:390px){.nx-profile-settings{padding:12px!important}.nx-profile-settings-form input{font-size:16px}.nx-trade-disclosure{gap:7px;padding:10px}}

/* BINER Stage 1 Visual-First · Design System v1.1 */

html,body{width:100%;min-width:0;max-width:100%;overflow-x:hidden;background:#071629!important;color:#f3f7fb!important}
body{font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif!important}
body:not(.landing-screen):not(.auth-screen){background:radial-gradient(ellipse at 50% -18%,rgba(0,213,232,.13),transparent 48%),linear-gradient(180deg,#071629,#081b31)!important}
button{min-height:42px;border-radius:12px;background:linear-gradient(115deg,#00d5e8,#0891b2)!important;color:#071629!important;box-shadow:0 6px 18px rgba(0,213,232,.14)!important}
button.secondary,button.ghost,.nx-admin-refresh,.nx-admin-bell,.nx-global-menu-toggle,.nx-global-profile,.nx-trade-bell{background:linear-gradient(145deg,#173a5c,#0d223a)!important;border:1px solid rgba(0,213,232,.22)!important;color:#dffaff!important;box-shadow:none!important}
button:disabled{opacity:.48!important;filter:saturate(.55)!important;cursor:not-allowed!important}
input,select,textarea{background:#081b31!important;border:1px solid rgba(130,164,197,.28)!important;color:#f3f7fb!important;border-radius:12px!important;min-height:44px}
input:focus,select:focus,textarea:focus{border-color:#00d5e8!important;box-shadow:0 0 0 3px rgba(0,213,232,.12)!important}
label,.muted,.tiny{color:#a8b7c8!important}
.card,.nx-profile-panel,.nx-menu-panel,.nx-home-portfolio,.nx-trade-panel,.nx-admin-stat,.nx-admin-alert{background:linear-gradient(150deg,#102b48,#0a1d33)!important;border:1px solid rgba(130,164,197,.22)!important;box-shadow:0 12px 28px rgba(0,0,0,.22)!important}
.kicker{color:#00d5e8!important}.title,.nx-page-title{color:#f3f7fb!important;letter-spacing:-.035em}
.top,.nx-global-header{background:rgba(5,18,34,.96)!important;border-bottom:1px solid rgba(0,213,232,.2)!important;box-shadow:0 8px 24px rgba(0,0,0,.22)!important;backdrop-filter:blur(18px)}
.nx-global-brand .nx-brand-lockup{width:min(100%,clamp(150px,42vw,200px))!important;height:56px!important;object-fit:contain!important;background:transparent!important}
.biner-profile-identity{display:grid!important;gap:14px!important}
.biner-profile-identity-action{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:13px;border-top:1px solid rgba(130,164,197,.18);color:#9db6cb;font-size:12px}
.biner-profile-identity-action button,.nx-security>button{flex:0 0 auto;border:1px solid rgba(0,213,232,.35);border-radius:12px;background:rgba(0,213,232,.08);color:#8ceaf0;font-weight:800;padding:10px 13px}
.biner-profile-menu .nx-menu-heading{padding-bottom:10px}
.biner-profile-menu button[data-page="account-settings"]{display:flex}
.biner-legacy-wallet-details{margin:16px 0;border:1px solid rgba(0,213,232,.25);border-radius:20px;background:rgba(17,31,49,.65);overflow:hidden}
.biner-legacy-wallet-details>summary{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:76px;padding:16px;cursor:pointer;list-style:none;color:#f3f7fb}
.biner-legacy-wallet-details>summary::-webkit-details-marker{display:none}
.biner-legacy-wallet-details>summary b,.biner-legacy-wallet-details>summary small{display:block}
.biner-legacy-wallet-details>summary b{font-size:15px}
.biner-legacy-wallet-details>summary small{margin-top:5px;color:#9db1c4;font-size:12px;line-height:1.45}
.biner-legacy-wallet-details>summary i{color:#7dd3fc;font-size:22px}
.biner-legacy-wallet-details[open]>summary{border-bottom:1px solid rgba(0,213,232,.2)}
.biner-legacy-wallet-content{padding:0 12px 14px}
.biner-legacy-wallet-content .nx-profile-legacy-label{margin:12px 0}
.biner-legacy-wallet-content .nx-profile-hero{margin-bottom:12px}
@media(max-width:390px){.biner-profile-identity-action{align-items:flex-start;flex-direction:column}.biner-profile-identity-action button{width:100%}}

.nx-global-menu-panel{background:#091d32!important;border:1px solid rgba(0,213,232,.24)!important}
.nx-user-navigation-links button,.nx-admin-hamburger-grid button{background:#0d223a!important;border-color:rgba(130,164,197,.18)!important;color:#f3f7fb!important}
.nx-user-navigation-links button[aria-current="page"],.nx-admin-hamburger-grid button[aria-current="page"]{border-color:rgba(0,213,232,.5)!important;background:linear-gradient(130deg,rgba(0,213,232,.14),rgba(23,58,92,.8))!important}
.nx-home{max-width:980px!important;width:100%!important;gap:16px!important}
.nx-home-accountbar,.nx-home-portfolio,.nx-home-banner,.nx-home-start-trade,.nx-home-actions button{background:linear-gradient(145deg,#102b48,#0b1e34)!important;border-color:rgba(130,164,197,.2)!important;color:#f3f7fb!important}
.nx-home-accountbar{border:1px solid rgba(130,164,197,.22)!important;border-radius:18px!important}
.nx-home-portfolio{background:radial-gradient(ellipse at 88% 4%,rgba(0,213,232,.16),transparent 45%),linear-gradient(145deg,#123454,#0a1d33)!important}
.nx-home-actions i,.nx-home-start-trade>span:first-child{background:rgba(0,213,232,.1)!important;border-color:rgba(0,213,232,.22)!important;color:#00d5e8!important}
.nx-home-section-title b,.nx-home-accountcopy b{color:#f3f7fb!important}
.nx-home-section-title small,.nx-home-accountbar small,.nx-home-banner p{color:#a8b7c8!important}
.nx-home-ticker{background:#081b31!important;border-color:rgba(130,164,197,.16)!important}
.nx-home-banner{background:radial-gradient(circle at 92% 75%,rgba(0,213,232,.15),transparent 42%),linear-gradient(110deg,#091a2d,#173a5c 65%,#081b31)!important}
.nx-profile-hero{background:radial-gradient(ellipse at 88% 10%,rgba(0,213,232,.13),transparent 48%),linear-gradient(140deg,#123454,#0a1d33)!important;border-color:rgba(0,213,232,.25)!important}
.nx-profile-panel,.nx-menu-panel{background:#0c2239!important}
.nx-profile-actions button{background:#102b48!important;border-color:rgba(130,164,197,.2)!important;color:#f3f7fb!important}
.nx-profile-actions i,.nx-panel-icon{color:#00d5e8!important}
.nx-account-note,.nx-security{background:rgba(0,213,232,.055)!important;border-color:rgba(0,213,232,.18)!important}
.nx-trade-disclosure{border-color:rgba(0,213,232,.32)!important;background:rgba(0,213,232,.07)!important}
.nx-trade-action-footer{background:rgba(7,22,41,.97)!important}
.bottom{background:rgba(5,18,34,.97)!important;border-top:1px solid rgba(0,213,232,.2)!important}
.navbtn{color:#a8b7c8!important}.navbtn.active{color:#00d5e8!important;background:rgba(0,213,232,.09)!important}
.nx-admin-console{width:100%!important;max-width:1180px!important;margin:0 auto!important;padding-bottom:calc(96px + env(safe-area-inset-bottom))!important;color:#f3f7fb!important}
.nx-admin-console .card{min-width:0!important}
.nx-admin-bottom,.nx-admin-more-menu{background:rgba(5,18,34,.98)!important;border-color:rgba(0,213,232,.22)!important}
.nx-admin-bottom button{background:transparent!important;color:#a8b7c8!important;box-shadow:none!important}
.nx-admin-bottom button.active{color:#00d5e8!important;background:rgba(0,213,232,.09)!important}
.nx-admin-more-menu button{background:transparent!important;color:#f3f7fb!important}
.nx-admin-table-wrap,.nx-admin-users-scroll{max-width:100%!important;overflow-x:auto!important;-webkit-overflow-scrolling:touch}
.nx-public-auth-page{background:radial-gradient(ellipse at 50% -10%,rgba(0,213,232,.13),transparent 48%),#071629!important;color:#f3f7fb!important}
.nx-public-auth-page .auth{background:linear-gradient(150deg,#102b48,#0a1d33)!important;border:1px solid rgba(130,164,197,.22)!important;color:#f3f7fb!important;box-shadow:0 18px 45px rgba(0,0,0,.3)!important}
.nx-public-auth-page .auth .title,.nx-public-auth-page .auth label{color:#f3f7fb!important}
.nx-public-auth-page .auth .muted,.nx-public-auth-page .auth .auth-hint,.nx-public-auth-page .auth .auth-legal,.nx-public-auth-page .auth-footer{color:#a8b7c8!important}
.nx-public-auth-page .auth input{background:#081b31!important;color:#f3f7fb!important}
.nx-public-auth-page .auth-footer button{background:transparent!important;color:#00d5e8!important;box-shadow:none!important}
.nx-public-nav a.nx-public-nav-cta{background:#00d5e8!important;border-color:#00d5e8!important;color:#071629!important}
.biner-profit-page,.biner-admin-prototype{width:100%;max-width:1100px;margin:0 auto;display:flex;flex-direction:column;gap:15px;padding:14px 0 24px}
.biner-prototype-banner{padding:12px 14px;border:1px solid rgba(0,213,232,.3);border-radius:14px;background:rgba(0,213,232,.07);color:#b8d1e1;font-size:12px;line-height:1.5}
.biner-prototype-banner strong{display:block;color:#7dd3fc;font-size:10px;letter-spacing:.12em}
.biner-page-back{display:inline-flex;align-items:center;justify-content:center;gap:8px;align-self:flex-start;min-height:36px;margin:0 0 2px;padding:7px 12px!important;border:1px solid rgba(0,213,232,.25)!important;border-radius:10px!important;background:rgba(13,34,58,.82)!important;color:#bceff2!important;font-size:12px;font-weight:750;box-shadow:none!important}.biner-page-back:focus-visible{outline:2px solid #00d5e8;outline-offset:2px}
 .biner-page-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;min-width:0}
.biner-page-heading h1{margin:4px 0 0;font-size:clamp(23px,5vw,32px);line-height:1.15}
.biner-page-heading p{margin:6px 0 0;color:#a8b7c8;font-size:12px}
.biner-status-chip{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;padding:6px 9px;border:1px solid rgba(0,213,232,.27);border-radius:999px;background:rgba(0,213,232,.08);color:#9ff7ff;font-size:9px;font-weight:900;letter-spacing:.08em}
.biner-metric-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.biner-metric-card{min-width:0;padding:14px;border:1px solid rgba(130,164,197,.2);border-radius:16px;background:linear-gradient(150deg,#102b48,#0a1d33)}
.biner-metric-card small{display:block;color:#a8b7c8;font-size:10px}
.biner-metric-card strong{display:block;margin-top:7px;color:#f3f7fb;font-size:clamp(18px,4vw,24px);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.biner-metric-card em{display:block;margin-top:5px;color:#20b981;font-size:10px;font-style:normal}
.biner-panel{min-width:0;padding:15px;border:1px solid rgba(130,164,197,.2);border-radius:17px;background:linear-gradient(150deg,#102b48,#0a1d33)}
.biner-panel-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}
.biner-panel-head h2,.biner-panel h2{margin:0;font-size:15px}
.biner-panel-head p{margin:4px 0 0;color:#a8b7c8;font-size:10px}
.biner-chart{display:block;width:100%;height:auto;min-height:150px}
.biner-chart-labels{display:flex;justify-content:space-between;gap:8px;color:#a8b7c8;font-size:9px;flex-wrap:wrap}
.biner-contract-prototype{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;padding:15px;border:1px solid rgba(0,213,232,.25);border-radius:18px;background:linear-gradient(150deg,#102b48,#0a1d33);box-shadow:0 12px 28px rgba(0,0,0,.18)}
.biner-contract-prototype-head{grid-column:1/-1;display:flex;justify-content:space-between;align-items:center;gap:10px}
.biner-contract-prototype-head b{font-size:13px}
.biner-contract-prototype-meta{display:flex;gap:6px;flex-wrap:wrap;color:#a8b7c8;font-size:10px}
.biner-contract-prototype-directions{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.biner-contract-prototype-directions button{min-height:52px;background:#102d49!important;border:1px solid rgba(130,164,197,.25)!important;color:#f3f7fb!important}
.biner-contract-prototype-directions button:first-child{border-color:rgba(32,185,129,.35)!important;color:#73e5b8!important}
.biner-contract-prototype-directions button:last-child{border-color:rgba(239,91,99,.35)!important;color:#ff9aa0!important}
.biner-contract-prototype-fields{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
.biner-contract-prototype-fields label{margin:0}.biner-contract-prototype-fields input,.biner-contract-prototype-fields select{margin-top:5px}
.biner-contract-prototype-result{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;padding:12px;border-radius:13px;background:rgba(0,213,232,.06);border:1px solid rgba(0,213,232,.14)}
.biner-contract-prototype-result small{display:block;color:#a8b7c8;font-size:10px}
.biner-contract-prototype-result strong{display:block;margin-top:5px;font-size:18px;font-variant-numeric:tabular-nums}
.biner-contract-prototype-foot{grid-column:1/-1;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.biner-contract-prototype-foot p{flex:1 1 250px;margin:0;color:#a8b7c8;font-size:10px;line-height:1.5}
.biner-contract-prototype-foot button{min-width:180px}
.biner-legacy-heading{margin:4px 0 8px;padding:12px 14px;border-left:3px solid #4e8fb8;border-radius:0 12px 12px 0;background:rgba(78,143,184,.08)}
.biner-legacy-heading strong{display:block;font-size:11px;color:#7dd3fc}
.biner-legacy-heading span{display:block;margin-top:4px;color:#a8b7c8;font-size:10px;line-height:1.5}
.biner-admin-prototype-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.biner-admin-prototype-card{min-width:0;padding:13px;border:1px solid rgba(130,164,197,.2);border-radius:14px;background:#0b2037}
.biner-admin-prototype-card small{display:block;color:#a8b7c8;font-size:10px}
.biner-admin-prototype-card strong{display:block;margin-top:7px;font-size:17px}
.biner-form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.biner-form-grid label{min-width:0;margin:0}
.biner-form-grid .full{grid-column:1/-1}
.biner-form-grid input,.biner-form-grid select,.biner-form-grid textarea{margin-top:5px}
.biner-winrate-preview{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:12px;border:1px solid rgba(0,213,232,.18);border-radius:14px;background:rgba(0,213,232,.055)}
.biner-winrate-preview div{min-width:0}
.biner-winrate-preview small{display:block;color:#a8b7c8;font-size:9px}
.biner-winrate-preview strong{display:block;margin-top:5px;font-size:20px;font-variant-numeric:tabular-nums}
.biner-prototype-table{width:100%;border-collapse:collapse;font-size:11px}
.biner-prototype-table th,.biner-prototype-table td{padding:10px 8px;border-bottom:1px solid rgba(130,164,197,.16);text-align:left;white-space:nowrap}
.biner-prototype-table th{color:#a8b7c8;font-weight:700}
.biner-prototype-table-wrap{max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}
.biner-inactive-action{background:#173a5c!important;border:1px solid rgba(130,164,197,.22)!important;color:#a8b7c8!important;box-shadow:none!important}
@media(max-width:760px){.main{padding-left:12px!important;padding-right:12px!important}.biner-metric-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.biner-admin-prototype-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.biner-form-grid{grid-template-columns:1fr}.biner-form-grid .full{grid-column:auto}.biner-contract-prototype{grid-template-columns:minmax(0,1fr)}.biner-contract-prototype-head,.biner-contract-prototype-fields,.biner-contract-prototype-result,.biner-contract-prototype-foot{grid-column:1}.biner-contract-prototype-fields{grid-template-columns:repeat(2,minmax(0,1fr))}.biner-contract-prototype-fields label:last-child{grid-column:1/-1}.biner-contract-prototype-foot{align-items:stretch}.biner-contract-prototype-foot button{width:100%}.nx-admin-console{padding-left:0!important;padding-right:0!important}}
@media(max-width:390px){.biner-page-heading{flex-direction:column}.biner-status-chip{align-self:flex-start}.biner-contract-prototype-fields{grid-template-columns:1fr}.biner-contract-prototype-fields label:last-child{grid-column:auto}.biner-metric-card{padding:12px}.biner-prototype-banner{font-size:11px}}
@media(prefers-reduced-motion:reduce){.nx-ticker-track{animation:none!important}*,*::before,*::after{scroll-behavior:auto!important;transition-duration:.01ms!important}}


/* Public landing: desktop-ready deep navy surfaces, same BINER visual language */
body.landing-screen{background:#071629!important;color:#f3f7fb!important}
.nx-public-landing{width:100%!important;max-width:1180px!important;background:linear-gradient(180deg,#071629 0%,#0a1e35 100%)!important;color:#f3f7fb!important}
body.landing-screen #app .nx-public-landing{width:100%!important;max-width:1180px!important;margin:0 auto!important}
.nx-public-hero{padding:clamp(26px,4vw,52px)!important;background:radial-gradient(ellipse at 78% 55%,rgba(0,213,232,.18),transparent 46%),linear-gradient(112deg,#071629 0%,#0d223a 58%,#173a5c 100%)!important;color:#f3f7fb!important}
.nx-public-hero:after{background:linear-gradient(90deg,rgba(0,213,232,.08),rgba(0,213,232,.18),rgba(23,58,92,.12))!important;filter:blur(18px)!important}
.nx-public-hero-stage{width:100%;max-width:1060px;min-height:clamp(260px,34vw,390px)!important;margin:0 auto;display:flex;align-items:center}
.nx-public-hero-copy{width:52%!important;padding-top:0!important}
.nx-public-hero h1{max-width:570px!important;color:#f3f7fb!important;font-size:clamp(34px,5vw,58px)!important;letter-spacing:-1.8px!important}
.nx-public-hero h1 span{color:#00d5e8!important}
.nx-public-hero-art{right:0!important;top:0!important;width:48%!important;height:100%!important;max-height:390px;filter:drop-shadow(0 14px 28px rgba(0,0,0,.25))!important}
.nx-public-trust{background:linear-gradient(180deg,#0d223a,#102b48)!important;color:#f3f7fb!important;border-top:1px solid rgba(0,213,232,.16);border-bottom:1px solid rgba(0,213,232,.16)}
.nx-public-trust-item{border-right-color:rgba(130,164,197,.2)!important}
.nx-public-trust-item svg,.nx-public-benefit svg{stroke:#00d5e8!important}
.nx-public-market,.nx-public-promo-wrap,.nx-public-section,.nx-public-cta-wrap,.nx-public-benefits{background:#071629!important}
.nx-public-market-head{color:#a8b7c8!important}
.nx-public-market-head span:last-child{color:#00d5e8!important}
.nx-public-promo,.nx-public-cta{background:radial-gradient(ellipse at 83% 42%,rgba(0,213,232,.2),transparent 44%),linear-gradient(110deg,#0d223a,#173a5c 70%,#0d223a)!important;border:1px solid rgba(0,213,232,.22);box-shadow:0 14px 28px rgba(0,0,0,.22)!important}
.nx-public-promo-brand{color:#f3f7fb!important}
.nx-public-section-head small{color:#00d5e8!important}
.nx-public-section-head small:before,.nx-public-section-head small:after{background:#00d5e8!important}
.nx-public-section-head h2{color:#f3f7fb!important}
.nx-public-section-head p{color:#a8b7c8!important}
.nx-public-feature{background:linear-gradient(145deg,#102b48,#0a1d33)!important;border:1px solid rgba(130,164,197,.2)!important;box-shadow:0 10px 20px rgba(0,0,0,.2)!important}
.nx-public-feature-icon,.nx-public-feature-arrow{color:#00d5e8!important}
.nx-public-feature h3{color:#f3f7fb!important}
.nx-public-feature p{color:#a8b7c8!important}
.nx-public-feature:nth-child(3) .nx-public-feature-icon{color:#20b981!important}
.nx-public-benefit{border-right-color:rgba(130,164,197,.2)!important}
.nx-public-benefit b{color:#d8e5f1!important}
.nx-public-landing .run-block{width:100%!important;max-width:1180px!important;background:linear-gradient(110deg,#0d223a,#173a5c 50%,#0d223a)!important;border-top-color:rgba(0,213,232,.22)!important;border-bottom-color:rgba(0,213,232,.22)!important}
.nx-public-landing .run-block:before{background:linear-gradient(90deg,#0d223a,rgba(13,34,58,0))!important}
.nx-public-landing .run-block:after{background:linear-gradient(90deg,rgba(13,34,58,0),#0d223a)!important}
.nx-public-landing .run-block__list-item{color:#d8e5f1!important}
.nx-public-landing .run-block__item-desc{color:#00d5e8!important}
.nx-public-landing .run-block__list-item:hover{color:#7dd3fc!important}
@media(min-width:761px){
 .nx-public-trust,.nx-public-benefits{padding-top:22px!important;padding-bottom:22px!important}
 .nx-public-features{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:12px!important}
 .nx-public-feature{min-height:108px!important;padding:16px!important}
 .nx-public-section,.nx-public-promo-wrap,.nx-public-cta-wrap{padding-left:clamp(24px,5vw,64px)!important;padding-right:clamp(24px,5vw,64px)!important}
 .nx-public-section{padding-top:42px!important;padding-bottom:35px!important}
 .nx-public-cta{min-height:190px!important;padding:28px!important}
 .nx-public-cta h2,.nx-public-promo h2{font-size:clamp(26px,3vw,38px)!important}
}
@media(max-width:760px){
 .nx-public-landing{max-width:100%!important}
 .nx-public-hero-stage{min-height:232px!important}
 .nx-public-hero-copy{width:52%!important}
 .nx-public-hero h1{font-size:clamp(27px,6.3vw,35px)!important;letter-spacing:-1.2px!important}
 .nx-public-hero-art{right:-8px!important;top:-10px!important;width:47%!important;height:226px!important}
 .nx-public-trust{padding:14px 8px 13px!important}
 .nx-public-section,.nx-public-promo-wrap,.nx-public-cta-wrap{padding-left:11px!important;padding-right:11px!important}
 .nx-public-features{grid-template-columns:repeat(2,minmax(0,1fr))!important}
}


/* Preserve destructive and idle navigation states over the shared button base. */
button.danger{
 background:linear-gradient(115deg,#ef5b63,#d94a55)!important;
 border-color:rgba(239,91,99,.44)!important;
 color:#fff!important;
 box-shadow:0 6px 18px rgba(239,91,99,.13)!important;
}
.bottom button.navbtn:not(.active){
 background:transparent!important;
 color:#a8b7c8!important;
 border-color:transparent!important;
 box-shadow:none!important;
}
.bottom button.navbtn.active{
 background:rgba(0,213,232,.09)!important;
 color:#00d5e8!important;
 border-color:transparent!important;
 box-shadow:none!important;
}
/* BINER Stage 1 · missing member pages and virtual IDR dashboard */
.biner-sim-home{padding:18px;border:1px solid rgba(0,213,232,.3);border-radius:20px;background:radial-gradient(ellipse at 88% 0%,rgba(0,213,232,.15),transparent 48%),linear-gradient(145deg,#102b48,#081b31);box-shadow:0 12px 28px rgba(0,0,0,.2)}
.biner-sim-home-top{display:flex;justify-content:space-between;align-items:center;gap:8px}
.biner-sim-eyebrow{color:#00d5e8;font-size:9px;font-weight:900;letter-spacing:.14em}
.biner-sim-tag{padding:5px 8px;border:1px solid rgba(0,213,232,.3);border-radius:20px;color:#7dd3fc;font-size:8px;font-weight:900}
.biner-sim-home-label{margin-top:18px;color:#a8b7c8;font-size:11px}
.biner-sim-home-balance{display:block;margin-top:5px;color:#f3f7fb;font-size:clamp(27px,7vw,35px);letter-spacing:-.04em;font-variant-numeric:tabular-nums}
.biner-sim-home p{max-width:560px;margin:8px 0 14px;color:#9eb3c8;font-size:10px;line-height:1.5}
.biner-sim-home-actions{display:flex;flex-wrap:wrap;gap:7px}
.biner-sim-home-actions button,.biner-member-actions button{min-height:38px;padding:8px 11px;border:1px solid rgba(0,213,232,.24);border-radius:11px;background:#0d2a45!important;color:#dffaff!important;box-shadow:none!important;font-size:10px}
.nx-home-accountbar{border-color:rgba(130,164,197,.22)!important;background:linear-gradient(145deg,#0d223a,#091b30)!important}
.biner-sim-separation-note{padding:9px 11px;border-left:2px solid #4e8fb8;border-radius:0 9px 9px 0;background:rgba(78,143,184,.07);color:#9fb1c3;font-size:9px;line-height:1.45}
.biner-member-page{display:flex;flex-direction:column;gap:14px;width:100%;max-width:980px;margin:0 auto;padding:3px 0 24px}
.biner-member-page .biner-page-heading{margin:2px 0 0}
.biner-member-page .biner-page-heading h1{margin:6px 0;font-size:clamp(24px,5vw,31px);letter-spacing:-.035em}
.biner-member-page .biner-page-heading p{margin:0;color:#a8b7c8;font-size:11px;line-height:1.5}
.biner-member-page .biner-prototype-banner{margin:0}
.biner-member-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:13px}
.biner-member-actions button{flex:1 1 135px}
.biner-wallet-hero{padding:20px;border:1px solid rgba(0,213,232,.28);border-radius:19px;background:radial-gradient(ellipse at 90% 0%,rgba(0,213,232,.14),transparent 48%),linear-gradient(145deg,#123454,#091d33)}
.biner-wallet-hero>small,.biner-wallet-hero>span{display:block;color:#a8b7c8;font-size:10px}
.biner-wallet-hero>strong{display:block;margin:7px 0;color:#f3f7fb;font-size:clamp(27px,7vw,36px);font-variant-numeric:tabular-nums}
.biner-wallet-hero>span{color:#00d5e8;font-size:9px;font-weight:900;letter-spacing:.1em}
.biner-wallet-hero>div{display:flex;flex-wrap:wrap;gap:10px 22px;margin-top:16px;padding-top:12px;border-top:1px solid rgba(130,164,197,.2)}
.biner-wallet-hero>div span{color:#a8b7c8;font-size:10px}
.biner-wallet-hero>div b{display:block;margin-top:3px;color:#f3f7fb;font-size:12px}
.biner-faq-list{display:flex;flex-direction:column;gap:7px}
.biner-faq-item{overflow:hidden;border:1px solid rgba(130,164,197,.18);border-radius:12px;background:#0a2037}
.biner-faq-item summary{padding:13px 14px;color:#f3f7fb;font-size:11px;font-weight:800;cursor:pointer;list-style:none}
.biner-faq-item summary::-webkit-details-marker{display:none}
.biner-faq-item summary:after{content:'+';float:right;color:#00d5e8;font-size:16px;line-height:12px}
.biner-faq-item[open] summary:after{content:'−'}
.biner-faq-item p{margin:0;padding:0 14px 14px;color:#a8b7c8;font-size:10px;line-height:1.55}
@media(max-width:760px){.biner-sim-home{padding:15px;border-radius:17px}.biner-member-page{gap:12px;padding-left:0;padding-right:0}.biner-member-page .biner-panel{padding:13px}.biner-member-actions button{flex:1 1 42%}}
@media(max-width:390px){.biner-sim-home-actions button{flex:1 1 100%}.biner-wallet-hero{padding:16px}.biner-member-actions{gap:6px}.biner-member-actions button{font-size:9px;padding:8px}}


/* BINER QA FIX · restore dark cards for button-based member list items. */
body.user-portal-active #app .nx-menu-panel>button,
body.user-portal-active #app .nx-profile-actions button,
body.user-portal-active #app .nx-market-row.is-tradable{
  background:linear-gradient(145deg,#102b48,#0b1e34)!important;
  border:1px solid rgba(130,164,197,.22)!important;
  color:#f3f7fb!important;
  box-shadow:0 7px 18px rgba(0,0,0,.16)!important;
}
body.user-portal-active #app .nx-menu-panel>button{
  border-left:0!important;border-right:0!important;border-top:0!important;
  border-radius:0!important;box-shadow:none!important;
}
body.user-portal-active #app .nx-menu-panel>button small,
body.user-portal-active #app .nx-profile-actions button small,
body.user-portal-active #app .nx-market-name small,
body.user-portal-active #app .nx-market-price small{
  color:#a8b7c8!important;
}
body.user-portal-active #app .nx-menu-panel>button>span:first-child{
  background:#0d3550!important;color:#00d5e8!important;
}
body.user-portal-active #app .nx-market-row.is-tradable{
  min-height:88px!important;margin:7px 0!important;padding:11px 10px!important;
  border-radius:16px!important;text-align:left!important;
}
body.user-portal-active #app .nx-profile-actions button{
  min-height:76px!important;
}
body.user-portal-active #app .nx-profile-actions button b,
body.user-portal-active #app .nx-menu-panel>button b,
body.user-portal-active #app .nx-market-price b{
  color:#f3f7fb!important;
}
/* Trade direction buttons stay in document flow, above the fixed bottom navigation. */
body.trade-page-active .main{
  padding-bottom:calc(112px + env(safe-area-inset-bottom))!important;
}
body.trade-page-active .nx-trade-page{padding-bottom:20px!important}
body.trade-page-active .nx-trade-action-footer{
  position:relative!important;inset:auto!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;
  transform:none!important;z-index:1!important;width:100%!important;max-width:none!important;
  display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:9px!important;
  margin:14px 0 18px!important;padding:0!important;border:0!important;border-radius:0!important;
  background:transparent!important;box-shadow:none!important;backdrop-filter:none!important;
  pointer-events:auto!important;
}
body.trade-page-active .nx-trade-action-footer .nx-trade-open{
  min-width:0!important;width:100%!important;min-height:58px!important;pointer-events:auto!important;
}



/* BINER responsive desktop canvas: release the 430px mobile shell above the mobile breakpoint. */
@media(min-width:761px){
 /* The landing selector is intentionally more specific than the shared mobile canvas. */
 body.landing-screen #app{
  width:min(100%,1180px)!important;
  max-width:1180px!important;
  margin-left:auto!important;
  margin-right:auto!important;
 }
 body.landing-screen #app .nx-public-landing{
  width:100%!important;
  max-width:1180px!important;
 }
 #app{
  display:block!important;
  width:min(100%,1180px)!important;
  max-width:1180px!important;
  min-width:0!important;
  margin-left:auto!important;
  margin-right:auto!important;
  padding-left:0!important;
  padding-right:0!important;
  overflow-x:clip!important;
 }
 #app .wrap,#app .nx-public-shell{
  width:100%!important;
  max-width:1180px!important;
  margin-left:auto!important;
  margin-right:auto!important;
  padding-left:clamp(18px,3vw,32px)!important;
  padding-right:clamp(18px,3vw,32px)!important;
 }
 #app .nx-public-landing{
  width:100%!important;
  max-width:1180px!important;
  overflow:hidden!important;
 }
 #app .nx-admin-console{
  width:100%!important;
  max-width:1180px!important;
  margin-left:auto!important;
  margin-right:auto!important;
  padding-left:16px!important;
  padding-right:16px!important;
 }
 #app .nx-trade-page{
  width:100%!important;
  max-width:980px!important;
  margin-left:auto!important;
  margin-right:auto!important;
  padding-left:20px!important;
  padding-right:20px!important;
 }
 #app .nx-user-mou{
  width:100%!important;
  max-width:980px!important;
  margin-left:auto!important;
  margin-right:auto!important;
  padding-left:16px!important;
  padding-right:16px!important;
 }
 #app .grid{grid-template-columns:repeat(12,minmax(0,1fr))!important}
 #app .grid>.span12{grid-column:span 12!important}
 #app .grid>.span8{grid-column:span 8!important}
 #app .grid>.span7{grid-column:span 7!important}
 #app .grid>.span6{grid-column:span 6!important}
 #app .grid>.span5{grid-column:span 5!important}
 #app .grid>.span4{grid-column:span 4!important}
 #app .formgrid{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 .nx-global-header{width:100%!important;max-width:100%!important;margin-left:auto!important;margin-right:auto!important}
 .nx-global-header .topin{
  width:100%!important;
  max-width:1180px!important;
  padding-left:clamp(18px,3vw,32px)!important;
  padding-right:clamp(18px,3vw,32px)!important;
 }
 #app .nx-home{width:100%!important;max-width:980px!important;margin-left:auto!important;margin-right:auto!important}
}

/* Keep user authentication text readable after the shared public-shell defaults. */
body.auth-screen.auth-user-screen #app .nx-public-auth-page .auth-user .title{
 color:#0b1e40!important;
}
body.auth-screen.auth-user-screen #app .nx-public-auth-page .auth-user .auth-form label{
 color:#244261!important;
}
body.auth-screen.auth-user-screen #app .nx-public-auth-page .auth-user .auth-subtitle{
 color:#536985!important;
}
body.auth-screen.auth-user-screen #app .nx-public-auth-page .auth-user .auth-legal{
 color:#536985!important;
}

/* Use the supplied wide dark logo while cropping its built-in white top/bottom margins. */
.nx-global-brand .nx-brand-lockup{
  object-fit:cover!important;object-position:center center!important;
}


/* BINER Stage 1 · visibly separate the legacy account wallet from the IDR simulator. */
.nx-profile-sim-link{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 15px;border:1px solid rgba(0,213,232,.24);border-radius:16px;background:linear-gradient(145deg,#102f4b,#0a1d33)}
.nx-profile-sim-link>div{display:flex;min-width:0;flex-direction:column;gap:4px}
.nx-profile-sim-link small{color:#00d5e8;font-size:9px;font-weight:900;letter-spacing:.13em}
.nx-profile-sim-link b{color:#f3f7fb;font-size:13px}
.nx-profile-sim-link span{color:#a8b7c8;font-size:9px;line-height:1.4}
.nx-profile-sim-link button,.nx-history-context button{flex:0 0 auto;min-height:38px;padding:8px 11px;border:1px solid rgba(0,213,232,.3);border-radius:11px;background:rgba(0,213,232,.09)!important;color:#8df4ff!important;box-shadow:none!important;font-size:10px}
.nx-profile-legacy-label{padding:9px 12px;border-left:3px solid #4e8fb8;border-radius:0 10px 10px 0;background:rgba(78,143,184,.07)}
.nx-profile-legacy-label b,.nx-profile-legacy-actions>small{display:block;color:#7dd3fc;font-size:9px;font-weight:900;letter-spacing:.1em}
.nx-profile-legacy-label span{display:block;margin-top:3px;color:#a8b7c8;font-size:9px;line-height:1.45}
.nx-profile-legacy-actions{display:flex;flex-direction:column;gap:7px}
.nx-profile-legacy-actions>small{padding-left:2px}
.nx-history-context{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 13px;border:1px solid rgba(0,213,232,.2);border-radius:14px;background:rgba(0,213,232,.045)}
.nx-history-context>div{display:flex;min-width:0;flex-direction:column;gap:4px}
.nx-history-context b{color:#7dd3fc;font-size:9px;letter-spacing:.1em}
.nx-history-context small{color:#a8b7c8;font-size:9px;line-height:1.45}
@media(max-width:390px){
 .nx-profile-sim-link{align-items:flex-start;flex-direction:column}
 .nx-profile-sim-link button{width:100%}
 .nx-history-context{align-items:stretch;flex-direction:column}
 .nx-history-context button{width:100%}
}


/* BINER Stage 1 mobile acceptance patch · v1.1 */
.nx-global-header .nx-global-brand{width:100%!important;max-width:100%!important;min-width:0!important;overflow:visible!important}
.nx-global-header .nx-global-brand .nx-brand-lockup{
 display:block!important;width:min(100%,clamp(166px,48vw,196px))!important;
 height:auto!important;max-height:54px!important;aspect-ratio:280/77!important;
 object-fit:contain!important;object-position:center center!important;
 flex:0 1 auto!important;overflow:visible!important
}
body.user-portal-active #app .biner-member-page{padding-left:12px!important;padding-right:12px!important}
.biner-results-mobile{display:none}
.biner-result-card{min-width:0;padding:12px;border:1px solid rgba(130,164,197,.2);border-radius:14px;background:linear-gradient(145deg,#102b48,#0a1d33)}
.biner-result-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.biner-result-card-head>div{display:flex;min-width:0;flex-direction:column;gap:4px}
.biner-result-card-head>div>b{color:#f3f7fb;font-size:11px;letter-spacing:.03em}
.biner-result-card-head>div>small{color:#a8b7c8;font-size:9px}
.biner-result-status{flex:0 0 auto;padding:5px 7px;border:1px solid currentColor;border-radius:999px;font-size:8px;font-weight:850;letter-spacing:.05em}
.biner-result-instrument{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:12px 0 10px;padding-bottom:9px;border-bottom:1px solid rgba(130,164,197,.16)}
.biner-result-instrument>b{color:#f3f7fb;font-size:16px}
.biner-result-instrument>span{color:#00d5e8;font-size:10px;font-weight:850;letter-spacing:.08em}
.biner-result-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px}
.biner-result-stat{display:flex;min-width:0;flex-direction:column;gap:3px}
.biner-result-stat>small{color:#a8b7c8;font-size:9px}
.biner-result-stat>b{color:#f3f7fb;font-size:11px;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.biner-result-stat>b.positive,.positive{color:#20b981}
.biner-result-stat>b.negative,.negative{color:#ef5b63}
.biner-result-sample{margin-top:11px;padding-top:8px;border-top:1px solid rgba(130,164,197,.12);color:#20b981;font-size:8px;font-weight:800;letter-spacing:.07em}
@media(max-width:760px){
 .biner-results-mobile{display:grid;gap:9px}
 .biner-results-desktop{display:none!important}
 .biner-contract-confirm-preview .biner-prototype-table{width:100%!important;min-width:0!important;table-layout:fixed!important}
 .biner-contract-confirm-preview .biner-prototype-table-wrap{overflow-x:hidden!important}
 .biner-contract-confirm-preview .biner-prototype-table th,
 .biner-contract-confirm-preview .biner-prototype-table td{white-space:normal!important;overflow-wrap:anywhere!important;word-break:normal!important;line-height:1.45}
 .biner-contract-confirm-preview .biner-prototype-table th{width:34%;padding-left:5px;padding-right:7px}
 .biner-contract-confirm-preview .biner-prototype-table td{padding-left:7px;padding-right:5px}
}
@media(min-width:761px){.biner-results-mobile{display:none!important}}


/* BINER Admin/Owner control portal · v1.1 dark operational shell */
body.auth-screen:not(.auth-user-screen){
 min-height:100vh!important;
 background:radial-gradient(ellipse at 50% -20%,rgba(0,213,232,.16),transparent 46%),linear-gradient(180deg,#071629 0%,#081b31 100%)!important;
 color:#f3f7fb!important
}
body.auth-screen:not(.auth-user-screen) .nx-global-header{display:none!important}
body.auth-screen:not(.auth-user-screen) #app{
 display:flex!important;align-items:center!important;justify-content:center!important;
 width:100%!important;max-width:100%!important;min-height:100dvh!important;
 margin:0!important;padding:24px 16px calc(34px + env(safe-area-inset-bottom))!important;
 background:transparent!important
}
body.auth-screen:not(.auth-user-screen) #app .auth-control{
 width:min(100%,460px)!important;max-width:460px!important;
 margin:0 auto!important;padding:27px 24px 22px!important;
 border:1px solid #173a5c!important;outline:1px solid rgba(0,213,232,.14)!important;border-radius:23px!important;
 background:linear-gradient(155deg,#0d223a,#07182b)!important;
 color:#f3f7fb!important;
 box-shadow:0 22px 60px rgba(0,0,0,.34),inset 0 1px 0 rgba(255,255,255,.055)!important
}
body.auth-screen:not(.auth-user-screen) .auth-control .nx-auth-brand{margin:0 auto 18px!important}
body.auth-screen:not(.auth-user-screen) .auth-control .nx-auth-brand-link{
 display:block!important;width:min(280px,82vw)!important;height:auto!important;
 max-width:100%!important;overflow:visible!important;margin:0 auto!important
}
body.auth-screen:not(.auth-user-screen) .auth-control .nx-brand-lockup{
 display:block!important;width:100%!important;height:auto!important;
 max-height:76px!important;aspect-ratio:280/77!important;
 object-fit:contain!important;object-position:center!important;border-radius:0!important
}
body.auth-screen:not(.auth-user-screen) .auth-control .kicker{
 margin:0 0 9px!important;color:#00d5e8!important;text-align:center!important;
 font-size:10px!important;font-weight:900!important;letter-spacing:.2em!important
}
body.auth-screen:not(.auth-user-screen) .auth-control .title{
 margin:0 0 9px!important;color:#f3f7fb!important;text-align:center!important;
 font-size:clamp(27px,7vw,34px)!important;font-weight:850!important;letter-spacing:-.035em!important
}
body.auth-screen:not(.auth-user-screen) .auth-control .auth-subtitle{
 display:block!important;max-width:340px!important;margin:0 auto 22px!important;
 color:#a8b7c8!important;text-align:center!important;font-size:13px!important;line-height:1.55!important
}
body.auth-screen:not(.auth-user-screen) .auth-control form{display:flex!important;flex-direction:column!important;margin:0!important}
body.auth-screen:not(.auth-user-screen) .auth-control form label{
 margin:13px 0 7px!important;color:#cbd8e6!important;font-size:12px!important;font-weight:750!important
}
body.auth-screen:not(.auth-user-screen) .auth-control form input{
 width:100%!important;min-height:52px!important;padding:13px 15px!important;
 border:1px solid rgba(130,164,197,.28)!important;border-radius:12px!important;
 background:#081b31!important;color:#f3f7fb!important;font-size:15px!important;
 box-shadow:none!important
}
body.auth-screen:not(.auth-user-screen) .auth-control form input::placeholder{color:#8196ad!important}
body.auth-screen:not(.auth-user-screen) .auth-control form input:focus{
 border-color:#00d5e8!important;outline:0!important;box-shadow:0 0 0 3px rgba(0,213,232,.12)!important
}
body.auth-screen:not(.auth-user-screen) .auth-control form button[type=submit]{
 width:100%!important;min-height:53px!important;margin:20px 0 0!important;
 border:0!important;border-radius:13px!important;
 background:linear-gradient(110deg,#00d5e8,#0891b2)!important;
 color:#fff!important;font-size:14px!important;font-weight:850!important;
 box-shadow:0 8px 20px rgba(0,213,232,.2)!important
}
body.auth-screen:not(.auth-user-screen) .auth-control .notice{
 margin:17px 0 0!important;padding:11px 12px!important;
 border:1px solid rgba(0,213,232,.2)!important;border-radius:12px!important;
 background:rgba(0,213,232,.07)!important;color:#a8c3d7!important;
 font-size:10px!important;line-height:1.55!important
}
body.auth-screen:not(.auth-user-screen) .auth-control-back{
 display:block!important;margin:16px auto 0!important;color:#00d5e8!important;
 text-align:center!important;text-decoration:none!important;font-size:11px!important;font-weight:750!important
}
body.auth-screen:not(.auth-user-screen) .auth-control-back:focus-visible{
 outline:2px solid #00d5e8!important;outline-offset:4px!important;border-radius:4px
}
@media(max-width:390px){
 body.auth-screen:not(.auth-user-screen) #app{padding:18px 12px calc(24px + env(safe-area-inset-bottom))!important}
 body.auth-screen:not(.auth-user-screen) #app .auth-control{padding:22px 18px 19px!important;border-radius:19px!important}
}

/* BINER Stage 1 · authenticated Admin visual completion only */
.biner-admin-sim-overview{display:flex;flex-direction:column;gap:13px;margin:0 0 18px;padding:16px;border:1px solid rgba(0,213,232,.25);border-radius:18px;background:radial-gradient(ellipse at 92% 0,rgba(0,213,232,.15),transparent 46%),linear-gradient(145deg,#102b48,#091d33);box-shadow:0 12px 28px rgba(0,0,0,.18)}
.biner-admin-sim-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.biner-admin-sim-head small,.biner-admin-legacy-label b{display:block;color:#00d5e8;font-size:9px;font-weight:900;letter-spacing:.15em}
.biner-admin-sim-head h2{margin:5px 0;color:#f3f7fb;font-size:18px;letter-spacing:-.025em}
.biner-admin-sim-head p{margin:0;color:#a8b7c8;font-size:10px;line-height:1.45}
.biner-admin-sim-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
.biner-admin-sim-metrics article{min-width:0;padding:12px;border:1px solid rgba(130,164,197,.18);border-radius:13px;background:rgba(5,21,38,.55)}
.biner-admin-sim-metrics small{display:block;color:#a8b7c8;font-size:9px}
.biner-admin-sim-metrics strong{display:block;margin-top:6px;color:#f3f7fb;font-size:clamp(18px,3vw,24px);font-variant-numeric:tabular-nums}
.biner-admin-sim-metrics em{display:block;margin-top:4px;color:#20b981;font-size:9px;font-style:normal}
.biner-admin-policy-strip{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px;border:1px solid rgba(0,213,232,.22);border-radius:13px;background:rgba(0,213,232,.055)}
.biner-admin-policy-strip>div{display:flex;min-width:0;flex-direction:column;gap:4px}
.biner-admin-policy-strip small{color:#7dd3fc;font-size:9px;font-weight:900;letter-spacing:.1em}
.biner-admin-policy-strip b{color:#f3f7fb;font-size:11px;overflow-wrap:anywhere}
.biner-admin-policy-strip span,.biner-admin-sample-note{color:#a8b7c8;font-size:9px;line-height:1.45}
.biner-admin-policy-strip button{flex:0 0 auto;min-height:38px;padding:8px 12px;font-size:10px}
.biner-admin-sample-note{margin:0}
.biner-admin-legacy-label{display:flex;flex-direction:column;gap:4px;margin:4px 0 10px;padding:10px 12px;border-left:2px solid #4e8fb8;border-radius:0 10px 10px 0;background:rgba(78,143,184,.06)}
.biner-admin-legacy-label b{color:#7dd3fc}
.biner-admin-legacy-label span{color:#a8b7c8;font-size:9px;line-height:1.4}
.biner-admin-prototype .biner-form-grid select:disabled,.biner-admin-prototype .biner-form-grid input:disabled{opacity:.88;color:#a8b7c8}
.biner-admin-prototype .biner-prototype-table-wrap{max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}
.nx-admin-bottom button{min-width:0;white-space:normal;line-height:1.15}
@media(max-width:760px){
 .biner-admin-sim-overview{padding:13px;border-radius:16px}
 .biner-admin-sim-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}
 .biner-admin-policy-strip{align-items:stretch;flex-direction:column}
 .biner-admin-policy-strip button{width:100%}
 .nx-admin-bottom button{font-size:9px!important;min-height:56px!important}
}
@media(max-width:390px){
 .biner-admin-sim-head{gap:7px}
 .biner-admin-sim-head h2{font-size:16px}
 .biner-admin-sim-head>.biner-status-chip{font-size:8px;padding:5px 7px}
 .biner-admin-policy-strip{padding:10px}
 .nx-admin-bottom{gap:2px;padding-left:5px;padding-right:5px}
 .nx-admin-bottom button{font-size:8px!important;padding-left:1px;padding-right:1px}
}


/* BINER v1.1 · authenticated Admin console dark navy alignment */
body:has(.nx-admin-console){
 background:#071629!important;
 color:#f3f7fb!important;
 color-scheme:dark;
}
.nx-admin-console{background:transparent!important}
.nx-admin-console .title,
.nx-admin-console .card h3,
.nx-admin-console .listrow b,
.nx-admin-console .nx-admin-toolbar b{color:#f3f7fb!important}
.nx-admin-console .nx-admin-subtitle,
.nx-admin-console .tiny,
.nx-admin-console .muted,
.nx-admin-console label,
.nx-admin-console .listrow .tiny{color:#a8b7c8!important}
.nx-admin-console .card{
 background:linear-gradient(150deg,#0d223a,#091d33)!important;
 border:1px solid rgba(130,164,197,.2)!important;
 box-shadow:0 12px 28px rgba(0,0,0,.16)!important;
 color:#f3f7fb!important;
}
.nx-admin-console .nx-admin-toolbar{
 background:#0d223a!important;
 border:1px solid rgba(0,213,232,.2)!important;
 box-shadow:none!important;
}
.nx-admin-console .nx-admin-toolbar small{color:#00d5e8!important}
.nx-admin-console .nx-admin-refresh{
 background:#102b48!important;
 border-color:rgba(130,164,197,.25)!important;
 color:#00d5e8!important;
}
.nx-admin-console .nx-admin-notice-panel{
 background:#0d223a!important;
 border-color:rgba(130,164,197,.22)!important;
 box-shadow:0 12px 28px rgba(0,0,0,.2)!important;
}
.nx-admin-console .nx-admin-notice-item{
 background:#102b48!important;
 border-color:rgba(130,164,197,.16)!important;
 color:#f3f7fb!important;
}
.nx-admin-console .nx-admin-notice-item small{color:#a8b7c8!important}
.nx-admin-console .nx-admin-stat{
 background:linear-gradient(150deg,#102b48,#0a1d33)!important;
 border-color:rgba(130,164,197,.2)!important;
 box-shadow:none!important;
}
.nx-admin-console .nx-admin-stat-label,
.nx-admin-console .nx-admin-stat small{color:#a8b7c8!important}
.nx-admin-console .nx-admin-stat strong{color:#f3f7fb!important}
.nx-admin-console .nx-admin-stat-icon{
 background:rgba(0,213,232,.1)!important;
 color:#00d5e8!important;
}
.nx-admin-console .nx-admin-alert{
 background:rgba(0,213,232,.1)!important;
 border-color:rgba(0,213,232,.28)!important;
 color:#ffd0bc!important;
}
.nx-admin-console .nx-admin-alert-icon{
 background:rgba(0,213,232,.16)!important;
 color:#7dd3fc!important;
}
.nx-admin-console .admin-transaction-alert,
.nx-admin-console .admin-transaction-alert.is-clear{
 background:rgba(32,185,129,.09)!important;
 border-color:rgba(32,185,129,.24)!important;
 color:#a9efd0!important;
}
.nx-admin-console .admin-transaction-alert.is-pending{
 background:rgba(255,183,76,.1)!important;
 border-color:rgba(255,183,76,.28)!important;
 color:#ffdda0!important;
}
.nx-admin-console input,
.nx-admin-console select,
.nx-admin-console textarea{
 background:#081b31!important;
 color:#f3f7fb!important;
 border-color:rgba(130,164,197,.3)!important;
}
.nx-admin-console input::placeholder,
.nx-admin-console textarea::placeholder{color:#8298ad!important}
.nx-admin-console .pill,
.nx-admin-console .tag{
 background:#173a5c!important;
 color:#dceaf7!important;
 border-color:rgba(130,164,197,.25)!important;
}
.nx-admin-console .tag.success{
 background:rgba(32,185,129,.13)!important;
 color:#80e2b7!important;
 border-color:rgba(32,185,129,.28)!important;
}
.nx-admin-console .tag.warning{
 background:rgba(255,183,76,.13)!important;
 color:#ffd28a!important;
 border-color:rgba(255,183,76,.28)!important;
}
.nx-admin-console .nx-admin-table-wrap,
.nx-admin-console .nx-admin-users-scroll,
.nx-admin-console .nx-admin-users-table-wrap{
 border-color:rgba(130,164,197,.2)!important;
}
.nx-admin-console table{
 background:#0b2037!important;
 color:#f3f7fb!important;
}
.nx-admin-console th{
 background:#102b48!important;
 color:#a8b7c8!important;
}
.nx-admin-console td{
 background:transparent!important;
 border-color:rgba(130,164,197,.16)!important;
 color:#f3f7fb!important;
}
.nx-admin-console .nx-admin-bottom{
 background:rgba(7,22,41,.97)!important;
 border-color:rgba(0,213,232,.2)!important;
 box-shadow:0 -8px 24px rgba(0,0,0,.3)!important;
}
.nx-admin-console .nx-admin-bottom button{color:#a8b7c8!important}
.nx-admin-console .nx-admin-bottom button.active{
 background:rgba(0,213,232,.12)!important;
 color:#00d5e8!important;
}
.nx-admin-console .nx-admin-more-menu{
 background:#0d223a!important;
 border-color:rgba(130,164,197,.24)!important;
 box-shadow:0 14px 38px rgba(0,0,0,.42)!important;
}
.nx-admin-console .nx-admin-more-menu button{
 background:#102b48!important;
 border:1px solid rgba(130,164,197,.16)!important;
 color:#f3f7fb!important;
}
.nx-admin-console .nx-admin-more-menu button:hover,
.nx-admin-console .nx-admin-more-menu button:focus-visible{
 background:#173a5c!important;
 color:#00d5e8!important;
}
.nx-admin-console .biner-admin-prototype{color:#f3f7fb!important}
.nx-admin-console .biner-admin-prototype .biner-page-heading h1,
.nx-admin-console .biner-admin-prototype .biner-panel h2{color:#f3f7fb!important}
.nx-admin-console .biner-admin-prototype .biner-page-heading p,
.nx-admin-console .biner-admin-prototype .biner-panel p,
.nx-admin-console .biner-admin-prototype .tiny{color:#a8b7c8!important}
.nx-admin-console .biner-admin-prototype .biner-form-grid label{color:#dce8f3!important}
.nx-admin-console .biner-admin-prototype .biner-form-grid input,
.nx-admin-console .biner-admin-prototype .biner-form-grid select,
.nx-admin-console .biner-admin-prototype .biner-form-grid textarea{
 background:#081b31!important;
 color:#f3f7fb!important;
 border-color:rgba(130,164,197,.3)!important;
}
.nx-admin-console .biner-admin-prototype .biner-form-grid input:disabled,
.nx-admin-console .biner-admin-prototype .biner-form-grid select:disabled,
.nx-admin-console .biner-admin-prototype .biner-form-grid textarea:disabled{
 background:#0a2038!important;
 color:#a8b7c8!important;
 opacity:1!important;
}
.nx-admin-console .biner-admin-prototype .biner-prototype-table th{
 background:#102b48!important;
 color:#a8b7c8!important;
}
.nx-admin-console .biner-admin-prototype .biner-prototype-table td{color:#f3f7fb!important}
@media(min-width:761px){
 .nx-admin-console .nx-admin-bottom{
  background:rgba(7,22,41,.94)!important;
  border:1px solid rgba(0,213,232,.2)!important;
 }
}
@media(max-width:760px){
 body:has(.nx-admin-console){padding-bottom:calc(92px + env(safe-area-inset-bottom))!important}
}
@media(max-width:390px){
 .nx-admin-console .nx-admin-bottom button{font-size:8px!important;padding-left:1px;padding-right:1px}
}


/* BINER Member · Koin internal visual-first, scoped to authenticated Member pages */
.biner-koin-page{width:100%;max-width:1180px;min-width:0;margin:0 auto;padding:12px 0 calc(104px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:14px;color:var(--text)}
.biner-koin-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:4px 2px 14px;border-bottom:1px solid var(--line);min-width:0}
.biner-koin-heading>div{min-width:0}
.biner-koin-heading small,.biner-koin-welcome small,.biner-koin-section-head small{display:block;color:var(--blue);font-size:10px;font-weight:900;letter-spacing:.15em}
.biner-koin-heading h1,.biner-koin-welcome h1{margin:6px 0 5px;color:var(--text);font-size:clamp(24px,5vw,34px);line-height:1.12;letter-spacing:-.035em}
.biner-koin-heading p,.biner-koin-welcome p{margin:0;color:var(--muted);font-size:13px;line-height:1.55}
.biner-koin-mode,.biner-koin-account-state{flex:0 0 auto;border:1px solid rgba(0,213,232,.38);border-radius:999px;background:rgba(0,213,232,.09);padding:7px 10px;color:#b8d1e1;font-size:9px;font-weight:900;letter-spacing:.09em}
.biner-koin-welcome{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:4px 2px 6px}
.biner-koin-balance-card{position:relative;overflow:hidden;padding:20px;border:1px solid rgba(0,213,232,.28);border-radius:22px;background:radial-gradient(ellipse at 88% 12%,rgba(0,213,232,.18),transparent 42%),linear-gradient(135deg,#0d2a43,#0a1d33 62%,#173a5c);box-shadow:0 16px 38px rgba(0,0,0,.22);min-width:0}
.biner-koin-balance-top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.biner-koin-balance-top small,.biner-koin-balance-split small{display:block;color:#a8c2d5;font-size:10px;font-weight:800;letter-spacing:.1em}
.biner-koin-balance-top strong{display:block;margin-top:7px;color:#f3f7fb;font-size:clamp(30px,7vw,43px);line-height:1.08;font-variant-numeric:tabular-nums;letter-spacing:-.045em}
.biner-koin-balance-top strong span{font-size:15px;letter-spacing:0;color:#b9d4e5}
.biner-koin-balance-top p{margin:7px 0 0;color:#a8b7c8;font-size:11px}
.biner-koin-balance-symbol{width:48px;height:48px;display:grid;place-items:center;border:1px solid rgba(0,213,232,.3);border-radius:15px;background:rgba(0,213,232,.09);color:#00d5e8;font-size:25px}
.biner-koin-balance-split{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:18px;padding-top:15px;border-top:1px solid rgba(255,255,255,.12)}
.biner-koin-balance-split>div{min-width:0}
.biner-koin-balance-split b{display:block;margin-top:5px;color:#f3f7fb;font-size:17px;font-variant-numeric:tabular-nums}
.biner-koin-disclosure{padding:13px 15px;border:1px solid rgba(0,213,232,.22);border-radius:15px;background:rgba(0,213,232,.055);color:#c6dce8}
.biner-koin-disclosure strong{display:block;margin-bottom:5px;color:#67e7ee;font-size:10px;letter-spacing:.11em}
.biner-koin-disclosure p{margin:0;font-size:11px;line-height:1.6}
.biner-koin-section,.biner-koin-panel{min-width:0;padding:16px;border:1px solid var(--line);border-radius:18px;background:var(--card);box-shadow:0 10px 28px rgba(0,0,0,.13)}
.biner-koin-section-head,.biner-koin-panel-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:13px}
.biner-koin-section-head h2,.biner-koin-panel h2,.biner-koin-panel-head h2{margin:4px 0 0;color:var(--text);font-size:16px;line-height:1.25}
.biner-koin-section-head>span,.biner-koin-panel-head>span{color:var(--muted);font-size:9px;font-weight:800;letter-spacing:.08em}
.biner-koin-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.biner-koin-metric{min-width:0;padding:13px;border:1px solid rgba(130,164,197,.17);border-radius:14px;background:rgba(7,22,41,.56)}
.biner-koin-metric small{display:block;color:var(--muted);font-size:10px;line-height:1.4}
.biner-koin-metric strong{display:block;margin-top:7px;color:var(--text);font-size:clamp(18px,4vw,24px);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.biner-koin-metric em{display:block;margin-top:4px;color:#7f9cb3;font-size:9px;font-style:normal}
.biner-koin-panel>p,.biner-koin-panel-head p{margin:5px 0 0;color:var(--muted);font-size:11px;line-height:1.55}
.biner-koin-primary-action,.biner-koin-secondary-action{min-height:43px;border:1px solid rgba(0,213,232,.28);border-radius:12px;padding:11px 14px;background:linear-gradient(135deg,#0e6072,#0b3b56);color:#e9fcff;font-weight:850}
.biner-koin-secondary-action{background:#102a43;color:#dcebf5}
.biner-koin-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:170px;padding:22px 14px;border:1px dashed rgba(130,164,197,.26);border-radius:15px;background:rgba(7,22,41,.35);text-align:center}
.biner-koin-empty-icon{width:42px;height:42px;display:grid;place-items:center;border:1px solid rgba(0,213,232,.22);border-radius:14px;background:rgba(0,213,232,.08);color:#00d5e8;font-size:22px}
.biner-koin-empty h3{margin:2px 0 0;color:var(--text);font-size:14px}
.biner-koin-empty p{max-width:440px;margin:0;color:var(--muted);font-size:11px;line-height:1.55}
.biner-koin-empty button{margin-top:5px;border-radius:11px;background:var(--accent);color:#071629;font-size:11px}
.biner-koin-arena-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:13px;min-width:0}
.biner-koin-chart-placeholder{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;min-height:220px;overflow:hidden;border:1px solid rgba(0,213,232,.18);border-radius:15px;background:radial-gradient(ellipse at 50% 0,rgba(0,213,232,.1),transparent 55%),#081b30;color:#a8b7c8;text-align:center}
.biner-koin-chart-placeholder svg{width:min(100%,440px);height:145px;opacity:.75}
.biner-koin-chart-placeholder p{margin:0;font-size:11px}
.biner-koin-timeframes{display:flex;gap:7px;overflow-x:auto;margin-top:11px;padding-bottom:2px}
.biner-koin-timeframes span,.biner-koin-filter-chip{flex:0 0 auto;padding:7px 10px;border:1px solid rgba(130,164,197,.2);border-radius:999px;background:#0b1d31;color:#b8cad9;font-size:10px;font-weight:800}
.biner-koin-timeframes span:first-child,.biner-koin-filter-chip.is-active{border-color:rgba(0,213,232,.45);background:rgba(0,213,232,.09);color:#67e7ee}
.biner-koin-stage-picker{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:13px;padding-top:13px;border-top:1px solid var(--line)}
.biner-koin-stage-picker small{display:block;color:var(--muted);font-size:10px}
.biner-koin-stage-picker button,.biner-koin-preview-button{min-height:40px;border:1px solid rgba(0,213,232,.3);border-radius:11px;background:#0d4058;color:#e7fbff;font-size:11px;font-weight:900}
.biner-koin-presets{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:9px 0 15px}
.biner-koin-presets button{min-width:0;border:1px solid rgba(130,164,197,.2);border-radius:11px;background:#0b1d31;color:#9db3c6;font-size:11px}
.biner-koin-setting-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;border-top:1px solid var(--line)}
.biner-koin-setting-row span{color:var(--muted);font-size:11px}
.biner-koin-setting-row strong{color:var(--text);font-size:12px;text-align:right}
.biner-koin-preview-button{width:100%;margin-top:12px;background:linear-gradient(135deg,#00b8cc,#00d5e8);color:#071629}
.biner-koin-mode-note{margin-top:12px;padding:12px;border:1px solid rgba(0,213,232,.24);border-radius:12px;background:rgba(0,213,232,.07)}
.biner-koin-mode-note strong{display:block;color:#b8d1e1;font-size:10px;letter-spacing:.1em}
.biner-koin-mode-note p{margin:5px 0 0;color:#b8c8d7;font-size:10px;line-height:1.55}
.biner-koin-directions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}
.biner-koin-directions button{min-width:0;min-height:43px;border:1px solid rgba(130,164,197,.16);border-radius:12px;background:#17304a;color:#a9bac9;font-size:11px}
.biner-koin-profile-card{display:flex;align-items:center;gap:14px;padding:17px;border:1px solid rgba(0,213,232,.22);border-radius:18px;background:linear-gradient(135deg,#102d48,#0b1d31)}
.biner-koin-avatar{width:54px;height:54px;flex:0 0 54px;display:grid;place-items:center;border:1px solid rgba(0,213,232,.3);border-radius:50%;background:#123b56;color:#dffcff;font-size:23px}
.biner-koin-profile-card h2{margin:0;color:var(--text);font-size:17px}
.biner-koin-profile-card p{margin:4px 0;color:var(--muted);font-size:10px;overflow-wrap:anywhere}
.biner-koin-profile-menu{display:grid;gap:8px}
.biner-koin-profile-menu button{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px;padding:11px 13px;border:1px solid rgba(130,164,197,.18);border-radius:12px;background:#0c2036;color:#e1edf6;text-align:left;font-size:11px}
.biner-koin-profile-menu button:disabled{cursor:not-allowed;color:#8296a8;opacity:.68}
.biner-koin-faq details{padding:13px 0;border-bottom:1px solid var(--line)}
.biner-koin-faq details:last-child{border-bottom:0}
.biner-koin-faq summary{color:var(--text);font-size:12px;font-weight:800;cursor:pointer}
.biner-koin-faq p{margin:8px 0 0;color:var(--muted);font-size:11px;line-height:1.6}
.biner-koin-modal-backdrop{position:fixed;inset:0;z-index:20010;display:flex;align-items:flex-end;justify-content:center;padding:16px;background:rgba(2,8,16,.78);backdrop-filter:blur(8px)}
.biner-koin-modal{width:min(100%,560px);max-height:min(86dvh,700px);overflow:auto;padding:19px;border:1px solid rgba(0,213,232,.28);border-radius:20px 20px 16px 16px;background:linear-gradient(155deg,#102d48,#071629);box-shadow:0 24px 80px rgba(0,0,0,.55)}
.biner-koin-modal-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.biner-koin-modal-head small{color:#67e7ee;font-size:9px;font-weight:900;letter-spacing:.12em}
.biner-koin-modal-head button{width:36px;height:36px;padding:0;border:1px solid var(--line);border-radius:10px;background:#0b1d31;color:var(--text);font-size:20px}
.biner-koin-modal h2{margin:13px 0 6px;color:var(--text);font-size:20px}
.biner-koin-modal p{color:var(--muted);font-size:11px;line-height:1.6}
.biner-koin-modal-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:14px 0}
.biner-koin-modal-grid>div{padding:11px;border:1px solid var(--line);border-radius:12px;background:rgba(7,22,41,.5)}
.biner-koin-modal-grid small{display:block;color:var(--muted);font-size:9px}
.biner-koin-modal-grid strong{display:block;margin-top:5px;color:var(--text);font-size:12px;overflow-wrap:anywhere}
.biner-koin-modal-footer{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:14px}
.biner-koin-modal-footer button{min-height:40px;border-radius:11px;background:var(--accent);color:#071629;font-size:11px}
@media(max-width:760px){.biner-koin-page{padding:10px 0 calc(100px + env(safe-area-inset-bottom))}.biner-koin-heading{flex-direction:column;gap:9px}.biner-koin-arena-grid{grid-template-columns:minmax(0,1fr)}.biner-koin-section,.biner-koin-panel{padding:13px}.biner-koin-modal-backdrop{padding:10px}.biner-koin-modal{max-height:88dvh}}
@media(max-width:390px){.biner-koin-page{gap:11px}.biner-koin-balance-card{padding:15px}.biner-koin-metric{padding:11px}.biner-koin-profile-menu button{padding:10px}.biner-koin-heading h1,.biner-koin-welcome h1{font-size:25px}.biner-koin-asset-grid{grid-template-columns:repeat(2,minmax(0,1fr))}body.user-portal-active .biner-arena-v11-all-symbols{padding:4px 6px;font-size:7px}body.user-portal-active .biner-koin-result-card{padding:18px 15px 0;border-radius:19px}body.user-portal-active .biner-koin-result-row{min-height:49px}body.user-portal-active .biner-koin-empty{min-height:220px;padding:22px 14px}}
@media(max-width:360px){.biner-koin-balance-top strong{font-size:29px}.biner-koin-balance-split b{font-size:15px}.biner-koin-metrics{gap:7px}.biner-koin-metric small{font-size:9px}.biner-koin-presets{gap:6px}.biner-koin-asset-card{padding:10px}.biner-koin-asset-card b{font-size:11px}}
@media(min-width:391px) and (max-width:430px){.biner-koin-page{gap:13px}.biner-koin-balance-card{padding:18px}.biner-koin-section,.biner-koin-panel{padding:15px}}
@media(min-width:761px){.biner-koin-page{padding:20px 0 42px}.biner-koin-arena-grid{grid-template-columns:minmax(0,1.25fr) minmax(300px,.75fr)}.biner-koin-metrics{grid-template-columns:repeat(3,minmax(0,1fr))}.biner-koin-modal-backdrop{align-items:center}.biner-koin-modal{border-radius:20px}}

.biner-koin-asset-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0}
.biner-koin-asset-card{display:flex;flex-direction:column;align-items:flex-start;gap:5px;min-width:0;padding:12px;border:1px solid rgba(0,213,232,.2);border-radius:13px;background:linear-gradient(145deg,#102d48,#0a1c30);color:var(--text);text-align:left}
.biner-koin-asset-card b{font-size:12px;overflow-wrap:anywhere}
.biner-koin-asset-card span,.biner-koin-asset-card em{color:var(--muted);font-size:9px;font-style:normal}
.biner-koin-asset-list{display:grid;gap:8px;margin:14px 0}
.biner-koin-asset-option{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;padding:12px;border:1px solid var(--line);border-radius:12px;background:rgba(7,22,41,.55);cursor:pointer;text-align:left}
.biner-koin-asset-option b{display:block;color:var(--text);font-size:12px}
.biner-koin-asset-option small{display:block;margin-top:4px;color:var(--muted);font-size:9px}
.biner-koin-asset-option em{color:#9cb0c1;font-size:9px;font-style:normal}
.biner-koin-filter-row{display:flex;gap:7px;overflow-x:auto;padding:0 0 2px}
.biner-koin-filter-row button{flex:0 0 auto;padding:8px 13px;border:1px solid rgba(130,164,197,.2);border-radius:999px;background:#0b1d31;color:#b8cad9;font-size:10px;font-weight:850}
.biner-koin-filter-row button.is-active{border-color:rgba(0,213,232,.45);background:rgba(0,213,232,.1);color:#67e7ee}
.biner-koin-help-search{display:grid;gap:7px;margin:12px 0;color:var(--muted);font-size:10px;font-weight:800}
.biner-koin-help-search input{width:100%;min-width:0;min-height:42px;padding:10px 12px;border:1px solid var(--line);border-radius:11px;background:#081b30;color:var(--text);font-size:12px}
.biner-koin-help-empty{margin:8px 0;color:#b8d1e1;font-size:10px}

.biner-koin-asset-search{display:grid;gap:7px;margin:12px 0;color:var(--muted);font-size:10px;font-weight:800}
.biner-koin-asset-search input{width:100%;min-width:0;min-height:42px;padding:10px 12px;border:1px solid var(--line);border-radius:11px;background:#081b30;color:var(--text);font-size:12px}
.biner-koin-asset-option.is-selected{border-color:rgba(0,213,232,.55);background:rgba(0,213,232,.1)}
.biner-koin-asset-empty{margin:8px 0;color:#b8d1e1;font-size:10px}
.biner-koin-presets button.is-selected{border-color:rgba(0,213,232,.5);background:rgba(0,213,232,.1);color:#67e7ee}
.biner-koin-directions button:first-child{border-color:rgba(32,185,129,.35);background:linear-gradient(135deg,#0d775b,#0b493e);color:#e4fff4}
.biner-koin-directions button:last-child{border-color:rgba(239,91,99,.35);background:linear-gradient(135deg,#9d3342,#632838);color:#fff0f1}
.biner-koin-confirm-disabled{min-height:40px;border-radius:11px;background:#20374c;color:#9eb2c4;font-size:11px;opacity:.6;cursor:not-allowed}
.biner-koin-logout-confirm{min-height:40px;border-radius:11px;background:linear-gradient(135deg,#00b8cc,#00d5e8);color:#071629;font-size:11px;font-weight:900}
/* BINER v1.1 official Member mockup — phase 1: shell, navigation and Home */
body.user-portal-active{
 color-scheme:dark;
 --bg:#031724;
 --panel:#062333;
 --panel2:#0b3040;
 --line:rgba(65,151,171,.24);
 --text:#e8f4f7;
 --muted:#8da7b3;
 --gold:#00c7d8;
 --green:#00d6a0;
 --red:#fa3f59;
 --blue:#00d2e2;
 --primary:#00c7d8;
 --accent:#00c7d8;
 --neon:#00c7d8;
 --card:linear-gradient(145deg,#062737,#041d2a);
 background:#031724!important;
 color:#e8f4f7!important;
 font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
 padding-bottom:calc(76px + env(safe-area-inset-bottom))!important;
}
body.user-portal-active .nx-global-header.top{
 position:sticky;top:0;z-index:100;background:#031724!important;
 border-bottom:1px solid rgba(0,205,222,.26)!important;
 box-shadow:0 5px 18px rgba(0,0,0,.18)!important;
 backdrop-filter:blur(16px);
}
body.user-portal-active .nx-global-header .topin{
 position:relative;display:flex;align-items:center;justify-content:space-between;
 width:100%;max-width:560px;min-height:54px;margin:0 auto;padding:0 13px!important;
}
body.user-portal-active .nx-global-menu-toggle{
 width:31px!important;height:31px!important;min-width:31px!important;padding:6px!important;
 display:grid!important;place-items:center;border:1px solid rgba(0,203,221,.55)!important;
 border-radius:50%!important;background:#062a38!important;color:#00d2e2!important;
 box-shadow:none!important;
}
body.user-portal-active .nx-global-menu-toggle svg{width:17px;height:17px}
body.user-portal-active .nx-global-brand{
 position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);
 display:flex;align-items:center;justify-content:center;width:112px;height:40px;
 margin:0;overflow:visible;
}
body.user-portal-active .nx-global-brand .nx-brand-lockup{
 display:block;width:112px!important;height:36px!important;object-fit:contain;
}
body.user-portal-active .nx-global-actions{display:flex;align-items:center;gap:8px;margin-left:auto}
body.user-portal-active .nx-global-notification-slot{display:flex;align-items:center}
body.user-portal-active .nx-global-profile,
body.user-portal-active #global-notification-slot button{
 display:grid;place-items:center;width:31px!important;height:31px!important;min-width:31px;
 padding:0!important;border:1px solid rgba(0,203,221,.35)!important;border-radius:50%!important;
 background:#062a38!important;color:#00d2e2!important;box-shadow:none!important;
}
body.user-portal-active .nx-global-profile svg{width:16px;height:16px}
body.user-portal-active #app.wrap.main{
 width:100%!important;max-width:560px!important;min-height:calc(100dvh - 122px);
 margin:0 auto!important;padding:0 12px 18px!important;
 background:transparent!important;
}
body.user-portal-active .biner-koin-page{
 width:100%;max-width:536px;padding:7px 0 calc(88px + env(safe-area-inset-bottom));
 gap:12px;color:#e8f4f7;
}
body.user-portal-active .biner-koin-heading h1,
body.user-portal-active .biner-koin-welcome h1{color:#e8f4f7}
body.user-portal-active .biner-koin-section,
body.user-portal-active .biner-koin-panel{
 padding:14px;border:1px solid rgba(61,143,163,.25);border-radius:13px;
 background:linear-gradient(145deg,#062737,#041d2a);box-shadow:0 8px 22px rgba(0,0,0,.16);
}
body.user-portal-active .biner-koin-disclosure{
 padding:9px 11px;border:1px solid rgba(0,198,216,.22);border-radius:10px;
 background:rgba(0,198,216,.045);color:#a9c4cc;
}
body.user-portal-active .biner-koin-disclosure strong{color:#00d2e2;font-size:9px}
body.user-portal-active .biner-koin-disclosure p{font-size:10px}
body.user-portal-active .biner-koin-primary-action,
body.user-portal-active .biner-koin-preview-button,
body.user-portal-active .biner-koin-modal-footer button{
 background:#00c7d8;color:#00212a;border-color:#00c7d8;
}
body.user-portal-active .biner-koin-empty{
 border-color:rgba(70,149,167,.3);background:#041e2b;
}
body.user-portal-active .biner-koin-empty-icon{
 border-color:rgba(0,198,216,.3);background:rgba(0,198,216,.08);color:#00d2e2;
}
body.user-portal-active #bottom.bottom{
 display:flex;position:fixed;right:0;bottom:0;left:0;z-index:1000;
 align-items:stretch;justify-content:center;width:100%;
 padding:5px 8px calc(5px + env(safe-area-inset-bottom));
 border-top:1px solid rgba(0,202,221,.25);background:rgba(3,23,36,.97);
 box-shadow:0 -8px 24px rgba(0,0,0,.22);backdrop-filter:blur(18px);
}
body.user-portal-active #bottom .bottomin{
 display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;
 width:100%;max-width:540px;margin:0 auto;
}
body.user-portal-active #bottom .navbtn{
 display:flex;flex-direction:column;align-items:center;justify-content:center;
 gap:3px;min-width:0;min-height:47px;width:100%;padding:5px 2px!important;
 border:1px solid transparent;border-radius:9px;background:transparent!important;
 color:#7795a3!important;font-size:9px;font-weight:700;line-height:1.1;
 box-shadow:none!important;
}
body.user-portal-active #bottom .navbtn svg{width:17px;height:17px;flex:0 0 auto}
body.user-portal-active #bottom .navbtn span{font-size:9px}
body.user-portal-active #bottom .navbtn.active{
 border-color:rgba(0,201,219,.16);background:#064452!important;color:#05d3e1!important;
}
body.user-portal-active .biner-home-header{
 display:flex;align-items:center;justify-content:space-between;gap:12px;
 min-height:49px;padding:1px 2px 7px;
}
body.user-portal-active .biner-home-header small{
 display:block;color:#00cbdc;font-size:9px;font-weight:850;letter-spacing:.13em;
}
body.user-portal-active .biner-home-header h1{
 margin:4px 0 0;color:#f0f7fa;font-size:18px;font-weight:850;line-height:1.2;
}
body.user-portal-active .biner-home-active{
 flex:0 0 auto;padding:5px 9px;border:1px solid rgba(0,214,160,.32);
 border-radius:999px;background:rgba(0,214,160,.08);color:#00d6a0;
 font-size:8px;font-weight:900;letter-spacing:.09em;
}
body.user-portal-active .biner-home-card{
 min-width:0;padding:13px;border:1px solid rgba(54,144,164,.28);
 border-radius:13px;background:linear-gradient(145deg,#062838,#041e2b);
 box-shadow:0 9px 22px rgba(0,0,0,.17);
}
body.user-portal-active .biner-home-card-title{
 display:flex;align-items:center;justify-content:space-between;color:#00d2e2;
 font-size:9px;font-weight:850;letter-spacing:.1em;
}
body.user-portal-active .biner-home-card-title small{
 display:grid;place-items:center;width:18px;height:18px;border:1px solid rgba(0,202,220,.3);
 border-radius:50%;color:#91b8c2;font-size:10px;
}
body.user-portal-active .biner-home-total{
 display:block;margin:7px 0 12px;color:#f0f7fa;font-size:31px;line-height:1.08;
 letter-spacing:-.035em;font-variant-numeric:tabular-nums;
}
body.user-portal-active .biner-home-total span{font-size:12px;color:#a6c1cb;letter-spacing:0}
body.user-portal-active .biner-home-balance{
 border-color:rgba(0,199,216,.38);
 background:radial-gradient(ellipse at 95% 5%,rgba(0,194,215,.12),transparent 44%),linear-gradient(135deg,#063346,#041f2d 75%);
}
body.user-portal-active .biner-home-balance-split,
body.user-portal-active .biner-home-today-stats{
 display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;
 padding-top:10px;border-top:1px solid rgba(110,160,173,.18);
}
body.user-portal-active .biner-home-balance-split small,
body.user-portal-active .biner-home-today-stats small{
 display:block;color:#8baab5;font-size:9px;
}
body.user-portal-active .biner-home-balance-split b,
body.user-portal-active .biner-home-today-stats b{
 display:block;margin-top:3px;color:#f0f7fa;font-size:13px;font-variant-numeric:tabular-nums;
}
body.user-portal-active .biner-home-balance>p{
 margin:8px 0 0;color:#7797a3;font-size:9px;
}
body.user-portal-active .biner-home-section-title{
 display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px;
}
body.user-portal-active .biner-home-section-title h2{
 margin:0;color:#e8f4f7;font-size:13px;font-weight:850;
}
body.user-portal-active .biner-home-section-title>strong{
 color:#9cb9c8;font-size:15px;font-variant-numeric:tabular-nums;
}
body.user-portal-active .biner-home-section-title>strong.biner-home-positive{color:#18d6a0}
body.user-portal-active .biner-home-section-title>strong.biner-home-negative{color:#ff6074}
body.user-portal-active .biner-home-section-title>strong.biner-home-neutral{color:#9cb9c8}
body.user-portal-active .biner-home-section-title button{
 padding:0;border:0;background:transparent;color:#00cfdf;font-size:9px;font-weight:800;
}
body.user-portal-active .biner-home-chart{
 min-height:84px;display:flex;flex-direction:column;justify-content:center;gap:4px;
}
body.user-portal-active .biner-home-chart svg{display:block;width:100%;height:58px}
body.user-portal-active .biner-home-chart small{
 color:#7797a3;font-size:8px;text-align:right;
}
body.user-portal-active .biner-home-today-stats{grid-template-columns:repeat(3,minmax(0,1fr));margin-top:7px}
body.user-portal-active .biner-home-today-stats b{font-size:12px}
body.user-portal-active .biner-home-quote-list{display:grid;gap:0}
body.user-portal-active .biner-home-quote-row{
 display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;
 min-height:42px;padding:7px 1px;border:0;border-bottom:1px solid rgba(99,150,164,.15);
 border-radius:0;background:transparent;color:#e5f1f4;text-align:left;
}
body.user-portal-active .biner-home-quote-row:last-child{border-bottom:0}
body.user-portal-active .biner-home-quote-row span{display:flex;flex-direction:column;gap:3px;min-width:0}
body.user-portal-active .biner-home-quote-row b{color:#e5f1f4;font-size:10px}
body.user-portal-active .biner-home-quote-row small{color:#7997a3;font-size:8px}
body.user-portal-active .biner-home-quote-row strong{color:#dce9ed;font-size:10px;font-variant-numeric:tabular-nums}
body.user-portal-active .biner-home-quote-row em{color:#7997a3;font-size:8px;font-style:normal}
body.user-portal-active .biner-home-data-note{margin:7px 0 0;color:#7997a3;font-size:8px}
body.user-portal-active .biner-home-disclosure{margin-top:-2px}
body.user-portal-active .biner-home-disclosure .biner-koin-disclosure{padding:8px 10px}
body.user-portal-active .nx-global-menu-panel{
 background:#041d2b!important;border:1px solid rgba(0,202,220,.24)!important;
 color:#e7f2f5!important;
}
@media(max-width:380px){
 body.user-portal-active #app.wrap.main{padding-left:10px!important;padding-right:10px!important}
 body.user-portal-active .biner-home-total{font-size:28px}
 body.user-portal-active .biner-home-card{padding:11px}
}
@media(min-width:761px){
 body.user-portal-active #app.wrap.main{padding-top:10px!important}
 body.user-portal-active .biner-koin-page{padding-top:10px}
}

/* BINER v1.1 Arena mockup — phase 2 */
body.user-portal-active .biner-arena-v11-assets,
body.user-portal-active .biner-arena-v11-trading{gap:12px}
body.user-portal-active .biner-arena-v11-title{padding:3px 1px 1px}
body.user-portal-active .biner-arena-v11-title h1{margin:0;color:#eaf4f8;font-size:20px;font-weight:850}
body.user-portal-active .biner-arena-v11-title p{margin:5px 0 0;color:#8ca9b6;font-size:10px}
body.user-portal-active .biner-arena-v11-search{display:flex;align-items:center;gap:9px;min-height:45px;padding:0 12px;border:1px solid #087b92;border-radius:13px;background:#062333;color:#00ccdd}
body.user-portal-active .biner-arena-v11-search span{font-size:25px;line-height:1}
body.user-portal-active .biner-arena-v11-search input{width:100%;min-width:0;border:0;outline:0;background:transparent;color:#eaf4f8;font-size:13px}
body.user-portal-active .biner-arena-v11-search input::placeholder{color:#8ba8b6}
body.user-portal-active .biner-arena-v11-symbol-list{display:grid;gap:0}
body.user-portal-active .biner-arena-v11-symbol{display:grid;grid-template-columns:38px minmax(0,1fr) minmax(105px,auto) 12px;align-items:center;gap:8px;min-height:63px;padding:8px 4px;border:0;border-bottom:1px solid rgba(28,111,135,.52);border-radius:0;background:transparent;color:#e8f4f7;text-align:left}
body.user-portal-active .biner-arena-v11-symbol-mark{display:grid;place-items:center;width:31px;height:31px;border:2px solid #00bcd0;border-radius:50%;color:#e8f4f7;font-size:9px}
body.user-portal-active .biner-arena-v11-symbol-name{display:grid;gap:3px;min-width:0}
body.user-portal-active .biner-arena-v11-symbol-name b{overflow-wrap:anywhere;color:#e8f4f7;font-size:13px;font-weight:850}
body.user-portal-active .biner-arena-v11-symbol-name small{color:#91aeba;font-size:9px}
body.user-portal-active .biner-arena-v11-symbol-quote{display:grid;gap:4px;text-align:right}
body.user-portal-active .biner-arena-v11-symbol-quote em{color:#82a2b1;font-size:10px;font-style:normal;font-weight:800}
body.user-portal-active .biner-arena-v11-symbol-quote small{color:#708f9e;font-size:8px}
body.user-portal-active .biner-arena-v11-chevron{color:#e8f4f7;font-size:19px;text-align:right}
body.user-portal-active .biner-arena-v11-data-note,
body.user-portal-active .biner-arena-v11-disclosure{margin:1px 0 0;padding:9px 10px;border:1px solid rgba(0,195,214,.18);border-radius:9px;background:rgba(0,195,214,.04);color:#86a4b1;font-size:9px;line-height:1.45}
body.user-portal-active .biner-arena-v11-market-head{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;padding:2px 1px}
body.user-portal-active .biner-arena-v11-market-head h1{margin:0;color:#edf6fa;font-size:18px;font-weight:850}
body.user-portal-active .biner-arena-v11-market-head small{display:block;margin-top:2px;color:#84a4b2;font-size:9px}
body.user-portal-active .biner-arena-v11-market-head strong{display:block;margin-top:4px;color:#2499ff;font-size:25px;line-height:1.1}
body.user-portal-active .biner-arena-v11-market-ask{text-align:right}
body.user-portal-active .biner-arena-v11-market-ask b{display:block;color:#ff5363;font-size:11px}
body.user-portal-active .biner-arena-v11-market-ask strong{font-size:24px}
body.user-portal-active .biner-arena-v11-chart{position:relative;display:grid;place-items:center;min-height:228px;overflow:hidden;border:1px solid #12637b;border-radius:12px;background:#031b29}
body.user-portal-active .biner-arena-v11-chart-grid{position:absolute;inset:7px;background-image:linear-gradient(to right,rgba(37,107,132,.24) 1px,transparent 1px),linear-gradient(to bottom,rgba(37,107,132,.24) 1px,transparent 1px);background-size:14.285% 25%}
body.user-portal-active .biner-arena-v11-chart p{position:relative;max-width:78%;padding:8px 10px;border:1px solid rgba(0,195,214,.18);border-radius:8px;background:rgba(3,27,41,.8);color:#80a1ae;font-size:9px;text-align:center}
body.user-portal-active .biner-arena-v11-duration{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
body.user-portal-active .biner-arena-v11-duration button{min-width:0;min-height:34px;padding:3px 2px;border:1px solid #09647b;border-radius:999px;background:#073044;color:#d5e9ef;font-size:10px;font-weight:850}
body.user-portal-active .biner-arena-v11-duration button.is-active{border-color:#00c7d8;background:#00bfd0;color:#00232a}
body.user-portal-active .biner-arena-v11-wager{display:grid;grid-template-columns:25% 75%;gap:0;min-height:75px;padding:8px;border:1px solid #00bcd0;border-radius:12px;background:#062737}
body.user-portal-active .biner-arena-v11-balance{display:flex;flex-direction:column;justify-content:center;gap:3px;padding:2px 8px 2px 2px;border-right:1px solid #087e94}
body.user-portal-active .biner-arena-v11-balance small{color:#93acb8;font-size:10px;font-weight:800}
body.user-portal-active .biner-arena-v11-balance strong{color:#e8f4f7;font-size:17px;font-weight:850}
body.user-portal-active .biner-arena-v11-balance em{color:#6f909f;font-size:7px;font-style:normal}
body.user-portal-active .biner-arena-v11-amount{display:grid;grid-template-columns:34px minmax(0,1fr) 34px;align-items:center;margin-left:8px;border:1px solid #13718a;border-radius:10px;background:#062333}
body.user-portal-active .biner-arena-v11-amount button{height:100%;padding:0;border:0;background:transparent;color:#f1f7fa;font-size:25px;font-weight:850}
body.user-portal-active .biner-arena-v11-amount input{width:100%;min-width:0;padding:8px 2px;border:0;outline:0;background:transparent;color:#f1f7fa;text-align:center;font-size:17px;font-weight:850}
body.user-portal-active .biner-arena-v11-amount input::placeholder{color:#7998a5;font-size:10px}
body.user-portal-active .biner-arena-v11-direction-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
body.user-portal-active .biner-arena-v11-direction-grid button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:100px;padding:9px 5px;border:1px solid #269cff;border-radius:14px;background:#168cf4;color:#fff}
body.user-portal-active .biner-arena-v11-direction-grid button+button{border-color:#e63c50;background:#c91e32}
body.user-portal-active .biner-arena-v11-direction-grid b{font-size:19px;font-weight:900}
body.user-portal-active .biner-arena-v11-direction-grid strong{font-size:21px}
body.user-portal-active .biner-arena-v11-direction-grid small{color:rgba(255,255,255,.78);font-size:8px}
body.user-portal-active .biner-arena-v11-trading-actions{display:flex;flex-wrap:wrap;gap:7px}
body.user-portal-active .biner-arena-v11-trading-actions button{min-height:32px;padding:5px 9px;border:1px solid rgba(0,195,214,.24);border-radius:8px;background:#062b3a;color:#9bc4cf;font-size:9px}
body.user-portal-active .biner-arena-v11-confirm-direction{margin:10px auto;padding:11px;border:1px solid rgba(0,194,214,.35);border-radius:10px;color:#00d4df;font-size:16px;font-weight:900;text-align:center}
body.user-portal-active .biner-arena-v11-confirm-direction.is-down{border-color:rgba(240,75,98,.4);color:#fa5265}
body.user-portal-active .biner-arena-v11-confirm .biner-koin-confirm-disabled{opacity:.48;cursor:not-allowed}
@media(max-width:380px){
 body.user-portal-active .biner-arena-v11-symbol{grid-template-columns:31px minmax(0,1fr) minmax(88px,auto) 10px;gap:6px}
 body.user-portal-active .biner-arena-v11-symbol-name b{font-size:11px}
 body.user-portal-active .biner-arena-v11-symbol-quote small{font-size:7px}
 body.user-portal-active .biner-arena-v11-wager{padding:6px}
 body.user-portal-active .biner-arena-v11-balance{padding-right:5px}
 body.user-portal-active .biner-arena-v11-balance strong{font-size:14px}
 body.user-portal-active .biner-arena-v11-amount{grid-template-columns:28px minmax(0,1fr) 28px;margin-left:6px}
 body.user-portal-active .biner-arena-v11-amount input{font-size:14px}
 body.user-portal-active .biner-arena-v11-direction-grid b{font-size:15px}
}


/* BINER Member Market Watch — 12-symbol final catalog */
body.user-portal-active .biner-member-market-filters{display:flex;gap:6px;overflow-x:auto;padding:2px 0 4px;scrollbar-width:none}
body.user-portal-active .biner-member-market-filters button{flex:0 0 auto;min-height:30px;padding:5px 12px;border:1px solid rgba(0,195,214,.22);border-radius:999px;background:#062a3a;color:#8eabb7;font-size:9px;font-weight:800}
body.user-portal-active .biner-member-market-filters button.is-active{border-color:#00bed1;background:#00b9ca;color:#00242b}
body.user-portal-active .biner-member-market-row{display:flex;align-items:stretch;gap:6px;min-width:0}
body.user-portal-active .biner-member-market-row .biner-arena-v11-symbol{flex:1;min-width:0}
body.user-portal-active .biner-member-market-favorite{flex:0 0 38px;align-self:center;min-height:38px;border:1px solid rgba(0,195,214,.22);border-radius:10px;background:#062a3a;color:#00cbdc;font-size:18px;font-weight:850}
body.user-portal-active .biner-member-market-favorite[aria-pressed="true"]{border-color:#b8a05a;background:rgba(184,160,90,.12);color:#e6ca76}
body.user-portal-active .biner-member-market-row[hidden]{display:none!important}
body.user-portal-active .biner-all-symbols-table{display:grid;gap:0}
body.user-portal-active .biner-all-symbols-empty{margin:8px 0;padding:15px;color:#8ca9b6;font-size:10px}
body.user-portal-active .biner-arena-v11-symbol-quote em{color:#d6b474}
body.user-portal-active .biner-arena-v11-symbol-quote small{max-width:116px}
@media(max-width:380px){
 body.user-portal-active .biner-member-market-favorite{flex-basis:34px;min-height:34px}
}

/* BINER v1.1 Log mockup — phase 3 */
body.user-portal-active .biner-log-v11{gap:11px}
body.user-portal-active .biner-log-v11-heading{padding:2px 1px}
body.user-portal-active .biner-log-v11-heading small{color:#00cbdc;font-size:8px;font-weight:850;letter-spacing:.12em}
body.user-portal-active .biner-log-v11-heading h1{margin:4px 0 0;color:#eef6f9;font-size:20px;font-weight:850}
body.user-portal-active .biner-log-v11-date{display:grid;grid-template-columns:1fr 1fr;gap:8px}
body.user-portal-active .biner-log-v11-date label{display:grid;gap:5px;color:#89a8b5;font-size:9px;font-weight:800}
body.user-portal-active .biner-log-v11-date input{width:100%;min-width:0;min-height:39px;padding:7px;border:1px solid #11667c;border-radius:9px;background:#062536;color:#e7f4f7;font-size:10px}
body.user-portal-active .biner-log-v11-summary{display:grid;grid-template-columns:1fr 1fr;gap:8px}
body.user-portal-active .biner-log-v11-summary article{display:grid;gap:5px;min-width:0;padding:12px;border:1px solid rgba(0,196,215,.25);border-radius:11px;background:#062a3a}
body.user-portal-active .biner-log-v11-summary small{color:#90acb7;font-size:9px}
body.user-portal-active .biner-log-v11-summary strong{color:#f0f7fa;font-size:20px;font-weight:900;font-variant-numeric:tabular-nums}
body.user-portal-active .biner-log-v11-summary em{color:#718f9c;font-size:7px;font-style:normal}
body.user-portal-active .biner-log-v11-tabs{display:grid;grid-template-columns:1fr 1fr;gap:5px;padding:4px;border:1px solid rgba(0,195,214,.22);border-radius:10px;background:#041f2d}
body.user-portal-active .biner-log-v11-tabs button{min-height:33px;border:1px solid transparent;border-radius:8px;background:transparent;color:#88a7b4;font-size:10px;font-weight:850}
body.user-portal-active .biner-log-v11-tabs button.is-active{border-color:rgba(0,201,219,.2);background:#075061;color:#05d1df}
body.user-portal-active .biner-log-v11-filters{display:flex;gap:7px;overflow-x:auto}
body.user-portal-active .biner-log-v11-filters button{min-height:29px;padding:5px 13px;border:1px solid rgba(0,195,214,.2);border-radius:999px;background:#062a3a;color:#8eabb7;font-size:9px;font-weight:800}
body.user-portal-active .biner-log-v11-filters button.is-active{border-color:#00bed1;background:#00b9ca;color:#00242b}
body.user-portal-active .biner-log-v11-empty{display:grid;justify-items:center;gap:7px;min-height:170px;align-content:center;padding:17px;border:1px solid rgba(45,125,145,.3);border-radius:12px;background:linear-gradient(145deg,#052636,#041d2a);text-align:center}
body.user-portal-active .biner-log-v11-empty>span{display:grid;place-items:center;width:35px;height:35px;border:1px solid rgba(0,197,215,.3);border-radius:50%;color:#00ccdd;font-size:17px}
body.user-portal-active .biner-log-v11-empty b{color:#e9f4f7;font-size:12px}
body.user-portal-active .biner-log-v11-empty p{max-width:290px;margin:0;color:#88a6b2;font-size:9px;line-height:1.5}
body.user-portal-active .biner-log-v11-empty button{min-height:31px;margin-top:3px;padding:5px 10px;border:1px solid rgba(0,197,215,.26);border-radius:8px;background:#073b4b;color:#9bdce4;font-size:9px;font-weight:800}
body.user-portal-active .biner-log-v11-note{margin:0;padding:8px 10px;border:1px solid rgba(0,196,215,.16);border-radius:8px;background:rgba(0,196,215,.035);color:#7999a6;font-size:8px;line-height:1.5}
body.user-portal-active .biner-log-v11-detail{gap:12px}
body.user-portal-active .biner-log-v11-detail-card{padding:13px;border:1px solid rgba(0,195,214,.28);border-radius:12px;background:linear-gradient(145deg,#062737,#041d2a)}
body.user-portal-active .biner-log-v11-detail-title{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:10px;border-bottom:1px solid rgba(65,142,162,.25)}
body.user-portal-active .biner-log-v11-detail-title b{color:#e8f4f7;font-size:13px}
body.user-portal-active .biner-log-v11-detail-title span{padding:4px 7px;border:1px solid rgba(0,196,215,.22);border-radius:999px;color:#00cbdc;font-size:7px;font-weight:850}
body.user-portal-active .biner-log-v11-detail-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 1px;border-bottom:1px solid rgba(65,142,162,.14)}
body.user-portal-active .biner-log-v11-detail-row:last-of-type{border-bottom:0}
body.user-portal-active .biner-log-v11-detail-row span{color:#8ca8b4;font-size:9px}
body.user-portal-active .biner-log-v11-detail-row b{color:#eaf4f7;font-size:10px;font-variant-numeric:tabular-nums;text-align:right}
body.user-portal-active .biner-log-v11-topup-status{margin-top:8px;padding:8px;border:1px solid rgba(246,168,82,.22);border-radius:8px;background:rgba(246,168,82,.05);color:#e6b979;font-size:9px}

/* BINER v1.1 Profile, Settings and Drawer — phase 4 */
body.user-portal-active .biner-profile-v11{gap:12px}
body.user-portal-active .biner-profile-v11-sub{gap:12px}
body.user-portal-active .biner-profile-v11-identity{display:flex;align-items:center;gap:13px;padding:15px;border:1px solid rgba(0,198,216,.32);border-radius:13px;background:radial-gradient(ellipse at 100% 0,rgba(0,198,216,.11),transparent 52%),linear-gradient(145deg,#062b3b,#041d2a)}
body.user-portal-active .biner-profile-v11-avatar{display:grid;place-items:center;flex:0 0 48px;width:48px;height:48px;border:1px solid rgba(0,202,220,.46);border-radius:50%;background:#073747;color:#00d2e2;font-size:25px}
body.user-portal-active .biner-profile-v11-person{display:grid;gap:4px;min-width:0}
body.user-portal-active .biner-profile-v11-person>small{color:#00cbdc;font-size:8px;font-weight:850;letter-spacing:.11em}
body.user-portal-active .biner-profile-v11-person h2{margin:0;color:#edf7fa;font-size:17px;font-weight:850;overflow-wrap:anywhere}
body.user-portal-active .biner-profile-v11-person p{margin:0;color:#91aebb;font-size:10px}
body.user-portal-active .biner-profile-v11-status{justify-self:start;padding:4px 8px;border:1px solid rgba(147,173,187,.22);border-radius:999px;color:#9cb5c0;font-size:8px;font-weight:850}
body.user-portal-active .biner-profile-v11-status.is-active{border-color:rgba(0,213,160,.35);background:rgba(0,213,160,.07);color:#00d6a0}
body.user-portal-active .biner-profile-v11-section{overflow:hidden;border:1px solid rgba(58,139,159,.26);border-radius:12px;background:linear-gradient(145deg,#062838,#041d2a)}
body.user-portal-active .biner-profile-v11-section>header{display:grid;gap:4px;padding:12px 13px;border-bottom:1px solid rgba(67,145,164,.18)}
body.user-portal-active .biner-profile-v11-section>header b{color:#00cbdc;font-size:9px;font-weight:900;letter-spacing:.1em}
body.user-portal-active .biner-profile-v11-section>header small{color:#7999a6;font-size:8px}
body.user-portal-active .biner-profile-v11-menu{display:grid;padding:2px 12px}
body.user-portal-active .biner-profile-v11-menu button{display:flex;align-items:center;gap:10px;width:100%;min-height:57px;padding:8px 1px;border:0;border-bottom:1px solid rgba(81,143,159,.15);border-radius:0;background:transparent;color:#e7f3f6;text-align:left}
body.user-portal-active .biner-profile-v11-menu button:last-child{border-bottom:0}
body.user-portal-active .biner-profile-v11-menu-icon{display:grid;place-items:center;flex:0 0 31px;width:31px;height:31px;border:1px solid rgba(0,194,215,.25);border-radius:9px;background:rgba(0,194,215,.07);color:#00ccdc;font-size:15px}
body.user-portal-active .biner-profile-v11-menu button>span:nth-child(2){display:grid;flex:1;gap:3px;min-width:0}
body.user-portal-active .biner-profile-v11-menu button b{color:#e8f4f7;font-size:10px;font-weight:850}
body.user-portal-active .biner-profile-v11-menu button small{color:#829eaa;font-size:8px}
body.user-portal-active .biner-profile-v11-menu button>i{color:#00cbdc;font-size:19px;font-style:normal}
body.user-portal-active .biner-profile-v11-menu button[disabled]{opacity:.5}
body.user-portal-active .biner-profile-v11-logout{min-height:40px;width:100%;border:1px solid rgba(245,72,92,.38);border-radius:9px;background:rgba(245,72,92,.06);color:#ff6978;font-size:10px;font-weight:850}
body.user-portal-active .biner-profile-v11-form-card{padding:14px;border:1px solid rgba(0,194,215,.25);border-radius:12px;background:linear-gradient(145deg,#062838,#041d2a)}
body.user-portal-active .biner-profile-v11-form-head{display:grid;gap:4px;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid rgba(70,144,162,.18)}
body.user-portal-active .biner-profile-v11-form-head b{color:#eaf4f7;font-size:13px}
body.user-portal-active .biner-profile-v11-form-head small{color:#809eaa;font-size:8px}
body.user-portal-active .biner-profile-v11-readonly{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 1px;border-bottom:1px solid rgba(72,143,160,.13)}
body.user-portal-active .biner-profile-v11-readonly span{color:#87a3af;font-size:9px}
body.user-portal-active .biner-profile-v11-readonly b{max-width:65%;overflow-wrap:anywhere;color:#dcebf0;font-size:9px;text-align:right}
body.user-portal-active .biner-profile-v11-form{display:grid;gap:7px;margin-top:12px}
body.user-portal-active .biner-profile-v11-form label{color:#8eabb7;font-size:9px;font-weight:800}
body.user-portal-active .biner-profile-v11-form input{width:100%;min-height:40px;padding:9px 10px;border:1px solid #155e73;border-radius:8px;background:#041e2a;color:#eaf4f7;font-size:11px}
body.user-portal-active .biner-profile-v11-form input:focus{outline:1px solid #00bfd2;border-color:#00bfd2}
body.user-portal-active .biner-profile-v11-form button{min-height:39px;margin-top:6px;border:1px solid #00bfd0;border-radius:9px;background:#00c4d4;color:#00232b;font-size:10px;font-weight:900}
body.user-portal-active .biner-profile-v11-form p{margin:2px 0;color:#829eaa;font-size:8px}
body.user-portal-active .biner-profile-v11-note{margin:0;padding:9px 10px;border:1px solid rgba(0,196,215,.16);border-radius:8px;background:rgba(0,196,215,.035);color:#83a2ae;font-size:8px;line-height:1.5}
body.user-portal-active .biner-profile-v11-verify-card{display:grid;justify-items:center;gap:8px;padding:20px 15px;border:1px solid rgba(0,196,215,.25);border-radius:12px;background:linear-gradient(145deg,#062838,#041d2a);text-align:center}
body.user-portal-active .biner-profile-v11-verify-icon{display:grid;place-items:center;width:49px;height:49px;border:1px solid rgba(0,196,215,.3);border-radius:50%;background:rgba(0,196,215,.06);color:#00cbdc;font-size:24px}
body.user-portal-active .biner-profile-v11-verify-card small{color:#84a3b0;font-size:8px;font-weight:850;letter-spacing:.1em}
body.user-portal-active .biner-profile-v11-verify-card strong{color:#e6c17c;font-size:14px;letter-spacing:.06em}
body.user-portal-active .biner-profile-v11-verify-card strong.is-verified{color:#00d6a0}
body.user-portal-active .biner-profile-v11-verify-card p{max-width:300px;margin:0;color:#89a6b1;font-size:9px;line-height:1.55}
body.user-portal-active .biner-profile-v11-verify-card button{min-height:35px;padding:6px 10px;border:1px solid rgba(0,196,215,.18);border-radius:8px;background:#092e3c;color:#7798a6;font-size:9px}
body.user-portal-active .biner-profile-v11-setting{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 13px;border-bottom:1px solid rgba(72,143,160,.14)}
body.user-portal-active .biner-profile-v11-setting:last-child{border-bottom:0}
body.user-portal-active .biner-profile-v11-setting span{display:grid;gap:3px}
body.user-portal-active .biner-profile-v11-setting b{color:#eaf4f7;font-size:10px}
body.user-portal-active .biner-profile-v11-setting small{color:#819eaa;font-size:8px}
body.user-portal-active .biner-profile-v11-setting strong{color:#00cbdc;font-size:8px;letter-spacing:.08em}
body.user-portal-active .nx-user-navigation-drawer{gap:9px;padding-top:55px}
body.user-portal-active .nx-user-navigation-drawer .nx-global-menu-title{border-bottom-color:rgba(0,202,220,.2)}
body.user-portal-active .nx-user-navigation-drawer .nx-global-menu-title b{color:#00cbdc}
body.user-portal-active .nx-user-navigation-drawer .nx-global-menu-title small{color:#8da8b4}
body.user-portal-active .nx-user-navigation-drawer .nx-global-menu-close{border-color:rgba(0,202,220,.28)!important;background:#062b3b!important;color:#00cbdc!important}
body.user-portal-active .nx-user-navigation-links{gap:5px}
body.user-portal-active .nx-user-navigation-links button{min-height:43px!important;padding:7px 10px!important;border:1px solid rgba(0,202,220,.15)!important;border-radius:9px!important;background:#062535!important;color:#e7f3f6!important}
body.user-portal-active .nx-user-navigation-links button>span{flex-basis:23px;width:23px;color:#00cbdc;font-size:16px}
body.user-portal-active .nx-user-navigation-links button>b{font-size:10px}
body.user-portal-active .nx-user-navigation-links button>i{color:#00d3a0;font-size:8px}
body.user-portal-active .nx-user-navigation-links button[aria-current="page"]{border-color:rgba(0,202,220,.42)!important;background:#075060!important}
body.user-portal-active .nx-user-drawer-footer{border-top-color:rgba(0,202,220,.16);color:#668b98}
body.user-portal-active #global-notifications-root .nx-notifications-panel,
body.user-portal-active .nx-notifications-panel{border:1px solid rgba(0,196,215,.23);border-radius:11px;background:#062635;color:#e8f4f7;box-shadow:none}
body.user-portal-active .nx-notifications-head{border-bottom-color:rgba(0,196,215,.16)}
body.user-portal-active .nx-notifications-head b{color:#e8f4f7;font-size:10px}
body.user-portal-active .nx-notifications-head button{color:#00cbdc;font-size:8px}
body.user-portal-active .nx-notification-item{border-bottom-color:rgba(81,143,160,.14);background:transparent;color:#e7f3f6}
body.user-portal-active .nx-notification-item strong{color:#eaf4f7;font-size:10px}
body.user-portal-active .nx-notification-item small{color:#7f9da9;font-size:8px}
body.user-portal-active .nx-notification-item p{color:#9ab2bc;font-size:9px}
body.user-portal-active .nx-notifications-empty{color:#819eaa;font-size:9px}
body.user-portal-active .biner-koin-faq details{border-bottom-color:rgba(80,142,159,.18)}
body.user-portal-active .biner-koin-faq summary{color:#e8f4f7;font-size:10px}
body.user-portal-active .biner-koin-faq details p{color:#8ea9b5;font-size:9px;line-height:1.5}

/* BINER v1.1 All Symbols and Win/Loss result screens — phase 5 */
body.user-portal-active .biner-arena-v11-title{display:flex;align-items:center;justify-content:space-between;gap:8px}
body.user-portal-active .biner-arena-v11-all-symbols{flex:0 0 auto;min-height:29px;padding:5px 8px;border:1px solid rgba(0,195,214,.28);border-radius:8px;background:#062d3c;color:#00cbdc;font-size:8px;font-weight:850}
body.user-portal-active .biner-all-symbols-page{gap:12px}
body.user-portal-active .biner-all-symbols-table{padding:9px!important;overflow-x:auto}
body.user-portal-active .biner-all-symbols-head,
body.user-portal-active .biner-all-symbols-row{display:grid;grid-template-columns:minmax(125px,1.45fr) minmax(84px,.8fr) minmax(82px,.85fr) minmax(82px,.85fr);align-items:center;gap:7px;min-width:390px}
body.user-portal-active .biner-all-symbols-head{min-height:34px;padding:2px 4px 8px;color:#8daab6;font-size:9px;font-weight:850}
body.user-portal-active .biner-all-symbols-row{width:100%;min-height:62px;padding:8px 4px;border:0;border-bottom:1px solid rgba(46,123,145,.38);border-radius:0;background:transparent;color:#168ff5;text-align:right;font-variant-numeric:tabular-nums}
body.user-portal-active .biner-all-symbols-row:last-of-type{border-bottom:0}
body.user-portal-active .biner-all-symbols-row b{color:#eaf4f7;font-size:11px;text-align:left}
body.user-portal-active .biner-all-symbols-change{color:#8aa6b2;font-size:10px;font-weight:850}
body.user-portal-active .biner-all-symbols-empty{min-width:390px;margin:0;padding:13px;color:#87a4b0;font-size:9px;text-align:center}
body.user-portal-active .biner-koin-result-backdrop{position:fixed;inset:0;z-index:1500;display:grid;place-items:center;padding:20px;background:rgba(0,8,14,.72);backdrop-filter:blur(3px)}
body.user-portal-active .biner-koin-result-card{display:flex;flex-direction:column;width:min(100%,510px);max-height:calc(100dvh - 90px);overflow-y:auto;padding:22px 23px 0;border:2px solid #00bfd0;border-radius:24px;background:#062334;box-shadow:0 18px 60px rgba(0,0,0,.48);color:#eaf4f7}
body.user-portal-active .biner-koin-result-icon{align-self:center;margin:0 0 8px;font-size:55px;font-weight:500;line-height:1}
body.user-portal-active .biner-koin-result-icon.is-win,
body.user-portal-active .biner-koin-result-card h2.is-win{color:#00d78e}
body.user-portal-active .biner-koin-result-icon.is-loss,
body.user-portal-active .biner-koin-result-card h2.is-loss{color:#ff4b60}
body.user-portal-active .biner-koin-result-card h2{margin:5px 0 20px;text-align:center;font-size:29px;font-weight:950;letter-spacing:.03em}
body.user-portal-active .biner-koin-result-rows{display:grid;gap:0}
body.user-portal-active .biner-koin-result-row{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:55px;padding:9px 1px;border-bottom:1px solid rgba(17,119,145,.55)}
body.user-portal-active .biner-koin-result-row span{color:#9bb6c2;font-size:11px}
body.user-portal-active .biner-koin-result-row b{max-width:58%;overflow-wrap:anywhere;color:#f1f7fa;font-size:12px;font-weight:850;text-align:right;font-variant-numeric:tabular-nums}
body.user-portal-active .biner-koin-result-card button{min-height:43px;margin:16px 0 -1px;padding:10px;border:0;border-radius:999px;background:#00bfd0;color:#00202a;font-size:12px;font-weight:950}

.biner-admin-koin-policy-card{margin:14px 0;padding:16px;border:1px solid rgba(0,213,232,.2);border-radius:15px;background:rgba(5,24,42,.55)}
.biner-admin-koin-policy-card h3{margin:3px 0 8px}
.biner-admin-koin-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-items:end}
.biner-admin-koin-form label{min-width:0}
.biner-admin-koin-form button{min-height:43px;border-radius:10px}
.biner-admin-koin-slider-field{grid-column:1/-1;display:grid!important;grid-template-columns:1fr auto;align-items:center;gap:5px 12px;font-size:13px!important}
.biner-admin-koin-slider-output{color:var(--blue);font-size:22px;font-weight:950;font-variant-numeric:tabular-nums}
.biner-admin-koin-slider{grid-column:1/-1;width:100%;height:28px;margin:7px 0;padding:0;border:0;background:transparent;accent-color:var(--blue);cursor:pointer}
.biner-admin-koin-slider:disabled{cursor:not-allowed;opacity:.4}
.biner-admin-koin-slider-field:has(input:disabled){opacity:.6}
.biner-admin-koin-rule{display:flex;flex-direction:column;gap:5px;margin:12px 0;padding:13px;border:1px solid rgba(32,185,129,.22);border-radius:12px;background:rgba(32,185,129,.06);font-size:12px;color:var(--muted)}
.biner-admin-koin-rule b{color:#7ee5c1;font-size:10px;letter-spacing:.12em}
.biner-admin-koin-provision-form{display:grid;grid-template-columns:minmax(100px,1fr);gap:5px;min-width:155px}
.biner-admin-koin-provision-form label{margin:4px 0}
.biner-admin-koin-provision-form input{padding:8px;font-size:11px}
.biner-admin-koin-provision-form button{padding:8px;border-radius:8px;font-size:11px}
@media(max-width:650px){.biner-admin-koin-form{grid-template-columns:1fr}.biner-admin-koin-policy-card{padding:12px}.biner-admin-koin-provision-form{min-width:140px}}

body.user-portal-active .biner-log-v11-topup-form{display:grid;gap:12px;padding:14px;border:1px solid rgba(0,195,214,.26);border-radius:13px;background:linear-gradient(145deg,#062737,#041d2a)}
body.user-portal-active .biner-log-v11-topup-form form{display:grid;gap:10px}
body.user-portal-active .biner-log-v11-topup-form label{display:grid;gap:6px;color:#b6d0d8;font-size:10px;font-weight:800}
body.user-portal-active .biner-log-v11-topup-form input{width:100%;min-height:42px;padding:9px 11px;border:1px solid rgba(0,195,214,.25);border-radius:9px;background:#031a26;color:#f0fbff;font-size:15px}
body.user-portal-active .biner-log-v11-topup-form button,body.user-portal-active .biner-log-v11-pay-link{display:inline-flex;align-items:center;justify-content:center;min-height:38px;padding:8px 13px;border:1px solid rgba(0,195,214,.3);border-radius:9px;background:#075061;color:#d7fbff;font-size:10px;font-weight:850;text-decoration:none}
body.user-portal-active .biner-log-v11-topup-estimate{display:grid;gap:3px;padding:10px;border:1px solid rgba(0,195,214,.16);border-radius:9px;background:rgba(0,195,214,.04)}
body.user-portal-active .biner-log-v11-topup-estimate span,body.user-portal-active .biner-log-v11-topup-estimate small{color:#86aab6;font-size:9px}
body.user-portal-active .biner-log-v11-topup-estimate strong{color:#f0fbff;font-size:18px}
body.user-portal-active .biner-log-v11-topup-row{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:56px;padding:10px 12px;border:1px solid rgba(0,195,214,.17);border-radius:10px;background:#052636;color:#eaf7fa;text-align:left}
body.user-portal-active .biner-log-v11-topup-row span{display:grid;gap:4px}
body.user-portal-active .biner-log-v11-topup-row small{color:#80a3af;font-size:8px}
body.user-portal-active .biner-log-v11-topup-row em{color:#00cbdc;font-size:8px;font-style:normal;font-weight:850;text-align:right}
body.user-portal-active .biner-log-v11-topup-qr{display:grid;justify-items:center;gap:8px;padding:14px;border:1px solid rgba(0,195,214,.2);border-radius:12px;background:#fff}
body.user-portal-active .biner-log-v11-topup-qr img{display:block;width:min(100%,280px);height:auto;object-fit:contain}
body.user-portal-active .biner-log-v11-topup-qr small{color:#425267;font-size:10px}

body.user-portal-active .biner-koin-round-countdown{flex-direction:column;gap:3px;min-width:82px;padding:8px 10px;border:1px solid rgba(42,220,185,.22);border-radius:12px;background:rgba(11,43,58,.56)}
body.user-portal-active .biner-koin-round-countdown b{font-size:15px;color:#67f2cf}
body.user-portal-active .biner-koin-round-countdown small{font-size:10px;color:#9bb7cc}
body.user-portal-active .biner-koin-progress-chart{display:flex;flex-direction:column;gap:10px;padding:12px 8px 8px}
body.user-portal-active .biner-koin-progress-chart-head,body.user-portal-active .biner-koin-progress-chart-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;color:#9bb7cc;font-size:11px}
body.user-portal-active .biner-koin-progress-chart-head strong{font-size:16px;color:#d9f8f0;font-variant-numeric:tabular-nums}
body.user-portal-active .biner-koin-progress-chart-head strong.is-positive{color:#67f2cf}
body.user-portal-active .biner-koin-progress-chart-head strong.is-negative{color:#ff9a9a}
body.user-portal-active .biner-koin-progress-chart svg{display:block;width:100%;height:auto;max-height:210px;overflow:visible}
body.user-portal-active .biner-koin-progress-grid{stroke:rgba(152,184,210,.16);stroke-width:1}
body.user-portal-active .biner-koin-progress-zero{stroke:rgba(152,184,210,.28);stroke-width:1;stroke-dasharray:4 5}
body.user-portal-active .biner-koin-progress-line{fill:none;stroke:#32d8b4;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
body.user-portal-active .biner-koin-progress-point{fill:#32d8b4;stroke:#d9fff5;stroke-width:2}
body.user-portal-active .biner-koin-progress-empty,body.user-portal-active .biner-profile-v11-session-empty{padding:18px 14px;border:1px dashed rgba(148,184,210,.25);border-radius:14px;color:#a9bfd0;font-size:12px;line-height:1.55;text-align:center}
body.user-portal-active .biner-profile-v11-member-id{display:block;margin-top:2px;color:#9bb5ca;font-size:10px;overflow-wrap:anywhere}
body.user-portal-active .biner-profile-v11-session-list{display:grid;gap:10px}
body.user-portal-active .biner-profile-v11-session-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px;border:1px solid rgba(148,184,210,.17);border-radius:14px;background:rgba(16,39,64,.62)}
body.user-portal-active .biner-profile-v11-session-row>div{display:grid;gap:5px;min-width:0}
body.user-portal-active .biner-profile-v11-session-row b{font-size:13px;color:#edf7ff}
body.user-portal-active .biner-profile-v11-session-row small{font-size:10px;color:#9bb5ca;overflow-wrap:anywhere}
body.user-portal-active .biner-profile-v11-session-row>strong{flex:none;color:#f5c97a;font-size:9px;letter-spacing:.07em}
body.user-portal-active .biner-profile-v11-session-row>strong.is-current{color:#67f2cf}
body.user-portal-active .biner-profile-v11-session-revoke{width:100%;margin-top:14px;padding:12px;border:1px solid rgba(255,119,119,.3);border-radius:12px;background:rgba(116,37,48,.22);color:#ffb2b2;font:inherit;font-weight:700}
body.user-portal-active .biner-profile-v11-session-revoke:disabled{opacity:.55}
@media(max-width:430px){body.user-portal-active .biner-profile-v11-session-row{align-items:flex-start}body.user-portal-active .biner-koin-round-countdown{min-width:74px;padding:7px}}

body.user-portal-active .biner-koin-active-round-list{display:grid;gap:18px}
body.user-portal-active .biner-koin-round-card{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"head head" "symbol symbol" "direction stake" "countdown countdown" "snapshot snapshot";align-items:center;gap:15px;width:100%;padding:18px 16px;border:1px solid rgba(22,174,216,.45);border-radius:18px;background:#0d223a;color:#eff7ff;text-align:left;font:inherit;cursor:pointer}
body.user-portal-active .biner-koin-round-card-head{grid-area:head;display:flex;align-items:center;justify-content:space-between;gap:12px}
body.user-portal-active .biner-koin-round-card-head b{font-size:19px;font-weight:800;overflow-wrap:anywhere}
body.user-portal-active .biner-koin-round-card-head em{flex:none;padding:7px 16px;border:1px solid #00cfe0;border-radius:999px;color:#00ddeb;font-size:11px;font-style:normal;font-weight:800}
body.user-portal-active .biner-koin-round-symbol{grid-area:symbol;color:#9db2c6;font-size:13px}
body.user-portal-active .biner-koin-round-direction{grid-area:direction;color:#21d3a2;font-size:20px;font-weight:800}
body.user-portal-active .biner-koin-round-direction.is-down{color:#ff6578}
body.user-portal-active .biner-koin-round-stake{grid-area:stake;text-align:right;font-size:17px;font-weight:800;font-variant-numeric:tabular-nums}
body.user-portal-active .biner-koin-round-countdown{grid-area:countdown;display:flex;align-items:flex-end;justify-content:space-between;gap:12px;padding-top:12px}
body.user-portal-active .biner-koin-round-countdown b{color:#00ddeb;font-size:clamp(26px,7vw,36px);font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:-.03em}
body.user-portal-active .biner-koin-round-countdown small{color:#9db2c6;font-size:11px}
body.user-portal-active .biner-koin-round-countdown em{width:100%;color:#a9bfd0;font-size:10px;font-style:normal;text-align:right}
body.user-portal-active .biner-koin-round-snapshot{grid-area:snapshot;color:#8fa9bf;font-size:10px}
body.user-portal-active .biner-koin-round-note{margin-top:18px;padding:18px;border:1px solid rgba(0,213,232,.42);border-radius:16px;background:#07344c}
body.user-portal-active .biner-koin-round-note b{color:#00ddeb;font-size:12px}
body.user-portal-active .biner-koin-round-note p{margin:12px 0 0;color:#d9e9f7;font-size:12px;line-height:1.55}
body.user-portal-active .biner-koin-stats-total,body.user-portal-active .biner-koin-stats-winrate,body.user-portal-active .biner-koin-stats-summary{padding:18px;border:1px solid rgba(22,174,216,.38);border-radius:17px;background:#0d223a}
body.user-portal-active .biner-koin-stats-total{display:grid;gap:8px;margin-top:14px}
body.user-portal-active .biner-koin-stats-total small{color:#9db2c6;font-size:12px;font-weight:800}
body.user-portal-active .biner-koin-stats-total strong{font-size:32px;color:#eff7ff;font-variant-numeric:tabular-nums}
body.user-portal-active .biner-koin-stats-total span{color:#00ddeb;font-size:12px}
body.user-portal-active .biner-koin-stats-total i{font-style:normal}
body.user-portal-active .biner-koin-stats-winrate{display:grid;gap:20px;margin-top:14px}
body.user-portal-active .biner-koin-stats-winrate>div,body.user-portal-active .biner-koin-stats-summary>div{display:flex;align-items:center;justify-content:space-between;gap:14px}
body.user-portal-active .biner-koin-stats-winrate span,body.user-portal-active .biner-koin-stats-summary span{color:#9db2c6;font-size:12px}
body.user-portal-active .biner-koin-stats-winrate b{color:#25d6a4;font-size:15px}
body.user-portal-active .biner-koin-stats-chart-panel{margin-top:18px}
body.user-portal-active .biner-koin-stats-summary{display:grid;gap:22px;margin-top:18px}
body.user-portal-active .biner-koin-stats-summary b{color:#eff7ff;font-size:15px;font-variant-numeric:tabular-nums;text-align:right}
body.user-portal-active .biner-koin-stats-summary>div:first-child b{color:#25d6a4}
body.user-portal-active .biner-koin-stats-summary p{margin:0;color:#f5a34c;font-size:11px;line-height:1.5}
@media(max-width:430px){body.user-portal-active .biner-koin-round-card{padding:15px 13px;gap:13px}body.user-portal-active .biner-koin-round-card-head b{font-size:16px}body.user-portal-active .biner-koin-round-stake{font-size:15px}}

.biner-member-top-nav{width:100%;border-top:1px solid rgba(130,164,197,.2);border-bottom:1px solid rgba(130,164,197,.2);background:#071629}
.biner-member-top-nav[hidden]{display:none}
.biner-member-top-nav-inner{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;max-width:900px;margin:0 auto;padding:16px 22px}
.biner-member-top-nav-inner button{display:flex;min-width:0;min-height:76px;flex-direction:column;align-items:center;justify-content:center;gap:7px;border:1px solid transparent;border-radius:14px;background:transparent;color:#9db2c6;font:inherit}
.biner-member-top-nav-inner button b{font-size:22px;font-weight:800;line-height:1}
.biner-member-top-nav-inner button span{font-size:11px;white-space:nowrap}
.biner-member-top-nav-inner button.is-active{border-color:#00cfe0;background:rgba(0,207,224,.12);color:#00ddeb}
@media(max-width:430px){.biner-member-top-nav-inner{gap:4px;padding:12px 8px}.biner-member-top-nav-inner button{min-height:68px;border-radius:11px}.biner-member-top-nav-inner button b{font-size:19px}.biner-member-top-nav-inner button span{font-size:10px}}

body.user-portal-active .biner-koin-round-countdown{flex-direction:row;flex-wrap:wrap;align-items:center}
body.user-portal-active .biner-koin-round-countdown small{margin-left:auto;text-align:right}
body.user-portal-active .biner-profile-v11-identity{gap:18px;padding:20px 18px;min-height:118px}
body.user-portal-active .biner-profile-v11-avatar{flex-basis:76px;width:76px;height:76px;font-size:34px}
body.user-portal-active .biner-profile-v11-person h2{font-size:20px}
body.user-portal-active .biner-profile-v11-person p{font-size:12px}
body.user-portal-active .biner-profile-v11-menu{gap:12px;padding:0}
body.user-portal-active .biner-profile-v11-menu button{min-height:72px;padding:12px 14px;border:1px solid rgba(22,174,216,.4);border-radius:13px;background:#0d223a}
body.user-portal-active .biner-profile-v11-menu button>span:first-child{display:grid;flex:1;gap:5px;min-width:0}
body.user-portal-active .biner-profile-v11-menu button b{font-size:13px}
body.user-portal-active .biner-profile-v11-menu button small{font-size:10px}
body.user-portal-active .biner-profile-v11-menu button>i{font-size:22px}
body.user-portal-active .biner-profile-v11-logout{min-height:58px;margin-top:2px;border:1px solid #f45469;border-radius:13px;background:#f45469;color:#fff;font-size:14px;font-weight:800}
body.user-portal-active .biner-profile-v11-account-card{display:grid;gap:0;padding:18px 22px;border:1px solid rgba(22,174,216,.35);border-radius:17px;background:#0d223a}
body.user-portal-active .biner-profile-v11-account-field{display:grid;gap:8px;padding:15px 0;border-bottom:1px solid rgba(130,164,197,.2)}
body.user-portal-active .biner-profile-v11-account-field:last-child{border-bottom:0}
body.user-portal-active .biner-profile-v11-account-field small{color:#9db2c6;font-size:12px}
body.user-portal-active .biner-profile-v11-account-field b{color:#eff7ff;font-size:15px;font-weight:700;overflow-wrap:anywhere}
body.user-portal-active .biner-profile-v11-back{width:100%;min-height:56px;margin-top:12px;border:1px solid #00cfe0;border-radius:13px;background:#00cfe0;color:#052238;font:inherit;font-size:15px;font-weight:800}
body.user-portal-active .biner-koin-detail-countdown{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;padding:16px 18px;border:1px solid rgba(22,174,216,.4);border-radius:16px;background:#0d223a}
body.user-portal-active .biner-koin-detail-countdown>div{display:grid;gap:6px}
body.user-portal-active .biner-koin-detail-countdown>div>small{color:#9db2c6;font-size:10px;font-weight:800}
body.user-portal-active .biner-koin-detail-countdown strong{color:#00ddeb;font-size:clamp(28px,7vw,38px);font-variant-numeric:tabular-nums}
body.user-portal-active .biner-koin-detail-countdown span{color:#9db2c6;font-size:10px}
body.user-portal-active .biner-koin-detail-countdown>small{color:#9db2c6;font-size:11px}
body.user-portal-active .biner-koin-detail-market{display:grid;gap:12px;padding:16px;border:1px solid rgba(22,174,216,.35);border-radius:16px;background:#0d223a}
body.user-portal-active .biner-koin-detail-market>div:first-child{display:grid;gap:4px}
body.user-portal-active .biner-koin-detail-market>div:first-child b{color:#eaf5fa;font-size:13px}
body.user-portal-active .biner-koin-detail-market>div:first-child small{color:#9db2c6;font-size:10px}
body.user-portal-active .biner-koin-detail-market-empty{padding:28px 12px;border:1px dashed rgba(148,184,210,.25);border-radius:12px;color:#9db2c6;font-size:11px;line-height:1.55;text-align:center}

body.user-portal-active .biner-koin-empty{display:flex;min-height:246px;gap:12px;padding:26px 18px;border:1px solid rgba(22,174,216,.55);border-radius:18px;background:#0d223a}
body.user-portal-active .biner-koin-empty-icon{width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:#00ddeb;font-size:38px;line-height:1}
body.user-portal-active .biner-koin-empty h3{font-size:19px;font-weight:700}
body.user-portal-active .biner-koin-empty p{max-width:390px;font-size:13px;line-height:1.55}
body.user-portal-active .biner-koin-empty button{width:min(320px,100%);min-height:42px;margin-top:8px;padding:9px 16px;border:1px solid #00cfe0;border-radius:999px;background:transparent;color:#00ddeb;font-size:13px;font-weight:700}
body.user-portal-active .biner-koin-empty.is-warning{border-color:#f6a24a}
body.user-portal-active .biner-koin-empty.is-warning .biner-koin-empty-icon{color:#f6a24a}
body.user-portal-active .biner-koin-empty.is-warning button{border-color:#f6a24a;color:#f6a24a}
body.user-portal-active .biner-koin-empty.is-error{border-color:#ff596d}
body.user-portal-active .biner-koin-empty.is-error .biner-koin-empty-icon{color:#ff596d}
body.user-portal-active .biner-koin-empty.is-error button{border-color:#ff596d;color:#ff596d}

</style></head>
<body>
<div id="nx-boot-splash" class="nx-boot-splash" role="status" aria-label="Memuat Biner">
 <img class="nx-boot-logo" src="/brand/biner-favicon.webp" alt="BINER" width="96" height="96">
 <svg class="nx-boot-loader" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
  <g fill="#087fc9">
   <circle cx="40" cy="8" r="7.5" opacity="1"/>
   <circle cx="62.6" cy="17.4" r="7.5" opacity=".78"/>
   <circle cx="72" cy="40" r="7.5" opacity=".58"/>
   <circle cx="62.6" cy="62.6" r="7.5" opacity=".4"/>
   <circle cx="40" cy="72" r="7.5" opacity=".3"/>
   <circle cx="17.4" cy="62.6" r="7.5" opacity=".38"/>
   <circle cx="8" cy="40" r="7.5" opacity=".55"/>
   <circle cx="17.4" cy="17.4" r="7.5" opacity=".76"/>
  </g>
 </svg>
</div>
<header class="top nx-global-header"><div class="wrap topin"><button type="button" class="nx-global-menu-toggle" data-global-menu-toggle aria-label="Buka menu navigasi" aria-expanded="false" aria-controls="global-menu-panel"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button><a class="nx-global-brand" href="/" aria-label="BINER Beranda">${BINER_BRAND_DARK_HTML}</a><div class="nx-global-actions"><span id="whoami" class="nx-global-user sr-only">Guest</span><span id="global-notification-slot" class="nx-global-notification-slot"></span><button type="button" class="nx-global-profile" data-global-profile aria-label="Buka profil atau akun"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4.2"/><path d="M3 21c.5-4.4 3.6-7 9-7s8.5 2.6 9 7z"/></svg></button></div></div><div id="global-menu-panel" class="nx-global-menu-panel" hidden></div><div id="global-notifications-root" class="nx-global-notifications-root"></div></header><nav id="member-top-nav" class="biner-member-top-nav" aria-label="Navigasi anggota" hidden></nav><main id="app" class="wrap main"><div class="empty">Memuat Biner…</div></main><nav id="bottom" class="bottom" aria-label="Navigasi utama"><div class="bottomin">
<button type="button" class="navbtn active" data-nav="home" aria-current="page"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg><span>Home</span></button>
<button type="button" class="navbtn" data-nav="arena"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20v-5M10 20V9M16 20V4M22 20V2"/></svg><span>Arena</span></button>
<button type="button" class="navbtn" data-nav="results"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h15m-4-3 4 3-4 3"/><path d="M20 17H5m4-3-4 3 4 3"/></svg><span>Log</span></button>
<button type="button" class="navbtn" data-nav="profile"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 3.5-6 8-6s7.2 2 8 6"/></svg><span>Profil</span></button>
</div></nav><div id="toast" class="toast hidden"></div>
<script>
const PUBLIC_HEADER_HTML = ${JSON.stringify(PUBLIC_HEADER_HTML)};
const PUBLIC_FOOTER_HTML = ${JSON.stringify(PUBLIC_FOOTER_HTML)};

const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const LEVERAGE_OPTIONS=Object.freeze([5,10,20,40,80,160]);
function portalFromPath(pathname,search){let path=String(pathname||'/');while(path.length>1&&path.endsWith('/'))path=path.slice(0,-1);path=path||'/';const params=new URLSearchParams(search||'');if(path==='/admin'||path==='/admin/login'||params.has('admin'))return 'admin';if(path==='/owner'||path==='/owner/login'||params.has('owner'))return 'owner';return 'user';}
const state={user:null,dipayInvoice:null,page:'home',koinArenaMode:'assets',koinSelectedDuration:'60s',koinSelectedAmount:'',koinLastResult:null,koinPolicy:null,koinAccount:null,koinRoundStats:null,koinRounds:[],koinLedger:[],koinError:'',koinSelectedRound:null,koinSelectedLedgerItem:null,koinSelectedNotification:null,koinBusy:false,koinRefreshing:false,koinRefreshTimer:null,koinRefreshInterval:0,koinCountdownTimer:null,koinSessions:[],koinSessionsLoaded:false,koinSessionsLoading:false,koinSessionsError:'',koinSessionsBusy:false,koinLogTab:'games',koinLogFilter:'all',koinLogFrom:'',koinLogTo:'',koinTopups:[],koinSelectedTopup:null,koinTopupConfig:null,koinTopupRequestId:'',koinTopupAmount:'',koinFavorites:[],koinFavoritesUserId:null,koinSymbolCategoryFilter:'ALL',koinSymbolSearch:'',memberBackStack:[],listPages:{},systemPaused:false,systemPauseReason:'',wallet:[],walletTotalIdr:null,market:[],marketLive:false,marketStale:false,marketSource:'',marketUpdatedAt:'',positions:[],transactions:[],txTab:'deposit',txSearch:'',txFilter:'all',showPhone:false,showBankAccount:false,tab:new URLSearchParams(location.search).get('auth')==='register'?'register':'login',portal:portalFromPath(location.pathname,location.search),registerStep:'phone',registerPhone:'',ownerTab:'home',ownerActivityType:'all',ownerActivityOffset:0,ownerActivitySearch:'',ownerActivityFrom:'',ownerActivityTo:'',ownerNotificationCount:null,adminPendingTransactionCount:null,adminNotificationsOpen:false,adminNotificationItems:[],adminAudioContext:null,adminSoundReady:false,mouDocuments:[],mouLoading:false,margin:'10',symbol:'PAXG',side:'LONG',tradeQuantity:'0.01',tradeMultiplier:5,tradePeriod:'1m',tradeChartType:'candles',tradeMarket:null,globalMenuOpen:false,tradeMarketError:'',tradeMarketLoading:false,tradeMarketKey:'',tradeMarketRequestId:0,tradeMarketTimer:null,tradeConfirm:null,tradeResult:null,tradeBusy:false,exchangeFrom:'IDR',exchangeAmount:'',exchangeUseAll:false,exchangeRate:null,exchangeRateSource:'',exchangeRateUpdatedAt:'',admin:{},heroIndex:0,heroTimer:null,notifications:[],notificationsUnread:0,notificationsError:'',notificationsOpen:false,busy:false,formSubmitBusy:false};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=(n,d=2)=>Number(n||0).toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});
const key=()=>crypto.randomUUID();
const idemCache=new Map();
function idemFor(id,payload){const sig=JSON.stringify(payload);const old=idemCache.get(id);if(old&&old.sig===sig)return old.key;let saved=null;try{saved=JSON.parse(sessionStorage.getItem('biner-idem:'+id)||'null')}catch{}if(saved&&saved.sig===sig&&typeof saved.key==='string'){idemCache.set(id,saved);return saved.key}const next={sig,key:key()};idemCache.set(id,next);try{sessionStorage.setItem('biner-idem:'+id,JSON.stringify(next))}catch{}return next.key}
function clearIdem(id){idemCache.delete(id);try{sessionStorage.removeItem('biner-idem:'+id)}catch{}}
async function api(path,options={}){const headers={'Content-Type':'application/json',...(options.headers||{})};if(options.idem){if(!options.idemKey)throw new Error('Kunci idempotensi transaksi belum dibuat.');headers['Idempotency-Key']=options.idemKey}const r=await fetch(path,{...options,headers,credentials:'include',body:options.body?JSON.stringify(options.body):undefined});const data=await r.json().catch(()=>({ok:false,error:{message:'Respons server tidak valid'}}));if(!r.ok||data.ok===false){const error=new Error(data.error?.message||data.message||'Permintaan gagal');error.code=data.error?.code||data.code||null;error.status=r.status;throw error}return data}

async function loadMemberInstrumentCatalog(force=false){
 if((state.koinMarketCatalogLoaded&&!force)||state.koinMarketCatalogLoading)return;
 if(!force&&Number(state.koinMarketCatalogRetryAt||0)>Date.now())return;
 state.koinMarketCatalogLoading=true;
 try{
  const result=await api('/api/member/instruments');
  const instruments=Array.isArray(result.instruments)?result.instruments:[];
  const uniqueSymbols=new Set(instruments.map(item=>String(item&&item.symbol||'')));
  const categoryCounts=instruments.reduce((counts,item)=>{const category=String(item&&item.category||'');counts[category]=(counts[category]||0)+1;return counts;},{});
  const valid=instruments.length===12&&uniqueSymbols.size===12&&result.catalog_version==='BINER_MARKET_MASTER_V3'
   &&categoryCounts.METALS===2&&categoryCounts.FOREX===4&&categoryCounts.CRYPTO===6;
  if(!valid)throw new Error('Integritas katalog API tidak cocok dengan Market Master 12 simbol.');
  state.koinMarketCatalog=result;state.koinMarketCatalogError='';state.koinMarketCatalogLoaded=true;state.koinMarketCatalogRetryAt=0;
  memberKoinEnsureFavorites();state.koinFavorites=memberKoinLoadFavorites();
 }catch(error){
  state.koinMarketCatalog=null;state.koinMarketCatalogLoaded=false;state.koinMarketCatalogRetryAt=Date.now()+30000;
  state.koinMarketCatalogError=error.message||'Market Reference belum tersedia.';
 }finally{
  state.koinMarketCatalogLoading=false;
  if(state.user&&state.user.role==='user'&&['home','arena','all-symbols'].includes(state.page))render();
 }
}
function memberKoinVisibleSymbols(){
 const items=state.koinMarketCatalog&&state.koinMarketCatalog.instruments;
 return Array.isArray(items)&&items.length===12?items:MEMBER_MARKET_SYMBOLS;
}
function memberKoinMarketCandleSvg(candles,symbol){
 if(!Array.isArray(candles)||candles.length<2)return '';
 const rows=candles.slice(-80),values=rows.flatMap(row=>[Number(row.low),Number(row.high)]).filter(value=>Number.isFinite(value)&&value>0);
 if(values.length<2)return '';
 const lo=Math.min(...values),hi=Math.max(...values),range=Math.max(hi-lo,Math.abs(hi)*0.000001),top=16,bottom=218,height=bottom-top,width=920;
 const y=value=>bottom-(Number(value)-lo)/range*height,x=index=>12+index*(width/Math.max(1,rows.length-1));
 const grid=Array.from({length:5},(_,index)=>{const py=top+index*height/4;return '<line x1="0" y1="'+py.toFixed(1)+'" x2="920" y2="'+py.toFixed(1)+'" stroke="rgba(105,154,179,.18)" stroke-width="1"/>';}).join('');
 const bars=rows.map((row,index)=>{const up=Number(row.close)>=Number(row.open),color=up?'#12dca1':'#f04b62',cx=x(index),openY=y(row.open),closeY=y(row.close),highY=y(row.high),lowY=y(row.low),bodyTop=Math.min(openY,closeY),bodyHeight=Math.max(2,Math.abs(openY-closeY));return '<line x1="'+cx.toFixed(1)+'" y1="'+highY.toFixed(1)+'" x2="'+cx.toFixed(1)+'" y2="'+lowY.toFixed(1)+'" stroke="'+color+'" stroke-width="2"/><rect x="'+(cx-4).toFixed(1)+'" y="'+bodyTop.toFixed(1)+'" width="8" height="'+bodyHeight.toFixed(1)+'" rx="1" fill="'+color+'"/>';}).join('');
 const last=rows[rows.length-1],lastY=y(Number(last.close)),priceLine='<line x1="0" y1="'+lastY.toFixed(1)+'" x2="920" y2="'+lastY.toFixed(1)+'" stroke="#0cecb4" stroke-width="1.5" stroke-dasharray="5 5"/>';
 const labels=[0,Math.floor((rows.length-1)/3),Math.floor((rows.length-1)*2/3),rows.length-1].filter((v,i,a)=>a.indexOf(v)===i).map(index=>{const time=Date.parse(rows[index].open_time),label=Number.isFinite(time)?new Date(time).toLocaleString('id-ID',{timeZone:'Asia/Jakarta',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'';return '<text x="'+x(index).toFixed(1)+'" y="248" text-anchor="middle" fill="#b8cada" font-size="12" font-family="system-ui,sans-serif">'+esc(label)+'</text>';}).join('');
 return '<svg class="biner-member-market-candles" style="width:100%;height:auto;display:block" viewBox="0 0 940 260" preserveAspectRatio="none" role="img" aria-label="Candlestick Market Reference '+esc(symbol)+'">'+grid+bars+priceLine+labels+'</svg>';
}
async function loadMemberInstrumentCandles(force=false){
 const symbol=String(state.koinSelectedAsset||'').toUpperCase(),interval=String(state.koinMarketTimeframe||'M15').toUpperCase();
 if(!symbol||!memberKoinVisibleSymbols().some(item=>item.symbol===symbol))return;
 const requestKey=symbol+':'+interval;
 if(!force&&state.koinMarketCandlesLoaded&&state.koinMarketCandlesKey===requestKey)return;
 if(state.koinMarketCandlesLoading&&state.koinMarketCandlesKey===requestKey)return;
 const requestId=Number(state.koinMarketCandlesRequestId||0)+1;
 state.koinMarketCandlesRequestId=requestId;state.koinMarketCandlesKey=requestKey;state.koinMarketCandlesLoading=true;state.koinMarketCandlesLoaded=false;state.koinMarketCandlesError='';state.koinMarketCandles=[];state.koinMarketCandlesStatus='UNAVAILABLE';
 try{
  const result=await api('/api/member/instruments/'+encodeURIComponent(symbol)+'/candles?interval='+encodeURIComponent(interval));
  if(requestId!==state.koinMarketCandlesRequestId||state.page!=='arena'||state.koinArenaMode!=='trading'||state.koinSelectedAsset!==symbol||state.koinMarketTimeframe!==interval)return;
  state.koinMarketTimeframes=Array.isArray(result.available_timeframes)?result.available_timeframes:[];
  state.koinMarketCandlesAcceptance=String(result.acceptance_status||'PENDING_RUNTIME_QA');state.koinMarketCandlesProvider=String(result.provider||'');state.koinMarketFxDate=result.fx_rate_date||null;state.koinMarketCandlesStatus=String(result.freshness_status||'UNAVAILABLE');
  const bars=Array.isArray(result.candles)?result.candles:[];
  state.koinMarketCandles=bars.map(bar=>({open_time:String(bar.open_time||''),t:Date.parse(bar.open_time),open:Number(bar.open_koin),high:Number(bar.high_koin),low:Number(bar.low_koin),close:Number(bar.close_koin),volume:0})).filter(bar=>Number.isFinite(bar.t)&&[bar.open,bar.high,bar.low,bar.close].every(v=>Number.isFinite(v)&&v>0));
  if(state.koinMarketCandles.length<2)state.koinMarketCandlesError=state.koinMarketCandlesStatus==='STALE'?'Data candle terakhir sudah stale.':'Belum tersedia OHLC valid dari provider untuk timeframe ini.';
 }catch(error){
  if(requestId===state.koinMarketCandlesRequestId){state.koinMarketCandlesStatus='UNAVAILABLE';state.koinMarketCandlesError=error.message||'Market Reference tidak tersedia.';state.koinMarketTimeframes=['M1','M5','M15','M30','H1','H4'];}
 }finally{
  if(requestId===state.koinMarketCandlesRequestId){state.koinMarketCandlesLoaded=true;state.koinMarketCandlesLoading=false;if(state.user&&state.user.role==='user'&&state.page==='arena'&&state.koinArenaMode==='trading')render();}
 }
}
function memberKoinStartMarketRefresh(){
 if(state.koinMarketRefreshTimer)return;
 state.koinMarketRefreshTimer=window.setInterval(()=>{
  if(!state.user||state.user.role!=='user'||state.portal!=='user'){
   clearInterval(state.koinMarketRefreshTimer);state.koinMarketRefreshTimer=null;return;
  }
  if(!['home','arena','all-symbols'].includes(state.page))return;
  state.koinMarketCatalogLoaded=false;
  void loadMemberInstrumentCatalog(true);
  if(state.page==='arena'&&state.koinArenaMode==='trading'&&state.koinSelectedAsset){
   state.koinMarketCandlesLoaded=false;
   void loadMemberInstrumentCandles(true);
  }
 },15000);
}
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.remove('hidden');clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>el.classList.add('hidden'),3200)}
function amount(){return Number(String(state.margin).replace(',','.'))||0}
function tradeNumber(value){const n=Number(String(value??'').replace(',','.'));return Number.isFinite(n)?n:0}
function normalizeTradeDecimalInput(value){const normalized=String(value??'').replace(/\\./g,',').replace(/[^\\d,]/g,'');const parts=normalized.split(',');const whole=parts[0]||(parts.length>1?'0':'');return parts.length>1?whole+','+parts.slice(1).join('').slice(0,8):whole}
function tradeTanganSize(symbol){return ({PAXG:0.20,BTC:0.001,ETH:0.01,BNB:0.01,SOL:0.1,XRP:10,GOLD:0.01})[symbol]||0}
function tradeOrderQtyDigits(symbol){return symbol==='BTC'?8:symbol==='ETH'?6:symbol==='XRP'?2:4}
function tradeBalance(){const row=state.wallet.find(x=>x.asset==='USDT');return Number(row?.available||0)}
function updateTradeOpenButton(){const buttons=$$('[data-open-trade-side]'),q=tradeNumber(state.tradeQuantity),m=Number(state.tradeMultiplier),p=Number(state.tradeMarket?.price||0),size=tradeTanganSize(state.symbol),ready=Boolean(state.tradeMarket&&!state.tradeMarket.stale&&!state.tradeMarketLoading&&!state.tradeMarketError),required=q>0&&size>0&&LEVERAGE_OPTIONS.includes(m)&&p>0?Math.round((q*size*p/m+Number.EPSILON)*10000)/10000:0,sufficient=Number.isFinite(q)&&q>0&&q<=1000000&&size>0&&LEVERAGE_OPTIONS.includes(m)&&required>0&&required<=tradeBalance()&&tradeBalance()>=5&&ready&&!state.tradeBusy;buttons.forEach(button=>{button.disabled=!sufficient});const requiredText=required>0?money(required,4)+' USDT':'— USDT';const requiredLabel=$('#trade-required');if(requiredLabel)requiredLabel.textContent='Required: '+requiredText;const marginPreview=$('#trade-margin-preview');if(marginPreview)marginPreview.textContent=money(required,4)+' USDT';const marginSummary=$('#trade-margin-summary');if(marginSummary)marginSummary.textContent=money(required,4)+' USDT';const quantityPreview=$('#trade-quantity-preview');if(quantityPreview)quantityPreview.textContent=money(q*size,8)+' '+state.symbol;}
async function loadTradeMarket(force=false){
 const symbol=state.symbol,period=state.tradePeriod,key=symbol+':'+period;
 if(!force&&state.tradeMarketKey===key)return;
 const requestId=Number(state.tradeMarketRequestId||0)+1;
 state.tradeMarketRequestId=requestId;
 const sameMarket=state.tradeMarketKey===key&&Boolean(state.tradeMarket);
 const backgroundUpdate=Boolean(force&&sameMarket);
 state.tradeMarketKey=key;
 if(!sameMarket)state.tradeMarket=null;
 state.tradeMarketError='';state.tradeMarketLoading=true;
 updateTradeOpenButton();
 if(state.tradeMarketTimer)clearInterval(state.tradeMarketTimer);
 state.tradeMarketTimer=window.setInterval(function(){
  if((state.page==='trade'||state.page==='legacy-trade')&&state.symbol===symbol&&state.tradePeriod===period){if(!state.tradeMarketLoading)loadTradeMarket(true)}
  else{clearInterval(state.tradeMarketTimer);state.tradeMarketTimer=null}
 },15000);
 if(!backgroundUpdate)render();
 try{
  const result=await api('/api/market?symbol='+encodeURIComponent(symbol)+'&interval='+encodeURIComponent(period));
  if(requestId!==state.tradeMarketRequestId||(state.page!=='trade'&&state.page!=='legacy-trade')||state.symbol!==symbol||state.tradePeriod!==period)return;
  const data=result.data;
  if(!data||!Number.isFinite(Number(data.price))||Number(data.price)<=0||!Array.isArray(data.candles)||data.candles.length<2||!Array.isArray(data.asks)||!data.asks.length||!Array.isArray(data.bids)||!data.bids.length)throw new Error('Data candle atau order book live belum lengkap.');
  state.tradeMarket=data;state.tradeMarketError='';
 }catch(error){
  if(requestId===state.tradeMarketRequestId&&(state.page==='trade'||state.page==='legacy-trade')&&state.symbol===symbol&&state.tradePeriod===period){
   if(state.tradeMarket)state.tradeMarket={...state.tradeMarket,stale:true};
   else state.tradeMarket=null;
   state.tradeMarketError=error.message||'Data pasar live tidak tersedia.';
  }
 }finally{
  if(requestId===state.tradeMarketRequestId){
   state.tradeMarketLoading=false;
   if((state.page==='trade'||state.page==='legacy-trade')){if(backgroundUpdate)updateTradeMarketElements();else render();}
  }
 }
}
function tradeCandleSvg(candles,currentPrice=0){
 if(!Array.isArray(candles)||candles.length<2)return '<div class="empty">Menunggu data candlestick live…</div>';
 const rows=candles.slice(-55),values=rows.flatMap(row=>[Number(row.low),Number(row.high)]).filter(value=>Number.isFinite(value)&&value>0);
 if(Number(currentPrice)>0)values.push(Number(currentPrice));
 const lo=Math.min(...values),hi=Math.max(...values),range=Math.max(hi-lo,Math.abs(hi)*0.000001);
 const plotTop=20,plotBottom=204,plotHeight=plotBottom-plotTop,plotWidth=850;
 const y=value=>plotBottom-(Number(value)-lo)/range*plotHeight;
 const x=index=>12+index*(plotWidth/Math.max(1,rows.length-1));
 const maxVol=Math.max(1,...rows.map(row=>Number(row.volume)||0));
 const grid=Array.from({length:5},(_,index)=>{
  const ratio=index/4,py=plotTop+ratio*plotHeight,value=hi-ratio*range;
  return '<line x1="0" y1="'+py.toFixed(1)+'" x2="868" y2="'+py.toFixed(1)+'" stroke="rgba(105,154,179,.18)" stroke-width="1"/><text x="878" y="'+(py+4).toFixed(1)+'" fill="#c7d8e8" font-size="12" font-family="system-ui,sans-serif">'+esc(money(value,2))+'</text>';
 }).join('');
 const bars=rows.map((row,index)=>{
  const up=Number(row.close)>=Number(row.open),color=up?'#12dca1':'#f04b62',cx=x(index),top=y(Math.max(Number(row.open),Number(row.close))),bottom=y(Math.min(Number(row.open),Number(row.close))),height=Math.max(2,bottom-top),volumeHeight=(Number(row.volume)||0)/maxVol*40,volumeY=274-volumeHeight;
  return '<line x1="'+cx.toFixed(1)+'" y1="'+y(row.high).toFixed(1)+'" x2="'+cx.toFixed(1)+'" y2="'+y(row.low).toFixed(1)+'" stroke="'+color+'" stroke-width="2"/><rect x="'+(cx-4).toFixed(1)+'" y="'+top.toFixed(1)+'" width="8" height="'+height.toFixed(1)+'" rx="1" fill="'+color+'"/><rect x="'+(cx-3).toFixed(1)+'" y="'+volumeY.toFixed(1)+'" width="6" height="'+volumeHeight.toFixed(1)+'" fill="'+color+'" opacity=".52"/>';
 }).join('');
 const movingAverage=(period,color)=>{
  const points=[];
  for(let index=period-1;index<rows.length;index++){
   let sum=0;for(let offset=index-period+1;offset<=index;offset++)sum+=Number(rows[offset].close);
   points.push((points.length?'L':'M')+x(index).toFixed(1)+' '+y(sum/period).toFixed(1));
  }
  return points.length>1?'<path d="'+points.join(' ')+'" fill="none" stroke="'+color+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>':'';
 };
 const ma9=movingAverage(9,'#00d5e8'),ma21=movingAverage(21,'#1da7ff');
 const lineY=Number(currentPrice)>0?y(currentPrice):null;
 const priceLine=lineY===null?'':'<line x1="0" y1="'+lineY.toFixed(1)+'" x2="868" y2="'+lineY.toFixed(1)+'" stroke="#0cecb4" stroke-width="1.5" stroke-dasharray="5 5"/><text x="862" y="'+Math.max(14,lineY-5).toFixed(1)+'" text-anchor="end" fill="#0cecb4" font-size="10" font-weight="800" font-family="system-ui,sans-serif">LIVE</text>';
 const tickIndexes=[0,Math.floor((rows.length-1)/3),Math.floor((rows.length-1)*2/3),rows.length-1].filter((value,index,array)=>array.indexOf(value)===index);
 const timeLabels=tickIndexes.map(index=>{
  const candle=rows[index],time=Number(candle.t);
  const date=new Date(time),label=Number.isFinite(time)&&time>0?(state.tradePeriod==='1D'||state.tradePeriod==='1W'||state.tradePeriod==='1M'?date.toLocaleDateString('id-ID',{timeZone:'Asia/Jakarta',day:'2-digit',month:'2-digit'}):date.toLocaleTimeString('id-ID',{timeZone:'Asia/Jakarta',hour:'2-digit',minute:'2-digit'})):String(index+1);
  return '<text x="'+x(index).toFixed(1)+'" y="302" text-anchor="middle" fill="#b8cada" font-size="12" font-family="system-ui,sans-serif">'+esc(label)+'</text>';
 }).join('');
 return '<svg class="chart nx-trade-candlestick-svg" viewBox="0 0 980 315" preserveAspectRatio="none" role="img" aria-label="Candlestick, volume, MA 9 dan MA 21 live '+esc(state.symbol)+'">'+grid+bars+ma9+ma21+priceLine+timeLabels+'</svg>';
}
function notificationIconSvg(){
 return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 21h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
}
function notificationBell(){
 const unread=Math.max(0,Number(state.notificationsUnread)||0);
 const label=unread>0?'Notifikasi, '+unread+' belum dibaca atau perlu tindakan':'Notifikasi';
 const badge=unread>0?'<span class="nx-trade-bell-dot" aria-hidden="true">'+(unread>99?'99+':unread)+'</span>':'';
 return '<button type="button" class="nx-trade-bell" data-notifications-toggle aria-label="'+label+'" aria-expanded="'+(state.notificationsOpen?'true':'false')+'" aria-controls="global-notifications-root">'+notificationIconSvg()+badge+'</button>';
}

function globalNotificationControl(){
 if(!state.user)return '';
 if(state.portal==='user'&&state.user.role==='user')return notificationBell();
 const admin=state.portal==='admin';if(admin)return '';const count=Math.max(0,Number(admin?state.adminPendingTransactionCount:state.ownerNotificationCount)||0);
 const label=admin?'Perbarui transaksi yang menunggu pemeriksaan':'Perbarui monitoring transaksi Owner';
 const badge=count>0?'<span class="nx-trade-bell-dot" aria-hidden="true">'+(count>99?'99+':count)+'</span>':'';
 return '<button type="button" class="nx-trade-bell" data-refresh aria-label="'+label+'">'+notificationIconSvg()+badge+'</button>';
}

function notificationListHtml(inbox=false){
 const visibleNotifications=(state.notifications||[]).filter(item=>{if(String(item.reference_type||'').toUpperCase()==='MOU')return false;if(state.portal!=='user')return true;const haystack=(String(item.type||'')+' '+String(item.title||'')+' '+String(item.body||'')).toLowerCase();const isRound=/ronde|round/.test(haystack);const isSystem=/sistem|system|keamanan|security|password|verifikasi/.test(haystack);const filter=inbox?String(state.koinNotificationFilter||'all'):'all';return filter==='round'?isRound:filter==='system'?isSystem:(isRound||isSystem)});
 const page=pagedList(visibleNotifications,'user-notifications',inbox?'pesan':'notifikasi');
 const items=page.items.map(function(item){
  const date=item.created_at?new Date(item.created_at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}):'';
  const unread=Number(item.is_read)!==1;
  const action=inbox&&state.portal==='user'?'data-koin-notification-open':'data-notification-read';
  return '<button type="button" class="nx-notification-item '+(unread?'is-unread':'')+'" '+action+'="'+esc(item.id)+'">'+(unread?'<em></em>':'')+'<strong>'+esc(item.title||'Pesan')+'</strong><small>'+esc(date)+' · '+esc(String(item.type||'info').toUpperCase())+'</small><p>'+esc(item.body||'')+'</p></button>';
 }).join('');
 const heading='Notifikasi';
 const unreadCount=visibleNotifications.filter(item=>Number(item.is_read)!==1).length;
 const empty=inbox?'Belum ada pemberitahuan untuk akun Anda.':'Belum ada pemberitahuan untuk saat ini.';
 return '<section class="nx-notifications-panel'+(inbox?' nx-message-inbox':'')+'" aria-label="'+(inbox?'Pemberitahuan akun':'Pemberitahuan')+'"><div class="nx-notifications-head"><b>'+heading+' · '+unreadCount+' belum dibaca</b><button type="button" data-notifications-read-all '+(unreadCount===0?'disabled':'')+'>Tandai semua dibaca</button></div>'+(items||'<div class="nx-notifications-empty">'+(state.notificationsError?esc(state.notificationsError):empty)+'</div>')+'</section>'+page.pagination;
}
function notificationsPanel(){
 if(!state.notificationsOpen)return '';
 return notificationListHtml(false);
}
function messagesView(){
 return '<div class="nx-messages-page">'+memberBackControl()+'<header class="nx-messages-heading"><small>BINER INBOX</small><h1>Notifikasi</h1><p>Informasi aktivitas akun, ronde, dan pemberitahuan BINER.</p></header>'+notificationListHtml(true)+'</div>';
}
function globalMenu(){
 if(!state.user)return '';
 if(state.portal==='user'&&state.user.role==='user'){
  const links=[['home','⌂','Home'],['arena','▥','Arena'],['results','⌁','Log'],['profile','◉','Profil'],['account-settings','♙','Data Akun'],['koin-password','♢','Ubah Kata Sandi'],['koin-sessions','▣','Perangkat & Sesi'],['koin-verification','✓','Verifikasi Akun'],['messages','✉','Notifikasi'],['koin-settings','⚙','Pengaturan'],['help','?','Pusat Bantuan']];
  return '<div class="nx-user-navigation-drawer"><button type="button" class="nx-global-menu-close" data-global-menu-close aria-label="Tutup menu navigasi">×</button><div class="nx-global-menu-title"><b>BINER MENU</b><small>'+esc(state.user.display_name||'Akun User')+'</small></div><div class="nx-user-navigation-links">'+links.map(function(item){return '<button type="button" data-global-nav="'+item[0]+'" '+(state.page===item[0]?'aria-current="page"':'')+'><span aria-hidden="true">'+item[1]+'</span><b>'+item[2]+'</b>'+(state.page===item[0]?'<i>Aktif</i>':'')+'</button>';}).join('')+'</div><div class="nx-user-drawer-footer">BINER · GAME KOIN INTERNAL</div></div>';
 }
 if(state.portal==='admin'){
  const links=[['dashboard','⌂','Ringkasan'],['users','♙','Anggota'],['winrate','％','Winrate'],['audit-log','▤','Audit']];
  return '<div class="nx-global-menu-user nx-global-menu-admin"><button type="button" class="nx-global-menu-close" data-global-menu-close aria-label="Tutup menu">×</button><div class="nx-global-menu-title"><b>Admin Console</b><small>'+esc(state.user.display_name||'Admin')+'</small></div><div class="nx-admin-hamburger-grid">'+links.map(item=>'<button type="button" data-admin-tab="'+item[0]+'" '+((state.adminTab||'dashboard')===item[0]?'aria-current="page"':'')+'><span>'+item[1]+'</span><b>'+item[2]+'</b></button>').join('')+'</div><button type="button" data-refresh><span>↻</span><b>Refresh dashboard</b></button><button type="button" id="logout"><span>⇥</span><b>Keluar</b></button></div>';
 }
 const label='Owner Console';
 return '<div class="nx-global-menu-user"><div class="nx-global-menu-title"><b>'+label+'</b><small>'+esc(state.user.display_name||state.user.role||'Control account')+'</small></div><button type="button" data-refresh><span>↻</span><b>Refresh dashboard</b></button><button type="button" id="logout"><span>⇥</span><b>Keluar</b></button></div>';
}

function tradeConfirmationModal(){
 const c=state.tradeConfirm;if(!c)return '';const p=c.payload||{},busy=Boolean(state.tradeBusy);
 return '<div class="nx-trade-sheet-backdrop"><section class="nx-trade-modal nx-trade-sheet" role="dialog" aria-modal="true" aria-label="Konfirmasi Trade"><div class="nx-trade-sheet-handle" aria-hidden="true"></div><h3>Konfirmasi Trade</h3><div class="nx-trade-modal-symbol">'+esc(p.symbol||'PAXG')+'/USDT</div><div class="nx-trade-modal-details">'+
 '<div><span>Jenis Posisi</span><b class="'+(p.side==='LONG'?'up':'down')+'">'+(p.side==='LONG'?'Panjang (Long)':'Pendek (Short)')+'</b></div>'+
 '<div><span>Jumlah Tangan</span><b>'+money(p.quantity,4)+'</b></div><div><span>Pengganda</span><b>'+String(p.multiplier).replace('.',',')+'X</b></div>'+
 '<div><span>Harga Masuk</span><b>'+money(c.price,4)+' USDT</b></div><div><span>Estimasi Margin</span><b>'+money(c.margin,4)+' USDT</b></div></div>'+
 '<div class="nx-trade-modal-actions"><button type="button" data-trade-cancel '+(busy?'disabled':'')+'>Batal</button><button type="button" data-trade-confirm '+(busy?'disabled':'')+'>'+(busy?'Memproses...':'Konfirmasi')+'</button></div></section></div>';
}
function tradeResultModal(){
 const r=state.tradeResult;if(!r)return '';const status=String(r.status||'').toUpperCase(),pending=status==='OPEN'||status==='PENDING';
 const entry=Number(r.entryPrice||r.entry_price||0),exit=Number(r.exitPrice||r.exit_price||0);
 return '<div class="nx-trade-modal-backdrop"><section class="nx-trade-modal nx-trade-result" role="dialog" aria-modal="true"><div class="nx-trade-result-icon">'+(pending?'◷':'✓')+'</div><h3>'+(pending?'Pengajuan Trade Diterima':'Trade Selesai')+'</h3><div class="nx-trade-result-box"><b>'+(pending?'TRANSAKSI SEDANG DIPROSES':'STATUS TRANSAKSI: '+esc(status||'TIDAK DIKETAHUI'))+'</b><div><span>Harga Masuk</span><strong>'+(entry>0?money(entry,4)+' USDT':'—')+'</strong></div><div><span>Harga Keluar</span><strong>'+(exit>0?money(exit,4)+' USDT':'Menunggu...')+'</strong></div></div><p class="nx-trade-result-note">Simpan tangkapan layar ini sebagai bukti pengajuan.</p><button type="button" data-trade-result-close>Tutup</button></section></div>';
}
function tradeLineSvg(candles,currentPrice=0){
 if(!Array.isArray(candles)||candles.length<2)return '<div class="empty">Menunggu data harga live…</div>';
 const rows=candles.slice(-59),values=rows.map(x=>Number(x.close)).filter(Number.isFinite);
 if(Number(currentPrice)>0)values.push(Number(currentPrice));
 const lo=Math.min(...values),hi=Math.max(...values),range=Math.max(hi-lo,Math.abs(hi)*0.000001);
 const points=rows.map((row,i)=>({x:14+i*(860/Math.max(1,rows.length-1)),y:206-(Number(row.close)-lo)/range*174}));
 if(Number(currentPrice)>0)points.push({x:886,y:206-(Number(currentPrice)-lo)/range*174});
 const path=points.map((point,i)=>(i?'L':'M')+point.x.toFixed(1)+' '+point.y.toFixed(1)).join(' ');
 const last=points[points.length-1],area=path+' L '+last.x.toFixed(1)+' 216 L '+points[0].x.toFixed(1)+' 216 Z';
 const grid=[0,1,2,3].map(i=>'<line x1="0" y1="'+(22+i*58)+'" x2="900" y2="'+(22+i*58)+'" stroke="rgba(105,154,179,.16)" stroke-width="1"/>').join('');
 return '<svg class="chart" viewBox="0 0 900 230" preserveAspectRatio="none" role="img" aria-label="Grafik garis harga pasar live"><defs><linearGradient id="nx-line-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#00edbd" stop-opacity=".35"/><stop offset="1" stop-color="#00edbd" stop-opacity="0"/></linearGradient></defs>'+grid+'<path d="'+area+'" fill="url(#nx-line-area)"/><path d="'+path+'" fill="none" stroke="#00e7bd" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="'+last.x+'" cy="'+last.y+'" r="6" fill="#00f4c7" stroke="#d7fff5" stroke-width="2"/></svg>';
}
function tradeMiniSparkline(candles,currentPrice=0){
 if(!Array.isArray(candles)||candles.length<2)return '<span class="nx-trade-spark-empty">···</span>';
 const rows=candles.slice(-21),values=rows.map(row=>Number(row.close)).filter(Number.isFinite);
 if(Number(currentPrice)>0)values.push(Number(currentPrice));
 const low=Math.min(...values),high=Math.max(...values),range=Math.max(high-low,Math.abs(high)*0.000001);
 const points=rows.map((row,index)=>(index*95/Math.max(1,rows.length-1)).toFixed(1)+','+(31-(Number(row.close)-low)/range*26).toFixed(1));
 if(Number(currentPrice)>0)points.push('100.0,'+(31-(Number(currentPrice)-low)/range*26).toFixed(1));
 const up=Number(currentPrice||rows[rows.length-1]?.close)>=Number(rows[0]?.close);
 return '<svg viewBox="0 0 100 34" role="img" aria-label="Pergerakan harga pasar live" preserveAspectRatio="none"><polyline points="'+points.join(' ')+'" fill="none" stroke="'+(up?'#05e8b5':'#ff526b')+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

function riseFallPrototypePanel(currentPrice,quoteCurrency){
 const quoteUnit=quoteCurrency==='USD'?'USD':'USDT';
 const shownPrice=currentPrice&&currentPrice!=='—'?currentPrice+' '+quoteUnit:'Belum tersedia';
 return '<section class="biner-contract-prototype" aria-label="Pratinjau workspace kontrak Rise Fall"><header class="biner-contract-prototype-head"><div><small class="kicker">CONTRACT WORKSPACE</small><b>Kontrak Rise / Fall</b><div class="biner-contract-prototype-meta"><span>INSTRUMEN '+esc(state.symbol)+'/'+quoteUnit+'</span><span>·</span><span>HARGA REFERENSI: '+esc(shownPrice)+'</span></div></div><span class="biner-status-chip">PROTOTYPE · NONAKTIF</span></header>'+
 '<div><div class="tiny">ARAH KONTRAK · PRATINJAU</div><div class="biner-contract-prototype-directions"><button type="button" disabled aria-disabled="true">↑ RISE</button><button type="button" disabled aria-disabled="true">↓ FALL</button></div></div>'+
 '<div><div class="tiny">RINGKASAN KONTRAK</div><div class="biner-panel" style="padding:11px;margin-top:8px"><small class="muted">Payout referensi</small><strong style="display:block;font-size:22px;margin-top:5px">85% <span class="tiny">DATA CONTOH</span></strong><small class="muted">Nilai dan durasi belum dikonfigurasi backend.</small></div></div>'+
 '<div class="biner-contract-prototype-fields"><label>Nilai Kontrak (IDR)<input type="text" value="Rp 50.000" disabled></label><label>Durasi Kontrak<select disabled><option>1 menit · contoh</option></select></label><label>Instrumen<select disabled><option>'+esc(state.symbol)+'/'+quoteUnit+'</option></select></label></div>'+
 '<div class="biner-contract-prototype-result"><div><small>Potensi hasil bersih</small><strong>+Rp 42.500</strong></div><div><small>Total jika benar</small><strong>Rp 92.500</strong></div></div>'+
 '<div class="biner-prototype-banner"><div><strong>SIMULASI · ATURAN HASIL</strong>Distribusi hasil menggunakan profil winrate yang dikonfigurasi Admin untuk simulator virtual non-tunai. Hasil bukan settlement berdasarkan harga pasar. Market reference hanya untuk tampilan edukasi.</div></div>'+
 '<section class="biner-panel biner-contract-confirm-preview"><div class="biner-panel-head"><div><h3>Ringkasan &amp; Konfirmasi</h3><p>Pratinjau sebelum membuka kontrak</p></div><span class="biner-status-chip">NONAKTIF</span></div><div class="biner-prototype-table-wrap"><table class="biner-prototype-table"><tbody><tr><th>Mode hasil</th><td>Admin Winrate Simulation</td></tr><tr><th>Policy</th><td>Profil winrate Admin yang diumumkan untuk simulasi virtual</td></tr><tr><th>Market reference</th><td>Informasi chart saja; tidak menentukan hasil</td></tr><tr><th>Saldo</th><td>IDR virtual · non-tunai</td></tr></tbody></table></div><p class="tiny">SIMULASI — distribusi hasil menggunakan profil winrate yang dikonfigurasi Admin; bukan settlement berdasarkan harga pasar.</p><button type="button" class="biner-inactive-action" disabled>Konfirmasi simulasi · belum aktif</button></section>'+
 '<div class="biner-contract-prototype-foot"><p>Pratinjau saja. Order dinonaktifkan, tidak mengirim transaksi, tidak mengubah saldo, dan tidak menentukan hasil kontrak berbasis harga pasar melalui winrate Admin.</p><button type="button" class="biner-inactive-action" disabled>Kontrak belum aktif</button></div></section>';
}

function tradeView(){
 const m=state.tradeMarket,price=Number(m?.price||0),periods=['1m','5m','15m','1H','4H','1D'];
 const assets=[['PAXG','Paxos Gold'],['BTC','Bitcoin'],['ETH','Ethereum'],['BNB','BNB'],['SOL','Solana'],['XRP','XRP']];
 const source=m?((m.stale?'STALE · ':'LIVE · ')+esc(m.source||'Market')+' · '+(m.updatedAt?new Date(m.updatedAt).toLocaleTimeString('id-ID',{timeZone:'Asia/Jakarta',hour:'2-digit',minute:'2-digit'}):'Waktu tidak tersedia')):state.tradeMarketLoading?'Memuat market reference…':'Market reference belum tersedia';
 const currentPrice=price?money(price,4):'—';
 const quoteCurrency=String(m?.source||'').toLowerCase().includes('kraken')?'USD':'USDT';
 const quoteName=({'PAXG':'Paxos Gold','BTC':'Bitcoin','ETH':'Ethereum','BNB':'BNB','SOL':'Solana','XRP':'XRP'})[state.symbol]||state.symbol;
 const selectedChart=state.tradeChartType==='line'?tradeLineSvg(m?.candles,price):tradeCandleSvg(m?.candles,price);
 const chartModeButtons='<button type="button" class="nx-trade-chart-mode '+(state.tradeChartType==='candles'?'active':'')+'" data-trade-chart-mode="candles" aria-label="Grafik candlestick">▥</button><button type="button" class="nx-trade-chart-mode '+(state.tradeChartType==='line'?'active':'')+'" data-trade-chart-mode="line" aria-label="Grafik garis">⌁</button>';
 return '<div class="nx-trade-page biner-simulator-workspace"><header class="biner-page-heading"><div><small class="kicker">BINER SIMULATOR / TRADING WORKSPACE</small><h1>Trading Rise / Fall</h1><p>Kontrak simulasi IDR virtual dengan distribusi hasil menurut kebijakan winrate Admin.</p></div><span class="biner-status-chip">STAGE 1 · NONAKTIF</span></header>'+
 '<div class="biner-prototype-banner"><div><strong>ADMIN WINRATE SIMULATION</strong>Ini adalah simulator virtual non-tunai. Hasil menggunakan profil winrate yang dikonfigurasi Admin, bukan ditentukan oleh pergerakan harga pasar. Harga di bawah hanya referensi edukasi.</div></div>'+
 '<section class="nx-trade-assets-shell"><div class="nx-trade-assets-controls"><small>PILIH INSTRUMEN</small></div><div class="nx-trade-assets-viewport"><nav class="nx-trade-assets" aria-label="Pilih instrumen simulasi">'+assets.map(function(item){return '<button type="button" class="nx-trade-asset '+(state.symbol===item[0]?'active':'')+'" data-trade-symbol="'+item[0]+'" aria-pressed="'+(state.symbol===item[0]?'true':'false')+'">'+coinLogo(item[0],'nx-trade-asset-logo')+'<span><b>'+item[0]+'</b><small>'+item[1]+'</small></span></button>';}).join('')+'</nav></div></section>'+
 '<section class="nx-trade-quote"><div class="nx-trade-quote-left"><div class="nx-trade-pair-title"><b>'+esc(state.symbol)+'/'+quoteCurrency+'</b></div><small>'+quoteName+'</small><div class="nx-trade-source"><i></i>'+source+'</div></div><div class="nx-trade-quote-right"><strong class="nx-trade-price '+(Number(m?.change)>=0?'up':'down')+'">'+currentPrice+'</strong><span class="nx-trade-change '+(Number(m?.change)>=0?'up':'down')+'">'+(m?(Number(m.change)>=0?'+':'')+money(m.change,2)+'%':'Harga belum tersedia')+'</span></div></section>'+
 '<section class="nx-trade-chart-panel nx-trade-panel"><div class="nx-trade-chart-toolbar"><div class="nx-trade-periods">'+periods.map(function(p){return '<button type="button" class="'+(state.tradePeriod===p?'active':'')+'" data-trade-period="'+p+'">'+p+'</button>';}).join('')+'</div><div class="nx-trade-chart-tools">'+chartModeButtons+'</div></div><div class="nx-trade-chart">'+(state.tradeMarketError?'<div class="empty">'+esc(state.tradeMarketError)+'</div>':selectedChart)+'</div><div class="nx-trade-chart-foot"><span>MARKET REFERENCE · '+(m?(m.stale?'STALE SNAPSHOT':'LIVE SNAPSHOT'):'WAITING')+'</span><b>'+currentPrice+'</b></div></section>'+
 riseFallPrototypePanel(currentPrice,quoteCurrency)+
 '<section class="biner-panel"><div class="biner-panel-head"><div><h2>Aktivitas Kontrak</h2><p>Pantau kontrak aktif dan hasil simulasi.</p></div></div><div class="biner-member-actions"><button type="button" data-page="contracts">Kontrak Aktif</button><button type="button" data-page="results">Hasil Kontrak</button><button type="button" data-page="profit">Analitik Profit</button></div></section></div>';
}
function legacyTradeView(){
 const m=state.tradeMarket,price=Number(m?.price||0),quantity=tradeNumber(state.tradeQuantity),multiplier=Number(state.tradeMultiplier),size=tradeTanganSize(state.symbol),balance=tradeBalance();
 const required=quantity>0&&LEVERAGE_OPTIONS.includes(multiplier)&&price>0?Math.round((quantity*size*price/multiplier+Number.EPSILON)*10000)/10000:0;
 const validTradeInputs=Number.isFinite(quantity)&&quantity>0&&quantity<=1000000&&LEVERAGE_OPTIONS.includes(multiplier);
 const enough=validTradeInputs&&size>0&&balance>=5&&required>0&&required<=balance&&Boolean(m&&!m.stale)&&!state.tradeMarketLoading&&!state.tradeMarketError;
 const periods=['1m','5m','15m','1H','4H','1D'],multipliers=LEVERAGE_OPTIONS;
 const assets=[['PAXG','Paxos Gold'],['BTC','Bitcoin'],['ETH','Ethereum'],['BNB','BNB'],['SOL','Solana'],['XRP','XRP'],['GOLD','Gold · PAXG proxy']];
 const orderRows=(rows,side)=>(rows||[]).slice(0,4).map(function(x){
  const pct=Math.max(4,Math.min(100,Number(x.pct)||0));
  return '<div class="nx-book-row '+(side==='ask'?'is-ask':'is-bid')+'"><i style="width:'+pct+'%"></i><span>'+money(x.price,4)+'</span><span>'+money(x.qty,tradeOrderQtyDigits(state.symbol))+'</span></div>';
 }).join('');
 const positionPage=pagedList(state.positions||[],'user-positions','posisi'),positionRows=positionPage.items.map(function(p){
  const pending=p.status==='OPEN',margin=Number(p.margin||0),profitLoss=Number(p.pnl||0);
  return '<div class="nx-trade-position"><div class="nx-trade-position-main"><b>'+esc(p.side)+' · '+esc(p.symbol)+'</b><span class="nx-trade-position-state '+(pending?'pending':'settled')+'">'+(pending?'MENUNGGU SETTLEMENT ADMIN':'TRADE SETTLED')+'</span></div><div class="nx-trade-position-meta">'+money(p.hands||0,4)+' Tgn <span>·</span> '+money(p.multiplier||p.leverage,2)+'X <span>·</span> Margin '+money(margin,4)+' USDT</div><div class="nx-trade-position-meta">Harga masuk '+money(p.entry_price,4)+' USDT</div>'+(pending?'':'<div class="nx-trade-position-pnl '+(profitLoss>=0?'up':'down')+'">Profit/Loss Admin '+(profitLoss>0?'+':'')+money(profitLoss,4)+' USDT · Saldo kembali '+money(margin+profitLoss,4)+' USDT</div>')+'</div>';
 }).join('')+positionPage.pagination;
 const currentPrice=price?money(price,4):'—';
 const source=m?((m.stale?'STALE · ':'LIVE · ')+esc(m.source)+' · '+(m.updatedAt?new Date(m.updatedAt).toLocaleTimeString('id-ID',{timeZone:'Asia/Jakarta',hour:'2-digit',minute:'2-digit',second:'2-digit'}):'Waktu tidak tersedia')):state.tradeMarketLoading?'Memuat data pasar…':'Offline';
 const quoteName=({'PAXG':'Paxos Gold','BTC':'Bitcoin','ETH':'Ethereum','BNB':'BNB','SOL':'Solana','XRP':'XRP','GOLD':'Gold · PAXG proxy'})[state.symbol]||state.symbol;
 const selectedChart=state.tradeChartType==='line'?tradeLineSvg(m?.candles,price):tradeCandleSvg(m?.candles,price);
 const chartModeButtons='<button type="button" class="nx-trade-chart-mode '+(state.tradeChartType==='candles'?'active':'')+'" data-trade-chart-mode="candles" aria-label="Grafik candlestick">▥</button><button type="button" class="nx-trade-chart-mode '+(state.tradeChartType==='line'?'active':'')+'" data-trade-chart-mode="line" aria-label="Grafik garis">⌁</button>';
 return '<div class="nx-trade-page"><section class="nx-trade-disclosure"><b>SIMULASI INTERNAL · MODUL LAMA</b><span>Order tidak dikirim ke broker eksternal. Margin didebit dari saldo USDT Wallet BINER; profit/loss dicatat Admin saat settlement.</span></section>'+riseFallPrototypePanel(currentPrice)+
 '<section class="biner-legacy-heading"><strong>MODUL TRADING LAMA · LONG / SHORT · USDT</strong><span>Fungsi lama dipertahankan. Modul ini masih menggunakan saldo USDT wallet dan settlement Admin, terpisah dari pratinjau Rise/Fall nonaktif di atas.</span></section>'+
 '<div class="nx-trade-assets-shell"><div class="nx-trade-assets-controls"><small>PILIH ASET</small><div><button type="button" class="nx-trade-assets-arrow" data-trade-assets-scroll="prev" aria-label="Tampilkan empat aset sebelumnya" disabled>‹</button><button type="button" class="nx-trade-assets-arrow" data-trade-assets-scroll="next" aria-label="Tampilkan tiga aset berikutnya">›</button></div></div><div class="nx-trade-assets-viewport"><nav class="nx-trade-assets" aria-label="Pilih aset trading">'+assets.map(function(item){return '<button type="button" class="nx-trade-asset '+(state.symbol===item[0]?'active':'')+'" data-trade-symbol="'+item[0]+'" aria-pressed="'+(state.symbol===item[0]?'true':'false')+'">'+coinLogo(item[0],'nx-trade-asset-logo')+'<span><b>'+item[0]+'</b><small>'+item[1]+'</small></span></button>';}).join('')+'</nav></div></div>'+
 '<select id="trade-symbol" class="sr-only" aria-label="Pilih instrumen">'+assets.map(function(item){return '<option value="'+item[0]+'" '+(state.symbol===item[0]?'selected':'')+'>'+item[0]+'/USDT</option>';}).join('')+'</select>'+
 '<section class="nx-trade-quote"><div class="nx-trade-quote-left"><div class="nx-trade-pair-title"><b>'+esc(state.symbol)+'/USDT</b><span aria-hidden="true">⌄</span></div><small>'+quoteName+'</small><div class="nx-trade-source"><i></i>'+source+'</div></div><div class="nx-trade-quote-right"><strong class="nx-trade-price '+(Number(m?.change)>=0?'up':'down')+'">'+currentPrice+'</strong><span class="nx-trade-change '+(Number(m?.change)>=0?'up':'down')+'">'+(m?(Number(m.change)>=0?'+':'')+money(m.change,2)+'%':'Harga belum tersedia')+'</span></div><div class="nx-trade-quote-spark">'+tradeMiniSparkline(m?.candles,price)+'</div></section>'+
 '<section class="nx-trade-chart-panel nx-trade-panel"><div class="nx-trade-chart-toolbar"><div class="nx-trade-periods">'+periods.map(function(p){return '<button type="button" class="'+(state.tradePeriod===p?'active':'')+'" data-trade-period="'+p+'">'+p+'</button>';}).join('')+'</div><div class="nx-trade-chart-tools">'+chartModeButtons+'<button type="button" class="nx-trade-fullscreen" data-trade-fullscreen aria-label="Perbesar grafik">⛶</button></div></div><div class="nx-trade-chart">'+(state.tradeMarketError?'<div class="empty">'+esc(state.tradeMarketError)+'</div>':selectedChart)+'</div><div class="nx-trade-chart-foot"><span>MARKET DATA · '+(m?(m.stale?'STALE SNAPSHOT':'LIVE SNAPSHOT'):'WAITING')+'</span><b>'+currentPrice+'</b></div></section>'+
 '<section class="nx-trade-balance-strip"><div class="nx-trade-balance-card"><span class="nx-trade-metric-icon" aria-hidden="true">▣</span><div><small>Saldo Tersedia</small><b>'+money(balance,4)+' USDT</b></div></div><div class="nx-trade-balance-card"><span class="nx-trade-metric-icon" aria-hidden="true">▱</span><div><small>Margin (Est.)</small><b id="trade-margin-summary">'+money(required,4)+' USDT</b></div></div></section>'+
 '<section class="nx-trade-controls">'+
 '<div class="nx-trade-control-card"><div class="nx-trade-field-head"><b>⚖ Pilih Leverage</b><small>Pengali posisi</small></div><div class="nx-trade-multipliers">'+multipliers.map(function(v){return '<button type="button" class="'+(state.tradeMultiplier===v?'active':'')+'" data-trade-multiplier="'+v+'" aria-pressed="'+(state.tradeMultiplier===v?'true':'false')+'">'+v+'X</button>';}).join('')+'</div></div>'+
 '<div class="nx-trade-control-card nx-trade-quantity-card"><div class="nx-trade-quantity-label"><span class="nx-trade-metric-icon" aria-hidden="true">▱</span><span><b>Jumlah Tangan <small title="Satuan ukuran kontrak">ⓘ</small></b><small>1 tangan = '+String(size).replace('.',',')+' '+esc(state.symbol)+'</small></span></div><div class="nx-trade-quantity"><button type="button" data-trade-qty-step="-" aria-label="Kurangi jumlah tangan" '+(quantity<=0?'disabled':'')+'>−</button><input id="trade-quantity" type="text" inputmode="decimal" enterkeyhint="done" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="16" value="'+esc(state.tradeQuantity)+'" placeholder="0,01" aria-label="Jumlah tangan, dapat diisi manual" aria-describedby="trade-quantity-hint"><button type="button" data-trade-qty-step="+" aria-label="Tambah jumlah tangan">＋</button></div><small id="trade-quantity-hint" style="display:block;grid-column:1/-1;margin-top:6px;color:#94b8d2;font-size:10px;line-height:1.35;text-align:right">Ketik angka manual atau gunakan tombol + / -</small></div>'+
 '<div class="nx-trade-estimate"><div><span>Estimasi Margin</span><b id="trade-margin-preview">'+money(required,4)+' USDT</b></div><div><span>Estimasi Quantity</span><b id="trade-quantity-preview">'+money(quantity*size,8)+' '+esc(state.symbol)+'</b></div></div>'+
 '<div class="nx-trade-required-row"><span>Required Margin</span><b id="trade-required">Required: '+(required>0?money(required,4)+' USDT':'— USDT')+'</b></div>'+
 '<p class="nx-trade-hint">ⓘ Margin dihitung ulang oleh server menggunakan harga pasar live. Saldo minimum 5 USDT. Posisi diproses melalui settlement Admin.</p></section>'+
 '<section class="nx-trade-action-footer" aria-label="Aksi trading"><button type="button" class="nx-trade-open is-long" data-open-trade-side="LONG" '+(enough?'':'disabled')+'><span class="nx-trade-action-arrow">↑</span><span>Panjang <small>(Long)</small></span></button><button type="button" class="nx-trade-open is-short" data-open-trade-side="SHORT" '+(enough?'':'disabled')+'><span class="nx-trade-action-arrow">↓</span><span>Pendek <small>(Short)</small></span></button></section>'+
 tradeConfirmationModal()+tradeResultModal()+'</div>';
}
function assetPrice(base){const row=state.market.find(x=>x.base===base);const price=Number(row&&row.price);return Number.isFinite(price)&&price>0?price:0}
function applyWalletMarketPrices(){
  state.wallet=state.wallet.map(function(row){
    if(row.asset==='USDT')return {...row,price_usdt:1};
    const quote=state.market.find(function(item){return item.base===row.asset;});
    const price=Number(quote&&quote.price);
    return {...row,price_usdt:state.marketLive&&Number.isFinite(price)&&price>0?price:0};
  });
}
async function refresh(options={}){
  const isMember=Boolean(state.user&&state.portal==='user'&&state.user.role==='user');
  const marketTask=state.user?Promise.resolve():api('/api/market').then(function(data){
    state.market=Array.isArray(data.markets)?data.markets:[];
    state.marketLive=data.isLive===true;
    state.marketStale=Boolean(data.stale);
    state.marketSource=String(data.source||'');
    state.marketUpdatedAt=String(data.updatedAt||'');
  }).catch(function(){
    state.market=[];state.marketLive=false;state.marketStale=false;state.marketSource='';state.marketUpdatedAt='';
  });
  if(isMember){
    state.wallet=[];state.walletTotalIdr=null;state.walletError='';
    state.transactions=[];state.transactionsError='';
    state.positions=[];state.positionsError='';
    const results=await Promise.allSettled([api('/api/notifications'),api('/api/auth/me'),loadMemberKoinData({includeLedger:true})]);
    if(results[0].status==='fulfilled'){
      state.notifications=Array.isArray(results[0].value.items)?results[0].value.items:[];
      state.notificationsUnread=Number(results[0].value.unreadCount||0);
      state.notificationsError='';
    }else state.notificationsError=results[0].reason?.message||'Notifikasi belum dapat dimuat.';
    if(results[1].status==='fulfilled'&&results[1].value.user)state.user=results[1].value.user;if(state.user&&state.user.role==='user'){await loadMemberInstrumentCatalog();memberKoinStartMarketRefresh();}
  }else{
    state.wallet=[];state.transactions=[];state.positions=[];state.notifications=[];state.notificationsUnread=0;
  }
  if(!state.user)applyWalletMarketPrices();
  render();
  await marketTask;
  if(!state.user){applyWalletMarketPrices();render();}
}
function nav(){return \`<div class="kicker">BINER MARKETS</div><div class="title">Pasar bergerak. <span style="color:var(--gold)">Tetap terukur.</span></div><p class="muted">Terminal aset digital dengan dompet multi-aset dan alat trading dalam satu ruang kerja.</p>\`}
function authView(){
  const isControl=state.portal!=='user',isLogin=state.tab==='login';
  const title=isControl?(state.portal==='owner'?'Owner Login':'Admin Login'):isLogin?'Masuk':'Daftar';
  let form='';
  if(isControl){
    form='<form id="control-form"><label>Username '+(state.portal==='owner'?'Owner':'Admin')+'</label><input name="username" type="text" autocomplete="username" required placeholder="Username"><label>Password</label><input name="password" type="password" autocomplete="current-password" required placeholder="Password"><button style="width:100%;margin-top:16px" type="submit">Masuk '+(state.portal==='owner'?'Owner':'Admin')+'</button></form>';
  }else if(isLogin){
    form='<form id="auth-form" class="auth-form"><label for="auth-identifier">Email atau Nomor WhatsApp</label><input id="auth-identifier" name="identifier" type="text" autocomplete="username" required placeholder="Masukan email atau nomor WhatsApp"><label for="auth-login-password">Kata sandi</label><div class="auth-password-field"><input id="auth-login-password" name="password" type="password" autocomplete="current-password" minlength="6" required placeholder="Masukan kata sandi"><button class="auth-eye" type="button" data-auth-password-toggle aria-label="Tampilkan kata sandi">◉</button></div><button class="auth-submit" type="submit">Masuk</button></form>';
  }else{
    form='<form id="auth-form" class="auth-form"><label for="auth-register-email">Email</label><input id="auth-register-email" name="email" type="email" autocomplete="email" maxlength="254" required placeholder="Masukan email"><label for="auth-register-password">Kata sandi</label><div class="auth-password-field"><input id="auth-register-password" name="password" type="password" autocomplete="new-password" minlength="8" maxlength="128" required placeholder="Buat kata sandi"><button class="auth-eye" type="button" data-auth-password-toggle aria-label="Tampilkan kata sandi">◉</button></div><p class="auth-hint">Gunakan minimal 8 karakter. Simpan kata sandi untuk login berikutnya.</p><label for="auth-register-name">Nama lengkap</label><input id="auth-register-name" name="displayName" type="text" autocomplete="name" minlength="2" maxlength="120" required placeholder="Masukan nama lengkap"><label for="auth-register-phone">Nomor telepon / WhatsApp</label><input id="auth-register-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="08xxxxxxxxxx"><p class="auth-hint">Gunakan nomor aktif dengan kode negara Indonesia (+62).</p><button class="auth-submit" type="submit">Daftar</button></form>';
  }
  const portalKicker=state.portal==='owner'?'BINER OWNER PORTAL':isControl?'BINER ADMIN PORTAL':'BINER ACCOUNT';
  const notice=isControl?'<div class="notice" role="status" aria-live="polite" aria-atomic="true">Akses terbatas. Gunakan kredensial yang disimpan pada Cloudflare Secrets.</div>':'';
  const googleError=new URLSearchParams(location.search).get('google_error')||'';
  const googleErrors={not_configured:'Login Google belum diaktifkan. Konfigurasikan GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET pada Cloudflare.',cancelled:'Proses masuk dengan Google dibatalkan.',state:'Sesi keamanan Google kedaluwarsa atau tidak valid. Ulangi proses masuk.',account_unavailable:'Akun Google ini belum dapat digunakan. Hubungi pengelola Biner.',failed:'Verifikasi Google gagal. Silakan coba lagi.',unavailable:'Layanan autentikasi Google sedang tidak tersedia.'};
  const googleFeedback=!isControl&&googleError?'<div class="notice auth-google-error" role="alert">'+esc(googleErrors[googleError]||'Autentikasi Google tidak berhasil.')+'</div>':'';
  const googleIcon='<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 3.14 13.22l7.98 6.19C13.01 13.62 18.01 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.74 7.18l7.73 6C44.43 37.98 46.98 31.92 46.98 24.55z"/><path fill="#FBBC05" d="M11.12 28.59A14.4 14.4 0 0 1 10.35 24c0-1.59.27-3.13.77-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.86.92 7.52 3.14 10.78l7.98-6.19z"/><path fill="#34A853" d="M24 48c6.47 0 11.9-2.13 15.87-5.8l-7.73-6c-2.14 1.44-4.88 2.3-8.14 2.3-5.99 0-11-4.12-12.88-9.68l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  const googleButton=!isControl?'<div class="auth-google-separator"><span></span>ATAU<span></span></div><a class="auth-google" href="/api/auth/google/start">'+googleIcon+'<span>'+(isLogin?'Masuk':'Daftar')+' dengan Google</span></a>':'';
  const footer=!isControl?'<p class="auth-footer">'+(isLogin?'Belum terdaftar?':'Sudah punya akun?')+' <button type="button" data-tab="'+(isLogin?'register':'login')+'">'+(isLogin?'Buat akun':'Masuk')+'</button></p>':'';
  const legal=!isControl?'<p class="auth-legal">'+(isLogin?'Masuk dengan Google akan menggunakan nama dan email terverifikasi dari Google. ':'Dengan mendaftar, Anda menyetujui ')+(isLogin?'Baca ':'')+'<a href="/privacy">Kebijakan Privasi</a> dan <a href="/terms">Syarat dan Ketentuan</a>.</p>':'';
  const subtitle=isControl?(state.portal==='owner'?'Masuk ke ruang kendali Owner Biner.':'Masuk ke ruang operasional Admin Biner.'):isLogin?'Masuk ke akun BINER Anda.':'Buat akun BINER untuk memulai.';
  const publicStart=!isControl?'<div class="nx-public-auth-page">'+PUBLIC_HEADER_HTML+'<main class="nx-public-auth-main">':'';
  const publicEnd=!isControl?'</main>'+PUBLIC_FOOTER_HTML+'</div>':'';
  const authBrandHtml = isControl ? ${JSON.stringify(BINER_BRAND_DARK_HTML)} : ${JSON.stringify(BINER_BRAND_LIGHT_HTML)};
  const controlBack=isControl?'<a class="auth-control-back" href="/">Kembali ke beranda BINER</a>':'';
  return publicStart+'<div class="auth card '+(isControl?'auth-control':'auth-user')+'"><div class="nx-auth-brand"><a class="nx-auth-brand-link" href="/" aria-label="Kembali ke beranda BINER">'+authBrandHtml+'</a></div><div class="kicker">'+portalKicker+'</div><h1 class="title">'+title+'</h1><p class="muted auth-subtitle">'+subtitle+'</p>'+form+googleButton+googleFeedback+footer+legal+notice+controlBack+'</div>'+publicEnd;
}

function coinLogo(symbol,className=''){
 const code=String(symbol||'').toUpperCase();
 const file=code==='GOLD'?'paxg':code.toLowerCase();
 const names={BNB:'BNB',BTC:'Bitcoin',ETH:'Ethereum',PAXG:'PAX Gold',GOLD:'PAX Gold',SOL:'Solana',XRP:'XRP',USDT:'Tether'};
 const name=names[code];
 if(!name)return '';
 const extra=String(className||'').split(/\s+/).filter(function(x){return /^[a-z0-9_-]+$/i.test(x)}).join(' ');
 return '<span class="nx-coin-badge '+extra+' nx-coin-'+file+'"><img src="/coins/'+file+'.svg" alt="'+esc(name)+'" loading="lazy" decoding="async"></span>';
}
function walletValue(){return state.wallet.reduce((sum,w)=>sum+(Number(w.available||0)+Number(w.locked||0))*(w.asset==='USDT'?1:Number(w.price_usdt||0)),0)}
function maskPhone(value){ const digits=String(value||'').replace(/\D/g,''); return digits.length>6?digits.slice(0,3)+'***'+digits.slice(-3):digits||'-'; }

const HERO_SLIDES=[
 {name:'Data Protection',title:'Perlindungan Data yang Terpercaya',description:'Akun dilindungi melalui autentikasi, pengelolaan sesi, dan pencatatan aktivitas.',image:'/hero/1795070738028.webp'},
 {name:'Alternative Transactions',title:'Metode Deposit dan Penarikan Alternatif',description:'Ajukan transaksi, pantau statusnya, dan lihat proses peninjauan melalui dashboard.',image:'/hero/02-alternative-transactions.webp'},
 {name:'Expert Support',title:'Dukungan para ahli',description:'Pahami fitur, alur transaksi, dan informasi akun melalui pusat bantuan BINER.',image:'/hero/03-expert-support.webp'},
 {name:'Market Connectivity',title:'Menghubungkan pasar, menciptakan peluang',description:'Akses informasi pasar dan instrumen dalam satu ruang kerja BINER.',image:'/hero/1795070629700.webp'}
];

function isPublicLandingRoute(){
 const path=String(location.pathname||'/').replace(/\\/+$/,'')||'/';
 const auth=new URLSearchParams(location.search).get('auth');
 return state.portal==='user'&&(path==='/'||path==='/index.html')&&auth!=='login'&&auth!=='register';
}
function publicLandingMarketCard(symbol){
 const config={PAXG:{name:'PAXG',digits:2},BTC:{name:'BTC',digits:2},ETH:{name:'ETH',digits:2},USDT:{name:'USDT',digits:4}};
 const meta=config[symbol]||{name:symbol,digits:2};
 const row=(state.market||[]).find(function(item){return String(item.base||item.symbol||'').replace(/USDT$/,'').toUpperCase()===symbol;});
 const price=Number(row&&row.price),change=Number(row&&row.change24h);
 const hasPrice=Number.isFinite(price)&&price>0,hasChange=Number.isFinite(change);
 const priceText=hasPrice?'$ '+price.toLocaleString('en-US',{minimumFractionDigits:meta.digits,maximumFractionDigits:meta.digits}):'—';
 const changeText=hasChange?(change>=0?'▲ +':'▼ ')+Math.abs(change).toFixed(2)+'%':'Menunggu data';
 const changeClass=hasChange?(change>=0?'up':'down'):'';
 return '<article class="nx-public-ticker"><div class="nx-public-ticker-head">'+coinLogo(symbol,'nx-public-landing-coin')+'<b>'+meta.name+'</b></div><strong>'+priceText+'</strong><small class="'+changeClass+'">'+changeText+'</small></article>';
}
function publicLandingView(){
 const marketStatus=state.marketLive?'LIVE':state.marketStale?'SNAPSHOT':'DATA MENUNGGU';
 return '<div class="nx-public-landing" id="nx-public-top">'+
  PUBLIC_HEADER_HTML+
  '<section class="nx-public-hero" aria-labelledby="nx-public-title">'+
   '<div class="nx-public-hero-stage">'+
    '<div class="nx-public-hero-copy"><h1 id="nx-public-title">Ruang kerja aset digital dalam <span>satu ekosistem.</span></h1><p class="nx-public-lead">Pantau informasi pasar, kelola wallet multi-aset, dan jelajahi fitur Long atau Short dalam satu antarmuka yang responsif.</p></div>'+
    '<img class="nx-public-hero-art" src="/hero/biner-landing-hero.svg" alt="Ilustrasi ponsel trading, emas, Bitcoin dan Ethereum" width="440" height="440" fetchpriority="high">'+
   '</div>'+
  '</section>'+
  '<section class="run-block">'+
  '<div class="run-block__list marquee">'+
  '<div class="run-block__list-item"><div class="run-block__item-title">Global Forex<br>Awards</div><div class="run-block__item-desc">2024</div></div>'+
  '<div class="run-block__list-item"><div class="run-block__item-title">Forex Traders<br>Summit Dubai</div><div class="run-block__item-desc">2025</div></div>'+
  '<div class="run-block__list-item"><div class="run-block__item-title">Money Expo<br>Colombia</div><div class="run-block__item-desc">2025</div></div>'+
  '<div class="run-block__list-item"><div class="run-block__item-title">Money Expo<br>India</div><div class="run-block__item-desc">2025</div></div>'+
  '<div class="run-block__list-item"><div class="run-block__item-title">SVS<br>South Africa</div><div class="run-block__item-desc">2025</div></div>'+
  '<div class="run-block__list-item"><div class="run-block__item-title">SVS<br>Bahrain</div><div class="run-block__item-desc">2025</div></div>'+
  '<div class="run-block__list-item"><div class="run-block__item-title">Forex Expo<br>Dubai</div><div class="run-block__item-desc">2025</div></div>'+
  '</div>'+
  '<div aria-hidden="true" class="run-block__list marquee">'+
  '<div class="run-block__list-item"><div class="run-block__item-title">Global Forex<br>Awards</div><div class="run-block__item-desc">2024</div></div>'+
  '<div class="run-block__list-item"><div class="run-block__item-title">Forex Traders<br>Summit Dubai</div><div class="run-block__item-desc">2025</div></div>'+
  '<div class="run-block__list-item"><div class="run-block__item-title">Money Expo<br>Colombia</div><div class="run-block__item-desc">2025</div></div>'+
  '<div class="run-block__list-item"><div class="run-block__item-title">Money Expo<br>India</div><div class="run-block__item-desc">2025</div></div>'+
  '<div class="run-block__list-item"><div class="run-block__item-title">SVS<br>South Africa</div><div class="run-block__item-desc">2025</div></div>'+
  '<div class="run-block__list-item"><div class="run-block__item-title">SVS<br>Bahrain</div><div class="run-block__item-desc">2025</div></div>'+
  '<div class="run-block__list-item"><div class="run-block__item-title">Forex Expo<br>Dubai</div><div class="run-block__item-desc">2025</div></div>'+
  '</div>'+
  '</section>'+
  '<section class="nx-public-trust" aria-label="Keunggulan Biner">'+
   '<div class="nx-public-trust-item"><svg viewBox="0 0 24 24"><path d="M12 2 20 5v6c0 5-3.4 8.7-8 11-4.6-2.3-8-6-8-11V5l8-3Z"/><path d="m8.5 12 2.2 2.2 4.8-5"/></svg><b>Aman &amp;<br>Terpercaya</b></div>'+
   '<div class="nx-public-trust-item"><svg viewBox="0 0 24 24"><path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z"/></svg><b>Cepat &amp;<br>Stabil</b></div>'+
   '<div class="nx-public-trust-item"><svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 5h4M11 18h2"/></svg><b>Mobile-<br>First</b></div>'+
   '<div class="nx-public-trust-item"><svg viewBox="0 0 24 24"><path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/></svg><b>Ekosistem<br>Terpadu</b></div>'+
  '</section>'+
  '<section class="nx-public-market" aria-label="Harga aset terkini"><div class="nx-public-market-head"><span>ASET POPULER</span><span><i></i>'+marketStatus+'</span></div><div class="nx-public-tickers">'+['PAXG','BTC','ETH','USDT'].map(publicLandingMarketCard).join('')+'</div></section>'+
  '<section class="nx-public-promo-wrap" aria-label="Sorotan trading"><div class="nx-public-promo"><div class="nx-public-promo-copy"><span class="nx-public-promo-brand">BINER <span>Trade</span></span><h2>Trading Aset Digital Lebih Fleksibel</h2><p>PAXG · BTC · ETH · GOLD<br>Leverage · Long / Short</p></div><img class="nx-public-promo-art" src="/hero/biner-landing-promo.svg" alt="" loading="lazy" decoding="async"></div><div class="nx-public-dots" aria-hidden="true"><i></i><i></i><i></i><i></i></div></section>'+
  '<section class="nx-public-section" id="nx-public-features"><header class="nx-public-section-head"><small>FITUR BINERTRADE</small><h2>Semua aktivitas tersusun dalam satu ruang kerja.</h2><p>Antarmuka akun, pasar, dan transaksi dirancang agar alur penggunaan lebih mudah dipahami.</p></header>'+
   '<div class="nx-public-features">'+
    '<article class="nx-public-feature"><span class="nx-public-feature-icon"><svg viewBox="0 0 24 24"><path d="M3 7.5 12 3l9 4.5v12a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5v-12Z"/><path d="M3 8h18M16 14h5"/></svg></span><div><h3>Wallet Multi-aset</h3><p>Kelola saldo aset digital dalam satu akun.</p></div><span class="nx-public-feature-arrow">›</span></article>'+
    '<article class="nx-public-feature"><span class="nx-public-feature-icon"><svg viewBox="0 0 24 24"><path d="M4 20V12M10 20V7M16 20V3M22 20V10"/></svg></span><div><h3>Informasi Pasar</h3><p>Pantau pergerakan harga dan data pasar terkini.</p></div><span class="nx-public-feature-arrow">›</span></article>'+
    '<article class="nx-public-feature"><span class="nx-public-feature-icon"><svg viewBox="0 0 24 24"><path d="M7 3v18M7 3 3 7M7 3l4 4M17 21V3m0 18-4-4m4 4 4-4"/></svg></span><div><h3>Long / Short</h3><p>Buka posisi sesuai strategi pasar.</p></div><span class="nx-public-feature-arrow">›</span></article>'+
    '<article class="nx-public-feature"><span class="nx-public-feature-icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span><div><h3>Riwayat Aktivitas</h3><p>Lihat dan pantau semua transaksi akun.</p></div><span class="nx-public-feature-arrow">›</span></article>'+
   '</div></section>'+
  '<section class="nx-public-cta-wrap" id="nx-public-platform"><div class="nx-public-cta"><div class="nx-public-cta-copy"><h2>Mulai di Biner sekarang!</h2><p>Buat akun baru atau masuk ke akun yang sudah terdaftar.</p><div class="nx-public-cta-buttons"><a class="nx-public-btn primary" href="/?auth=register">Buat Akun →</a><a class="nx-public-btn secondary" href="/?auth=login">Login</a></div></div><img class="nx-public-cta-art" src="/hero/biner-landing-cta.svg" alt="" loading="lazy" decoding="async"></div></section>'+
  '<section class="nx-public-benefits" aria-label="Keunggulan layanan">'+
   '<div class="nx-public-benefit"><svg viewBox="0 0 24 24"><path d="M12 2 20 5v6c0 5-3.4 8.7-8 11-4.6-2.3-8-6-8-11V5l8-3Z"/><path d="m8.5 12 2.2 2.2 4.8-5"/></svg><b>Keamanan<br>Tingkat Tinggi</b></div>'+
   '<div class="nx-public-benefit"><svg viewBox="0 0 24 24"><path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z"/></svg><b>Akses<br>Cepat</b></div>'+
   '<div class="nx-public-benefit"><svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 5h4M11 18h2"/></svg><b>Optimasi<br>Mobile</b></div>'+
   '<div class="nx-public-benefit"><svg viewBox="0 0 24 24"><path d="M4 13v-2a8 8 0 0 1 16 0v2M4 13h3v6H5a2 2 0 0 1-2-2v-2a2 2 0 0 1 1-2Zm16 0h-3v6h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-1-2ZM17 20c-1 1-2.5 1.5-5 1.5"/></svg><b>Dukungan<br>Responsif</b></div>'+
  '</section>'+
  PUBLIC_FOOTER_HTML+
 '</div>';
}
function heroCarouselView(){
 return '<section class="nx-hero-carousel" id="nx-hero-carousel" aria-label="Sorotan Biner"><div class="nx-hero-track" id="nx-hero-track">'+HERO_SLIDES.map(function(slide,index){return '<article class="nx-hero-slide" data-hero-slide="'+index+'" aria-label="'+(index+1)+' dari '+HERO_SLIDES.length+' · '+esc(slide.name)+' · '+esc(slide.title)+'"><div class="nx-hero-art" aria-hidden="true"><img src="'+slide.image+'" alt="" loading="'+(index===0?'eager':'lazy')+'" decoding="async"></div></article>';}).join('')+'</div><div class="nx-hero-controls"><div class="nx-hero-indicators">'+HERO_SLIDES.map(function(slide,index){return '<button type="button" data-hero-go="'+index+'" aria-label="Tampilkan slide '+(index+1)+'" aria-pressed="'+(index===0?'true':'false')+'"></button>';}).join('')+'</div></div></section>';
}
function heroReducedMotion(){return Boolean(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function heroSetActive(index){
 const slides=HERO_SLIDES.length;
 state.heroIndex=((index%slides)+slides)%slides;
 document.querySelectorAll('[data-hero-go]').forEach(function(button){const active=Number(button.dataset.heroGo)===state.heroIndex;button.setAttribute('aria-pressed',active?'true':'false');button.classList.toggle('active',active);});
}
function heroGoTo(index){
 const track=$('#nx-hero-track');if(!track)return;
 state.heroIndex=((index%HERO_SLIDES.length)+HERO_SLIDES.length)%HERO_SLIDES.length;
 const target=track.children[state.heroIndex];if(target)track.scrollTo({left:target.offsetLeft-track.offsetLeft,behavior:heroReducedMotion()?'auto':'smooth'});
 heroSetActive(state.heroIndex);
}
function stopHeroCarousel(){if(state.heroTimer){window.clearInterval(state.heroTimer);state.heroTimer=null;}}
function initHeroCarousel(){
 const track=$('#nx-hero-track');if(!track)return;
 if(track.dataset.heroBound!=='true'){
  let scrollFrame=0;
  track.addEventListener('scroll',function(){
   if(scrollFrame)window.cancelAnimationFrame(scrollFrame);
   scrollFrame=window.requestAnimationFrame(function(){
    const slides=[...track.children];let nearest=0,delta=Infinity;
    slides.forEach(function(slide,index){const distance=Math.abs(slide.offsetLeft-track.offsetLeft-track.scrollLeft);if(distance<delta){delta=distance;nearest=index;}});
    state.heroIndex=nearest;heroSetActive(nearest);
   });
  },{passive:true});
  track.dataset.heroBound='true';
 }
 heroSetActive(state.heroIndex);
 if(heroReducedMotion()){stopHeroCarousel();return;}
 if(!state.heroTimer)state.heroTimer=window.setInterval(function(){heroGoTo(state.heroIndex+1);},5500);
}
function homeView(){
 const wallet=simulatorSampleWalletSummary();
 return '<div class="nx-home biner-simulator-home">'+
 '<section class="biner-sim-home"><div class="biner-sim-home-top"><span class="biner-sim-eyebrow">BINER SIMULATOR · MEMBER AREA</span><span class="biner-sim-tag">DATA CONTOH</span></div><div class="biner-sim-home-label">Saldo Simulasi Virtual</div><strong class="biner-sim-home-balance">'+simulatorSampleFormatIdr(wallet.total)+'</strong><p>Saldo IDR virtual untuk latihan kontrak Rise/Fall. Tidak dapat ditarik, ditransfer, dibeli, atau ditukar menjadi manfaat bernilai uang.</p><div class="biner-sim-home-actions"><button type="button" data-page="sim-wallet">Dompet Simulasi</button><button type="button" data-page="contracts">Kontrak Aktif</button><button type="button" data-page="results">Lihat Hasil</button></div></section>'+
 '<section class="nx-home-section"><div class="nx-home-section-title"><b>Ringkasan Simulasi</b><small>DATA CONTOH · IDR virtual</small></div><div class="biner-metric-grid"><article class="biner-metric-card"><small>Kontrak aktif</small><strong>2</strong><em>DATA CONTOH</em></article><article class="biner-metric-card"><small>P/L hari ini</small><strong>'+simulatorSampleFormatIdr(wallet.todayPnl,true)+'</strong><em>DATA CONTOH</em></article><article class="biner-metric-card"><small>Winrate aktual</small><strong>68,4%</strong><em>26 / 38 · contoh</em></article><article class="biner-metric-card"><small>Kontrak selesai</small><strong>38</strong><em>DATA CONTOH</em></article></div><div class="tiny">Seluruh angka merupakan data contoh dan belum terhubung ke wallet atau ledger.</div></section>'+
 '<section class="biner-panel"><div class="biner-panel-head"><div><h2>Instrumen Favorit</h2><p>Pilih instrumen untuk membuka Trading Workspace.</p></div><span class="biner-status-chip">MARKET REFERENCE</span></div><div class="biner-member-actions"><button type="button" data-page="trade" data-symbol="BTC">'+coinLogo('BTC','nx-token')+'<span>BTC/USD</span></button><button type="button" data-page="trade" data-symbol="ETH">'+coinLogo('ETH','nx-token')+'<span>ETH/USD</span></button><button type="button" data-page="trade" data-symbol="PAXG">'+coinLogo('PAXG','nx-token')+'<span>PAXG/USD</span></button><button type="button" data-page="trade" data-symbol="BNB">'+coinLogo('BNB','nx-token')+'<span>BNB/USD</span></button></div><div class="tiny">Harga pasar hanya menjadi referensi chart. Hasil kontrak simulasi mengikuti profil winrate Admin yang diungkapkan sebelum kontrak.</div></section>'+
 '<section class="biner-panel"><div class="biner-panel-head"><div><h2>Aktivitas Simulasi Terakhir</h2><p>Contoh riwayat kontrak virtual.</p></div><span class="biner-status-chip">DATA CONTOH</span></div><div class="biner-prototype-table-wrap"><table class="biner-prototype-table"><thead><tr><th>Referensi</th><th>Instrumen</th><th>Arah</th><th>Nilai</th><th>Hasil</th></tr></thead><tbody><tr><td>REF-DEMO-001</td><td>EUR/USD</td><td>RISE</td><td>Rp 50.000</td><td>+Rp 42.500</td></tr><tr><td>REF-DEMO-002</td><td>BTC/USD</td><td>FALL</td><td>Rp 25.000</td><td>−Rp 25.000</td></tr></tbody></table></div><button type="button" data-page="results">Lihat seluruh hasil</button></section></div>';
}
function transactionsView(){
 const rows=Array.isArray(state.transactions)?state.transactions:[];
 const count=k=>rows.filter(function(x){const t=String(x.type||'');return k==='all'||(k==='trade'?t.startsWith('trade_'):t===k)}).length;
 const filters=[['all','Semua'],['deposit','Deposit'],['withdraw','Withdraw'],['trade','Trade'],['exchange','Exchange']];
 return '<div class="nx-page nx-transaction-page"><header class="nx-page-title"><span><small>BINERTRADE ++</small><b>Riwayat Transaksi</b></span><button type="button" data-refresh aria-label="Refresh riwayat">↻</button></header>'+
 (state.transactionsError?'<div class="notice">Riwayat transaksi belum dapat dimuat: '+esc(state.transactionsError)+'</div>':'')+
 '<section class="nx-history-tools"><div class="nx-search"><span>⌕</span><input id="transaction-search" type="search" value="'+esc(state.txSearch||'')+'" placeholder="Cari transaksi, nominal, aset, status..."></div>'+
 '<div id="transaction-filter" class="nx-history-filters">'+filters.map(function(f){return '<button type="button" data-tx-filter="'+f[0]+'" class="'+((state.txFilter||'all')===f[0]?'active':'')+'">'+f[1]+' ('+count(f[0])+')</button>'}).join('')+'</div></section>'+
 '<section class="nx-history-context"><div><b>WALLET AKUN LAMA</b><small>Riwayat pada halaman ini adalah aktivitas wallet akun. Hasil kontrak simulasi IDR berada di halaman terpisah.</small></div><button type="button" data-page="results">Hasil Simulasi</button></section>'+
 '<section id="tx-results" class="nx-history-list">'+transactionHistoryRows()+'</section></div>';
}

const PROFIT_FIXTURE_ROWS=[
 {hoursAgo:1,symbol:'EUR/USD',side:'RISE',amount:50000,pnl:42500},
 {hoursAgo:3,symbol:'BTC/USD',side:'FALL',amount:25000,pnl:-25000},
 {daysAgo:1,symbol:'GOLD/USD',side:'RISE',amount:100000,pnl:85000},
 {daysAgo:2,symbol:'BTC/USD',side:'RISE',amount:50000,pnl:42500},
 {daysAgo:3,symbol:'EUR/USD',side:'FALL',amount:50000,pnl:-50000},
 {daysAgo:5,symbol:'GOLD/USD',side:'RISE',amount:100000,pnl:85000},
 {daysAgo:6,symbol:'BTC/USD',side:'RISE',amount:50000,pnl:42500},
 {daysAgo:12,symbol:'EUR/USD',side:'FALL',amount:25000,pnl:-25000}
];
function profitWibDate(now,daysAgo=0,hour=12){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const value=type=>Number(parts.find(part=>part.type===type)?.value);
 return new Date(Date.UTC(value('year'),value('month')-1,value('day')-daysAgo,hour-7,0,0,0));
}
function profitFixtureDate(row,now=new Date()){
 return Number.isFinite(row.hoursAgo)
  ?new Date(now.getTime()-row.hoursAgo*60*60*1000)
  :profitWibDate(now,row.daysAgo,12);
}
function profitFixtureTimeLabel(row){
 return profitFixtureDate(row).toLocaleString('id-ID',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'});
}
function profitFilteredRows(range,symbol,now=new Date()){
 const days=range==='today'?0:range==='7d'?6:29;
 const min=profitWibDate(now,days,0);
 const rows=PROFIT_FIXTURE_ROWS.map(row=>({...row,date:profitFixtureDate(row,now).toISOString()}));
 return rows.filter(row=>new Date(row.date)>=min&&new Date(row.date)<=now&&(symbol==='all'||row.symbol===symbol)).sort((a,b)=>new Date(a.date)-new Date(b.date));
}
function simulatorSampleWalletSummary(){
 const allRows=profitFilteredRows('30d','all');
 const todayRows=profitFilteredRows('today','all');
 const initial=12500000;
 const pnl=allRows.reduce((sum,row)=>sum+row.pnl,0);
 const locked=75000;
 const total=initial+pnl;
 return {initial,pnl,total,locked,available:total-locked,todayPnl:todayRows.reduce((sum,row)=>sum+row.pnl,0)};
}
function simulatorSampleFormatIdr(value,signed=false){
 const amount=Number(value)||0;
 const sign=amount<0?'−':signed&&amount>0?'+':'';
 return sign+'Rp '+Math.abs(amount).toLocaleString('id-ID');
}
function profitChartMarkup(rows){
 if(!rows.length)return '<div class="biner-profit-empty">Belum ada DATA CONTOH untuk kombinasi filter ini.</div>';
 const cumulative=[];let total=0;rows.forEach(row=>{total+=row.pnl;cumulative.push(total)});
 const low=Math.min(0,...cumulative),high=Math.max(1,...cumulative),span=Math.max(1,high-low);
 const x=i=>22+(i*(678/Math.max(1,cumulative.length-1)));
 const y=v=>150-((v-low)/span*112);
 const points=cumulative.map((v,i)=>x(i).toFixed(1)+','+y(v).toFixed(1)).join(' ');
 const firstX=x(0),lastX=x(cumulative.length-1),zeroY=y(0);
 const fillPoints=firstX+','+zeroY+' '+points+' '+lastX+',170';
 const labels=rows.map((r,i)=>'<span>'+new Date(r.date).toLocaleDateString('id-ID',{day:'2-digit',month:'short',timeZone:'Asia/Jakarta'})+'</span>');
 return '<svg class="biner-chart" viewBox="0 0 720 190" role="img" aria-label="Kurva profit DATA CONTOH untuk filter terpilih"><g stroke="rgba(130,164,197,.18)"><path d="M22 28H700M22 68H700M22 108H700M22 148H700"/></g><polygon points="'+fillPoints+'" fill="rgba(0,213,232,.12)"/><polyline points="'+points+'" fill="none" stroke="#00d5e8" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="'+lastX+'" cy="'+y(cumulative[cumulative.length-1])+'" r="5" fill="#00d5e8" stroke="#fff" stroke-width="2"/></svg><div class="biner-chart-labels">'+labels.join('')+'</div>';
}
function profitMetricsMarkup(rows){
 const wins=rows.filter(r=>r.pnl>0).length,losses=rows.length-wins,pnl=rows.reduce((sum,r)=>sum+r.pnl,0),rate=rows.length?Math.round(wins/rows.length*1000)/10:0,avg=rows.length?Math.round(pnl/rows.length):0;
 const wallet=simulatorSampleWalletSummary();
 const fmt=n=>(n<0?'−':'')+'Rp '+Math.abs(n).toLocaleString('id-ID');
 return '<section class="biner-metric-grid"><article class="biner-metric-card"><small>Dana Virtual (IDR)</small><strong>'+fmt(wallet.total)+'</strong><em>DATA CONTOH</em></article><article class="biner-metric-card"><small>P/L sesuai filter</small><strong>'+fmt(pnl)+'</strong><em>'+rows.length+' kontrak · DATA CONTOH</em></article><article class="biner-metric-card"><small>Winrate aktual</small><strong>'+rate.toLocaleString('id-ID')+'%</strong><em>'+wins+' menang / '+losses+' kalah</em></article><article class="biner-metric-card"><small>Rata-rata hasil</small><strong>'+fmt(avg)+'</strong><em>Per kontrak · DATA CONTOH</em></article></section>';
}
function profitHistoryMarkup(rows){
 if(!rows.length)return '<div class="biner-profit-empty">Tidak ada hasil contoh pada filter yang dipilih.</div>';
 return '<div class="biner-prototype-table-wrap"><table class="biner-prototype-table"><thead><tr><th>Waktu</th><th>Instrumen</th><th>Arah</th><th>Nilai</th><th>Hasil</th></tr></thead><tbody>'+rows.slice().reverse().map(row=>'<tr><td>'+new Date(row.date).toLocaleString('id-ID',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'})+'</td><td>'+row.symbol+'</td><td>'+row.side+'</td><td>Rp '+row.amount.toLocaleString('id-ID')+'</td><td style="color:'+(row.pnl>=0?'#20b981':'#ef5b63')+'">'+(row.pnl>0?'+':'')+'Rp '+row.pnl.toLocaleString('id-ID')+'</td></tr>').join('')+'</tbody></table></div>';
}
function profitView(){
 const rows=profitFilteredRows('7d','all');
 return '<div class="biner-profit-page"><header class="biner-page-heading"><div><small class="kicker">MEMBER AREA / ANALYTICS</small><h1>Dashboard Profit</h1><p>Analitik performa kontrak simulasi IDR virtual.</p></div><span class="biner-status-chip">DATA CONTOH</span></header><div class="biner-prototype-banner"><div><strong>PROTOTYPE · DATA CONTOH</strong>Seluruh angka berikut adalah fixture visual lokal. Tidak mengambil data akun dan tidak menulis saldo atau ledger.</div></div>'+
 '<section class="biner-panel"><div class="biner-panel-head"><div><h2>Filter Analitik</h2><p>Grafik, metrik, dan riwayat mengikuti filter terpilih.</p></div><span class="biner-status-chip">PRATINJAU LOKAL</span></div><div class="biner-form-grid"><label>Rentang Waktu<select id="biner-profit-range" data-profit-filter="range"><option value="today">Hari Ini</option><option value="7d" selected>7 Hari</option><option value="30d">30 Hari</option></select></label><label>Instrumen<select id="biner-profit-symbol" data-profit-filter="symbol"><option value="all" selected>Semua Instrumen</option><option value="EUR/USD">EUR/USD</option><option value="BTC/USD">BTC/USD</option><option value="GOLD/USD">GOLD/USD</option></select></label></div><p id="biner-profit-filter-summary" class="tiny" aria-live="polite">Pratinjau lokal · 7 Hari · Semua Instrumen · '+rows.length+' kontrak contoh</p></section>'+
 '<div id="biner-profit-metrics">'+profitMetricsMarkup(rows)+'</div>'+
 '<section class="biner-panel"><div class="biner-panel-head"><div><h2>Kurva Performa</h2><p>Kumulatif hasil pada rentang terpilih.</p></div><span class="biner-status-chip">DATA CONTOH</span></div><div id="biner-profit-chart">'+profitChartMarkup(rows)+'</div></section>'+
 '<section class="biner-panel"><div class="biner-panel-head"><div><h2>Riwayat Hasil</h2><p>Daftar kontrak simulasi sesuai filter.</p></div><span class="biner-status-chip">SIMULASI</span></div><div id="biner-profit-history">'+profitHistoryMarkup(rows)+'</div></section>'+
 '<div class="biner-member-actions"><button type="button" data-page="results">Buka Hasil Kontrak</button><button type="button" data-page="sim-wallet">Lihat Dompet Simulasi</button><button type="button" data-page="help">Pusat Bantuan</button></div></div>';
}
function updateProfitPreview(){
 const range=document.getElementById('biner-profit-range'),symbol=document.getElementById('biner-profit-symbol');
 if(!range||!symbol)return;
 const rows=profitFilteredRows(range.value,symbol.value);
 const rangeLabel=range.selectedOptions[0]?.textContent||'Rentang';
 const symbolLabel=symbol.selectedOptions[0]?.textContent||'Instrumen';
 const summary=document.getElementById('biner-profit-filter-summary');
 if(summary)summary.textContent='Pratinjau lokal · '+rangeLabel+' · '+symbolLabel+' · '+rows.length+' kontrak contoh · DATA CONTOH';
 const metrics=document.getElementById('biner-profit-metrics'),chart=document.getElementById('biner-profit-chart'),history=document.getElementById('biner-profit-history');
 if(metrics)metrics.innerHTML=profitMetricsMarkup(rows);
 if(chart)chart.innerHTML=profitChartMarkup(rows);
 if(history)history.innerHTML=profitHistoryMarkup(rows);
}
function memberBackControl(){
 return '<button type="button" class="biner-page-back" data-member-back aria-label="Kembali ke halaman sebelumnya"><span aria-hidden="true">←</span><span>Kembali</span></button>';
}
function memberPrototypeHeader(eyebrow,title,description){
 const secondary=['contracts','profit','sim-wallet','help'].includes(String(state.page||''));
 return (secondary?memberBackControl():'')+'<header class="biner-page-heading"><div><small class="kicker">'+esc(eyebrow)+'</small><h1>'+esc(title)+'</h1><p>'+esc(description)+'</p></div><span class="biner-status-chip">PROTOTYPE</span></header>';
}
function memberPrototypeNotice(copy){
 return '<div class="biner-prototype-banner"><div><strong>DATA CONTOH · SIMULASI VIRTUAL</strong>'+copy+'</div></div>';
}
function contractsView(){
 return '<div class="biner-member-page">'+memberPrototypeHeader('MEMBER AREA / CONTRACTS','Kontrak Aktif','Daftar kontrak contoh dalam ruang simulasi IDR.')+memberPrototypeNotice('Daftar ini berisi fixture UI. Tidak ada kontrak live, order, countdown, atau settlement yang dijalankan. Harga pasar hanya referensi tampilan; hasil kontrak mengikuti profil winrate Admin yang diungkapkan dan bukan ditentukan pergerakan pasar.')+
 '<section class="biner-metric-grid"><article class="biner-metric-card"><small>Kontrak terbuka</small><strong>2</strong><em>DATA CONTOH</em></article><article class="biner-metric-card"><small>Nilai tertahan</small><strong>Rp 75.000</strong><em>IDR virtual · contoh</em></article><article class="biner-metric-card"><small>Potensi payout</small><strong>85%</strong><em>Parameter contoh</em></article><article class="biner-metric-card"><small>Status engine</small><strong>NONAKTIF</strong><em>Prototype Stage 1</em></article></section>'+
 '<section class="biner-panel"><div class="biner-panel-head"><div><h2>Daftar Kontrak</h2><p>Baris contoh untuk rancangan layout</p></div><span class="biner-status-chip">2 CONTOH</span></div><div class="biner-prototype-table-wrap"><table class="biner-prototype-table"><thead><tr><th>Contract ID</th><th>Instrumen</th><th>Arah</th><th>Nilai</th><th>Referensi Pasar Awal</th><th>Sisa Waktu</th><th>Durasi</th><th>Status</th></tr></thead><tbody><tr><td>DEMO-OPEN-001</td><td>EUR/USD</td><td>RISE</td><td>Rp 50.000</td><td>1,08420 · CONTOH</td><td>00:42 · CONTOH</td><td>1 menit</td><td>OPEN · CONTOH</td></tr><tr><td>DEMO-OPEN-002</td><td>BTC/USD</td><td>FALL</td><td>Rp 25.000</td><td>96.420,00 · CONTOH</td><td>03:10 · CONTOH</td><td>5 menit</td><td>OPEN · CONTOH</td></tr></tbody></table></div></section>'+
 '<div class="biner-member-actions"><button type="button" data-page="trade">Buka Trading Workspace</button><button type="button" data-page="results">Lihat Results</button></div></div>';
}
function resultsView(){
 const rows=[
  {ref:'REF-DEMO-001',time:profitFixtureTimeLabel({hoursAgo:1}),instrument:'EUR/USD',direction:'RISE',amount:'Rp 50.000',entry:'1,08420',expiry:'1,08480',duration:'1 menit',payout:'85% · contoh',result:'+Rp 42.500',status:'WIN · CONTOH',positive:true},
  {ref:'REF-DEMO-002',time:profitFixtureTimeLabel({hoursAgo:3}),instrument:'BTC/USD',direction:'FALL',amount:'Rp 25.000',entry:'96.420,00',expiry:'96.450,00',duration:'5 menit',payout:'85% · contoh',result:'−Rp 25.000',status:'LOSS · CONTOH',positive:false},
  {ref:'REF-DEMO-003',time:profitFixtureTimeLabel({daysAgo:1}),instrument:'GOLD/USD',direction:'RISE',amount:'Rp 100.000',entry:'2.650,00',expiry:'2.651,20',duration:'15 menit',payout:'85% · contoh',result:'+Rp 85.000',status:'WIN · CONTOH',positive:true}
 ];
 const mobileCards=rows.map(function(row){
  return '<article class="biner-result-card"><header class="biner-result-card-head"><div><b>'+esc(row.ref)+'</b><small>'+esc(row.time)+'</small></div><span class="biner-result-status '+(row.positive?'positive':'negative')+'">'+esc(row.status)+'</span></header>'+
   '<div class="biner-result-instrument"><b>'+esc(row.instrument)+'</b><span>'+esc(row.direction)+'</span></div>'+
   '<div class="biner-result-grid">'+
    '<div class="biner-result-stat"><small>Nilai</small><b>'+esc(row.amount)+'</b></div>'+
    '<div class="biner-result-stat"><small>Durasi</small><b>'+esc(row.duration)+'</b></div>'+
    '<div class="biner-result-stat"><small>Referensi Pasar Awal</small><b>'+esc(row.entry)+'</b></div>'+
    '<div class="biner-result-stat"><small>Referensi Pasar Akhir</small><b>'+esc(row.expiry)+'</b></div>'+
    '<div class="biner-result-stat"><small>Payout</small><b>'+esc(row.payout)+'</b></div>'+
    '<div class="biner-result-stat"><small>Hasil</small><b class="'+(row.positive?'positive':'negative')+'">'+esc(row.result)+'</b></div>'+
   '</div><div class="biner-result-sample">DATA CONTOH · SIMULASI VIRTUAL</div></article>';
 }).join('');
 const desktopRows=rows.map(function(row){
  return '<tr><td>'+esc(row.ref)+'</td><td>'+esc(row.time)+'</td><td>'+esc(row.instrument)+'</td><td>'+esc(row.direction)+'</td><td>'+esc(row.amount)+'</td><td>'+esc(row.entry)+'</td><td>'+esc(row.expiry)+'</td><td>'+esc(row.duration)+'</td><td>'+esc(row.payout)+'</td><td class="'+(row.positive?'positive':'negative')+'">'+esc(row.result)+'</td><td>'+esc(row.status)+'</td></tr>';
 }).join('');
 return '<div class="biner-member-page">'+memberPrototypeHeader('MEMBER AREA / RESULTS','Hasil / Results','Ringkasan hasil kontrak simulasi dan contoh riwayat.')+memberPrototypeNotice('Seluruh nilai, hasil, winrate, dan catatan di halaman ini adalah data contoh. Harga referensi awal/akhir hanya informasi dan tidak menentukan hasil. Distribusi hasil mengikuti profil winrate Admin yang diungkapkan sebelum kontrak.')+
 '<section class="biner-metric-grid"><article class="biner-metric-card"><small>Kontrak selesai</small><strong>38</strong><em>DATA CONTOH</em></article><article class="biner-metric-card"><small>Menang</small><strong>26</strong><em>DATA CONTOH</em></article><article class="biner-metric-card"><small>Kalah</small><strong>12</strong><em>DATA CONTOH</em></article><article class="biner-metric-card"><small>Winrate</small><strong>68,4%</strong><em>26 dari 38 · contoh</em></article></section>'+
 '<section class="biner-panel"><div class="biner-panel-head"><div><h2>Riwayat Hasil</h2><p>Contoh tampilan settlement</p></div><span class="biner-status-chip">SIMULASI</span></div>'+
 '<div class="biner-results-mobile" aria-label="Riwayat hasil simulasi untuk layar ponsel">'+mobileCards+'</div>'+
 '<div class="biner-results-desktop biner-prototype-table-wrap"><table class="biner-prototype-table"><thead><tr><th>Referensi</th><th>Waktu</th><th>Instrumen</th><th>Arah</th><th>Nilai</th><th>Referensi Pasar Awal</th><th>Referensi Pasar Akhir</th><th>Durasi</th><th>Payout</th><th>Hasil</th><th>Status</th></tr></thead><tbody>'+desktopRows+'</tbody></table></div></section>'+
 '<div class="biner-member-actions"><button type="button" data-page="profit">Dashboard Profit</button><button type="button" data-page="sim-wallet">Dompet Simulasi</button><button type="button" data-page="help">Bantuan</button></div></div>';
}
function simWalletView(){
 const wallet=simulatorSampleWalletSummary();
 return '<div class="biner-member-page">'+memberPrototypeHeader('MEMBER AREA / VIRTUAL WALLET','Dompet Simulasi IDR','Saldo dan aktivitas virtual khusus rancangan simulasi Stage 1.')+memberPrototypeNotice('Ini adalah dompet virtual contoh. Nilai tidak dapat disetor, ditarik, ditransfer, atau ditukar dan tidak memiliki nilai ekonomi. Tidak terhubung ke wallet akun lama.')+
 '<section class="biner-wallet-hero"><small>ESTIMASI SALDO VIRTUAL</small><strong>'+simulatorSampleFormatIdr(wallet.total)+'</strong><span>DATA CONTOH · IDR SIMULASI</span><div><span>Tersedia <b>'+simulatorSampleFormatIdr(wallet.available)+'</b></span><span>Tertahan <b>'+simulatorSampleFormatIdr(wallet.locked)+'</b></span></div></section>'+
 '<section class="biner-metric-grid"><article class="biner-metric-card"><small>Alokasi awal virtual</small><strong>'+simulatorSampleFormatIdr(wallet.initial)+'</strong><em>Contoh awal</em></article><article class="biner-metric-card"><small>Nilai kontrak aktif</small><strong>'+simulatorSampleFormatIdr(wallet.locked)+'</strong><em>2 kontrak · contoh</em></article><article class="biner-metric-card"><small>Profit bersih</small><strong>'+simulatorSampleFormatIdr(wallet.pnl,true)+'</strong><em>Data contoh 30 hari</em></article><article class="biner-metric-card"><small>Wallet engine</small><strong>NONAKTIF</strong><em>Belum diimplementasikan</em></article></section>'+
 '<section class="biner-panel"><div class="biner-panel-head"><div><h2>Aktivitas Dompet</h2><p>Contoh ledger virtual · saldo tersedia setelah setiap baris</p></div><span class="biner-status-chip">DATA CONTOH</span></div><div class="biner-prototype-table-wrap"><table class="biner-prototype-table"><thead><tr><th>Waktu</th><th>Aktivitas</th><th>Masuk</th><th>Keluar</th><th>Saldo Tersedia</th></tr></thead><tbody><tr><td>Saldo awal</td><td>Alokasi virtual</td><td>'+simulatorSampleFormatIdr(wallet.initial)+'</td><td>—</td><td>'+simulatorSampleFormatIdr(wallet.initial)+'</td></tr><tr><td>'+profitFixtureTimeLabel({hoursAgo:3})+'</td><td>Penyelesaian REF-DEMO-002 · LOSS</td><td>—</td><td>Rp 25.000</td><td>Rp 12.475.000</td></tr><tr><td>'+profitFixtureTimeLabel({hoursAgo:1})+'</td><td>Reservasi REF-DEMO-001</td><td>—</td><td>Rp 50.000</td><td>Rp 12.425.000</td></tr><tr><td>'+profitFixtureTimeLabel({hoursAgo:1})+'</td><td>Hasil REF-DEMO-001 · WIN</td><td>Rp 92.500</td><td>—</td><td>Rp 12.517.500</td></tr><tr><td>30 hari · agregat</td><td>Hasil kontrak lainnya</td><td>Rp 180.000</td><td>—</td><td>'+simulatorSampleFormatIdr(wallet.total)+'</td></tr><tr><td>Hari ini</td><td>Reservasi DEMO-OPEN-001</td><td>—</td><td>Rp 50.000</td><td>Rp 12.647.500</td></tr><tr><td>Hari ini</td><td>Reservasi DEMO-OPEN-002</td><td>—</td><td>Rp 25.000</td><td>'+simulatorSampleFormatIdr(wallet.available)+'</td></tr></tbody></table></div></section>'+
 '<div class="biner-member-actions"><button type="button" data-page="contracts">Kontrak Aktif</button><button type="button" data-page="results">Hasil / Results</button><button type="button" data-page="help">Pusat Bantuan</button></div></div>';
}
function helpView(){
 const faqs=[['Apa itu Dompet Simulasi IDR?','Tampilan saldo virtual untuk latihan dan pratinjau antarmuka. Angka saat ini hanya data contoh, bukan dana pengguna.'],['Apakah saldo simulasi bisa dicairkan?','Tidak. Pada Tahap 1 seluruh kontrol transaksi simulasi masih berupa prototype dan belum tersambung ke engine atau ledger.'],['Apa fungsi Winrate Control?','Winrate Control adalah rancangan panel Admin untuk mengatur parameter simulasi virtual. Pada Tahap 1 pengaturan hanya dapat dipratinjau secara lokal dan belum disimpan.'],['Apakah modul LONG / SHORT lama sudah menjadi Rise / Fall?','Belum. Modul lama tetap terpisah dan disclosure-nya menyebut margin USDT serta settlement Admin. Pratinjau Rise / Fall baru masih nonaktif.'],['Bagaimana menghubungi dukungan?','Kanal kontak dukungan resmi belum tercantum pada dokumentasi implementasi yang tersedia. Informasi kontak belum diketahui.']];
 return '<div class="biner-member-page">'+memberPrototypeHeader('BINER / HELP CENTER','Pusat Bantuan','Panduan singkat penggunaan area anggota BINER.')+memberPrototypeNotice('Panduan ini menjelaskan batas fitur pada build Stage 1. Kanal dukungan resmi belum dikonfigurasi.')+
 '<section class="biner-panel"><div class="biner-panel-head"><div><h2>Pertanyaan Umum</h2><p>Informasi fitur dan status implementasi</p></div><span class="biner-status-chip">PANDUAN</span></div><div class="biner-faq-list">'+faqs.map(function(item,index){return '<details class="biner-faq-item" '+(index===0?'open':'')+'><summary>'+esc(item[0])+'</summary><p>'+esc(item[1])+'</p></details>';}).join('')+'</div></section>'+
 '<section class="biner-panel"><h2>Menu Anggota</h2><div class="biner-member-actions"><button type="button" data-page="contracts">Kontrak Aktif</button><button type="button" data-page="results">Hasil / Results</button><button type="button" data-page="sim-wallet">Dompet Simulasi IDR</button><button type="button" data-page="profit">Dashboard Profit</button></div></section>'+
 '<div class="tiny">Kontak dukungan: belum diketahui dari dokumentasi sumber yang tersedia.</div></div>';
}

function readProofDataUrl(blob){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>typeof reader.result==='string'?resolve(reader.result):reject(new Error('Format gambar tidak dapat dibaca.'));
    reader.onerror=()=>reject(new Error('Gagal membaca gambar.'));
    reader.readAsDataURL(blob);
  });
}
async function compressDepositProof(file){
  if(!file)throw new Error('Bukti transfer wajib dipilih.');
  const allowedExtensions=['jpg','jpeg','png','webp','gif','bmp','avif','heic','heif','tif','tiff','svg'];
  const extension=String(file.name||'').toLowerCase().split('.').pop();
  if(!(String(file.type||'').toLowerCase().startsWith('image/')||allowedExtensions.includes(extension)))throw new Error('Pilih file gambar. Format yang didukung bergantung pada browser, termasuk JPG, PNG, WEBP, GIF, BMP, AVIF, HEIC, HEIF, TIFF, dan SVG.');
  if(file.size>20*1024*1024)throw new Error('Ukuran file sumber maksimal 20 MB sebelum kompresi.');
  const maxBytes=1350000;
  let bitmap=null,releaseBitmap=()=>{};
  if(typeof createImageBitmap==='function'){
    try{bitmap=await createImageBitmap(file);releaseBitmap=()=>{if(bitmap&&typeof bitmap.close==='function')bitmap.close()}}catch{}
  }
  if(!bitmap){
    let objectUrl='';
    try{
      objectUrl=URL.createObjectURL(file);
      bitmap=await new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('decode'));image.src=objectUrl;});
      releaseBitmap=()=>{if(objectUrl)URL.revokeObjectURL(objectUrl)};
    }catch{if(objectUrl)URL.revokeObjectURL(objectUrl);throw new Error('Browser tidak dapat membaca format gambar ini. Simpan gambar sebagai JPG atau PNG, lalu unggah kembali.')}
  }
  try{
    const sourceWidth=Number(bitmap.width||bitmap.naturalWidth||0),sourceHeight=Number(bitmap.height||bitmap.naturalHeight||0);
    if(!sourceWidth||!sourceHeight)throw new Error('Dimensi gambar tidak valid.');
    const maxDimension=2400,initialScale=Math.min(1,maxDimension/Math.max(sourceWidth,sourceHeight));
    let width=Math.max(1,Math.round(sourceWidth*initialScale)),height=Math.max(1,Math.round(sourceHeight*initialScale));
    let quality=0.9,output=null;
    for(let attempt=0;attempt<24;attempt++){
      const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
      const context=canvas.getContext('2d');if(!context)throw new Error('Browser tidak dapat memproses gambar.');
      context.fillStyle='#ffffff';context.fillRect(0,0,width,height);context.drawImage(bitmap,0,0,width,height);
      output=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
      if(output&&output.size<=maxBytes)break;
      if(quality>0.62)quality=Math.max(0.60,quality-0.08);
      else{width=Math.max(1,Math.floor(width*0.82));height=Math.max(1,Math.floor(height*0.82));quality=0.86;}
    }
    if(!output||output.size>maxBytes)throw new Error('Gambar belum dapat diperkecil hingga 1,35 MB. Pilih gambar yang lebih sederhana.');
    const dataUrl=await readProofDataUrl(output);
    if(dataUrl.length>1850000)throw new Error('Hasil konversi gambar melewati batas pengiriman 1,35 MB.');
    return dataUrl;
  }finally{releaseBitmap();}
}
async function loadExchangeRate(){
 const panel=$('#exchange-rate');if(!panel)return;
 panel.textContent='Memuat kurs live…';
 try{
  const result=await api('/api/market?rates=exchange'),rate=Number(result.data&&result.data.rate);
  if(!Number.isFinite(rate)||rate<=0)throw new Error('Kurs live tidak valid.');
  state.exchangeRate=rate;state.exchangeRateSource=String(result.data.source||'ExchangeRate-API');state.exchangeRateUpdatedAt=result.data.updatedAt||new Date().toISOString();
  panel.innerHTML='<div><span>Kurs</span><b>1 USDT = Rp '+money(rate,2)+'</b></div><small>Sumber: '+esc(state.exchangeRateSource)+' · '+new Date(state.exchangeRateUpdatedAt).toLocaleTimeString('id-ID',{timeZone:'Asia/Jakarta',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false})+'</small>';
  updateExchangePreview();
 }catch(error){const current=$('#exchange-rate');if(current)current.innerHTML='<div><span>Kurs</span><b>Kurs live tidak tersedia</b></div><small>'+esc(error.message||'Kurs live belum tersedia.')+'</small>';}
}
function updateExchangePreview(){
 const field=$('#exchange-amount'),output=$('#exchange-received');if(!field||!output)return;
 const from=state.exchangeFrom||'IDR',rate=Number(state.exchangeRate||0),amount=Number(String(field.value||'').replace(',','.'));
 const received=rate>0&&Number.isFinite(amount)&&amount>0?(from==='IDR'?amount/rate:amount*rate):0;
 output.value=from==='IDR'?(received>0?received.toFixed(5):'0.00000'):(received>0?'Rp '+money(received,0):'Rp 0');
}
function pagedList(items,key,label='data'){
 const rows=Array.isArray(items)?items:[],pageSize=10,total=rows.length,totalPages=Math.max(1,Math.ceil(total/pageSize));
 state.listPages=state.listPages||{};
 const page=Math.min(totalPages,Math.max(1,Number(state.listPages[key])||1));
 state.listPages[key]=page;
 const start=(page-1)*pageSize,end=Math.min(start+pageSize,total);
 const pagination=total?'<div class="owner-data-pagination nx-list-pagination" aria-label="Pagination '+esc(label)+'"><span>Menampilkan '+(start+1)+'–'+end+' dari '+total.toLocaleString('id-ID')+' '+esc(label)+'</span><nav><button type="button" class="owner-page-arrow" data-list-page-key="'+esc(key)+'" data-list-page-action="prev" '+(page<=1?'disabled':'')+' aria-label="Halaman sebelumnya">‹</button><span class="owner-page-ellipsis">Halaman '+page+' / '+totalPages+'</span><button type="button" class="owner-page-arrow" data-list-page-key="'+esc(key)+'" data-list-page-action="next" '+(page>=totalPages?'disabled':'')+' aria-label="Halaman berikutnya">›</button></nav></div>':'';
 return {items:rows.slice(start,end),pagination,total,page,pageSize,totalPages};
}
function transactionHistoryRows(){
 const rows=Array.isArray(state.transactions)?state.transactions:[];
 const query=String(state.txSearch||'').trim().toLowerCase(),filter=state.txFilter||'all';
 const filtered=rows.filter(function(item){
  const type=String(item.type||'adjustment');
  if(filter==='deposit'&&type!=='deposit')return false;
  if(filter==='withdraw'&&type!=='withdraw')return false;
  if(filter==='trade'&&!type.startsWith('trade_'))return false;
  if(filter==='exchange'&&type!=='exchange')return false;
  if(filter==='adjustment'&&type!=='adjustment')return false;
  if(!query)return true;
  return [item.id,item.type,item.event_type,item.asset,item.status,item.note,item.detail,item.amount].join(' ').toLowerCase().includes(query);
 });
 if(!filtered.length)return '<div class="nx-history-empty"><span>▤</span><b>'+(rows.length?'Tidak ada transaksi yang cocok':'Belum ada transaksi')+'</b><small>'+(rows.length?'Ubah pencarian atau filter transaksi.':'Aktivitas transaksi akan tampil di sini.')+'</small></div>';
 const page=pagedList(filtered,'user-transactions','transaksi');
 return page.items.map(function(item){
  let detail={};try{detail=JSON.parse(item.detail||'{}')}catch{}
  const type=String(item.type||'adjustment'),status=String(item.status||'completed').toLowerCase();
  const statusText=status==='pending'?'Menunggu':status==='processing'?'Diproses':status==='approved'?'Disetujui':status==='paid'?'Dibayar':status==='sandbox_paid'?'Simulasi dibayar':status==='expired'?'Kedaluwarsa':status==='rejected'?'Ditolak':status==='settled'||status==='completed'?'Selesai':status==='failed'?'Gagal':status==='cancelled'||status==='canceled'?'Dibatalkan':'Status tidak dikenal';
  const statusFailed=['rejected','failed','expired','cancelled','canceled'].includes(status);
  const statusSettled=['approved','paid','sandbox_paid','settled','completed'].includes(status);
  const statusClass=statusFailed?'rejected':statusSettled?'settled':'pending';
  const asset=String(item.asset||'').toUpperCase(),amount=Number(item.amount??item.available??0);
  const trade=type==='trade_pending'||type==='trade_settled',margin=Number(detail.margin??amount);
  const cleanVisibleNote=value=>String(value||'').replace(/\\b(?:sandbox|simulasi)\\b/gi,'').replace(/\\s{2,}/g,' ').trim();
  const itemNote=cleanVisibleNote(item.note),settlementNote=cleanVisibleNote(detail.settlementNote),reviewNote=cleanVisibleNote(detail.reviewNote);
  const profit=detail.profitLoss===undefined?null:Number(detail.profitLoss),returned=detail.returnedBalance===undefined?null:Number(detail.returnedBalance);
  const delta=returned===null?null:Number((returned-margin).toFixed(4));
  let title=String(item.event_type||type).replaceAll('_',' ');
  if(type==='deposit')title='Deposit';if(type==='withdraw')title='Withdraw';if(type==='exchange')title='Exchange';if(trade)title='Trade';
  let amountText=asset==='IDR'?'Rp '+money(amount,0):money(amount,asset==='BTC'||asset==='ETH'?8:4)+' '+asset,extra='';
  if(trade){
   amountText=money(margin,4)+' USDT';
   extra='<div class="nx-tx-details"><div class="nx-tx-instrument">'+coinLogo(detail.symbol||asset,'nx-tx-coin')+'<b>'+esc(detail.symbol||asset)+'/USDT</b><span class="'+(String(detail.direction||'').toLowerCase()==='short'?'is-short':'is-long')+'">'+esc(String(detail.direction||'').toUpperCase())+'</span></div>'+
    '<div class="nx-tx-detail-row"><span>Margin dipotong</span><b class="negative">-'+money(margin,4)+' USDT</b></div>'+
    (profit===null?'':'<div class="nx-tx-detail-row"><span>Profit / Loss</span><b class="'+(profit>0?'positive':profit<0?'negative':'neutral')+'">'+(profit>0?'+':'')+money(profit,4)+' USDT</b></div>')+
    (returned===null?'':'<div class="nx-tx-detail-row"><span>Saldo kembali</span><b class="positive">'+money(returned,4)+' USDT</b></div>')+
    (delta===null?'':'<div class="nx-tx-detail-row nx-tx-balance"><span>Perubahan saldo</span><b class="'+(delta>0?'positive':delta<0?'negative':'neutral')+'">'+(delta>0?'+':'')+money(delta,4)+' USDT</b></div>')+
    (settlementNote?'<div class="nx-tx-detail-row"><span>Catatan settlement</span><b>'+esc(settlementNote)+'</b></div>':'')+
    (reviewNote?'<div class="nx-tx-detail-row"><span>Catatan Admin</span><b>'+esc(reviewNote)+'</b></div>':'')+
    (status==='pending'?'<small class="nx-tx-pending-note">Menunggu penyelesaian Admin.</small>':'')+'</div>';
  }else if(type==='exchange'){
   extra='<div class="nx-tx-details"><div class="nx-tx-detail-row"><span>Dikirim ('+esc(detail.from||'')+')</span><b class="negative">-'+money(detail.sentAmount,4)+' '+esc(detail.from||'')+'</b></div><div class="nx-tx-detail-row"><span>Diterima ('+esc(detail.to||'')+')</span><b class="positive">+'+money(detail.receivedAmount,4)+' '+esc(detail.to||'')+'</b></div></div>';
  }else if(type==='deposit'||type==='withdraw'){
   extra='<div class="nx-tx-details">'+(itemNote?'<div class="nx-tx-detail-row"><span>Catatan</span><b>'+esc(itemNote)+'</b></div>':'')+
    (detail.invoiceId?'<div class="nx-tx-detail-row"><span>Invoice Dipay</span><b>'+esc(detail.invoiceId)+'</b></div><div class="nx-tx-detail-row"><span>Total tagihan</span><b>Rp '+money(detail.total,0)+'</b></div><div class="nx-tx-detail-row"><span>Status pembayaran</span><b>'+esc(status==='sandbox_paid'?'Simulasi dibayar':status)+'</b></div><button type="button" class="secondary" data-dipay-restore="'+esc(item.id)+'">Lihat Tagihan QRIS</button>':'')+
    (reviewNote?'<div class="nx-tx-detail-row"><span>Catatan</span><b>'+esc(reviewNote)+'</b></div>':'')+'<div class="nx-tx-detail-row"><span>Nominal</span><b>'+amountText+'</b></div></div>';
  }else if(itemNote)extra='<div class="nx-tx-details"><small>'+esc(itemNote)+'</small></div>';
  const positive=(type==='deposit'&&(status==='approved'||status==='completed'||(status==='paid'&&!detail.sandbox)))||type==='exchange';
  const negative=type==='withdraw'&&status!=='rejected';
  const date=new Date(item.created_at||Date.now()).toLocaleString('id-ID',{timeZone:'Asia/Jakarta',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
  const direction=positive?'+':negative?'-':'';
  return '<details class="nx-history-card"><summary class="nx-history-summary"><div class="nx-history-head"><b>'+esc(title)+'</b><span class="nx-status '+statusClass+'">'+statusText+'</span></div><div class="nx-history-amount"><b class="'+(positive?'positive':negative?'negative':'')+'">'+direction+amountText+'</b><small class="nx-history-asset-label">'+coinLogo(asset,'nx-history-coin')+esc(asset)+' · '+esc(String(item.id||'').slice(0,12))+'</small></div><div class="nx-history-summary-foot"><span>'+esc(date)+'</span><span class="nx-history-expand-label">Lihat detail <i>＋</i></span></div></summary><div class="nx-history-accordion-body">'+(extra||'<div class="nx-tx-details"><small>Rincian tambahan tidak tersedia.</small></div>')+'</div></details>';
 }).join('')+page.pagination;
}
function depositView(){state.txTab='deposit';return '<div class="nx-page"><header class="nx-page-title"><button type="button" data-page="home">‹</button><span><small>BINERTRADE</small><b>Deposit IDR</b></span></header><section class="card">'+txPanel()+'</section></div>';}
function exchangeView(){
 const from=state.exchangeFrom||'IDR',to=from==='IDR'?'USDT':'IDR';
 const source=state.wallet.find(w=>w.asset===from)||{available:0,locked:0};
 const target=state.wallet.find(w=>w.asset===to)||{available:0,locked:0};
 const bal=Number(source.available||0),rate=Number(state.exchangeRate||0);
 const amount=Number(String(state.exchangeAmount||'').replace(',','.'));
 const received=rate>0&&amount>0?(from==='IDR'?amount/rate:amount*rate):0;
 const fromBalance=from==='IDR'?'Rp '+money(bal,0):money(bal,5);
 const toBalance=to==='IDR'?'Rp '+money(Number(target.available||0),0):money(Number(target.available||0),5);
 const preview=to==='IDR'?'Rp '+money(received,0):received.toFixed(5);
 const time=state.exchangeRateUpdatedAt?new Date(state.exchangeRateUpdatedAt).toLocaleTimeString('id-ID',{timeZone:'Asia/Jakarta',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}):'';
 return '<div class="nx-page nx-exchange-page"><header class="nx-page-title"><button type="button" data-page="home">‹</button><span><small>BINERTRADE ++</small><b>Transfer</b></span></header>'+
 '<section class="nx-exchange-heading"><h2>Penukaran Mata Uang</h2><span>'+from+' TO '+to+'</span></section>'+
 '<form id="exchange-form" class="nx-exchange-form"><input type="hidden" name="fromAsset" value="'+from+'"><input type="hidden" name="toAsset" value="'+to+'">'+
 '<section class="nx-exchange-card"><div class="nx-exchange-card-head"><span>Dari</span><b>Saldo: '+fromBalance+'</b></div><div class="nx-exchange-input-row"><span class="nx-exchange-asset '+(from==='IDR'?'is-idr':'')+'">'+(from==='IDR'?'<b>Rp</b> IDR':coinLogo(from,'nx-exchange-coin')+'<b>'+from+'</b>')+'</span><input id="exchange-amount" name="amount" type="number" min="1" max="'+(from==='IDR'?String(Math.floor(bal)):bal.toFixed(8).replace(/0+$/,'').replace(/\.$/,''))+'" step="'+(from==='IDR'?'1':'any')+'" inputmode="decimal" placeholder="0" value="'+esc(state.exchangeAmount||'')+'" required></div>'+
 '<div class="nx-exchange-all-row"><button type="button" class="nx-exchange-all-button" data-exchange-all '+(bal>0?'':'disabled')+'>Tukar Semua Saldo</button></div></section>'+
 '<button type="button" class="nx-exchange-switch" data-exchange-switch aria-label="Tukar arah penukaran">⇄</button>'+
 '<section class="nx-exchange-card nx-exchange-to"><div class="nx-exchange-card-head"><span>Ke</span><b>Saldo: '+toBalance+'</b></div><div class="nx-exchange-input-row"><span class="nx-exchange-asset">'+coinLogo(to,'nx-exchange-coin')+'<b>'+to+'</b></span><input id="exchange-received" type="text" value="'+preview+'" readonly></div></section>'+
 '<section id="exchange-rate" class="nx-exchange-rate"><div><span>Kurs</span><b>'+(rate>0?'1 USDT = Rp '+money(rate,2):'Memuat kurs...')+'</b></div><small>'+(state.exchangeRateSource?'Sumber: '+esc(state.exchangeRateSource):'Mengambil kurs dari penyedia live')+(time?' · '+time:'')+'</small></section>'+
 '<button type="submit" class="nx-exchange-submit">Konfirmasi Penukaran</button></form></div>';
}
function withdrawView(){state.txTab='withdraw';return '<div class="nx-page"><header class="nx-page-title"><button type="button" data-page="home">‹</button><span><small>BINERTRADE</small><b>Withdraw IDR</b></span></header><section class="card">'+txPanel()+'</section></div>';}
function txPanel(){
  const tab=state.txTab||'deposit';
  const idrWallet=state.wallet.find(function(w){return w.asset==='IDR';})||{available:0,locked:0};
  const bankList=['BCA','BNI','BRI','MANDIRI','CIMB NIAGA','DANAMON','JAGO','PERMATA','BSI','MEGA','BTN','OCBC','OVO','GOPAY','DANA'];
  if(tab==='history')return '<div class="row between"><h3>Riwayat Aktivitas</h3><button type="button" class="ghost" data-refresh>Refresh</button></div><div class="formgrid"><div><label>Pencarian</label><input id="transaction-search" value="'+esc(state.txSearch||'')+'" placeholder="ID, aset, jenis transaksi"></div><div><label>Filter Jenis</label><select id="transaction-filter"><option value="all" '+((state.txFilter||'all')==='all'?'selected':'')+'>Semua Aktivitas</option><option value="deposit" '+(state.txFilter==='deposit'?'selected':'')+'>Deposit</option><option value="withdraw" '+(state.txFilter==='withdraw'?'selected':'')+'>Withdrawal</option><option value="trade" '+(state.txFilter==='trade'?'selected':'')+'>Trading</option><option value="exchange" '+(state.txFilter==='exchange'?'selected':'')+'>Exchange</option><option value="adjustment" '+(state.txFilter==='adjustment'?'selected':'')+'>Penyesuaian / Registrasi</option></select></div></div><div id="tx-results">'+transactionHistoryRows()+'</div>';
  if(tab==='exchange')return '<h3>Transfer dan Exchange Aset</h3><div id="exchange-rate" class="notice">Memuat kurs USDT/IDR live…</div><form id="exchange-form"><label>Dari Aset</label><select name="fromAsset">'+['IDR','USDT','BTC','ETH','HT','TEST'].map(function(a){return '<option value="'+a+'" '+(a==='IDR'?'selected':'')+(a==='HT'||a==='TEST'?' disabled':'')+'>'+a+'</option>';}).join('')+'</select><label>Ke Aset</label><select name="toAsset">'+['USDT','IDR','BTC','ETH','HT','TEST'].map(function(a){return '<option value="'+a+'" '+(a==='HT'||a==='TEST'?' disabled':'')+'>'+a+'</option>';}).join('')+'</select><label>Nominal</label><input name="amount" inputmode="decimal" placeholder="Masukkan nominal" required><p class="tiny">USDT memakai kurs IDR live. BTC dan ETH mengikuti ticker live dikalikan kurs USDT/IDR. HT dan TEST belum memiliki kurs pasar live yang tervalidasi sehingga belum dapat ditukar.</p><button style="width:100%;margin-top:12px">Konfirmasi Exchange</button></form>';
  if(tab==='withdraw'){
    // Kebijakan internal: pengiriman bank eksternal diproses manual dan tidak ada pencairan bank otomatis.
    const verified=Number(state.user.is_verified)===1&&Boolean(state.user.account_number);
    const bankInfo='<div class="listrow"><div class="row between"><span class="muted">Bank</span><b>'+esc(state.user.bank||'-')+'</b></div><div class="row between"><span class="muted">No. rekening</span><b>'+esc(maskPrivateValue(state.user.account_number,state.showBankAccount))+'</b></div><div class="actions"><button type="button" class="ghost" data-reveal-bank>Lihat / Sembunyikan</button><button type="button" class="ghost" data-copy-value="'+esc(state.user.account_number||'')+'">Salin Rekening</button></div><div class="row between"><span class="muted">Atas nama</span><b>'+esc(state.user.account_name||'-')+'</b></div></div>';
    return '<h3>Ajukan Withdrawal IDR</h3><div class="row between"><span class="muted">Saldo IDR tersedia</span><b>Rp '+money(idrWallet.available,0)+'</b></div>'+bankInfo+(verified?'<form id="withdraw-form"><input type="hidden" name="asset" value="IDR"><label>Nominal penarikan (IDR)</label><input name="amount" type="number" min="1" max="'+Math.floor(Number(idrWallet.available||0))+'" step="1" inputmode="numeric" pattern="[0-9]+" placeholder="100000" required><button style="width:100%;margin-top:12px">Ajukan Penarikan IDR</button></form><div class="notice">Permintaan penarikan sedang dalam tinjauan, Harap lakukan pengecekan secara berkala di rekening terkait untuk melihat keberhasilan penarikan.</div>':'<div class="notice">Rekening harus terikat dan disetujui Admin pada deposit pertama sebelum withdrawal dapat diajukan.</div>');
  }

  if(state.dipayInvoice){
    const invoice=state.dipayInvoice, sandbox=Boolean(invoice.sandbox), status=String(invoice.status||'pending');
    const stateLabel=status==='paid'?(sandbox?'SIMULASI DIBAYAR':'PEMBAYARAN BERHASIL'):status==='expired'?'TAGIHAN KEDALUWARSA':'MENUNGGU PEMBAYARAN';
    const stateColor=status==='paid'&&!sandbox?'#28d6a0':status==='expired'?'#f07882':'#e9bf5c';
    const expired=invoice.expiresAt?new Date(invoice.expiresAt).toLocaleString('id-ID',{timeZone:'Asia/Jakarta',dateStyle:'medium',timeStyle:'short'}):'-';
    return '<section class="nx-dipay-invoice"><div class="row between"><h3>Tagihan QRIS Dipay</h3><span class="tag" style="color:'+stateColor+'">'+stateLabel+'</span></div>'+
      (sandbox?'<div class="notice"><b>MODE SANDBOX</b><br>Gunakan tombol Simulasi Bayar di dashboard Dipay. Pembayaran sandbox tidak menambah saldo Biner.</div>':'')+
      '<div class="nx-dipay-qr"><img src="'+esc(invoice.qrisImage)+'" alt="QRIS Dipay" loading="eager"><small>Scan dengan mobile banking atau e-wallet yang mendukung QRIS</small></div>'+
      '<div class="nx-dipay-info"><div><span>Nominal deposit</span><b>Rp '+money(invoice.amount,0)+'</b></div><div><span>Kode unik</span><b>Rp '+money(invoice.uniqueCode,0)+'</b></div><div><span>Biaya QRIS</span><b>Rp '+money(invoice.fee,0)+'</b></div><div class="total"><span>Total pembayaran</span><b>Rp '+money(invoice.total,0)+'</b></div></div>'+
      '<div class="nx-dipay-meta"><span>Invoice</span><b>'+esc(invoice.invoiceId||'-')+'</b><span>Berlaku sampai</span><b>'+esc(expired)+'</b><span>Biaya ditanggung</span><b>'+esc(invoice.feeBy==='customer'?'Pelanggan':'Merchant')+'</b><span>Jenis QRIS</span><b>'+esc(invoice.qrisType||'QRIS')+'</b></div>'+
      (status==='paid'&&!sandbox?'<div class="notice" style="border-color:#176b50;color:#a9f1d1;background:#0c2c22">Pembayaran berhasil diverifikasi Dipay. Saldo IDR sudah dikreditkan ke wallet Biner.</div>':'')+
      (status==='paid'&&sandbox?'<div class="notice">Simulasi pembayaran berhasil. Tidak ada saldo produksi yang ditambahkan.</div>':'')+
      (status==='expired'?'<div class="notice">Tagihan sudah kedaluwarsa. Buat tagihan QRIS baru untuk melanjutkan deposit.</div>':'')+
      '<div class="actions">'+(status==='pending'?'<a href="'+esc(invoice.payUrl)+'" target="_blank" rel="noopener noreferrer" class="nx-dipay-pay-link">Buka halaman pembayaran Dipay</a>':'')+
      '<button type="button" class="secondary" data-dipay-check>Periksa Status</button>'+(status!=='paid'||sandbox?'<button type="button" class="ghost" data-dipay-new>Buat Tagihan Baru</button>':'')+'</div></section>';
  }
  const bound=Boolean(state.user.account_number);
  const bankBinding=bound
    ? '<div class="notice"><b>Rekening Penarikan '+(Number(state.user.is_verified)===1?'Terverifikasi':'Menunggu Pemeriksaan Admin')+'</b><div class="tiny">'+esc(state.user.bank||'')+' · '+esc(maskPrivateValue(state.user.account_number,state.showBankAccount))+' · '+esc(state.user.account_name||'')+'</div><div class="actions"><button type="button" class="ghost" data-reveal-bank>Lihat / Sembunyikan</button><button type="button" class="ghost" data-copy-value="'+esc(state.user.account_number||'')+'">Salin Rekening</button></div>'+(Number(state.user.is_verified)===1?'':'<div class="tiny">Rekening sudah dikunci pada pengajuan deposit pertama dan dapat digunakan untuk withdrawal setelah disetujui Admin.</div>')+'</div>'
    : '<h3>Rekening Penarikan</h3><p class="tiny">Data rekening deposit pertama menjadi rekening withdrawal tetap setelah diperiksa Admin.</p><label>Pilih Bank / E-Wallet</label><select name="bank" required><option value="">Pilih bank</option>'+bankList.map(function(b){return '<option value="'+esc(b)+'">'+esc(b)+'</option>';}).join('')+'</select><label>Nomor Rekening</label><input name="accountNumber" inputmode="numeric" placeholder="1234567890" required><label>Nama Pemilik Rekening</label><input name="accountName" placeholder="Nama sesuai rekening" required>';
  return '<h3>Deposit IDR via QRIS</h3><div class="row between"><span class="muted">Saldo IDR saat ini</span><b>Rp '+money(idrWallet.available,0)+'</b></div><form id="dipay-form">'+bankBinding+
    '<label>Jumlah Deposit IDR (minimum Rp 2.000.000)</label><input name="amount" type="number" inputmode="numeric" pattern="[0-9]+" min="2000000" max="999999999999" step="1" placeholder="2000000" required>'+
    '<div class="presets">'+[2000000,3000000,5000000,10000000].map(function(v){return '<button type="button" class="secondary" data-deposit-preset="'+v+'">Rp '+money(v,0)+'</button>';}).join('')+'</div>'+
    '<label>Catatan referensi (opsional)</label><input name="referenceNote" maxlength="120" placeholder="Catatan deposit">'+
    '<button style="width:100%;margin-top:12px">Buat Tagihan QRIS</button></form>'+
    '<div class="notice">Tagihan QRIS berlaku 10 menit sesuai ketentuan Dipay. Saldo hanya bertambah setelah pembayaran live terverifikasi melalui webhook atau pemeriksaan status server.</div>';

}



async function adminView(){
  const [userResponse,auditResponse,koinOverview,koinPolicies]=await Promise.all([
    api('/api/admin/users'),
    api('/api/admin/audit'),
    api('/api/admin/koin/overview'),
    api('/api/admin/koin/policies')
  ]);
  const users=(userResponse.users||[]).filter(function(user){return user.role==='user';});
  const unassigned=(userResponse.unassigned||[]).filter(function(user){return user&&user.id;});
  const logs=(auditResponse.logs||[]).slice(0,30);
  const activeUsers=users.filter(function(user){return user.status==='ACTIVE';}).length;
  const verifiedMembers=users.filter(function(user){return user.status==='ACTIVE'&&Number(user.is_verified)===1;});
  const moneyKoin=function(value){return Number(value||0).toLocaleString('id-ID',{minimumFractionDigits:2,maximumFractionDigits:2});};
  const globalRows=koinPolicies.global||[];
  const userPolicies=koinPolicies.perUser||[];
  const currentGlobal=koinOverview.globalPolicy||null;
  const latestGlobal=globalRows[0]||null;
  const globalPolicyForControl=currentGlobal||latestGlobal;
  const globalValue=currentGlobal&&currentGlobal.targetWinrate!=null?Number(currentGlobal.targetWinrate).toFixed(2):(latestGlobal&&latestGlobal.target_winrate_bp!=null?(Number(latestGlobal.target_winrate_bp)/100).toFixed(2):'');
  const globalValueDisplay=globalValue?globalValue+'%':'Belum dikonfigurasi';
  const globalNeedsExplicitSet=!(currentGlobal&&currentGlobal.active);
  const globalStatus=currentGlobal&&currentGlobal.active?'AKTIF':'BELUM DISETEL';
  const globalHistory=globalRows.map(function(row){
    const time=row.created_at?new Date(row.created_at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'}):'-';
    return '<tr><td>'+esc(time)+'</td><td><b>'+esc(Number(row.target_winrate_bp/100).toFixed(2))+'%</b></td><td>v'+esc(row.version)+'</td><td>'+ (row.is_enabled?'AKTIF':'NONAKTIF')+'</td><td>'+esc(row.reason||'-')+'</td></tr>';
  }).join('')||'<tr><td colspan="5" class="empty">Belum ada policy Global. Nilai awal menunggu keputusan Admin.</td></tr>';
  const userPolicyRows=userPolicies.map(function(row){
    const time=row.created_at?new Date(row.created_at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'}):'-';
    return '<tr><td><b>'+esc(row.target_user_name||row.target_user_id||'-')+'</b></td><td>'+esc(Number(row.target_winrate_bp/100).toFixed(2))+'%</td><td>v'+esc(row.version)+'</td><td>'+(row.is_enabled?'AKTIF':'NONAKTIF')+'</td><td>'+esc(time)+'</td></tr>';
  }).join('')||'<tr><td colspan="5" class="empty">Belum ada override Per User.</td></tr>';
  const userRows=users.map(function(user){
    const frozen=user.status==='FROZEN';
    const created=user.created_at?new Date(user.created_at).toLocaleDateString('id-ID',{timeZone:'Asia/Jakarta',dateStyle:'medium'}):'-';
    const active=user.status==='ACTIVE';
    const provisionForm=active
      ? '<form id="admin-koin-provision-'+esc(user.id)+'-form" class="biner-admin-koin-provision-form"><input type="hidden" name="userId" value="'+esc(user.id)+'"><label>Tambah Koin<input name="amount" type="number" min="0.01" step="0.01" required placeholder="Jumlah Koin"></label><label>Alasan<input name="reason" type="text" minlength="5" maxlength="1000" required placeholder="Alasan provisioning"></label><button type="submit">Provision</button></form>'
      : '<small class="muted">Akun tidak aktif</small>';
    return '<tr><td><b>'+esc(user.display_name||'Anggota')+'</b><small>'+esc(user.phone||'-')+'</small></td><td>'+esc(created)+'</td><td><span class="tag '+(frozen?'warning':'success')+'">'+esc(user.status||'-')+'</span></td><td><span class="tag">'+(Number(user.is_verified)===1?'TERVERIFIKASI':'BELUM')+'</span></td><td><button type="button" class="'+(frozen?'secondary':'danger')+'" data-user-status="'+esc(user.id)+'|'+(frozen?'ACTIVE':'FROZEN')+'">'+(frozen?'Aktifkan':'Bekukan')+'</button>'+provisionForm+'</td></tr>';
  }).join('')||'<tr><td colspan="5" class="empty">Belum ada Member yang ditugaskan kepada Anda.</td></tr>';
  const unassignedRows=unassigned.map(function(user){
    const created=user.created_at?new Date(user.created_at).toLocaleDateString('id-ID',{timeZone:'Asia/Jakarta',dateStyle:'medium'}):'-';
    return '<tr><td><b>'+esc(user.display_name||'Member baru')+'</b><small>'+esc(created)+'</small></td><td><span class="tag">UNASSIGNED</span></td><td><button type="button" data-admin-claim-user="'+esc(user.id)+'">Ambil tanggung jawab</button></td></tr>';
  }).join('')||'<tr><td colspan="3" class="empty">Tidak ada Member dalam antrean.</td></tr>';
  const auditRows=logs.map(function(item){
    const time=item.created_at?new Date(item.created_at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'}):'-';
    return '<tr><td>'+esc(time)+'</td><td>'+esc(item.actor_email||'-')+'</td><td><b>'+esc(item.action||'-')+'</b><small>'+esc(item.entity_type||'')+' '+esc(item.entity_id||'')+'</small></td></tr>';
  }).join('')||'<tr><td colspan="3" class="empty">Belum ada catatan audit.</td></tr>';
  const active=['dashboard','users','winrate','audit-log'].includes(state.adminTab)?state.adminTab:'dashboard';
  state.adminTab=active;
  const nav=[['dashboard','⌂','Ringkasan'],['users','♙','Anggota'],['winrate','％','Winrate'],['audit-log','▤','Audit']];
  const navigation='<nav class="nx-admin-bottom" aria-label="Navigasi Admin">'+nav.map(function(item){return '<button type="button" data-admin-tab="'+item[0]+'" class="'+(active===item[0]?'active':'')+'"><b>'+item[1]+'</b>'+item[2]+'</button>';}).join('')+'</nav>';
  const panel=function(name,content){return '<section class="card span12" data-admin-panel="'+name+'"'+(active===name?'':' style="display:none"')+'>'+content+'</section>';};
  const dashboardStatus=currentGlobal&&currentGlobal.active?'WINRATE GLOBAL AKTIF':'WINRATE GLOBAL BELUM DISETEL';
  const currentIso=new Date().toISOString();
  const userPolicyById=new Map();
  userPolicies.filter(function(row){return !row.effective_at||row.effective_at<=currentIso;})
    .sort(function(a,b){
      const timeCompare=String(b.effective_at||'').localeCompare(String(a.effective_at||''));
      return timeCompare||Number(b.version||0)-Number(a.version||0);
    }).forEach(function(row){
      const key=String(row.target_user_id||'');
      if(key&&!userPolicyById.has(key))userPolicyById.set(key,row);
    });
  const perUserOptions=verifiedMembers.map(function(user){
    const policy=userPolicyById.get(String(user.id));
    const policyEffective=Boolean(policy&&Number(policy.is_enabled)===1&&(!policy.effective_at||policy.effective_at<=currentIso)&&(!policy.expires_at||policy.expires_at>currentIso));
    const value=policyEffective&&policy.target_winrate_bp!=null?(Number(policy.target_winrate_bp)/100).toFixed(2):globalValue;
    const source=policyEffective?'PER_USER':'GLOBAL';
    const label=(user.display_name||user.email||user.id)+(policyEffective?' · Override aktif':' · Mengikuti Global');
    return '<option value="'+esc(user.id)+'" data-winrate="'+esc(value)+'" data-scope="'+source+'">'+esc(label)+'</option>';
  }).join('');
  const perUserSelect=verifiedMembers.length
    ? '<select name="userId" data-admin-winrate-user-select required><option value="">Pilih Member terverifikasi</option>'+perUserOptions+'</select>'
    : '<select name="userId" data-admin-winrate-user-select disabled><option value="">Belum ada Member aktif terverifikasi</option></select>';
  const userSliderDisabled=verifiedMembers.length&&currentGlobal&&currentGlobal.active?'':' disabled';
  const winratePanel=
    '<h2>Pengaturan Winrate</h2><p class="muted">Atur persentase dengan menggeser slider. Perubahan tersimpan otomatis saat slider dilepas. Global berlaku sebagai nilai dasar; Per User hanya menggantikan Global untuk Member terpilih.</p>'+
    '<div class="biner-admin-koin-rule"><b>PENGALI OTOMATIS SISTEM</b><span>Ketika MENANG, sistem mengacak multiplier total 1,85x–1,95x termasuk modal. Berlaku sama untuk UP dan DOWN. Pengali tidak memiliki input atau pengaturan Admin.</span></div>'+
    '<section class="biner-admin-koin-policy-card"><div class="row between"><h3>Winrate Global</h3><span class="pill">'+esc(globalStatus)+'</span></div>'+
    '<p class="tiny">Versi saat ini: '+(globalPolicyForControl?'v'+esc(globalPolicyForControl.version)+' · '+esc(globalValue)+'%':esc(globalValueDisplay))+'</p>'+
    '<form id="admin-koin-global-form" class="biner-admin-koin-form"><label class="biner-admin-koin-slider-field">Persentase Winrate Global <output class="biner-admin-koin-slider-output" data-admin-winrate-value="global">'+esc(globalValueDisplay)+'</output><input class="biner-admin-koin-slider" name="targetWinrate" type="range" min="0" max="100" step="0.01" required value="'+esc(globalValue)+'" data-admin-winrate-slider="global" data-unconfigured="'+(globalNeedsExplicitSet?'true':'false')+'" aria-valuetext="'+esc(globalValueDisplay)+'" aria-label="Winrate Global"></label><input type="hidden" name="reason" value="Perubahan Winrate Global melalui slider Admin"><p class="tiny" data-admin-winrate-status="global">'+(globalNeedsExplicitSet?(globalValue?'Winrate Global belum aktif. Sentuh slider untuk mengaktifkan kembali atau ubah nilainya.':'Belum ada policy Global. Geser atau sentuh slider untuk menetapkan target pertama kali.'):'Geser ke kiri atau kanan. Nilai disimpan otomatis saat dilepas.')+'</p></form></section>'+
    '<section class="biner-admin-koin-policy-card"><h3>Winrate Per User</h3><p class="tiny">Pilih Member aktif dan terverifikasi, lalu geser slider. Tanpa override aktif, Member mengikuti Winrate Global.</p>'+
    '<form id="admin-koin-user-form" class="biner-admin-koin-form"><label>Member'+perUserSelect+'</label><label class="biner-admin-koin-slider-field">Persentase Winrate User <output class="biner-admin-koin-slider-output" data-admin-winrate-value="user">'+esc(globalValueDisplay)+'</output><input class="biner-admin-koin-slider" name="targetWinrate" type="range" min="0" max="100" step="0.01" required value="'+esc(globalValue)+'" data-admin-winrate-slider="user" data-unconfigured="false" aria-valuetext="'+esc(globalValueDisplay)+'" aria-label="Winrate Per User"'+userSliderDisabled+'></label><input type="hidden" name="reason" value="Perubahan Winrate Per User melalui slider Admin"><p class="tiny" data-admin-winrate-status="user">'+(currentGlobal&&currentGlobal.active?(verifiedMembers.length?'Pilih Member untuk memuat nilai Winrate efektifnya.':'Belum ada Member aktif terverifikasi. Override Per User belum dapat diatur.'):'Winrate Per User tersedia setelah Winrate Global aktif.')+'</p></form></section>'+
    '<h3>Riwayat Winrate Global</h3><div class="nx-admin-table-wrap"><table><thead><tr><th>Waktu</th><th>Winrate</th><th>Versi</th><th>Status</th><th>Alasan</th></tr></thead><tbody>'+globalHistory+'</tbody></table></div>'+
    '<h3>Riwayat Winrate Per User</h3><div class="nx-admin-table-wrap"><table><thead><tr><th>Member</th><th>Winrate</th><th>Versi</th><th>Status</th><th>Waktu</th></tr></thead><tbody>'+userPolicyRows+'</tbody></table></div>';
  return '<div class="nx-admin-console"><header class="nx-admin-toolbar"><div><small>BINER MEMBER v1.1</small><b>ADMIN CONTROL</b></div><button type="button" class="nx-admin-refresh" data-refresh aria-label="Muat ulang">↻</button></header>'+
    '<h1 class="title">Panel Admin</h1><p class="nx-admin-subtitle">Pengelolaan anggota, provisioning Koin, Winrate, dan audit.</p>'+
    panel('dashboard','<div class="biner-admin-sim-overview"><header class="biner-admin-sim-head"><div><small>STATUS SISTEM</small><h2>BINER Koin Engine</h2><p>'+esc(dashboardStatus)+'</p></div><span class="biner-status-chip">'+(currentGlobal&&currentGlobal.active?'WINRATE AKTIF':'MENUNGGU ADMIN')+'</span></header><div class="biner-admin-sim-metrics"><article><small>Member ditangani</small><strong>'+users.length+'</strong><em>Assignment aktif</em></article><article><small>Antrean UNASSIGNED</small><strong>'+unassigned.length+'</strong><em>Menunggu claim Admin</em></article><article><small>Akun Koin</small><strong>'+Number(koinOverview.accounts?.count||0)+'</strong><em>Provisioning tersimpan</em></article><article><small>Ronde selesai</small><strong>'+Number(koinOverview.rounds?.finished||0)+'</strong><em>Hasil settlement</em></article></div><div class="notice">'+(currentGlobal&&currentGlobal.active?'Winrate Global aktif. Perubahan berikutnya hanya berlaku untuk ronde baru.':'Winrate Global belum dikonfigurasi atau tidak aktif. Admin harus menetapkan target 0–100% sebelum ronde baru dapat dimulai.')+' Setiap perubahan policy tercatat di audit. Audit policy: '+Number(koinOverview.policyAuditCount||0)+' catatan.</div><button type="button" data-admin-tab="users">Kelola Anggota</button> <button type="button" data-admin-tab="winrate" class="secondary">Atur Winrate</button></div>')+
    panel('users','<section class="biner-admin-assignment-queue"><div class="row between"><h2>Antrean Member</h2><span class="pill">'+unassigned.length+' belum ditugaskan</span></div><p class="tiny">Claim pertama mengunci satu Admin penanggung jawab. Member lama tetap UNASSIGNED sampai diklaim.</p><div class="nx-admin-table-wrap"><table><thead><tr><th>Member</th><th>Status</th><th>Aksi</th></tr></thead><tbody>'+unassignedRows+'</tbody></table></div></section><div class="row between"><h2>Member Ditugaskan kepada Anda</h2><span class="pill">'+users.length+' akun</span></div><div class="nx-admin-table-wrap"><table><thead><tr><th>Anggota</th><th>Terdaftar</th><th>Status</th><th>Verifikasi</th><th>Aksi / Provisioning Koin</th></tr></thead><tbody>'+userRows+'</tbody></table></div>')+
    panel('winrate',winratePanel)+
    panel('audit-log','<h2>Audit Log</h2><div class="nx-admin-table-wrap"><table><thead><tr><th>Waktu</th><th>Pelaku</th><th>Aksi / Entitas</th></tr></thead><tbody>'+auditRows+'</tbody></table></div>')+
    navigation+'</div>';
}
async function ownerView(){
  const [system,adminAccounts,auditResponse]=await Promise.all([api('/api/owner/system'),api('/api/owner/admins'),api('/api/owner/audit')]);
  state.systemPaused=Boolean(system.system&&system.system.paused);
  state.systemPauseReason=system.system&&system.system.reason||'';
  const admins=adminAccounts.admins||[];
  const logs=(auditResponse.logs||[]).slice(0,30);
  const activeAdmins=admins.filter(function(item){return item.status==='ACTIVE';}).length;
  const adminRows=admins.map(function(item){
    const date=item.created_at?new Date(item.created_at).toLocaleDateString('id-ID',{timeZone:'Asia/Jakarta'}):'-';
    const deleteAction=item.status==='CLOSED'?'':'<button type="button" class="danger" data-owner-admin-delete="'+esc(item.id)+'">Nonaktifkan permanen</button>';
    return '<div class="owner-admin-row"><div><b>'+esc(item.display_name||'Admin')+'</b><small>'+esc(item.status||'-')+' · '+esc(date)+'</small></div><div class="owner-admin-actions">'+deleteAction+'</div></div>';
  }).join('')||'<div class="owner-data-empty">Belum ada akun Admin.</div>';
  const auditRows=logs.map(function(item){
    const time=item.created_at?new Date(item.created_at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'}):'-';
    return '<tr><td>'+esc(time)+'</td><td>'+esc(item.actor_email||'-')+'</td><td><b>'+esc(item.action||'-')+'</b><small>'+esc(item.entity_type||'')+' '+esc(item.entity_id||'')+'</small></td></tr>';
  }).join('')||'<tr><td colspan="3" class="owner-data-empty">Belum ada catatan audit.</td></tr>';
  const active=['home','admins','system'].includes(state.ownerTab)?state.ownerTab:'home';
  const systemPanel='<section class="owner-system-card"><div class="owner-system-head"><div><small>KONTROL SISTEM</small><b>'+(state.systemPaused?'APLIKASI DIJEDA':'APLIKASI AKTIF')+'</b><span>'+esc(state.systemPauseReason||'Tidak ada catatan jeda.')+'</span></div><span class="owner-system-pill">OWNER</span></div><form id="owner-system-form" class="owner-system-form"><input type="hidden" name="paused" value="'+(state.systemPaused?'false':'true')+'"><label>Catatan '+(state.systemPaused?'resume':'pause')+'<input name="reason" maxlength="180" placeholder="Alasan singkat" '+(state.systemPaused?'':'required minlength="5"')+'></label><button type="submit" class="'+(state.systemPaused?'secondary':'danger')+'">'+(state.systemPaused?'Resume aplikasi':'Pause aplikasi')+'</button></form></section>';
  const adminPanel='<section class="owner-admin-panel"><header><div><small>AKSES ADMIN</small><h2>Kelola Admin</h2><p>Buat akun Admin atau nonaktifkan akses yang sudah tidak digunakan.</p></div></header><form id="owner-admin-create-form" class="owner-admin-form"><label>ID Admin<input name="username" minlength="3" maxlength="40" pattern="[A-Za-z0-9_.-]+" autocomplete="off" required placeholder="ID Admin"></label><label>Password<input name="password" type="password" minlength="10" maxlength="128" autocomplete="new-password" required placeholder="Minimal 10 karakter"></label><button type="submit">Tambah Admin</button></form><div class="owner-admin-list">'+adminRows+'</div></section>';
  const nav=[['home','⌂','Ringkasan'],['admins','♙','Kelola Admin'],['system','⚙','Kontrol Sistem']];
  const navigation='<nav class="owner-bottom-nav" aria-label="Navigasi Owner">'+nav.map(function(item){return '<button type="button" data-owner-tab="'+item[0]+'" class="'+(active===item[0]?'active':'')+'" '+(active===item[0]?'aria-current="page"':'')+'><i aria-hidden="true">'+item[1]+'</i><span>'+item[2]+'</span></button>';}).join('')+'</nav>';
  const panel=function(name,content){return '<section class="owner-tab-panel" data-owner-panel="'+name+'"'+(active===name?'':' hidden')+'>'+content+'</section>';};
  const home='<div class="owner-home-grid"><div class="owner-summary-grid owner-home-cards"><section class="owner-summary-card"><small>♙ &nbsp; ADMIN AKTIF</small><strong>'+activeAdmins+'</strong><span>Akun Admin dengan akses aktif</span></section><section class="owner-summary-card owner-system-summary"><small>◉ &nbsp; STATUS SISTEM</small><strong class="'+(state.systemPaused?'is-paused':'is-active')+'">'+(state.systemPaused?'DIJEDA':'AKTIF')+'</strong><span>'+esc(state.systemPauseReason||'Sistem berjalan normal.')+'</span></section><section class="owner-summary-card"><small>▤ &nbsp; AUDIT LOG</small><strong>'+logs.length+'</strong><span>Catatan terbaru yang dimuat</span></section></div><section class="owner-admin-panel"><h2>Catatan Operasional</h2><div class="owner-data-table-scroll"><table class="owner-data-table"><thead><tr><th>Waktu</th><th>Pelaku</th><th>Aksi</th></tr></thead><tbody>'+auditRows+'</tbody></table></div></section></div>';
  return '<div class="owner-console owner-console-shell"><header class="owner-shell-header"><div><div class="kicker">BINER OWNER CONSOLE</div><h1 class="title">'+(active==='home'?'Ringkasan Owner':active==='admins'?'Kelola Admin':'Kontrol Sistem')+'</h1><p>Kontrol akses dan status sistem BINER v1.1.</p></div><button type="button" class="ghost" id="logout">Keluar</button></header>'+panel('home',home)+panel('admins',adminPanel)+panel('system',systemPanel)+navigation+'</div>';
}
function maskPrivateValue(value,show){
  const text=String(value||'');
  if(!text)return '-';
  if(show)return text;
  if(text.length<=4)return '••••';
  return text.slice(0,2)+'••••••'+text.slice(-4);
}
function legacyProfileView(){
  const phone=String(state.user.phone||state.user.email||'');
  const account=String(state.user.account_number||'');
  const bankInfo=account
    ? '<section class="card span12"><h3>Rekening Penarikan</h3><div class="row between"><span class="muted">Status</span><b>'+(Number(state.user.is_verified)===1?'TERIKAT & DISETUJUI':'TERIKAT · MENUNGGU PERSETUJUAN')+'</b></div><div class="row between"><span class="muted">Bank</span><b>'+esc(state.user.bank||'-')+'</b></div><div class="row between"><span class="muted">No. rekening</span><b>'+esc(maskPrivateValue(account,state.showBankAccount))+'</b></div><div class="row between"><span class="muted">Atas nama</span><b>'+esc(state.user.account_name||'-')+'</b></div><div class="actions"><button type="button" class="ghost" data-reveal-bank>Lihat / Sembunyikan</button><button type="button" class="ghost" data-copy-value="'+esc(account)+'">Salin Nomor Rekening</button></div><div class="tiny">Rekening withdrawal dikunci dari deposit pertama.</div></section>'
    : '<section class="card span12"><h3>Rekening Penarikan</h3><p class="muted">Rekening akan diikat saat deposit IDR pertama diajukan dengan bukti transfer dan data rekening.</p><button data-page="deposit">Daftarkan Rekening melalui Deposit</button></section>';
  const idr=state.wallet.find(function(w){return w.asset==='IDR';})||{available:0,locked:0};
  const usdt=state.wallet.find(function(w){return w.asset==='USDT';})||{available:0,locked:0};
  const adminLinks=['admin','owner'].includes(state.user.role)?'<section class="card span12"><div class="row between"><div><h3>Administration</h3><div class="muted">Monitoring aktivitas dan persetujuan</div></div><button data-page="admin">Buka Admin</button></div>'+(state.user.role==='owner'?'<div class="actions"><button data-page="owner">Buka Owner Console</button></div>':'')+'</section>':'';
  return '<div class="kicker">ACCOUNT</div><h1 class="title">Profil & Keamanan</h1><div class="grid"><section class="card span6"><div class="brandmark">'+esc((state.user.display_name||'N')[0].toUpperCase())+'</div><h2>'+esc(state.user.display_name)+'</h2><div class="muted">Nomor WhatsApp: '+esc(maskPrivateValue(phone,state.showPhone))+'</div><div class="actions"><button type="button" class="ghost" data-reveal-phone>Lihat / Sembunyikan</button><button type="button" class="ghost" data-copy-value="'+esc(phone)+'">Salin Nomor</button></div><div class="actions"><span class="pill">'+esc(state.user.role.toUpperCase())+'</span><span class="pill">'+esc(state.user.status)+'</span><span class="pill">'+(Number(state.user.is_verified)===1?'TERVERIFIKASI':'BELUM TERVERIFIKASI')+'</span></div><form id="profile-form"><label>Nama tampilan</label><input name="name" value="'+esc(state.user.display_name)+'" required minlength="2"><button style="width:100%;margin-top:10px">Simpan Profil</button></form><button class="secondary" id="logout" style="width:100%;margin-top:12px">Keluar</button></section>'+
  '<section class="card span6"><h3>Ringkasan Wallet</h3><div class="tiny">Saldo IDR tersedia</div><div class="balance" style="font-size:28px">Rp '+money(idr.available,0)+'</div><div class="tiny">Saldo USDT tersedia</div><div class="balance" style="font-size:28px">'+money(usdt.available,4)+' USDT</div><div class="actions"><button data-page="deposit">Deposit</button><button class="secondary" data-page="withdraw">Withdraw</button></div><div class="actions"><button class="secondary" data-page="exchange">Transfer / Exchange</button><button class="secondary" data-page="transactions" data-tx-tab="history">Riwayat</button></div></section>'+bankInfo+
  '<section class="card span12"><h3>Keamanan Akun</h3><form id="password-form"><label>Password saat ini</label><input name="currentPassword" type="password" autocomplete="current-password" required><label>Password baru (10–128 karakter)</label><input name="newPassword" type="password" autocomplete="new-password" minlength="10" maxlength="128" required><button style="width:100%;margin-top:12px">Ubah Password</button></form><p class="tiny">Setelah perubahan password, sesi akun ini akan diperbarui oleh server.</p></section>'+adminLinks+'</div>';
}
function accountSettingsView(){
 const user=state.user||{};
 return '<div class="nx-page nx-account-settings"><header class="nx-page-title"><button type="button" data-page="profile" aria-label="Kembali ke profil">‹</button><span><small>BINER ACCOUNT</small><b>Pengaturan Akun</b></span></header>'+
 '<section class="nx-profile-panel nx-profile-settings"><div class="nx-panel-heading"><span class="nx-panel-icon" aria-hidden="true">✎</span><span><b>Informasi Profil</b><small>Perbarui nama tampilan akun</small></span></div><form id="profile-form" class="nx-profile-settings-form"><label for="profile-display-name">Nama tampilan</label><input id="profile-display-name" name="name" type="text" value="'+esc(user.display_name||'')+'" minlength="2" maxlength="70" autocomplete="name" required><button type="submit">Simpan Profil</button></form></section>'+
 '<section class="nx-profile-panel nx-profile-settings"><div class="nx-panel-heading"><span class="nx-panel-icon" aria-hidden="true">♢</span><span><b>Keamanan Akun</b><small>Perbarui kata sandi akun</small></span></div><form id="password-form" class="nx-profile-settings-form"><label for="profile-current-password">Password saat ini</label><input id="profile-current-password" name="currentPassword" type="password" autocomplete="current-password" maxlength="128" required><label for="profile-new-password">Password baru</label><input id="profile-new-password" name="newPassword" type="password" autocomplete="new-password" minlength="10" maxlength="128" required><button type="submit">Ubah Password</button></form><small class="nx-profile-settings-note">Password baru harus 10–128 karakter. Setelah perubahan berhasil, sesi lain akan diakhiri.</small></section></div>';
}
function profileView(){
 if(state.user&&state.user.role!=='user')return legacyProfileView();
 const user=state.user||{}, phone=String(user.phone||user.email||''), account=String(user.account_number||'');
 const isVerified=Number(user.is_verified)===1||user.is_verified===true;
 const total=state.walletTotalIdr;
 const usdt=state.wallet.find(function(w){return w.asset==='USDT';})||{available:0,locked:0};
 const accountName=isVerified&&user.account_name?user.account_name:(user.display_name||maskPhone(phone));
 const bank=account?
  '<section class="nx-profile-panel"><div class="nx-panel-heading"><span class="nx-panel-icon">▤</span><span><b>Rekening Wallet Akun Lama</b><small>Rekening pada modul akun lama</small></span><strong class="nx-status settled">TERKAIT</strong></div>'+
  '<div class="nx-profile-row"><span>Bank / E-Wallet</span><b>'+esc(user.bank||'—')+'</b></div>'+
  '<div class="nx-profile-row"><span>Nomor rekening</span><div class="nx-account-value"><b>'+esc(maskPrivateValue(account,state.showBankAccount))+'</b><button type="button" data-reveal-bank aria-label="Tampilkan / sembunyikan">◉</button><button type="button" data-copy-value="'+esc(account)+'" aria-label="Salin nomor rekening">▢</button></div></div>'+
  '<div class="nx-profile-row"><span>Atas nama</span><b>'+esc(user.account_name||'—')+'</b></div>'+
  '<div class="nx-account-note">Rekening ini mengikuti pengaturan modul wallet akun lama dan digunakan pada proses penarikan. Terpisah dari Dompet Simulasi IDR.</div></section>'
  :'<section class="nx-profile-panel"><div class="nx-panel-heading"><span class="nx-panel-icon">▤</span><span><b>Rekening Wallet Akun Lama</b><small>Rekening pada modul akun lama</small></span><strong class="nx-status pending">BELUM ADA</strong></div><div class="nx-empty-account"><b>Rekening belum terhubung</b><small>Rekening wallet akun lama akan muncul setelah proses deposit pada modul lama.</small><button type="button" data-page="deposit">Buka Deposit</button></div></section>';
 return '<div class="nx-page nx-profile biner-profile-simulator">'+
 '<header class="nx-page-title"><span><small>BINER MEMBER AREA</small><b>Profil &amp; Keamanan</b></span><strong>Akun Saya</strong></header>'+
 '<section class="nx-profile-hero biner-profile-identity"><div class="nx-profile-account"><span class="nx-profile-logo"><img src="/brand/biner-favicon.webp" alt="BINER" width="96" height="96"></span><div><small>IDENTITAS AKUN</small><div class="nx-account-id"><b>'+esc(accountName)+'</b><button type="button" data-copy-value="'+esc(accountName)+'" aria-label="Salin nama akun">▢</button></div><span class="nx-verified">'+(isVerified?'◈ TERVERIFIKASI':'◈ BELUM TERVERIFIKASI')+'</span><small>'+esc(maskPhone(phone))+'</small></div></div><div class="biner-profile-identity-action"><span>Kelola identitas, kata sandi, dan keamanan akun.</span><button type="button" data-page="account-settings">Pengaturan Akun</button></div></section>'+
 '<section class="nx-profile-sim-link"><div><small>DOMPET SIMULASI IDR</small><b>Saldo virtual terpisah</b><span>DATA CONTOH · non-tunai · tidak terhubung ke wallet akun lama</span></div><button type="button" data-page="sim-wallet">Buka Dompet Simulasi</button></section>'+
 '<section class="nx-menu-panel biner-profile-menu"><div class="nx-menu-heading"><b>Menu Simulasi</b><small>Fitur utama ruang simulasi BINER</small></div>'+
 '<button type="button" data-page="trade"><span>▥</span><span><b>Trading Rise / Fall</b><small>Trading workspace simulasi</small></span><i>›</i></button>'+
 '<button type="button" data-page="contracts"><span>◷</span><span><b>Kontrak Aktif</b><small>Pantau kontrak simulasi</small></span><i>›</i></button>'+
 '<button type="button" data-page="results"><span>⌁</span><span><b>Hasil Kontrak</b><small>Riwayat hasil simulasi</small></span><i>›</i></button>'+
 '<button type="button" data-page="profit"><span>▤</span><span><b>Analitik Profit</b><small>Statistik simulasi · data contoh</small></span><i>›</i></button>'+
 '<button type="button" data-page="messages"><span>✉</span><span><b>Pesan &amp; Notifikasi</b><small>Pemberitahuan akun</small></span><i>›</i></button>'+
 '<button type="button" data-page="help"><span>?</span><span><b>Bantuan</b><small>Panduan penggunaan platform</small></span><i>›</i></button></section>'+
 '<section class="nx-security"><span>♢</span><div><b>Keamanan Akun</b><small>Jaga kerahasiaan kata sandi dan kode verifikasi. Nomor rekening ditampilkan tersamarkan sampai Anda memilih untuk melihatnya.</small></div><button type="button" data-page="account-settings">Kelola</button></section>'+
 '<details class="biner-legacy-wallet-details"><summary><span><b>Modul Wallet Akun Lama</b><small>Saldo, rekening, deposit, withdraw dan transfer yang terpisah dari simulator IDR.</small></span><i>⌄</i></summary><div class="biner-legacy-wallet-content">'+
 '<div class="nx-profile-legacy-label"><b>WALLET AKUN LAMA · SALDO AKUN</b><span>Fitur akun lama dipertahankan terpisah dari sistem simulasi BINER.</span></div>'+
 '<section class="nx-profile-hero nx-profile-legacy-balance"><div class="nx-profile-total"><small>WALLET AKUN LAMA · TOTAL ESTIMASI ASET</small><b>'+(total===null||!Number.isFinite(Number(total))?'—':'Rp '+money(total,0))+'</b><span>Referensi setara '+money(Number(usdt.available||0)+Number(usdt.locked||0),4)+' USDT · terpisah dari simulasi</span></div></section>'+
 bank+
 '<div class="nx-profile-legacy-actions"><small>AKSI WALLET AKUN LAMA</small><section class="nx-profile-actions"><button type="button" data-page="deposit"><i>↓</i><b>Deposit</b></button><button type="button" data-page="withdraw"><i>↑</i><b>Withdraw</b></button><button type="button" data-page="exchange"><i>⇄</i><b>Transfer</b></button></section></div></div></details>'+
 '<button type="button" id="logout" class="nx-logout">⇥ Keluar dari Akun</button></div>';
}
function showOwnerProofModal(proofDataUrl,title){
  const source=String(proofDataUrl||'');
  if(!/^data:image\\/(?:jpeg|png|webp|gif|avif);base64,/i.test(source))throw new Error('Format bukti gambar tidak valid.');
  const current=document.querySelector('.owner-proof-modal-backdrop');
  if(current)current.remove();
  const overlay=document.createElement('div');
  overlay.className='owner-proof-modal-backdrop';
  overlay.innerHTML='<section class="owner-proof-modal" role="dialog" aria-modal="true" aria-label="Bukti transaksi"><header><b></b><button type="button" data-owner-proof-close aria-label="Tutup bukti">×</button></header><img alt="Bukti transaksi"></section>';
  overlay.querySelector('header b').textContent=String(title||'Bukti transaksi');
  const image=overlay.querySelector('img');image.src=source;image.alt=String(title||'Bukti transaksi');
  overlay.addEventListener('click',event=>{if(event.target===overlay||event.target.closest('[data-owner-proof-close]'))overlay.remove()});
  overlay.addEventListener('keydown',event=>{if(event.key==='Escape')overlay.remove()});
  document.body.appendChild(overlay);
  const close=overlay.querySelector('[data-owner-proof-close]');if(close)close.focus();
}
function updateTradeMarketElements(){
  if(state.page!=='trade'&&state.page!=='legacy-trade')return;
  const market=state.tradeMarket,price=Number(market&&market.price||0),change=Number(market&&market.change||0);
  const priceNode=document.querySelector('.nx-trade-price'),changeNode=document.querySelector('.nx-trade-change'),sourceNode=document.querySelector('.nx-trade-source');
  if(priceNode){priceNode.textContent=price>0?money(price,4):'—';priceNode.classList.toggle('up',change>=0);priceNode.classList.toggle('down',change<0)}
  if(changeNode){changeNode.textContent=market?(change>=0?'+':'')+money(change,2)+'%':'Harga belum tersedia';changeNode.classList.toggle('up',change>=0);changeNode.classList.toggle('down',change<0)}
  if(sourceNode){const label=market?((market.stale?'STALE · ':'')+String(market.source||'')+' · '+(market.updatedAt?new Date(market.updatedAt).toLocaleTimeString('id-ID',{timeZone:'Asia/Jakarta',hour:'2-digit',minute:'2-digit',second:'2-digit'}):'LIVE')):state.tradeMarketLoading?'Memuat data pasar…':'Offline';sourceNode.innerHTML='<i></i>'+esc(label)}
  const chart=document.querySelector('.nx-trade-chart');
  if(chart)chart.innerHTML=state.tradeMarketError?'<div class="empty">'+esc(state.tradeMarketError)+'</div>':(state.tradeChartType==='line'?tradeLineSvg(market&&market.candles,price):tradeCandleSvg(market&&market.candles,price));
  const spark=document.querySelector('.nx-trade-quote-spark');if(spark)spark.innerHTML=tradeMiniSparkline(market&&market.candles,price);
  const chartFooterPrice=document.querySelector('.nx-trade-chart-foot b');if(chartFooterPrice)chartFooterPrice.textContent=price>0?money(price,4):'—';
  const bookStatus=document.querySelector('.nx-trade-book-details summary small');if(bookStatus)bookStatus.textContent=(market?(market.stale?'STALE':'LIVE'):'OFFLINE')+' · Ask / Bid · Harga (USDT) / Jumlah ('+state.symbol+')';
  const renderRows=(rows,side)=>(rows||[]).slice(0,4).map(function(row){const pct=Math.max(4,Math.min(100,Number(row.pct)||0));return '<div class="nx-book-row '+(side==='ask'?'is-ask':'is-bid')+'"><i style="width:'+pct+'%"></i><span>'+money(row.price,4)+'</span><span>'+money(row.qty,tradeOrderQtyDigits(state.symbol))+'</span></div>'}).join('');
  const bookRows=document.querySelectorAll('.nx-book-rows');
  if(bookRows[0])bookRows[0].innerHTML=market?renderRows(market.asks,'ask'):'<div class="empty">Ask belum tersedia</div>';
  if(bookRows[1])bookRows[1].innerHTML=market?renderRows(market.bids,'bid'):'<div class="empty">Bid belum tersedia</div>';
  const bookPrice=document.querySelector('.nx-book-last b');if(bookPrice)bookPrice.textContent=price>0?money(price,4):'—';
  updateTradeOpenButton();
}
function applyAdminTab(){const allowed=['dashboard','users','winrate','audit-log'];const active=allowed.includes(state.adminTab)?state.adminTab:'dashboard';state.adminTab=active;$('[data-admin-panel]').forEach(panel=>{panel.style.display=panel.dataset.adminPanel===active?'':'none'});$('[data-admin-tab]').forEach(button=>{const selected=button.dataset.adminTab===active;button.classList.toggle('active',selected);button.classList.toggle('secondary',!selected)});}
function syncTradeOverlays(){
 const app=$('#app');
 const inAppDock=app?.querySelector('.nx-trade-action-footer');
 const externalDock=document.querySelector('body > .nx-trade-action-footer[data-trade-dock-root]');
 if(inAppDock){
  if(externalDock&&externalDock!==inAppDock)externalDock.remove();
  inAppDock.dataset.tradeDockRoot='true';
  document.body.appendChild(inAppDock);
 }else if(externalDock){
  externalDock.remove();
 }
 ['.nx-trade-sheet-backdrop','.nx-trade-modal-backdrop'].forEach(function(selector){
  const overlay=app?.querySelector(selector);
  const existing=document.querySelector('body > '+selector+'[data-trade-overlay-root]');
  if(existing&&existing!==overlay)existing.remove();
  if(overlay){
   overlay.dataset.tradeOverlayRoot='true';
   document.body.appendChild(overlay);
  }
 });
}
function memberNavigate(page){
 const requested=String(page||'home');
 const route=state.user&&state.portal==='user'&&state.user.role==='user'&&requested==='trade'?'arena':requested;
 const primary=['home','results','arena','profile'];
 if(state.user&&state.portal==='user'&&state.user.role==='user'){
  const stack=Array.isArray(state.memberBackStack)?state.memberBackStack:[];
  if(primary.includes(route))state.memberBackStack=[];
  else if(route!==state.page){if(stack[stack.length-1]!==state.page)stack.push(state.page);state.memberBackStack=stack.slice(-12);}
 }
 state.page=route;
}
function memberBack(){
 const stack=Array.isArray(state.memberBackStack)?state.memberBackStack.slice():[];
 const fallback={contracts:'arena',profit:'results','sim-wallet':'home',messages:'home',help:'profile','account-settings':'profile',transactions:'profile',deposit:'profile',withdraw:'profile',exchange:'profile','legacy-trade':'arena','koin-round-detail':'results','koin-topup-detail':'results','koin-ledger-detail':'sim-wallet','koin-notification-detail':'messages','koin-password':'profile','koin-sessions':'profile','koin-verification':'profile','koin-settings':'profile','koin-about':'profile','all-symbols':'arena'};
 const target=stack.pop()||fallback[state.page]||'home';
 state.memberBackStack=stack;
 if(['home','results','arena','profile'].includes(target))state.memberBackStack=[];
 state.page=target;
}
function memberTopNavTarget(page){
 const route=String(page||'home');
 const map={
  'arena':'arena','all-symbols':'arena',
  'sim-wallet':'sim-wallet','koin-ledger-detail':'sim-wallet',
  'contracts':'contracts','koin-round-detail':'contracts',
  'profit':'profit',
  'profile':'profile','account-settings':'profile','koin-password':'profile','koin-sessions':'profile',
  'koin-verification':'profile','koin-settings':'profile','messages':'profile','help':'profile',
  'koin-topup-detail':'profile','koin-notification-detail':'profile','koin-about':'profile'
 };
 return map[route]||'';
}
function memberTopNavMarkup(){
 const active=memberTopNavTarget(state.page);
 const items=[['arena','A','Arena'],['sim-wallet','K','Tas Koin'],['contracts','R','Ronde'],['profit','S','Statistik'],['profile','P','Profil']];
 return '<div class="biner-member-top-nav-inner">'+items.map(item=>'<button type="button" data-global-nav="'+item[0]+'" class="'+(active===item[0]?'is-active':'')+'" '+(active===item[0]?'aria-current="page"':'')+'><b aria-hidden="true">'+item[1]+'</b><span>'+item[2]+'</span></button>').join('')+'</div>';
}
function memberNavTarget(page){
 const route=String(page||'home');
 if(['home','arena','results','profile'].includes(route))return route;
 if(['account-settings','koin-password','koin-sessions','koin-verification','koin-settings','koin-about','messages','help','koin-notification-detail'].includes(route))return 'profile';
 return '';
}
function memberKoinHeader(eyebrow,title,description){
 const secondary=['contracts','profit','sim-wallet','messages','help','koin-round-detail','koin-topup-detail','koin-ledger-detail','koin-notification-detail','koin-password','koin-sessions','koin-verification','koin-settings','koin-about','all-symbols'].includes(String(state.page||''));
 const badge=state.page==='arena'?'<span class="biner-koin-mode">MODE PRATINJAU</span>':'';
 return (secondary?memberBackControl():'')+'<header class="biner-koin-heading"><div><small>'+esc(eyebrow)+'</small><h1>'+esc(title)+'</h1><p>'+esc(description)+'</p></div>'+badge+'</header>';
}

const MEMBER_MARKET_SYMBOLS = Object.freeze(
 IMMUTABLE_INSTRUMENTS.map(instrument => Object.freeze({
  symbol: instrument.symbol,
  name: instrument.displayName,
  category: instrument.category,
  provider: instrument.provider
 }))
);
const MEMBER_MARKET_CATEGORIES = Object.freeze([
 ['ALL','Semua'],['METALS','Metals'],['FOREX','Forex'],['CRYPTO','Crypto']
]);
function memberKoinFavoritesStorageKey(userId=state.user&&state.user.id){
 const id=String(userId||'').trim();
 return id?'biner.member.market-favorites.v1:'+id:'';
}
function memberKoinLoadFavorites(userId=state.user&&state.user.id){
 const key=memberKoinFavoritesStorageKey(userId);
 if(!key)return [];
 try{
  const stored=JSON.parse(localStorage.getItem(key)||'[]');
  if(!Array.isArray(stored))return [];
  return memberKoinVisibleSymbols().filter(item=>stored.includes(item.symbol)).map(item=>item.symbol);
 }catch{return [];}
}
function memberKoinEnsureFavorites(){
 const userId=String(state.user&&state.user.id||'').trim();
 if(!userId||state.koinFavoritesUserId===userId)return;
 state.koinFavoritesUserId=userId;
 state.koinFavorites=memberKoinLoadFavorites(userId);
}
function memberKoinToggleFavorite(symbol){
 if(!memberKoinVisibleSymbols().some(item=>item.symbol===symbol))return;
 const favorites=new Set(state.koinFavorites||[]);
 if(favorites.has(symbol))favorites.delete(symbol);else favorites.add(symbol);
 state.koinFavorites=memberKoinVisibleSymbols().filter(item=>favorites.has(item.symbol)).map(item=>item.symbol);
 const key=memberKoinFavoritesStorageKey();
 if(key){try{localStorage.setItem(key,JSON.stringify(state.koinFavorites));}catch{}}
}
function memberKoinMarketFiltersHtml(){
 const active=String(state.koinSymbolCategoryFilter||'ALL');
 return '<div class="biner-member-market-filters" role="group" aria-label="Filter kategori simbol">'+MEMBER_MARKET_CATEGORIES.map(item=>'<button type="button" data-koin-category-filter="'+item[0]+'" class="'+(active===item[0]?'is-active':'')+'" aria-pressed="'+(active===item[0]?'true':'false')+'">'+item[1]+'</button>').join('')+'</div>';
}
function memberKoinMarketRowsHtml(destination='arena'){
 const selectAttribute=destination==='all'?'data-koin-all-symbol-select':'data-koin-symbol-select';
 return memberKoinVisibleSymbols().map(item=>{
  const favorite=(state.koinFavorites||[]).includes(item.symbol);
  const quote=item.quote||null;
  const acceptedQuote=Boolean(['FRESH','FRESH_FROM_CACHE'].includes(String(item.status||'').toUpperCase())&&quote
   &&String(quote.acceptance_status||'').toUpperCase()==='ACCEPTED'
   &&String(quote.conversion_status||'').toUpperCase()==='AVAILABLE'
   &&Number(quote.price_koin)>0);
  const price=acceptedQuote?memberKoinFormat(quote.price_koin):'UNAVAILABLE';
  const freshness=acceptedQuote?String(quote.freshness_status||item.status):String(item.status||'UNAVAILABLE');
  const provider=acceptedQuote&&quote.provider?quote.provider:item.provider;
  const providerLabel=provider==='Kraken Spot'?'Kraken':'Biquote';
  return '<div class="biner-member-market-row" data-market-symbol-row data-market-category="'+item.category+'" data-koin-symbol-row="'+item.symbol+'">'+
   '<button type="button" class="biner-arena-v11-symbol" '+selectAttribute+'="'+item.symbol+'" aria-label="Lihat '+item.symbol+'">'+
   '<span class="biner-arena-v11-symbol-mark">●</span>'+
   '<span class="biner-arena-v11-symbol-name"><b>'+item.symbol+'</b><small>'+item.name+' · '+item.category+'</small></span>'+
   '<span class="biner-arena-v11-symbol-quote"><em>'+price+'</em><small>'+freshness+' · '+providerLabel+'</small></span>'+
   '<span class="biner-arena-v11-chevron">›</span></button>'+
   '<button type="button" class="biner-member-market-favorite" data-koin-favorite-toggle="'+item.symbol+'" aria-label="'+(favorite?'Hapus':'Simpan')+' '+item.symbol+' '+(favorite?'dari':'ke')+' favorit" aria-pressed="'+(favorite?'true':'false')+'">'+(favorite?'★':'☆')+'</button>'+
  '</div>';
 }).join('');
}
function memberKoinApplyMarketFilters(root=document){
 const scope=root&&root.querySelectorAll?root:document;
 const query=String(state.koinSymbolSearch||'').trim().toLowerCase();
 const category=String(state.koinSymbolCategoryFilter||'ALL');
 const rows=[...scope.querySelectorAll('[data-market-symbol-row]')];
 let visible=0;
 rows.forEach(row=>{
  const categoryMatch=category==='ALL'||row.dataset.marketCategory===category;
  const searchMatch=!query||row.textContent.toLowerCase().includes(query);
  row.hidden=!(categoryMatch&&searchMatch);
  if(!row.hidden)visible++;
 });
 const empty=scope.querySelector('[data-koin-symbol-empty],[data-koin-all-symbol-empty]');
 if(empty)empty.hidden=visible>0;
}

function memberKoinNotice(){
 return '<aside class="biner-koin-disclosure" role="note"><strong>KOIN INTERNAL · TOP UP QRIS DIPAY</strong><p>Top Up Koin dibayar melalui QRIS Dipay. Setelah status pembayaran live terverifikasi, Koin masuk ke saldo dan ledger akun. Koin tetap poin internal dan tidak dapat dijual, ditarik, ditransfer, atau ditukar kembali menjadi uang maupun manfaat bernilai ekonomi.</p></aside>';
}

function memberKoinWibDate(value){
 const date=value instanceof Date?value:new Date(value);
 if(!Number.isFinite(date.getTime()))return '';
 return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
}
function memberKoinWibDayStart(value=new Date(),daysBefore=0){
 const parts=memberKoinWibDate(value).split('-').map(Number);
 if(parts.length!==3||!parts.every(Number.isFinite))return NaN;
 return Date.UTC(parts[0],parts[1]-1,parts[2]-Math.max(0,Math.floor(Number(daysBefore)||0)))-7*60*60*1000;
}
function memberKoinFormat(value){const n=Number(value);return Number.isFinite(n)?n.toLocaleString('id-ID',{minimumFractionDigits:2,maximumFractionDigits:2}):'—';}
function memberKoinNumber(value){const n=Number(String(value??'').replace(',','.'));return Number.isFinite(n)?n:0;}
function memberKoinDurationSeconds(value){return ({'15s':15,'30s':30,'45s':45,'60s':60,'5m':300})[String(value||'60s')]||60;}
function memberKoinPolicyText(){const p=state.koinPolicy;if(!p||!p.configured)return p&&p.paused?'RONDE DIJEDA GLOBAL':'WINRATE GLOBAL BELUM AKTIF';return memberKoinFormat(p.policy.effectiveWinrate)+'% · '+(p.policy.source==='PER_USER'?'PER USER':'GLOBAL');}
function memberKoinOutcomeDisclosure(winrate){
 return '<p class="biner-arena-v11-disclosure">SIMULASI KOIN NON-TUNAI. Market Reference hanya referensi visual, bukan penentu hasil. Untuk ronde 15s, 30s, 45s, dan 60s, hasil ditentukan oleh Winrate simulasi yang dikonfigurasi Admin. Untuk ronde 5 menit, feed resolusi server yang valid menentukan arah hasil jika perubahan mencapai 2 pip; jika kurang dari 2 pip, hasil mengikuti Winrate PROBABILITY. Ronde 5 menit saat ini NONAKTIF karena feed resolusi belum lulus QA. Winrate efektif akun ini: '+esc(winrate)+'.</p>';
}

function memberKoinCanStart(checkDirection=true){
 const amount=memberKoinNumber(state.koinSelectedAmount);
 const duration=memberKoinDurationSeconds(state.koinSelectedDuration);
 if(state.koinBusy)return {ok:false,reason:'Permintaan ronde sedang diproses.'};
 if(duration===300)return {ok:false,reason:'Ronde 5 menit belum aktif: Resolution Feed Hybrid belum lulus validasi runtime.'};
 if(!state.koinPolicy||!state.koinPolicy.configured)return {ok:false,reason:state.koinPolicy&&state.koinPolicy.paused?'Pembukaan ronde dijeda oleh Admin.':'Winrate Global belum dikonfigurasi.'};
 if(!state.koinAccount||!state.koinAccount.provisioned)return {ok:false,reason:'Akun Koin belum menerima alokasi Admin.'};
 if(!memberKoinVisibleSymbols().some(item=>item.symbol===String(state.koinSelectedAsset||'')))return {ok:false,reason:'Pilih simbol dari Market Watch final.'};
 if(!Number.isFinite(amount)||amount<100||amount>50000)return {ok:false,reason:'Nominal ronde harus 100.00–50,000.00 Koin.'};
 if(amount>memberKoinNumber(state.koinAccount.available))return {ok:false,reason:'Koin tersedia tidak mencukupi.'};
 if(checkDirection&&!['up','down'].includes(state.koinPreviewDirection))return {ok:false,reason:'Pilih arah NAIK atau TURUN.'};
 return {ok:true,reason:''};
}

function memberKoinOutcomeRecord(round){
 const outcome=String(round&&round.outcome||'').toUpperCase();
 if(!round||!['MENANG','KALAH'].includes(outcome))return null;
 return {id:String(round.id||''),outcome:outcome==='MENANG'?'WIN':'LOSS',display:{
  symbol:String(round.symbol||'—'),direction:String(round.direction||'—'),
  amount:String(round.stake||'—')+' Koin',
  payoutMultiplier:round.payoutMultiplier==null?'—':Number(round.payoutMultiplier).toFixed(2)+'x',
  result:outcome,balance_after:String((state.koinAccount||{}).total||'—')+' Koin'
 },round};
}
async function loadMemberKoinData(options={}){
 if(!state.user||state.user.role!=='user'||state.portal!=='user'||state.koinRefreshing)return;
 state.koinRefreshing=true;
 const previous=new Map((state.koinRounds||[]).map(round=>[String(round.id),round]));
 const includeLedger=options.includeLedger!==false;
 const requests=[api('/api/koin/policy'),api('/api/koin/account'),api('/api/koin/rounds?status=all')];
 if(includeLedger)requests.push(api('/api/koin/ledger?limit=100'));
 const results=await Promise.allSettled(requests);
 if(results[0].status==='fulfilled')state.koinPolicy=results[0].value;
 if(results[1].status==='fulfilled'){state.koinAccount=results[1].value.account||null;state.koinRoundStats=results[1].value.rounds||null;}
 let transitioned=false;
 if(results[2].status==='fulfilled'){
  const next=Array.isArray(results[2].value.rounds)?results[2].value.rounds:[];
  for(const round of next){const old=previous.get(String(round.id));if(old&&old.status==='RUNNING'&&round.status==='SETTLED'){state.koinLastResult=memberKoinOutcomeRecord(round);transitioned=true;}}
  state.koinRounds=next;
  if(state.page==='koin-round-detail'&&state.koinSelectedRound){
   const latest=next.find(round=>String(round.id)===String(state.koinSelectedRound.id));
   if(latest)state.koinSelectedRound=latest;
  }
 }
 if(includeLedger&&results[3]&&results[3].status==='fulfilled')state.koinLedger=Array.isArray(results[3].value.ledger)?results[3].value.ledger:[];
 const [topupResult,configResult]=await Promise.all([api('/api/koin/topups?limit=50').catch(()=>null),api('/api/config').catch(()=>null)]);
 if(topupResult&&Array.isArray(topupResult.topups))state.koinTopups=topupResult.topups;
 state.koinTopupConfig=configResult&&configResult.koin&&configResult.koin.topUp?configResult.koin.topUp:null;
 if(transitioned){
  const fresh=await Promise.allSettled([api('/api/koin/account'),includeLedger?api('/api/koin/ledger?limit=100'):Promise.resolve(null)]);
  if(fresh[0].status==='fulfilled'){state.koinAccount=fresh[0].value.account||state.koinAccount;state.koinRoundStats=fresh[0].value.rounds||state.koinRoundStats;}
  if(includeLedger&&fresh[1].status==='fulfilled')state.koinLedger=Array.isArray(fresh[1].value.ledger)?fresh[1].value.ledger:state.koinLedger;
  if(state.koinLastResult)state.koinLastResult.display.balance_after=String((state.koinAccount||{}).total||'—')+' Koin';
 }
 const failed=results.find(result=>result.status==='rejected');
 state.koinError=failed?String(failed.reason&&failed.reason.message||'Data Koin belum dapat dimuat.'):'';
 state.koinRefreshing=false;
}
function updateMemberKoinPolling(userArea){
 if(!userArea){
  if(state.koinRefreshTimer){clearInterval(state.koinRefreshTimer);state.koinRefreshTimer=null;state.koinRefreshInterval=0;}
  return;
 }
 const active=Boolean((state.koinRounds||[]).some(round=>round.status==='RUNNING'));
 const interval=active?2000:30000;
 if(state.koinRefreshTimer&&state.koinRefreshInterval===interval)return;
 if(state.koinRefreshTimer)clearInterval(state.koinRefreshTimer);
 state.koinRefreshInterval=interval;
 state.koinRefreshTimer=window.setInterval(async function(){
  if(!state.user||state.user.role!=='user'||state.portal!=='user'){
   clearInterval(state.koinRefreshTimer);state.koinRefreshTimer=null;state.koinRefreshInterval=0;return;
  }
  if(state.koinRefreshing)return;
  await loadMemberKoinData({includeLedger:state.page==='sim-wallet'||state.page==='results'});
  render();
 },interval);
}
function memberKoinRoundCard(round){
 const active=round.status==='RUNNING',outcome=String(round.outcome||'').toUpperCase();
 const result=active?'BERJALAN':outcome==='MENANG'?'MENANG':outcome==='KALAH'?'KALAH':'STATUS TEKNIS';
 const date=round.settledAt||round.endsAt||round.createdAt;
 const time=date?new Date(date).toLocaleString('id-ID',{timeZone:'Asia/Jakarta',dateStyle:'medium',timeStyle:'short'}):'—';
 const policy=round.policy||{};
 if(active){
  const direction=String(round.direction||'').toUpperCase();
  const directionLabel=direction==='UP'?'NAIK':direction==='DOWN'?'TURUN':direction||'—';
  const directionClass=direction==='UP'?'is-up':direction==='DOWN'?'is-down':'';
  return '<button type="button" class="biner-koin-round-card biner-koin-round-card-active" data-koin-round-open="'+esc(round.id)+'" aria-label="Detail ronde '+esc(round.id)+'"><span class="biner-koin-round-card-head"><b>'+esc(round.id||'ID ronde belum tersedia')+'</b><em>BERJALAN</em></span><small class="biner-koin-round-symbol">'+esc(round.symbol||'—')+'</small><span class="biner-koin-round-direction '+directionClass+'">'+esc(directionLabel)+'</span><strong class="biner-koin-round-stake">'+esc(round.stake||'—')+' Koin</strong><span class="biner-koin-round-countdown"><b data-koin-countdown="'+esc(round.endsAt||'')+'">'+memberKoinCountdownLabel(round.endsAt)+'</b><small>Sisa waktu</small><em data-koin-countdown-status>'+(Number.isFinite(Date.parse(round.endsAt||''))&&Date.parse(round.endsAt||'')<=Date.now()?'Menunggu hasil server':'')+'</em></span><small class="biner-koin-round-snapshot">Winrate '+esc(policy.effectiveWinrate==null?'—':memberKoinFormat(policy.effectiveWinrate)+'%')+' · '+esc(policy.scope||'—')+'</small></button>';
 }
 return '<button type="button" class="biner-koin-round-card" data-koin-round-open="'+esc(round.id)+'"><span><b>'+esc(round.symbol||'—')+' · '+esc(round.direction||'—')+'</b><small>'+esc(time)+'</small></span><strong>'+result+'</strong><span><small>Koin</small><b>'+esc(round.stake||'—')+'</b></span><span><small>Winrate Snapshot</small><b>'+esc(policy.effectiveWinrate==null?'—':memberKoinFormat(policy.effectiveWinrate)+'%')+' · '+esc(policy.scope||'—')+'</b></span><span><small>Durasi</small><b>'+String(round.durationSeconds||0)+' detik</b></span></button>';
}
function memberKoinCountdownLabel(endAt,now=Date.now()){
 const deadline=Date.parse(endAt||'');
 if(!Number.isFinite(deadline))return 'Waktu belum tersedia';
 const remaining=Math.max(0,Math.ceil((deadline-now)/1000));
 const hours=Math.floor(remaining/3600),minutes=Math.floor((remaining%3600)/60),seconds=remaining%60;
 const pad=value=>String(value).padStart(2,'0');
 return hours>0?pad(hours)+':'+pad(minutes)+':'+pad(seconds):pad(minutes)+':'+pad(seconds);
}
function updateMemberKoinCountdown(userArea){
 const nodes=document.querySelectorAll('[data-koin-countdown]');
 if(!userArea||!['contracts','koin-round-detail'].includes(state.page)||!nodes.length){
  if(state.koinCountdownTimer){window.clearInterval(state.koinCountdownTimer);state.koinCountdownTimer=null;}
  return;
 }
 const update=()=>{
  document.querySelectorAll('[data-koin-countdown]').forEach(node=>{
   const deadline=Date.parse(node.dataset.koinCountdown||'');
   const valid=Number.isFinite(deadline),expired=valid&&deadline<=Date.now();
   node.textContent=memberKoinCountdownLabel(node.dataset.koinCountdown);
   const status=node.parentElement?.querySelector('[data-koin-countdown-status]');
   if(status)status.textContent=!valid?'Waktu server belum tersedia':expired?'Menunggu hasil server':'';
  });
 };
 update();
 if(!state.koinCountdownTimer)state.koinCountdownTimer=window.setInterval(update,1000);
}
async function submitMemberKoinRound(){
 const readiness=memberKoinCanStart(true);
 if(!readiness.ok)throw new Error(readiness.reason);
 let payload={
  symbol:String(state.koinSelectedAsset),
  direction:state.koinPreviewDirection==='up'?'UP':'DOWN',
  stake:String(state.koinSelectedAmount),
  duration:memberKoinDurationSeconds(state.koinSelectedDuration)
 };
 const idemId='koin-round:'+String(state.user&&state.user.id||'member');
 const storageKey='biner-idem:'+idemId;
 let stored=null;
 try{stored=JSON.parse(sessionStorage.getItem(storageKey)||'null')}catch{}
 let idemKey='';
 if(stored&&typeof stored.key==='string'&&stored.pending===true){
  if(stored.payload&&typeof stored.payload==='object'){
   const changed=JSON.stringify(payload)!==JSON.stringify(stored.payload);
   payload=stored.payload;
   if(changed){
    state.koinSelectedAsset=payload.symbol;
    state.koinPreviewDirection=payload.direction==='UP'?'up':'down';
    state.koinSelectedAmount=payload.stake;
    state.koinSelectedDuration=({15:'15s',30:'30s',45:'45s',60:'60s',300:'5m'})[Number(payload.duration)]||'60s';
    document.querySelector('.biner-koin-modal-backdrop')?.remove();
    document.body.insertAdjacentHTML('beforeend',memberKoinConfirmHtml(state.koinPreviewDirection));
    toast('Menyelaraskan permintaan sebelumnya agar tidak membuat ronde ganda.');
   }
   idemKey=stored.key;
  }else{
   if(stored.sig!==JSON.stringify(payload))throw new Error('Permintaan ronde sebelumnya belum terkonfirmasi. Gunakan parameter sebelumnya atau minta Admin memeriksa status ronde.');
   idemKey=stored.key;
  }
 }else{
  idemKey=idemFor(idemId,payload);
  const record={sig:JSON.stringify(payload),key:idemKey,payload,pending:true};
  try{sessionStorage.setItem(storageKey,JSON.stringify(record))}catch{}
 }
 state.koinBusy=true;
 const button=document.querySelector('[data-koin-round-confirm]');
 if(button){button.disabled=true;button.textContent='Memproses ronde…';}
 try{
  const response=await api('/api/koin/rounds',{method:'POST',body:payload,idem:true,idemKey});
  clearIdem(idemId);
  state.koinBusy=false;
  state.koinLastResult=null;
  if(response.account)state.koinAccount=response.account;
  if(response.round)state.koinRounds=[response.round,...(state.koinRounds||[]).filter(item=>String(item.id)!==String(response.round.id))];
  document.querySelector('.biner-koin-modal-backdrop')?.remove();
  state.koinArenaMode='assets';
  memberNavigate('contracts');
  await loadMemberKoinData({includeLedger:true});
  toast(response.replayed?'Ronde sebelumnya ditemukan dan disinkronkan.':'Ronde dibuat. Koin dicadangkan oleh server.');
  render();
  return response.round;
 }catch(error){
  state.koinBusy=false;
  if(error.status===400||error.status===401||error.status===403||error.status===404||error.status===422||error.status===429||
     (error.status===409&&['INSUFFICIENT_KOIN','KOIN_ACCOUNT_NOT_PROVISIONED'].includes(error.code))){
   clearIdem(idemId);
  }
  const node=document.querySelector('[data-koin-round-confirm]'),check=memberKoinCanStart(true);
  if(node){node.disabled=!check.ok;node.textContent='Konfirmasi & Mulai Ronde';}
  // Keep the original pending key/payload after uncertain network or server failures.
  throw error;
 }
}

async function openMemberKoinRound(roundId){
 const id=String(roundId||'');if(!/^[0-9a-f-]{36}$/i.test(id))throw new Error('ID ronde tidak valid.');
 const result=await api('/api/koin/rounds/'+encodeURIComponent(id));state.koinSelectedRound=result.round||null;
 memberNavigate('koin-round-detail');render();
}
function openMemberKoinLedgerItem(ledgerId){
 const id=String(ledgerId||'');
 const item=(state.koinLedger||[]).find(row=>String(row.id)===id);
 if(!item)throw new Error('Entri ledger tidak ditemukan pada data akun yang sedang dimuat. Muat ulang Tas Koin.');
 state.koinSelectedLedgerItem=item;
 memberNavigate('koin-ledger-detail');
 render();
}
async function openMemberKoinNotification(notificationId){
 const id=String(notificationId||'').trim();
 const item=(state.notifications||[]).find(row=>String(row.id)===id&&String(row.reference_type||'').toUpperCase()!=='MOU');
 if(!item)throw new Error('Notifikasi tidak ditemukan pada inbox akun ini. Muat ulang Notifikasi.');
 if(!item.is_read){
  await api('/api/notifications',{method:'POST',body:{notificationId:id}});
  item.is_read=true;
  item.read_at=new Date().toISOString();
 }
 state.koinSelectedNotification={...item};
 memberNavigate('koin-notification-detail');
 render();
}
function memberKoinIsSettledOutcome(round){
 return Boolean(round&&round.status==='SETTLED'&&['MENANG','KALAH'].includes(String(round.outcome||'').toUpperCase()));
}
function memberKoinNet(rounds){
 return (rounds||[]).reduce((total,round)=>{
  if(!memberKoinIsSettledOutcome(round))return total;
  const outcome=String(round.outcome||'').toUpperCase();
  if(outcome==='MENANG')return total+memberKoinNumber(round.winAmount);
  if(outcome==='KALAH')return total-memberKoinNumber(round.stake);
  return total;
 },0);
}

function memberKoinMetric(label,value,detail){
 return '<article class="biner-koin-metric"><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong><em>'+esc(detail||'Data akun belum tersedia')+'</em></article>';
}
function memberKoinEmptyState(title,description,page,label,tone='info'){
 const retry=page==='refresh';
 const action=retry
  ?'<button type="button" data-koin-data-refresh>'+esc(label||'Coba Lagi')+'</button>'
  :page?'<button type="button" data-page="'+esc(page)+'">'+esc(label||'Buka Arena Tantangan')+'</button>':'';
 const icon=tone==='warning'?'!':tone==='error'?'i':'◯';
 const stateClass=tone==='warning'?' is-warning':tone==='error'?' is-error':'';
 const role=tone==='error'?'alert':'status';
 const live=tone==='error'?'assertive':'polite';
 return '<section class="biner-koin-empty'+stateClass+'" role="'+role+'" aria-live="'+live+'"><span class="biner-koin-empty-icon" aria-hidden="true">'+icon+'</span><h3>'+esc(title)+'</h3><p>'+esc(description)+'</p>'+action+'</section>';
}

function memberKoinHomeView(){
 memberKoinEnsureFavorites();
 const user=state.user||{},account=state.koinAccount||{},accountLoaded=Boolean(state.koinAccount),rounds=state.koinRounds||[];
 const now=Date.now(),today=memberKoinWibDate(new Date(now));
 const roundTimestamp=round=>Date.parse(round.settledAt||round.createdAt||'');
 const settledRounds=rounds.filter(round=>{
  const timestamp=roundTimestamp(round);
  return memberKoinIsSettledOutcome(round)&&Number.isFinite(timestamp)&&timestamp<=now;
 }).sort((a,b)=>roundTimestamp(b)-roundTimestamp(a));
 const todayRounds=settledRounds.filter(round=>memberKoinWibDate(round.settledAt||round.createdAt)===today);
 const todayWins=todayRounds.filter(round=>String(round.outcome||'').toUpperCase()==='MENANG').length;
 const todayLosses=todayRounds.filter(round=>String(round.outcome||'').toUpperCase()==='KALAH').length;
 const todayFinished=todayWins+todayLosses;
 const todayWinrate=todayFinished?memberKoinFormat(todayWins/todayFinished*100)+'%':'—';
 const activeRounds=rounds.filter(round=>round.status==='RUNNING').length;
 const net=memberKoinNet(todayRounds);
 const netClass=net>0?'biner-home-positive':net<0?'biner-home-negative':'biner-home-neutral';
 const total=accountLoaded?memberKoinFormat(account.total??0):'—';
 const available=accountLoaded?memberKoinFormat(account.available??0):'—';
 const reserved=accountLoaded?memberKoinFormat(account.inUse??0):'—';
 const visible=memberKoinVisibleSymbols();
 const favorites=visible.filter(item=>(state.koinFavorites||[]).includes(item.symbol));
 const featured=[...favorites,...visible.filter(item=>!favorites.some(fav=>fav.symbol===item.symbol))].slice(0,4);
 const market=featured.map(item=>{
  const quote=item.quote||null;
  const accepted=Boolean(['FRESH','FRESH_FROM_CACHE'].includes(String(item.status||'').toUpperCase())&&quote
   &&String(quote.acceptance_status||'').toUpperCase()==='ACCEPTED'
   &&String(quote.conversion_status||'').toUpperCase()==='AVAILABLE'
   &&Number(quote.price_koin)>0);
  const price=accepted?memberKoinFormat(quote.price_koin):'UNAVAILABLE';
  return '<button type="button" class="biner-home-quote-row" data-page="arena"><span><b>'+item.symbol+'</b><small>'+item.name+'</small></span><strong>'+price+'</strong><em>'+String(item.status||'UNAVAILABLE')+'</em></button>';
 }).join('');
 const recent=settledRounds.slice(0,3);
 const error=state.koinError?memberKoinEmptyState('Data Belum Tersedia','Informasi sementara tidak dapat dimuat.','refresh','Coba Lagi','error'):'';
 return '<div class="biner-koin-page biner-koin-home"><header class="biner-home-header"><div><small>BINER MEMBER AREA</small><h1>Halo, '+esc(user.display_name||'Pemain')+'</h1></div><span class="biner-home-active">AKTIF</span></header>'+error+
 '<section class="biner-home-card biner-home-balance"><div class="biner-home-card-title"><span>◈ &nbsp; TOTAL KOIN GAME</span><small>LEDGER AKUN</small></div><strong class="biner-home-total">'+total+' <span>Koin</span></strong><div class="biner-home-balance-split"><div><small>Tersedia</small><b>'+available+'</b></div><div><small>Dicadangkan</small><b>'+reserved+'</b></div></div><p>'+(accountLoaded?(account.provisioned?'Saldo dihitung dari ledger akun.':'Saldo awal 0,00 Koin. Alokasi hanya melalui provisioning manual Admin.'):'Data Koin untuk akun ini belum tersedia karena backend belum berhasil dimuat.')+'</p></section>'+
 '<section class="biner-home-card biner-home-today"><div class="biner-home-section-title"><h2>Hari Ini · WIB</h2><strong class="'+netClass+'">'+(net>0?'+':'')+memberKoinFormat(net)+' Koin</strong></div><div class="biner-home-today-stats"><div><small>Ronde Aktif</small><b>'+String(activeRounds)+'</b></div><div><small>Menang Hari Ini</small><b>'+String(todayWins)+'</b></div><div><small>Kalah Hari Ini</small><b>'+String(todayLosses)+'</b></div></div><small>Selesai Hari Ini: '+String(todayFinished)+' · Winrate hari ini: '+todayWinrate+'</small></section>'+
 '<section class="biner-home-card biner-home-quotes"><div class="biner-home-section-title"><h2>Market Watch</h2><button type="button" data-page="arena">Buka Arena ›</button></div><div class="biner-home-quote-list">'+market+'</div><p class="biner-home-data-note">Pratinjau 4 dari 12 instrumen. Favorit pribadi ditampilkan lebih dulu. Harga, Bid/Ask, dan status live tetap UNAVAILABLE sampai feed lulus QA runtime; favorit tersimpan per akun pada perangkat ini.</p></section>'+
 '<section class="biner-home-card biner-home-quotes"><div class="biner-home-section-title"><h2>Ronde Terakhir</h2><button type="button" data-page="results">Lihat Log ›</button></div>'+(recent.length?recent.map(memberKoinRoundCard).join(''):'<p class="biner-home-data-note">Belum ada ronde selesai.</p>')+'</section><div class="biner-home-disclosure">'+memberKoinNotice()+'</div></div>';
}

function memberKoinArenaView(){
 const selectedAsset=String(state.koinSelectedAsset||''),selectedDuration=String(state.koinSelectedDuration||'60s');
 const selectedSymbol=memberKoinVisibleSymbols().find(item=>item.symbol===selectedAsset);
 const account=state.koinAccount||{},accountLoaded=Boolean(state.koinAccount),policy=state.koinPolicy||{},ready=memberKoinCanStart(false);
 const trading=state.koinArenaMode==='trading'&&Boolean(selectedSymbol);
 if(!trading){
  const rows=memberKoinMarketRowsHtml('arena');
  return '<div class="biner-koin-page biner-arena-v11-assets"><header class="biner-arena-v11-title"><div><h1>Arena Tantangan</h1><p>Market Watch BINER · 12 instrumen final dan read-only.</p></div><button type="button" class="biner-arena-v11-all-symbols" data-koin-all-symbols-open>Semua Simbol ›</button></header>'+
   '<label class="biner-arena-v11-search"><span>⌕</span><input type="search" data-koin-symbol-search value="'+esc(state.koinSymbolSearch||'')+'" placeholder="Cari kode atau nama simbol..." autocomplete="off" aria-label="Cari simbol"></label>'+
   memberKoinMarketFiltersHtml()+
   '<div class="biner-arena-v11-symbol-list" data-koin-symbol-list>'+rows+'</div><p class="biner-arena-v11-data-note" data-koin-symbol-empty hidden>Simbol tidak ditemukan pada filter ini.</p>'+
   '<div class="biner-arena-v11-disclosure">Semua simbol tampil dengan status UNAVAILABLE sampai provider dan mapping lulus QA runtime. Katalog read-only; harga belum tersedia sebelum feed lolos QA.</div></div>';
 }
 const description=selectedSymbol.name+' · '+selectedSymbol.category;
 const durations=['15s','30s','45s','60s','5m'].map(duration=>{
  const active=duration===selectedDuration,blocked=duration==='5m';
  return '<button type="button" data-koin-duration="'+duration+'" class="'+(active?'is-active':'')+'" aria-pressed="'+(active?'true':'false')+'"'+(blocked?' disabled aria-disabled="true" title="Menunggu Resolution Feed Hybrid lulus QA runtime"':'')+'>'+duration+'</button>';
 }).join('');
 const winrate=policy&&policy.configured?memberKoinPolicyText():(policy&&policy.paused?'RONDE DIJEDA':'WINRATE GLOBAL BELUM AKTIF');
 const available=accountLoaded?memberKoinFormat(account.available??0):'—';
 const insufficient=ready.reason==='Koin tersedia tidak mencukupi.';
 const insufficientState=insufficient?memberKoinEmptyState('Koin Tidak Cukup','Saldo tersedia belum cukup untuk modal ini.','sim-wallet','Lihat Tas Koin','warning'):'';
 const disabled=ready.ok?'':' disabled';
 const quote=selectedSymbol.quote||null;
 const acceptedQuote=Boolean(['FRESH','FRESH_FROM_CACHE'].includes(String(selectedSymbol.status||'').toUpperCase())&&quote
  &&String(quote.acceptance_status||'').toUpperCase()==='ACCEPTED'
  &&String(quote.conversion_status||'').toUpperCase()==='AVAILABLE'
  &&Number(quote.price_koin)>0);
 const price=acceptedQuote?memberKoinFormat(quote.price_koin):'UNAVAILABLE';
 const quoteStatus=String(selectedSymbol.status||'UNAVAILABLE');
 const providerLabel=quote&&quote.provider?quote.provider:selectedSymbol.provider;
 const chartRows=Array.isArray(state.koinMarketCandles)?state.koinMarketCandles:[];
 const chartReady=chartRows.length>=2&&state.koinMarketCandlesAcceptance==='ACCEPTED'&&['FRESH','FRESH_FROM_CACHE'].includes(state.koinMarketCandlesStatus);
 const chartTimeframes=Array.isArray(state.koinMarketTimeframes)&&state.koinMarketTimeframes.length?state.koinMarketTimeframes:['M1','M5','M15','M30','H1','H4'];
 const chartControls=chartTimeframes.map(frame=>'<button type="button" data-koin-market-timeframe="'+esc(frame)+'" class="'+(state.koinMarketTimeframe===frame?'is-active':'')+'" aria-pressed="'+(state.koinMarketTimeframe===frame?'true':'false')+'">'+esc(frame)+'</button>').join('');
 const chartMarkup=chartReady?memberKoinMarketCandleSvg(chartRows,selectedAsset):'<div class="biner-arena-v11-chart-grid"></div><p>'+(state.koinMarketCandlesLoading?'Memuat candle provider…':esc(state.koinMarketCandlesError||'OHLC belum lolos penerimaan runtime.'))+'</p>';
 const chartDisclosure=esc(providerLabel||'Market Reference')+' · '+esc(state.koinMarketCandlesStatus||'UNAVAILABLE')+' · FX '+esc(state.koinMarketFxDate||'belum tersedia')+' · '+esc(state.koinMarketCandlesAcceptance||'PENDING_RUNTIME_QA');
 return '<div class="biner-koin-page biner-arena-v11-trading"><section class="biner-arena-v11-market-head"><div><h1>'+esc(selectedAsset)+'</h1><small>'+esc(description)+'</small><strong>UNAVAILABLE</strong></div><div class="biner-arena-v11-market-ask"><small>Winrate efektif</small><b>'+esc(winrate)+'</b><strong>'+esc(policy.policy&&policy.policy.source||'—')+'</strong></div></section>'+
 '<section class="biner-arena-v11-market-chart"><div class="biner-arena-v11-duration biner-arena-v11-market-timeframes" role="group" aria-label="Timeframe chart">'+chartControls+'</div><div class="biner-arena-v11-chart" role="img" aria-label="Market Reference '+esc(selectedAsset)+'">'+chartMarkup+'</div><div class="biner-arena-v11-disclosure">'+chartDisclosure+'</div><p class="biner-arena-v11-disclosure">Chart ini hanya referensi visual, bukan input hasil ronde. Ronde 15s/30s/45s/60s memakai Winrate PROBABILITY. Ronde 5 menit tetap nonaktif sampai Resolution Feed P0/P1 dan ambang 2.00 pip lulus QA.</p></section><div class="biner-arena-v11-duration" aria-label="Durasi ronde">'+durations+'</div>'+
 '<section class="biner-arena-v11-wager"><div class="biner-arena-v11-balance"><small>Koin tersedia</small><strong>'+available+'</strong><em>'+(accountLoaded?(account.provisioned?'Saldo ledger akun':'Belum menerima provisioning Admin'):'Data akun belum dimuat')+'</em></div><div class="biner-arena-v11-amount"><button type="button" data-koin-wager-step="-1" aria-label="Kurangi nominal">−</button><input type="number" min="100" max="50000" step="0.01" inputmode="decimal" data-koin-wager-input value="'+esc(state.koinSelectedAmount||'')+'" placeholder="Nominal Koin" aria-label="Nominal ronde"><button type="button" data-koin-wager-step="1" aria-label="Tambah nominal">+</button></div></section>'+
 '<div class="biner-arena-v11-disclosure">Modal 100,00–50.000,00 Koin. Ronde 15s/30s/45s/60s memakai Winrate PROBABILITY; feed pasar hanya referensi visual. Ronde 5 menit tetap nonaktif sampai Hybrid 2 pip lulus QA.</div><section class="biner-arena-v11-direction-grid"><button type="button" data-koin-direction="up"'+disabled+'><b>▲ &nbsp; NAIK</b><strong>'+esc(winrate)+'</strong><small>Pengali total otomatis 1,85x–1,95x saat MENANG</small></button><button type="button" data-koin-direction="down"'+disabled+'><b>▼ &nbsp; TURUN</b><strong>'+esc(winrate)+'</strong><small>Pengali total otomatis 1,85x–1,95x saat MENANG</small></button></section><p class="biner-arena-v11-disclosure" data-koin-round-readiness>'+esc(ready.ok?'Periksa parameter sebelum konfirmasi.':ready.reason)+'</p>'+insufficientState+'<div class="biner-arena-v11-trading-actions"><button type="button" data-koin-arena-back>‹ Pilih simbol lain</button><button type="button" data-koin-preview>Pratinjau</button><button type="button" data-koin-stage-open>Pilih grafik referensi</button></div><div class="biner-arena-v11-disclosure">Katalog Market Watch bersifat read-only. Feed dan kontrak ronde baru belum aktif; Koin tetap poin permainan internal non-tunai.</div>'+memberKoinOutcomeDisclosure(winrate)+'</div>';
}

function memberKoinAllSymbolsView(){
 const rows=memberKoinMarketRowsHtml('all');
 return '<div class="biner-koin-page biner-all-symbols-page">'+memberKoinHeader('BINER / ARENA','Market Watch','Katalog tetap 12 instrumen, dikelompokkan berdasarkan kategori.')+
  '<label class="biner-arena-v11-search"><span>⌕</span><input type="search" data-koin-all-symbol-search value="'+esc(state.koinSymbolSearch||'')+'" placeholder="Cari kode atau nama simbol..." autocomplete="off" aria-label="Cari semua simbol"></label>'+
  memberKoinMarketFiltersHtml()+
  '<section class="biner-koin-panel biner-all-symbols-table" aria-label="Katalog 12 simbol">'+rows+
  '<p class="biner-all-symbols-empty" data-koin-all-symbol-empty hidden>Simbol tidak ditemukan pada filter ini.</p></section>'+
  '<p class="biner-arena-v11-disclosure">Status semua feed saat ini UNAVAILABLE / belum diverifikasi. Bid, Ask, Mid, chart, dan harga Koin hanya akan ditampilkan setelah provider QA lulus. Favorit disimpan per akun pada perangkat ini.</p></div>';
}

function memberKoinModalHtml(kind){
 if(kind==='preview')return memberKoinConfirmHtml(state.koinPreviewDirection||'');
 const content='<label class="biner-koin-asset-search">Cari simbol<input type="search" data-koin-asset-search placeholder="Cari simbol..." autocomplete="off"></label><p class="biner-koin-asset-empty" data-koin-asset-empty hidden>Simbol tidak ditemukan.</p><div class="biner-koin-asset-list">'+memberKoinVisibleSymbols().map(item=>'<button type="button" class="biner-koin-asset-option'+(String(state.koinSelectedAsset||'')===item.symbol?' is-selected':'')+'" data-koin-asset-select="'+item.symbol+'"><span><b>'+item.symbol+'</b><small>'+item.name+' · '+item.category+'</small></span><em>'+String(item.status||'UNAVAILABLE')+'</em></button>').join('')+'</div><p>Market Reference hanya referensi visual, bukan penentu hasil. Status provider dan freshness ditampilkan per simbol; harga tidak pernah menentukan outcome ronde 15s–60s.</p>'
 return '<div class="biner-koin-modal-backdrop"><section class="biner-koin-modal" role="dialog" aria-modal="true" aria-labelledby="biner-koin-modal-title"><div class="biner-koin-modal-head"><small>BINER · PILIH GRAFIK</small><button type="button" class="biner-koin-modal-close" data-koin-modal-close aria-label="Tutup dialog">×</button></div><h2 id="biner-koin-modal-title">Pilih Simbol</h2>'+content+'<div class="biner-koin-modal-footer"><button type="button" data-koin-modal-close>Tutup</button></div></section></div>';
}
function memberKoinConfirmHtml(direction){
 const selected=direction==='up'?'up':direction==='down'?'down':'';
 const readiness=memberKoinCanStart(true),account=state.koinAccount||{};
 const policy=state.koinPolicy&&state.koinPolicy.policy?state.koinPolicy.policy:null;
 const choices='<div class="biner-koin-modal-grid"><button type="button" data-koin-modal-direction="up" class="'+(selected==='up'?'is-selected':'')+'">NAIK ↑</button><button type="button" data-koin-modal-direction="down" class="'+(selected==='down'?'is-selected':'')+'">TURUN ↓</button></div>';
 const policyText=policy?memberKoinFormat(policy.effectiveWinrate)+'% ('+(policy.source==='PER_USER'?'PER USER':'GLOBAL')+')':'BELUM TERSEDIA (GLOBAL)';
 const message=selected?(readiness.ok?'Konfirmasi akan mencadangkan Koin dan mengunci snapshot policy server.':readiness.reason):'Pilih NAIK atau TURUN.';
 const amount=state.koinSelectedAmount?memberKoinFormat(state.koinSelectedAmount)+' Koin':'Belum diisi';
 const disabled=selected&&readiness.ok&&!state.koinBusy?'':' disabled';
 return '<div class="biner-koin-modal-backdrop"><section class="biner-koin-modal biner-arena-v11-confirm" role="dialog" aria-modal="true" aria-labelledby="biner-arena-confirm-title"><div class="biner-koin-modal-head"><small>BINER · PRATINJAU / KONFIRMASI RONDE</small><button type="button" class="biner-koin-modal-close" data-koin-modal-close aria-label="Tutup dialog">×</button></div><h2 id="biner-arena-confirm-title">Periksa Ronde</h2>'+choices+'<div class="biner-koin-modal-grid"><div><small>Grafik Referensi</small><strong>'+esc(state.koinSelectedAsset||'—')+'</strong></div><div><small>Arah</small><strong>'+(selected==='up'?'NAIK':selected==='down'?'TURUN':'Belum dipilih')+'</strong></div><div><small>Koin Ronde</small><strong>'+esc(amount)+'</strong></div><div><small>Durasi</small><strong>'+String(memberKoinDurationSeconds(state.koinSelectedDuration))+' detik</strong></div><div><small>Winrate efektif</small><strong>'+esc(policyText)+'</strong></div><div><small>Saldo tersedia</small><strong>'+(account.provisioned?memberKoinFormat(account.available)+' Koin':'Belum diprovisioning')+'</strong></div><div><small>Pengali total saat MENANG</small><strong>1,85x–1,95x termasuk modal</strong></div></div>'+memberKoinOutcomeDisclosure(policyText)+'<p class="biner-koin-modal-status" role="status">'+esc(message)+'</p><div class="biner-koin-modal-footer"><button type="button" data-koin-round-confirm'+disabled+'>Konfirmasi &amp; Mulai Ronde</button><button type="button" data-koin-modal-close>Batal</button></div></section></div>';
}

function memberKoinOutcomeModalHtml(outcome,result){
 const status=String(outcome||'').toUpperCase();
 if(!result||String(result.outcome||'').toUpperCase()!==status||!['WIN','LOSS'].includes(status))return '';
 const win=status==='WIN';
 const loss=status==='LOSS';
 if(!win&&!loss)return '';
 const display=result.display&&typeof result.display==='object'?result.display:{};
 const value=function(key){
  const item=display[key];
  return item===null||item===undefined||String(item).trim()===''?'—':esc(String(item));
 };
 const rows=[
  ['Simbol',value('symbol')],
  ['Arah',value('direction')],
  ['Nominal',value('amount')],
  ['Pengali total',value('payoutMultiplier')==='—'?value('multiplier'):value('payoutMultiplier')],
  ['Hasil',value('result')],
  ['Saldo Akhir',value('balance_after')]
 ];
 return '<div id="biner-koin-result-modal" class="biner-koin-result-backdrop" data-koin-result-modal><section class="biner-koin-result-card" role="dialog" aria-modal="true" aria-labelledby="biner-koin-result-title">'+
  '<div class="biner-koin-result-icon '+(win?'is-win':'is-loss')+'" aria-hidden="true">'+(win?'✓':'×')+'</div>'+
  '<h2 id="biner-koin-result-title" class="'+(win?'is-win':'is-loss')+'">'+(win?'MENANG':'KALAH')+'</h2>'+
  '<div class="biner-koin-result-rows">'+rows.map(function(item){return '<div class="biner-koin-result-row"><span>'+item[0]+'</span><b>'+item[1]+'</b></div>';}).join('')+'</div>'+
  '<button type="button" data-koin-result-close>OK</button></section></div>';
}
function memberKoinLogoutConfirmHtml(){
 return '<div class="biner-koin-modal-backdrop"><section class="biner-koin-modal" role="dialog" aria-modal="true" aria-labelledby="biner-koin-logout-title"><div class="biner-koin-modal-head"><small>BINER · KEAMANAN AKUN</small><button type="button" class="biner-koin-modal-close" data-koin-modal-close aria-label="Tutup dialog">×</button></div><h2 id="biner-koin-logout-title">Keluar dari BINER?</h2><p>Sesi akun ini akan diakhiri pada perangkat yang sedang digunakan.</p><div class="biner-koin-modal-footer"><button type="button" data-koin-modal-close>Batal</button><button type="button" class="biner-koin-logout-confirm" data-koin-logout-confirm>Keluar</button></div></section></div>';
}

function memberKoinRoundsView(){
 const rounds=(state.koinRounds||[]).filter(round=>!memberKoinIsSettledOutcome(round));
 const active=rounds.filter(round=>round.status==='RUNNING').length;
 const technical=rounds.length-active;
 const rows=rounds.length?rounds.map(memberKoinRoundCard).join(''):memberKoinEmptyState('Belum Ada Ronde Aktif','Mulai ronde pertama dari Arena.','arena','Buka Arena');
 const error=state.koinError?memberKoinEmptyState('Data Belum Tersedia','Informasi sementara tidak dapat dimuat.','refresh','Coba Lagi','error'):'';
 const technicalNote=technical?'<p class="biner-koin-data-error" role="status">'+String(technical)+' status teknis perlu sinkronisasi dari server.</p>':'';
 return '<div class="biner-koin-page">'+memberKoinHeader('GAME AREA / RONDE','Ronde Berjalan','Pantau ronde aktif dan sisa waktu berdasarkan record server.')+error+technicalNote+
  '<section class="biner-koin-active-round-list">'+rows+'</section>'+
  '<section class="biner-koin-round-note"><b>INFO SIMULASI</b><p>Winrate dan outcome dikunci saat ronde dibuat. Perubahan Admin hanya berlaku untuk ronde baru.</p></section></div>';
}



function memberKoinLogView(){
 const tab=String(state.koinLogTab||'games'),filter=String(state.koinLogFilter||'all'),from=String(state.koinLogFrom||''),to=String(state.koinLogTo||'');
 const rounds=(state.koinRounds||[]).filter(memberKoinIsSettledOutcome);
 const fromMs=from?new Date(from+'T00:00:00+07:00').getTime():0,toMs=to?new Date(to+'T23:59:59+07:00').getTime():Number.MAX_SAFE_INTEGER;
 const filtered=rounds.filter(round=>{const time=new Date(round.settledAt||round.createdAt||0).getTime();if(time<fromMs||time>toMs)return false;if(filter==='profit'&&round.outcome!=='MENANG')return false;if(filter==='loss'&&round.outcome!=='KALAH')return false;return true;});
 const net=memberKoinNet(filtered),account=state.koinAccount||{},balance=state.koinAccount?memberKoinFormat(account.total??0):'—';
 const summary='<section class="biner-log-v11-summary"><article><small>Total Koin</small><strong>'+esc(balance)+'</strong><em>Saldo ledger akun</em></article><article><small>Profit / P&amp;L</small><strong>'+(net>0?'+':'')+memberKoinFormat(net)+'</strong><em>Koin bersih ronde selesai</em></article></section>';
 const dates='<section class="biner-log-v11-date" aria-label="Filter tanggal"><label>Dari<input type="date" data-koin-log-date="from" value="'+esc(from)+'"></label><label>Sampai<input type="date" data-koin-log-date="to" value="'+esc(to)+'"></label></section>';
 const tabs='<div class="biner-log-v11-tabs" role="tablist" aria-label="Kategori log"><button type="button" data-koin-log-tab="topup" role="tab" aria-selected="'+(tab==='topup'?'true':'false')+'" class="'+(tab==='topup'?'is-active':'')+'">Top Up</button><button type="button" data-koin-log-tab="games" role="tab" aria-selected="'+(tab==='games'?'true':'false')+'" class="'+(tab==='games'?'is-active':'')+'">Permainan</button></div>';
 const filters='<div class="biner-log-v11-filters" role="group" aria-label="Filter hasil ronde">'+[['all','Semua'],['profit','MENANG'],['loss','KALAH']].map(item=>'<button type="button" data-koin-log-filter="'+item[0]+'" class="'+(filter===item[0]?'is-active':'')+'">'+item[1]+'</button>').join('')+'</div>';
 const games=filtered.length?'<section class="biner-log-v11-round-list">'+filtered.map(memberKoinRoundCard).join('')+'</section>':memberKoinEmptyState('Log Masih Kosong','Ronde selesai akan tercatat di sini.','arena','Ke Arena');
 if(!state.koinTopupRequestId)state.koinTopupRequestId=key();
 const topupConfig=state.koinTopupConfig,topupMinimumKoin=Number(topupConfig&&topupConfig.minimumKoin||0);
 const amountText=String(state.koinTopupAmount||(topupMinimumKoin>0?topupMinimumKoin.toFixed(2):''));
 const amountValue=Number(amountText.replace(',','.'));
 const paymentEstimate=Number.isFinite(amountValue)&&amountValue>0?Math.ceil(amountValue*100):0;
 const topupRows=(state.koinTopups||[]).length?'<section class="biner-log-v11-round-list">'+state.koinTopups.map(item=>{
  const status=item.status==='paid'?(item.sandbox?'SIMULASI DIBAYAR':'BERHASIL'):item.status==='expired'?'KEDALUWARSA':item.status==='failed'?'GAGAL':'MENUNGGU PEMBAYARAN';
  return '<button type="button" class="biner-log-v11-topup-row" data-koin-topup-open="'+esc(item.id)+'"><span><b>+'+esc(item.amountKoin)+' Koin</b><small>'+esc(item.reference||item.invoiceId||item.id)+'</small></span><em>'+status+'</em></button>';
 }).join('')+'</section>':'<section class="biner-log-v11-empty"><span>◈</span><b>Belum ada riwayat Top Up</b><p>Invoice QRIS yang dibuat akan tercatat di sini.</p></section>';
 const topupReady=Boolean(topupConfig&&topupConfig.enabled&&topupConfig.ready&&topupMinimumKoin>0),topupMode=String(topupConfig&&topupConfig.mode||'').toLowerCase();
 const topupStatus=!topupConfig?'Status kesiapan Gateway Dipay belum dapat diverifikasi. Muat ulang halaman untuk memeriksa konfigurasi.':!topupConfig.schemaReady?'Struktur D1 Top Up 0041 belum diterapkan. Form invoice akan aktif setelah migrasi rilis terverifikasi.':!topupConfig.configured?'Gateway QRIS Dipay belum siap: API key '+(topupMode==='live'?'produksi':'sandbox')+' belum terpasang pada Worker.':!topupConfig.minimumConfigured||topupMinimumKoin<=0?'Minimum nominal Top Up Dipay belum dikonfigurasi pada Worker.':topupMode==='sandbox'?'Mode SANDBOX aktif. Pembayaran uji tidak menambah Koin produksi.':'Mode LIVE aktif. Koin masuk setelah pembayaran diverifikasi oleh Dipay.';
 const topup=topupReady?'<section class="biner-koin-panel biner-log-v11-topup-form"><div class="biner-koin-panel-head"><div><h2>Tambah Koin</h2><p>Pembayaran QRIS Dipay · kredit setelah verifikasi server</p></div><span>TOP UP</span></div><p class="biner-log-v11-note">'+esc(topupStatus)+'</p><form id="koin-topup-form"><input type="hidden" name="requestId" value="'+esc(state.koinTopupRequestId)+'"><label>Jumlah Koin<input name="amountKoin" data-koin-topup-amount type="number" min="'+esc(topupMinimumKoin.toFixed(2))+'" step="0.01" inputmode="decimal" value="'+esc(amountText)+'" required></label><div class="biner-log-v11-topup-estimate"><span>Nilai pembayaran</span><strong data-koin-topup-estimate>Rp '+money(paymentEstimate,0)+'</strong><small>minimum '+money(topupMinimumKoin)+' Koin · nominal akhir tertera pada invoice Dipay</small></div><button type="submit">Buat Invoice QRIS</button></form></section>': '<section class="biner-koin-panel biner-log-v11-topup-form"><div class="biner-koin-panel-head"><div><h2>Top Up QRIS Dipay</h2><p>Form invoice aktif setelah konfigurasi gateway tervalidasi.</p></div><span>TOP UP</span></div><p class="biner-log-v11-note">'+esc(topupStatus)+'</p></section>';
 const topupContent=topup+topupRows;
 return '<div class="biner-koin-page biner-log-v11"><header class="biner-log-v11-heading"><small>BINER MEMBER AREA</small><h1>Log</h1></header>'+dates+summary+tabs+(tab==='games'?filters+games:topupContent)+'<p class="biner-log-v11-note">Koin dikreditkan ke akun setelah Dipay memverifikasi pembayaran live. Transaksi sandbox tidak menambah saldo.</p></div>';
}


async function openMemberKoinTopup(id){
 const item=(state.koinTopups||[]).find(row=>String(row.id)===String(id));
 if(!item)throw new Error('Invoice Top Up tidak ditemukan pada riwayat akun ini.');
 state.koinSelectedTopup=item;
 memberNavigate('koin-topup-detail');
 render();
}
function memberKoinTopupDetailView(){
 const topup=state.koinSelectedTopup;
 if(!topup)return '<div class="biner-koin-page">'+memberKoinHeader('LOG / TOP UP','Detail Top Up','Pilih invoice dari tab Top Up.')+'<section class="biner-log-v11-empty"><b>Invoice belum dipilih</b><button type="button" data-page="results">Kembali ke Log</button></section></div>';
 const status=topup.status==='paid'?(topup.sandbox?'SIMULASI DIBAYAR':'BERHASIL'):topup.status==='expired'?'KEDALUWARSA':topup.status==='failed'?'GAGAL':topup.status==='creating'?'MEMBUAT INVOICE':'MENUNGGU PEMBAYARAN';
 const livePaid=topup.status==='paid'&&!topup.sandbox&&topup.koinCredited;
 const sandbox=Boolean(topup.sandbox);
 const qr=topup.qrisImage?'<div class="biner-log-v11-topup-qr"><img src="'+esc(topup.qrisImage)+'" alt="QRIS Dipay"><small>Scan QRIS untuk membayar invoice ini.</small></div>':'';
 const fields=[['Status',status],['Jumlah Koin',topup.amountKoin+' Koin'],['Pembayaran','Rp '+money(topup.amountIdr,0)],['Total QRIS','Rp '+money(topup.totalIdr,0)],['Biaya','Rp '+money(topup.feeIdr,0)],['Kode Referensi',topup.reference||'—'],['Invoice Dipay',topup.invoiceId||'—'],['Berlaku sampai',topup.expiresAt?new Date(topup.expiresAt).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'}):'—']];
 const message=livePaid?'Pembayaran terverifikasi. Koin sudah ditambahkan ke saldo dan ledger akun.':sandbox&&topup.status==='paid'?'Invoice sandbox dibayar. Saldo Koin produksi tidak berubah.':topup.status==='expired'?'Invoice sudah kedaluwarsa. Buat invoice baru dari tab Top Up.':topup.status==='failed'?'Pembuatan invoice gagal. Buat invoice baru untuk mencoba kembali.':'Selesaikan pembayaran sebelum invoice kedaluwarsa. Saldo Koin bertambah setelah Dipay mengonfirmasi status paid.';
 return '<div class="biner-koin-page biner-log-v11-detail"><header class="biner-log-v11-heading"><small>BINER MEMBER AREA</small><h1>Detail Top Up</h1></header>'+memberBackControl()+'<section class="biner-log-v11-detail-card"><div class="biner-log-v11-detail-title"><b>Invoice QRIS</b><span>'+status+'</span></div>'+fields.map(item=>'<div class="biner-log-v11-detail-row"><span>'+esc(item[0])+'</span><b>'+esc(item[1])+'</b></div>').join('')+'</section>'+qr+'<p class="biner-log-v11-note">'+esc(message)+'</p>'+(topup.payUrl&&topup.status==='pending'?'<a class="biner-log-v11-pay-link" href="'+esc(topup.payUrl)+'" target="_blank" rel="noopener noreferrer">Buka halaman pembayaran Dipay</a>':'')+(topup.status==='pending'?'<button type="button" data-koin-topup-check="'+esc(topup.id)+'">Periksa status pembayaran</button>':'')+'<button type="button" data-page="results">Kembali ke Log</button></div>';
}

function memberKoinRoundDetailView(){
 const round=state.koinSelectedRound,policy=round&&round.policy||{};
 const terminal=memberKoinIsSettledOutcome(round),outcome=String(round&&round.outcome||'').toUpperCase();
 const resultLabel=terminal?outcome:round&&round.status==='RUNNING'?'BERJALAN':'MENUNGGU PEMULIHAN';
 const related=(state.koinLedger||[]).filter(item=>String(item.reference_id||'')===String(round&&round.id||''));
 const reserved=related.find(item=>item.event_type==='ROUND_RESERVED');
 const settled=related.find(item=>item.event_type==='ROUND_SETTLED_WIN'||item.event_type==='ROUND_SETTLED_LOSS');
 const before=reserved?memberKoinNumber(reserved.availableAfter)+memberKoinNumber(round&&round.stake):null;
 const after=settled?memberKoinNumber(settled.availableAfter):null;
 const countdown=round&&round.status==='RUNNING'
  ?'<section class="biner-koin-detail-countdown"><div><small>RONDE AKTIF</small><strong data-koin-countdown="'+esc(round.endsAt||'')+'">'+memberKoinCountdownLabel(round.endsAt)+'</strong><span data-koin-countdown-status>'+(Number.isFinite(Date.parse(round.endsAt||''))&&Date.parse(round.endsAt||'')<=Date.now()?'Menunggu hasil server':'')+'</span></div><small>Sisa waktu</small></section>'
  :'';
 const marketKey=String(state.koinMarketCandlesKey||'');
 const marketReady=Boolean(round&&marketKey.startsWith(String(round.symbol||'')+':')
  &&state.koinMarketCandlesAcceptance==='ACCEPTED'
  &&Array.isArray(state.koinMarketCandles)&&state.koinMarketCandles.length>=2);
 const market=marketReady
  ?memberKoinMarketCandleSvg(state.koinMarketCandles,round.symbol)
  :'<div class="biner-koin-detail-market-empty">Market Reference UNAVAILABLE. Grafik hanya ditampilkan setelah feed simbol dan timeframe diterima oleh layanan server.</div>';
 const fields=round?[
  ['ID Ronde',round.id],
  ['Tanggal',round.createdAt?new Date(round.createdAt).toLocaleDateString('id-ID',{timeZone:'Asia/Jakarta'}):'—'],
  ['Mulai',round.startsAt?new Date(round.startsAt).toLocaleTimeString('id-ID',{timeZone:'Asia/Jakarta'}):'—'],
  ['Selesai',round.settledAt?new Date(round.settledAt).toLocaleTimeString('id-ID',{timeZone:'Asia/Jakarta'}):'—'],
  ['Simbol',round.symbol],
  ['Arah',round.direction],
  ['Durasi',String(round.durationSeconds||0)+' detik'],
  ['Nominal',String(round.stake||'—')+' Koin'],
  ['Saldo sebelum',before==null?'—':memberKoinFormat(before)+' Koin'],
  ['Saldo setelah',after==null?'—':memberKoinFormat(after)+' Koin'],
  ['Winrate Snapshot',policy.effectiveWinrate==null?'—':memberKoinFormat(policy.effectiveWinrate)+'%'],
  ['Sumber Policy',policy.scope||'—'],
  ['Versi Policy',policy.version||policy.globalVersion||'—'],
  ['Pengali Total',round.payoutMultiplier==null?'Tidak menang':Number(round.payoutMultiplier).toFixed(2)+'x'],
  ['Nilai Menang',String(round.winAmount||'0.00')+' Koin'],
  ['Total Dibayar',String(round.totalPayout||'0.00')+' Koin'],
  ['Hasil',resultLabel],
  ['Status',round.status||'—']
 ]:[['Detail','Pilih ronde dari Log terlebih dahulu.']];
 return '<div class="biner-koin-page biner-log-v11-detail">'+memberKoinHeader('LOG / DETAIL PERMAINAN','Detail Ronde','Status, countdown server, Market Reference, dan snapshot ronde.')+
  countdown+
  '<section class="biner-koin-detail-market"><div><b>Market Reference</b><small>'+esc(round&&round.symbol||'—')+' · '+esc(state.koinMarketCandlesKey||'Timeframe belum dimuat')+'</small></div>'+market+'</section>'+
  '<section class="biner-log-v11-detail-card"><div class="biner-log-v11-detail-title"><b>Detail Permainan</b><span>'+esc(round&&round.status||'BELUM DIPILIH')+'</span></div>'+fields.map(item=>'<div class="biner-log-v11-detail-row"><span>'+esc(item[0])+'</span><b>'+esc(item[1]??'—')+'</b></div>').join('')+'</section><p class="biner-log-v11-note">Saldo sebelum dan setelah dihitung dari entri ledger ronde. Detail hanya menampilkan ronde milik sesi akun ini.</p></div>';
}

function memberKoinProgressChart(rounds){
 const ordered=(rounds||[]).filter(memberKoinIsSettledOutcome).map(round=>({
  round,
  timestamp:Date.parse(round.settledAt||round.createdAt||'')
 })).filter(item=>Number.isFinite(item.timestamp)).sort((a,b)=>a.timestamp-b.timestamp);
 if(!ordered.length)return '<div class="biner-koin-progress-empty">Belum ada ronde selesai pada periode ini. Kurva progres akan muncul setelah hasil MENANG/KALAH tercatat.</div>';
 let cumulative=0;
 const points=ordered.map((item,index)=>{
  cumulative+=memberKoinNet([item.round]);
  return {index,value:cumulative};
 });
 const values=[0,...points.map(point=>point.value)];
 let min=Math.min(...values),max=Math.max(...values);
 if(max===min){max+=1;min-=1;}
 const width=680,height=190,left=24,right=656,top=18,bottom=154;
 const x=index=>points.length===1?(left+right)/2:left+(right-left)*index/(points.length-1);
 const y=value=>bottom-(value-min)/(max-min)*(bottom-top);
 const polyline=points.map(point=>x(point.index).toFixed(2)+','+y(point.value).toFixed(2)).join(' ');
 const guides=[1,2,3].map(step=>{const gy=top+(bottom-top)*step/4;return '<line x1="'+left+'" y1="'+gy.toFixed(2)+'" x2="'+right+'" y2="'+gy.toFixed(2)+'" class="biner-koin-progress-grid"/>';}).join('');
 const markers=points.map(point=>'<circle cx="'+x(point.index).toFixed(2)+'" cy="'+y(point.value).toFixed(2)+'" r="3" class="biner-koin-progress-point"/>').join('');
 const zeroY=y(0).toFixed(2),last=points[points.length-1],net=last.value;
 return '<div class="biner-koin-progress-chart"><div class="biner-koin-progress-chart-head"><small>Kurva bersih kumulatif · '+String(points.length)+' ronde</small><strong class="'+(net>0?'is-positive':net<0?'is-negative':'')+'">'+(net>0?'+':'')+memberKoinFormat(net)+' Koin</strong></div><svg viewBox="0 0 '+width+' '+height+'" role="img" aria-label="Kurva progres Koin dari '+String(points.length)+' ronde selesai">'+guides+'<line x1="'+left+'" y1="'+zeroY+'" x2="'+right+'" y2="'+zeroY+'" class="biner-koin-progress-zero"/><polyline points="'+polyline+'" class="biner-koin-progress-line"/>'+markers+'</svg><div class="biner-koin-progress-chart-foot"><span>Awal: 0,00 Koin</span><span>Hasil akhir: '+(net>0?'+':'')+memberKoinFormat(net)+' Koin</span></div></div>';
}

function memberKoinStatsView(){
 const active=String(state.koinStatsPeriod||'7d'),periods=[['today','Hari Ini'],['7d','7 Hari'],['30d','30 Hari']];
 const now=Date.now(),todayStart=memberKoinWibDayStart(new Date(now));
 const windowMs=(active==='7d'?7:30)*24*60*60*1000;
 const since=active==='today'?todayStart:now-windowMs;
 const rounds=(state.koinRounds||[]).filter(round=>{
  if(!memberKoinIsSettledOutcome(round))return false;
  const settledAt=new Date(round.settledAt||round.createdAt||0).getTime();
  return Number.isFinite(settledAt)&&settledAt>=since&&settledAt<=now;
 });
 const wins=rounds.filter(round=>round.outcome==='MENANG'),losses=rounds.filter(round=>round.outcome==='KALAH');
 const winrate=rounds.length?memberKoinFormat(wins.length/rounds.length*100)+'%':'—';
 const winTotal=wins.reduce((sum,round)=>sum+memberKoinNumber(round.winAmount),0);
 const average=rounds.length?winTotal/rounds.length:0;
 const periodLabel=active==='today'?'Hari Ini · WIB':active==='7d'?'7 hari terakhir':'30 hari terakhir';
 return '<div class="biner-koin-page">'+memberKoinHeader('GAME AREA / STATISTIK','Statistik &amp; Performa','Ringkasan hasil ronde '+periodLabel.toLowerCase()+'.')+
  '<section class="biner-koin-section"><div class="biner-koin-filter-row" role="group" aria-label="Periode statistik">'+periods.map(item=>'<button type="button" data-koin-stats-period="'+item[0]+'" class="'+(active===item[0]?'is-active':'')+'">'+item[1]+'</button>').join('')+'</div>'+
  '<section class="biner-koin-stats-total"><small>TOTAL RONDE</small><strong>'+String(rounds.length)+'</strong><span>'+String(wins.length)+' MENANG <i>•</i> '+String(losses.length)+' KALAH</span></section>'+
  '<section class="biner-koin-stats-winrate"><div><span>Winrate aktual</span><b>'+winrate+'</b></div><div><span>Menang / Kalah</span><b>'+String(wins.length)+' / '+String(losses.length)+'</b></div><div><span>Akurasi</span><b>'+winrate+'</b></div></section></section>'+
  '<section class="biner-koin-panel biner-koin-stats-chart-panel"><div class="biner-koin-panel-head"><div><h2>Performa Koin</h2><p>Kurva hasil bersih kumulatif dari ronde selesai dalam periode ini.</p></div></div>'+memberKoinProgressChart(rounds)+'</section>'+
  '<section class="biner-koin-stats-summary"><div><span>Total nilai kemenangan</span><b>'+memberKoinFormat(winTotal)+' Koin</b></div><div><span>Rata-rata / ronde</span><b>'+memberKoinFormat(average)+' Koin</b></div><div><span>Total modal kalah</span><b>— dihitung dari ledger</b></div><p>Winrate aktual merupakan hasil ronde Member dan dapat berbeda dari target Admin.</p></section></div>';
}


function memberKoinBagView(){
 const account=state.koinAccount||{},accountLoaded=Boolean(state.koinAccount),ledger=Array.isArray(state.koinLedger)?state.koinLedger:[];
 const labels={PROVISION:'Alokasi Koin',TOPUP_CREDIT:'Top Up QRIS Dipay',ROUND_RESERVED:'Koin Dicadangkan',ROUND_SETTLED_WIN:'Hasil MENANG',ROUND_SETTLED_LOSS:'Hasil KALAH'};
 const rows=ledger.length?ledger.map(item=>{
  const delta=memberKoinNumber(item.deltaAvailable),signed=delta===0?memberKoinFormat(item.deltaReserved)+' dicadangkan':(delta>0?'+':'')+memberKoinFormat(delta)+' Koin';
  const time=item.created_at?new Date(item.created_at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'}):'—';
  return '<button type="button" class="biner-koin-ledger-row" style="display:flex;width:100%;align-items:center;gap:12px;text-align:left;background:transparent;border:0;color:inherit;font:inherit;cursor:pointer" data-koin-ledger-open="'+esc(item.id)+'"><span><b>'+esc(labels[item.event_type]||item.event_type||'Mutasi Koin')+'</b><small>'+esc(time)+' · '+esc(item.reference_id||'—')+'</small></span><strong>'+esc(signed)+'</strong><small>Tersedia setelah mutasi: '+esc(item.availableAfter||'—')+'</small><i aria-hidden="true">›</i></button>';
 }).join(''):'<p class="biner-koin-empty">Belum ada mutasi Koin pada ledger akun ini.</p>';
 return '<div class="biner-koin-page">'+memberKoinHeader('GAME AREA / TAS KOIN','Tas Koin','Ringkasan saldo dan riwayat ledger Koin internal.')+memberKoinNotice()+'<section class="biner-koin-balance-card"><div class="biner-koin-balance-top"><div><small>TOTAL KOIN INTERNAL</small><strong>'+(accountLoaded?memberKoinFormat(account.total??0):'—')+' <span>Koin</span></strong><p>'+(account.provisioned?'Saldo dihitung dari ledger akun.':'Akun Koin belum diprovisioning Admin.')+'</p></div><span class="biner-koin-balance-symbol" aria-hidden="true">◈</span></div><div class="biner-koin-balance-split"><div><small>Koin Tersedia</small><b>'+(accountLoaded?memberKoinFormat(account.available??0):'—')+' Koin</b></div><div><small>Koin Dicadangkan</small><b>'+(accountLoaded?memberKoinFormat(account.inUse??0):'—')+' Koin</b></div></div></section><section class="biner-koin-panel"><div class="biner-koin-panel-head"><div><h2>Riwayat Koin</h2><p>Alokasi, reservasi, dan settlement dari ledger.</p></div></div>'+rows+'</section></div>';
}


function memberKoinLedgerDetailView(){
 const item=state.koinSelectedLedgerItem;
 const labels={PROVISION:'Alokasi Koin',ROUND_RESERVED:'Koin Dicadangkan',ROUND_SETTLED_WIN:'Hasil MENANG',ROUND_SETTLED_LOSS:'Hasil KALAH'};
 const date=item&&item.created_at?new Date(item.created_at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta',dateStyle:'long',timeStyle:'medium'}):'—';
 const fields=item?[
  ['ID Mutasi',item.id],
  ['Tanggal & waktu',date],
  ['Jenis mutasi',labels[item.event_type]||item.event_type||'Mutasi Koin'],
  ['Perubahan Koin tersedia',(Number(item.deltaAvailable)>0?'+':'')+memberKoinFormat(item.deltaAvailable)+' Koin'],
  ['Perubahan Koin dicadangkan',(Number(item.deltaReserved)>0?'+':'')+memberKoinFormat(item.deltaReserved)+' Koin'],
  ['Saldo tersedia setelah mutasi',memberKoinFormat(item.availableAfter)+' Koin'],
  ['Saldo dicadangkan setelah mutasi',memberKoinFormat(item.reservedAfter)+' Koin'],
  ['Jenis referensi',item.reference_type||'—'],
  ['ID referensi',item.reference_id||'—'],
  ['Catatan',item.note||'—']
 ]:[['Detail','Pilih entri dari Tas Koin terlebih dahulu.']];
 return '<div class="biner-koin-page biner-log-v11-detail">'+memberKoinHeader('TAS KOIN / DETAIL MUTASI','Detail Mutasi Koin','Rincian entri ledger yang terkait dengan akun ini.')+
  '<section class="biner-log-v11-detail-card"><div class="biner-log-v11-detail-title"><b>Detail Ledger</b><span>'+esc(item&&labels[item.event_type]||item&&item.event_type||'BELUM DIPILIH')+'</span></div>'+
  fields.map(row=>'<div class="biner-log-v11-detail-row"><span>'+esc(row[0])+'</span><b>'+esc(row[1]??'—')+'</b></div>').join('')+'</section>'+
  '<p class="biner-log-v11-note">Detail ini menampilkan satu catatan ledger yang sudah dikirim backend untuk sesi akun yang sedang aktif.</p></div>';
}
function memberKoinNotificationDetailView(){
 const item=state.koinSelectedNotification;
 const date=item&&item.created_at?new Date(item.created_at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta',dateStyle:'long',timeStyle:'medium'}):'—';
 const fields=item?[
  ['Jenis',String(item.type||'info').toUpperCase()],
  ['Tanggal & waktu',date],
  ['Status dibaca',item.is_read?'Sudah dibaca':'Belum dibaca'],
  ['Jenis referensi',item.reference_type||'—'],
  ['ID referensi',item.reference_id||'—'],
  ['Waktu dibaca',item.read_at?new Date(item.read_at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'}):'—']
 ]:[['Detail','Pilih notifikasi dari inbox terlebih dahulu.']];
 return '<div class="biner-koin-page biner-log-v11-detail">'+memberKoinHeader('NOTIFIKASI / DETAIL','Detail Notifikasi','Isi pemberitahuan yang dikirim ke akun ini.')+
  '<section class="biner-log-v11-detail-card"><div class="biner-log-v11-detail-title"><b>'+esc(item&&item.title||'Notifikasi')+'</b><span>'+esc(item&&item.is_read?'DIBACA':'BELUM DIBACA')+'</span></div>'+
  '<div class="biner-log-v11-detail-row"><span>Pesan</span><b>'+esc(item&&item.body||'—')+'</b></div>'+
  fields.map(row=>'<div class="biner-log-v11-detail-row"><span>'+esc(row[0])+'</span><b>'+esc(row[1]??'—')+'</b></div>').join('')+'</section>'+
  '<p class="biner-log-v11-note">Notifikasi dibatasi berdasarkan user_id pada sesi akun. Konten detail berasal dari inbox yang dikembalikan backend.</p></div>';
}

function memberKoinMaskEmail(email){
 const value=String(email||'');
 const at=value.indexOf('@');
 if(at<2)return value||'Kontak belum tersedia';
 return value.slice(0,1)+'***'+value.slice(at);
}
function memberKoinProfileView(){
 const user=state.user||{};
 const memberId=String(user.id||'Belum tersedia');
 return '<div class="biner-koin-page biner-profile-v11">'+memberKoinHeader('BINER / MEMBER','Profil &amp; Keamanan','Identitas dan perlindungan akun BINER.')+
  '<section class="biner-profile-v11-identity"><span class="biner-profile-v11-avatar" aria-hidden="true">'+esc(String(user.display_name||'M').trim().charAt(0).toUpperCase())+'</span><div class="biner-profile-v11-person"><h2>'+esc(user.display_name||'Member BINER')+'</h2><p class="biner-profile-v11-member-id">ID: '+esc(memberId)+'</p></div></section>'+
  '<section class="biner-profile-v11-section"><div class="biner-profile-v11-menu">'+
   '<button type="button" data-page="account-settings"><span><b>Data Akun</b><small>Kelola identitas akun</small></span><i>›</i></button>'+
   '<button type="button" data-page="koin-password"><span><b>Keamanan Akun</b><small>Password dan sesi</small></span><i>›</i></button>'+
   '<button type="button" data-page="koin-sessions"><span><b>Perangkat &amp; Sesi</b><small>Perangkat aktif</small></span><i>›</i></button>'+
   '<button type="button" data-page="messages"><span><b>Notifikasi</b><small>Preferensi pemberitahuan</small></span><i>›</i></button>'+
   '<button type="button" data-page="help"><span><b>Pusat Bantuan</b><small>Panduan penggunaan</small></span><i>›</i></button>'+
   '<button type="button" data-page="koin-about"><span><b>Tentang BINER</b><small>Informasi aplikasi</small></span><i>›</i></button>'+
  '</div></section><button type="button" id="logout" class="biner-profile-v11-logout">Keluar dari Akun</button></div>';
}
function memberKoinAccountView(){
 const user=state.user||{};
 const status=String(user.status||'').toUpperCase();
 const rawEmail=String(user.email||'').trim();
 const hasEmail=rawEmail.includes('@')&&!rawEmail.toLowerCase().endsWith('@internal.biner.invalid');
 const contact=hasEmail?memberKoinMaskEmail(rawEmail):user.phone?maskPhone(user.phone):'Belum tersedia';
 const fields=[
  ['Nama tampilan',user.display_name||'Belum tersedia'],
  ['Username','Belum tersedia'],
  [hasEmail?'Email':'Nomor telepon',contact],
  ['ID Anggota',user.id||'Belum tersedia'],
  ['Status akun',status==='ACTIVE'?'Aktif':status||'Belum tersedia'],
  ['Winrate efektif',memberKoinPolicyText()]
 ];
 return '<div class="biner-koin-page biner-profile-v11-sub">'+memberKoinHeader('PROFIL / DATA AKUN','Data Akun','Informasi identitas dan status akun Member BINER.')+
  '<section class="biner-profile-v11-account-card">'+fields.map(item=>'<div class="biner-profile-v11-account-field"><small>'+esc(item[0])+'</small><b>'+esc(item[1])+'</b></div>').join('')+'</section>'+
  '<button type="button" class="biner-profile-v11-back" data-member-back>Kembali</button></div>';
}
async function loadMemberSessions(force=false){
 if(!state.user||state.user.role!=='user'||state.portal!=='user')return;
 if(state.koinSessionsLoading||(state.koinSessionsLoaded&&!force))return;
 state.koinSessionsLoading=true;state.koinSessionsError='';
 if(state.page==='koin-sessions')render();
 try{
  const result=await api('/api/profile/sessions');
  state.koinSessions=Array.isArray(result.sessions)?result.sessions:[];
 }catch(error){
  state.koinSessions=[];state.koinSessionsError=error.message||'Daftar sesi belum dapat dimuat.';
 }finally{
  state.koinSessionsLoading=false;state.koinSessionsLoaded=true;
  if(state.user&&state.user.role==='user'&&state.portal==='user'&&state.page==='koin-sessions')render();
 }
}
function memberKoinSessionsView(){
 const sessions=Array.isArray(state.koinSessions)?state.koinSessions:[];
 const current=sessions.filter(item=>item.isCurrent===true);
 const others=sessions.filter(item=>item.isCurrent!==true);
 const dateLabel=value=>{
  const timestamp=Date.parse(value||'');
  return Number.isFinite(timestamp)?new Date(timestamp).toLocaleString('id-ID',{timeZone:'Asia/Jakarta',dateStyle:'medium',timeStyle:'short'}):'Belum tersedia';
 };
 const rows=sessions.map(item=>{
  const active=item.isCurrent===true;
  return '<article class="biner-profile-v11-session-row"><div><b>'+(active?'Perangkat ini · sesi saat ini':'Perangkat lain · sesi aktif')+'</b><small>Login: '+esc(dateLabel(item.createdAt))+'</small><small>Kedaluwarsa: '+esc(dateLabel(item.expiresAt))+'</small></div><strong class="'+(active?'is-current':'')+'">'+(active?'SAAT INI':'AKTIF')+'</strong></article>';
 }).join('');
 const body=state.koinSessionsLoading
  ?'<p class="biner-profile-v11-note" role="status">Memuat daftar sesi...</p>'
  :state.koinSessionsError
   ?'<div class="biner-profile-v11-session-empty" role="alert">'+esc(state.koinSessionsError)+'<button type="button" data-koin-sessions-refresh>Ulangi</button></div>'
   :sessions.length
    ?'<div class="biner-profile-v11-session-list">'+rows+'</div>'
    :'<div class="biner-profile-v11-session-empty">Belum ada sesi aktif yang tercatat.</div>';
 const revoke=others.length
  ?'<button type="button" class="biner-profile-v11-session-revoke" data-koin-sessions-revoke '+(state.koinSessionsBusy?'disabled':'')+'>Akhiri '+String(others.length)+' sesi lain</button>'
  :'';
 return '<div class="biner-koin-page biner-profile-v11-sub">'+memberKoinHeader('PROFIL / KEAMANAN','Perangkat &amp; Sesi','Pantau sesi akun dan pertahankan akses hanya pada perangkat yang digunakan.')+
  '<section class="biner-profile-v11-form-card"><div class="biner-profile-v11-form-head"><b>Sesi Aktif</b><small>'+String(sessions.length)+' sesi tercatat · '+String(current.length)+' sesi saat ini</small></div>'+body+
  '<p class="biner-profile-v11-note">Sistem saat ini menyimpan waktu login dan masa berlaku sesi. Nama, model, serta lokasi perangkat belum direkam.</p>'+revoke+'</section></div>';
}
function memberKoinPasswordView(){
 return '<div class="biner-koin-page biner-profile-v11-sub">'+memberKoinHeader('PROFIL / KEAMANAN','Ubah Kata Sandi','Perbarui kata sandi untuk menjaga keamanan akun.')+
  '<section class="biner-profile-v11-form-card"><div class="biner-profile-v11-form-head"><b>Keamanan Akun</b><small>Gunakan kata sandi kuat dan unik</small></div><form id="password-form" class="biner-profile-v11-form"><label for="profile-current-password">Kata sandi saat ini</label><input id="profile-current-password" name="currentPassword" type="password" autocomplete="current-password" maxlength="128" required><label for="profile-new-password">Kata sandi baru</label><input id="profile-new-password" name="newPassword" type="password" autocomplete="new-password" minlength="10" maxlength="128" required><p>Kata sandi baru harus 10–128 karakter.</p><button type="submit">Simpan Kata Sandi Baru</button></form></section>'+
  '<div class="biner-profile-v11-note">Setelah perubahan berhasil, sesi lain akan diakhiri oleh layanan akun.</div></div>';
}
function memberKoinVerificationView(){
 const user=state.user||{};
 const verified=Number(user.is_verified)===1||user.is_verified===true;
 const status=verified?'TERVERIFIKASI':'BELUM TERSEDIA';
 return '<div class="biner-koin-page biner-profile-v11-sub">'+memberKoinHeader('PROFIL / VERIFIKASI','Verifikasi Akun','Status pemeriksaan identitas akun.')+
  '<section class="biner-profile-v11-verify-card"><span class="biner-profile-v11-verify-icon">'+(verified?'✓':'○')+'</span><small>STATUS VERIFIKASI</small><strong class="'+(verified?'is-verified':'')+'">'+status+'</strong><p>'+(verified?'Status verifikasi akun telah tercatat pada profil.':'Layanan pengajuan dan pemeriksaan dokumen belum tersedia pada backend.')+'</p><button type="button" disabled aria-disabled="true">Pengajuan Verifikasi Belum Tersedia</button></section>'+
  '<p class="biner-profile-v11-note">Tidak ada dokumen identitas yang diminta atau diunggah pada layar ini. Status hanya mengikuti data akun yang tersedia.</p></div>';
}
function memberKoinAboutView(){
 return '<div class="biner-koin-page biner-profile-v11-sub">'+memberKoinHeader('PROFIL / INFORMASI','Tentang BINER','Informasi aplikasi Member BINER v1.1.')+
  '<section class="biner-profile-v11-form-card"><div class="biner-profile-v11-form-head"><b>BINER Member</b><small>Mode permainan Koin internal</small></div><div class="biner-profile-v11-readonly"><span>Produk</span><b>BINER Member v1.1</b></div><div class="biner-profile-v11-readonly"><span>Mode</span><b>Simulasi · realExecution false</b></div><div class="biner-profile-v11-readonly"><span>Mata uang internal</span><b>Koin</b></div><p class="biner-profile-v11-note">Koin merupakan poin permainan internal. Nilai, ronde, dan hasil dicatat melalui ledger serta layanan server.</p></section></div>';
}
function memberKoinSettingsView(){
 return '<div class="biner-koin-page biner-profile-v11-sub">'+memberKoinHeader('PROFIL / PREFERENSI','Pengaturan','Preferensi tampilan dan pengalaman aplikasi.')+
  '<section class="biner-profile-v11-section"><header><b>TAMPILAN APLIKASI</b><small>Preferensi visual BINER</small></header><div class="biner-profile-v11-setting"><span><b>Tema</b><small>Tampilan gelap BINER v1.1</small></span><strong>GELAP</strong></div><div class="biner-profile-v11-setting"><span><b>Bahasa</b><small>Bahasa antarmuka</small></span><strong>INDONESIA</strong></div></section>'+
  '<section class="biner-profile-v11-section"><header><b>PENGATURAN AKUN</b><small>Jalur cepat pengelolaan akun</small></header><div class="biner-profile-v11-menu"><button type="button" data-page="messages"><span class="biner-profile-v11-menu-icon">✉</span><span><b>Notifikasi</b><small>Kelola dan baca pemberitahuan akun</small></span><i>›</i></button><button type="button" data-page="koin-verification"><span class="biner-profile-v11-menu-icon">✓</span><span><b>Verifikasi Akun</b><small>Lihat status verifikasi</small></span><i>›</i></button><button type="button" data-page="help"><span class="biner-profile-v11-menu-icon">?</span><span><b>Pusat Bantuan</b><small>Panduan dan informasi BINER</small></span><i>›</i></button></div></section>'+
  '<p class="biner-profile-v11-note">Pengaturan preferensi yang membutuhkan penyimpanan server akan diaktifkan setelah layanan terkait tersedia.</p></div>';
}
function memberKoinNotificationsView(){
 const active=String(state.koinNotificationFilter||'all');
 return '<div class="biner-koin-page">'+memberKoinHeader('BINER / PEMBERITAHUAN','Notifikasi','Pemberitahuan ronde, keamanan akun, dan pembaruan BINER.')+
  '<div class="biner-koin-filter-row" role="group" aria-label="Filter notifikasi">'+
   '<button type="button" data-koin-notification-filter="all" class="'+(active==='all'?'is-active':'')+'">Semua</button>'+
   '<button type="button" data-koin-notification-filter="round" class="'+(active==='round'?'is-active':'')+'">Ronde</button>'+
   '<button type="button" data-koin-notification-filter="system" class="'+(active==='system'?'is-active':'')+'">Sistem</button>'+
  '</div>'+notificationListHtml(true)+'</div>';
}
function memberKoinHelpView(){
 const faqs=[
  ['Apa itu Koin Internal?','Koin adalah poin permainan internal dan bersifat non-tunai. Penambahan saldo dilakukan melalui invoice Top Up QRIS Dipay. Koin tidak dapat ditarik, ditransfer antar-Member, dijual kembali, atau ditukar menjadi uang maupun manfaat bernilai ekonomi.'],
  ['Bagaimana memulai tantangan?','Pilih grafik referensi, nominal Koin, durasi, dan arah. Pratinjau tidak membuat ronde. Ronde dibuat setelah tombol Konfirmasi & Mulai Ronde dikirim dan diterima server.'],
  ['Apa fungsi grafik pola?','Market Reference adalah informasi visual dan tidak menentukan outcome untuk ronde 15s, 30s, 45s, atau 60s. Ronde 5 menit memakai feed resolusi server: perubahan minimal 2 pip menentukan arah pasar; jika kurang dari 2 pip dan P0/P1 valid, outcome mengikuti snapshot Winrate PROBABILITY. Feed tidak valid membuat ronde 5 menit tetap nonaktif atau masuk rekonsiliasi teknis. Harga tidak menentukan nilai Koin atau payout.'],
  ['Bagaimana membaca Log dan Akurasi?','Log memuat ronde yang selesai. Rumus skor, target, dan akurasi final belum ditetapkan dalam panduan yang tersedia.'],
  ['Bagaimana menjaga keamanan akun?','Gunakan kata sandi yang kuat, jangan membagikan kode verifikasi, dan keluar dari akun setelah memakai perangkat bersama.'],
  ['Apakah fitur Koin sudah aktif?','Ronde hanya dapat dimulai jika akun Koin sudah diprovisioning Admin dan Winrate Global aktif. Top Up QRIS Dipay tersedia melalui tab Log > Top Up. Koin dikreditkan setelah status paid diverifikasi server dan dicatat ke ledger; invoice sandbox tidak menambah saldo produksi. Saldo, ronde, hasil, dan riwayat diambil dari backend.']
 ];
 return '<div class="biner-koin-page">'+memberKoinHeader('BINER / PANDUAN','Pusat Bantuan','Informasi permainan Koin internal dan keamanan akun.')+memberKoinNotice()+
  '<section class="biner-koin-panel biner-koin-faq"><div class="biner-koin-panel-head"><div><h2>Pertanyaan Umum</h2><p>Panduan penggunaan Mode Game Koin Internal.</p></div></div><label class="biner-koin-help-search">Cari topik bantuan<input type="search" data-koin-help-search placeholder="Cari topik bantuan..." autocomplete="off"></label><p class="biner-koin-help-empty" data-koin-help-empty hidden>Topik bantuan tidak ditemukan.</p>'+faqs.map(function(item,index){return '<details '+(index===0?'open':'')+'><summary>'+esc(item[0])+'</summary><p>'+esc(item[1])+'</p></details>';}).join('')+'</section></div>';
}
function render(){const splash=$('#nx-boot-splash');if(splash){splash.classList.add('is-hidden');splash.hidden=true;splash.setAttribute('aria-hidden','true');const themeColor=$('meta[name="theme-color"]');const initialPublicLanding=isPublicLandingRoute();if(themeColor)themeColor.content='#071629';}const app=$('#app');const userArea=Boolean(state.user&&state.user.role==='user'&&state.portal==='user');const memberTopNav=$('#member-top-nav');if(memberTopNav){memberTopNav.innerHTML=userArea?memberTopNavMarkup():'';memberTopNav.hidden=!userArea;}if(!userArea)updateMemberKoinCountdown(false);if(userArea)memberKoinEnsureFavorites();if(userArea&&['home','arena','all-symbols'].includes(state.page)){void loadMemberInstrumentCatalog();memberKoinStartMarketRefresh();if(state.page==='arena'&&state.koinArenaMode==='trading'&&state.koinSelectedAsset)void loadMemberInstrumentCandles();}if(userArea&&!['home','results','arena','contracts','profit','sim-wallet','help','profile','account-settings','messages','koin-round-detail','koin-topup-detail','koin-ledger-detail','koin-notification-detail','koin-password','koin-sessions','koin-verification','koin-settings','koin-about','all-symbols'].includes(state.page))state.page='home';const bellSlot=$('#global-notification-slot'),notificationRoot=$('#global-notifications-root'),menuRoot=$('#global-menu-panel');if(bellSlot)bellSlot.innerHTML=userArea?notificationBell():'';if(!userArea&&state.user)bellSlot.innerHTML=globalNotificationControl();if(notificationRoot)notificationRoot.innerHTML=userArea?notificationsPanel():'';if(menuRoot){menuRoot.innerHTML=globalMenu();menuRoot.hidden=!state.globalMenuOpen;}document.body.classList.toggle('nx-user-drawer-open',Boolean(userArea&&state.globalMenuOpen));document.body.classList.toggle('owner-portal-active',Boolean(state.user&&state.user.role==='owner'&&state.portal==='owner'));const menuToggle=$('[data-global-menu-toggle]');if(menuToggle)menuToggle.setAttribute('aria-expanded',state.globalMenuOpen?'true':'false');document.body.classList.toggle('auth-screen',!state.user);document.body.classList.toggle('auth-user-screen',!state.user&&state.portal==='user');document.body.classList.toggle('trade-page-active',Boolean(state.user&&state.portal==='user'&&(state.page==='trade'||state.page==='legacy-trade')));document.body.classList.toggle('user-portal-active',userArea);document.body.classList.toggle('trade-sheet-open',Boolean(state.user&&state.portal==='user'&&state.page==='legacy-trade'&&(state.tradeConfirm||state.tradeResult)));$('#whoami').textContent=state.user?state.user.display_name+' · '+state.user.role:state.portal==='admin'?'Admin Login':state.portal==='owner'?'Owner Login':'Guest';document.title=state.user?'Biner | '+String(state.user.role||'Account').toUpperCase():state.portal==='admin'?'Admin Login | Biner':state.portal==='owner'?'Owner Login | Biner':'Biner | BINER';if(!state.user){const landing=isPublicLandingRoute();document.body.classList.toggle('landing-screen',landing);const globalHeader=$('.nx-global-header');if(landing){if(globalHeader)globalHeader.hidden=true;stopHeroCarousel();$('#bottom').style.display='none';app.innerHTML=publicLandingView();syncTradeOverlays();return}if(globalHeader)globalHeader.hidden=false;stopHeroCarousel();$('#bottom').style.display='none';app.innerHTML=authView();syncTradeOverlays();return}document.body.classList.remove('landing-screen');const globalHeader=$('.nx-global-header');if(globalHeader)globalHeader.hidden=false;$('#bottom').style.display=userArea?'flex':'none';updateMemberKoinPolling(userArea);const activeMemberNav=userArea?memberNavTarget(state.page):(state.page==='account-settings'?'profile':state.page);$$('[data-nav]').forEach(b=>{const active=b.dataset.nav===activeMemberNav;b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});const views={home:homeView,transactions:transactionsView,deposit:depositView,exchange:exchangeView,withdraw:withdrawView,trade:tradeView,'legacy-trade':legacyTradeView,contracts:contractsView,results:resultsView,profit:profitView,'sim-wallet':simWalletView,help:helpView,profile:profileView,'account-settings':accountSettingsView,messages:messagesView,arena:memberKoinArenaView,admin:()=>'<div class="empty">Memuat admin…</div>',owner:()=>'<div class="empty">Memuat owner console…</div>'};if(userArea)Object.assign(views,{home:memberKoinHomeView,arena:memberKoinArenaView,contracts:memberKoinRoundsView,results:memberKoinLogView,profit:memberKoinStatsView,'sim-wallet':memberKoinBagView,help:memberKoinHelpView,profile:memberKoinProfileView,messages:memberKoinNotificationsView,'koin-round-detail':memberKoinRoundDetailView,'koin-topup-detail':memberKoinTopupDetailView,'koin-ledger-detail':memberKoinLedgerDetailView,'koin-notification-detail':memberKoinNotificationDetailView,'account-settings':memberKoinAccountView,'koin-password':memberKoinPasswordView,'koin-verification':memberKoinVerificationView,'koin-settings':memberKoinSettingsView,'koin-sessions':memberKoinSessionsView,'koin-about':memberKoinAboutView,'all-symbols':memberKoinAllSymbolsView});app.innerHTML=(views[state.page]||homeView)();updateMemberKoinCountdown(userArea);if(userArea&&state.page==='koin-sessions'&&!state.koinSessionsLoaded&&!state.koinSessionsLoading)void loadMemberSessions();if(userArea&&(state.page==='arena'||state.page==='all-symbols'))memberKoinApplyMarketFilters(app);const outcome=state.koinLastResult&&String(state.koinLastResult.outcome||'').toUpperCase();const existingKoinResult=document.querySelector('[data-koin-result-modal]');if(userArea&&['WIN','LOSS'].includes(outcome)){existingKoinResult?.remove();const resultMarkup=memberKoinOutcomeModalHtml(outcome,state.koinLastResult);if(resultMarkup)document.body.insertAdjacentHTML('beforeend',resultMarkup)}else existingKoinResult?.remove();syncTradeOverlays();if(state.page==='home'&&userArea)initHeroCarousel();else stopHeroCarousel();if(state.page==='exchange'||(state.page==='transactions'&&state.txTab==='exchange'))loadExchangeRate();if(state.page==='trade'||state.page==='legacy-trade')loadTradeMarket(!state.tradeMarketTimer||state.tradeMarketKey!==state.symbol+':'+state.tradePeriod);else if(state.tradeMarketTimer){clearInterval(state.tradeMarketTimer);state.tradeMarketTimer=null;}if(state.page==='admin')adminView().then(html=>{if(state.page==='admin'){app.innerHTML=html;applyAdminTab()}}).catch(e=>{if(state.page==='admin')app.innerHTML='<section class="card"><h3>Dashboard Admin belum dapat dimuat</h3><p class="muted">'+esc(e.message)+'</p><button type="button" data-refresh>Ulangi memuat dashboard</button></section>';toast(e.message)});if(state.page==='owner'&&state.user.role==='owner')ownerView().then(html=>{if(state.page==='owner')app.innerHTML=html}).catch(e=>{if(state.page==='owner')app.innerHTML='<section class="card"><h3>Dashboard Owner belum dapat dimuat</h3><p class="muted">'+esc(e.message)+'</p><button type="button" data-refresh>Ulangi memuat dashboard</button></section>';toast(e.message)});if(state.page==='owner'&&state.user.role!=='owner'){state.page='home';render()}}
async function boot(){
  try{
    const endpoint=state.portal==='admin'?'/api/admin/login':state.portal==='owner'?'/api/owner/login':'/api/auth/me';
    const m=await api(endpoint);
    state.user=m.user;
    state.page=state.portal==='admin'?'admin':state.portal==='owner'?'owner':'home';
  }catch{state.user=null}
  try{await refresh()}catch(e){toast(e.message);render()}
}

document.addEventListener('click',e=>{if(!state.globalMenuOpen||state.portal!=='user'||!state.user||state.user.role!=='user')return;if(e.target.closest('#global-menu-panel,[data-global-menu-toggle]'))return;state.globalMenuOpen=false;const panel=$('#global-menu-panel');if(panel)panel.hidden=true;document.body.classList.remove('nx-user-drawer-open');const toggle=$('[data-global-menu-toggle]');if(toggle)toggle.setAttribute('aria-expanded','false')},true);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&state.globalMenuOpen&&state.portal==='user'){state.globalMenuOpen=false;const panel=$('#global-menu-panel');if(panel)panel.hidden=true;document.body.classList.remove('nx-user-drawer-open');const toggle=$('[data-global-menu-toggle]');if(toggle)toggle.setAttribute('aria-expanded','false')}});document.addEventListener('click',e=>{
 const toggle=e.target.closest('[data-auth-password-toggle]');
 if(!toggle)return;
 const input=toggle.parentElement?.querySelector('input');
 if(!input)return;
 const reveal=input.type==='password';
 input.type=reveal?'text':'password';
 toggle.textContent=reveal?'◉':'◌';
 toggle.setAttribute('aria-label',reveal?'Sembunyikan kata sandi':'Tampilkan kata sandi');
});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;try{if(b.hasAttribute('data-exchange-all')){const from=state.exchangeFrom||'IDR',wallet=state.wallet.find(w=>w.asset===from)||{available:0},available=Number(wallet.available||0);if(!Number.isFinite(available)||available<=0)throw new Error('Saldo '+from+' tersedia untuk ditukar tidak mencukupi.');state.exchangeAmount=from==='IDR'?String(Math.floor(available)):available.toFixed(8).replace(/0+$/,'').replace(/\.$/,'');state.exchangeUseAll=true;const amountField=$('#exchange-amount');if(!amountField)throw new Error('Kolom nominal penukaran tidak ditemukan.');amountField.value=state.exchangeAmount;updateExchangePreview();return;}if(b.hasAttribute('data-admin-more-toggle')){const menu=$('#nx-admin-more-menu');if(menu)menu.classList.toggle('is-open');b.setAttribute('aria-expanded',menu&&menu.classList.contains('is-open')?'true':'false');return;}if(b.hasAttribute('data-admin-notifications-toggle')){state.adminNotificationsOpen=!state.adminNotificationsOpen;const panel=$('#nx-admin-notice-panel');if(panel)panel.classList.toggle('is-open',state.adminNotificationsOpen);b.classList.toggle('active',state.adminNotificationsOpen);b.setAttribute('aria-expanded',state.adminNotificationsOpen?'true':'false');return}if(b.dataset.koinNotificationFilter){state.koinNotificationFilter=b.dataset.koinNotificationFilter;state.listPages['user-notifications']=1;render();return}if(b.hasAttribute('data-koin-data-refresh')){if(state.koinRefreshing)return;await loadMemberKoinData({includeLedger:state.page==='sim-wallet'||state.page==='results'});render();return}if(b.hasAttribute('data-koin-sessions-refresh')){state.koinSessionsLoaded=false;state.koinSessionsError='';void loadMemberSessions(true);return}if(b.hasAttribute('data-koin-sessions-revoke')){if(state.koinSessionsBusy)return;if(!window.confirm('Akhiri semua sesi lain pada akun ini? Perangkat ini akan tetap masuk.'))return;state.koinSessionsBusy=true;b.disabled=true;try{const result=await api('/api/profile/sessions/revoke-others',{method:'POST',body:{}});toast(String(result.revoked||0)+' sesi lain telah diakhiri.');await loadMemberSessions(true);}catch(error){toast(error.message||'Sesi lain belum dapat diakhiri.');}finally{state.koinSessionsBusy=false;if(state.page==='koin-sessions')render();}return}if(b.dataset.koinNotificationOpen){await openMemberKoinNotification(b.dataset.koinNotificationOpen);return}if(b.dataset.koinLedgerOpen){openMemberKoinLedgerItem(b.dataset.koinLedgerOpen);return}if(b.dataset.koinCategoryFilter){if(MEMBER_MARKET_CATEGORIES.some(item=>item[0]===b.dataset.koinCategoryFilter)){state.koinSymbolCategoryFilter=b.dataset.koinCategoryFilter;render();memberKoinApplyMarketFilters();}return}if(b.dataset.koinFavoriteToggle){memberKoinToggleFavorite(b.dataset.koinFavoriteToggle);render();memberKoinApplyMarketFilters();return}if(b.dataset.koinAssetSelect){state.koinSelectedAsset=b.dataset.koinAssetSelect;state.koinArenaMode='trading';document.querySelector('.biner-koin-modal-backdrop')?.remove();render();return}if(b.dataset.koinSymbolSelect){state.koinSelectedAsset=b.dataset.koinSymbolSelect;state.koinArenaMode='trading';render();return}if(b.dataset.koinAllSymbolSelect){state.koinSelectedAsset=b.dataset.koinAllSymbolSelect;state.koinArenaMode='trading';memberNavigate('arena');render();return}if(b.hasAttribute('data-koin-all-symbols-open')){memberNavigate('all-symbols');render();return}if(b.hasAttribute('data-koin-result-close')){state.koinLastResult=null;b.closest('[data-koin-result-modal]')?.remove();return}if(b.hasAttribute('data-koin-arena-back')){state.koinArenaMode='assets';render();return}if(b.dataset.koinMarketTimeframe){const timeframe=String(b.dataset.koinMarketTimeframe||'').toUpperCase();if(['M1','M5','M15','M30','H1','H4'].includes(timeframe)){state.koinMarketTimeframe=timeframe;state.koinMarketCandlesLoaded=false;await loadMemberInstrumentCandles(true);render()}return}if(b.dataset.koinDuration){if(['15s','30s','45s','60s','5m'].includes(b.dataset.koinDuration)){state.koinSelectedDuration=b.dataset.koinDuration;render()}return}if(b.dataset.koinWagerStep){const next=Math.max(0,Number(state.koinSelectedAmount||0)+Number(b.dataset.koinWagerStep)*0.01);state.koinSelectedAmount=next?String(next.toFixed(2)):'';render();return}if(b.dataset.koinAmount){state.koinSelectedAmount=b.dataset.koinAmount;render();return}if(b.dataset.koinLogTab){if(['games','topup'].includes(b.dataset.koinLogTab)){state.koinLogTab=b.dataset.koinLogTab;render()}return}if(b.dataset.koinTopupOpen){await openMemberKoinTopup(b.dataset.koinTopupOpen);return}if(b.dataset.koinTopupCheck){const checked=await api('/api/koin/topups/'+encodeURIComponent(b.dataset.koinTopupCheck)+'/status');await loadMemberKoinData({includeLedger:true});state.koinSelectedTopup=(state.koinTopups||[]).find(item=>String(item.id)===String(b.dataset.koinTopupCheck))||checked.topup;render();toast(state.koinSelectedTopup&&state.koinSelectedTopup.status==='paid'&&!state.koinSelectedTopup.sandbox?'Pembayaran terverifikasi dan Koin sudah dikreditkan.':'Status pembayaran diperbarui.');return}if(b.dataset.koinLogFilter){if(['all','profit','loss'].includes(b.dataset.koinLogFilter))state.koinLogFilter=b.dataset.koinLogFilter;render();return}if(b.dataset.koinStatsPeriod){state.koinStatsPeriod=b.dataset.koinStatsPeriod;render();return}if(b.dataset.koinDirection){state.koinPreviewDirection=b.dataset.koinDirection==='up'?'up':'down';document.querySelector('.biner-koin-modal-backdrop')?.remove();document.body.insertAdjacentHTML('beforeend',memberKoinConfirmHtml(state.koinPreviewDirection));document.querySelector('.biner-koin-modal-close')?.focus();return}if(b.dataset.koinModalDirection){state.koinPreviewDirection=b.dataset.koinModalDirection==='up'?'up':'down';document.querySelector('.biner-koin-modal-backdrop')?.remove();document.body.insertAdjacentHTML('beforeend',memberKoinConfirmHtml(state.koinPreviewDirection));document.querySelector('.biner-koin-modal-close')?.focus();return}if(b.hasAttribute('data-koin-round-confirm')){await submitMemberKoinRound();return}if(b.dataset.koinRoundOpen){await openMemberKoinRound(b.dataset.koinRoundOpen);return}if(b.hasAttribute('data-koin-modal-close')){b.closest('.biner-koin-modal-backdrop')?.remove();return}if(b.hasAttribute('data-koin-stage-open')||b.hasAttribute('data-koin-preview')){const kind=b.hasAttribute('data-koin-preview')?'preview':'stage';document.querySelector('.biner-koin-modal-backdrop')?.remove();document.body.insertAdjacentHTML('beforeend',memberKoinModalHtml(kind));document.querySelector('.biner-koin-modal-close')?.focus();return}if(b.hasAttribute('data-global-menu-close')){state.globalMenuOpen=false;const panel=$('#global-menu-panel');if(panel)panel.hidden=true;document.body.classList.remove('nx-user-drawer-open');const toggle=$('[data-global-menu-toggle]');if(toggle)toggle.setAttribute('aria-expanded','false');return}if(b.hasAttribute('data-global-menu-toggle')){if(!state.user)return;state.globalMenuOpen=!state.globalMenuOpen;const panel=$('#global-menu-panel');if(panel)panel.hidden=!state.globalMenuOpen;document.body.classList.toggle('nx-user-drawer-open',state.portal==='user'&&state.user.role==='user'&&state.globalMenuOpen);b.setAttribute('aria-expanded',state.globalMenuOpen?'true':'false');return}if(b.hasAttribute('data-global-profile')){if(!state.user)return;if(state.portal==='user'&&state.user?.role==='user'){memberNavigate('profile');state.globalMenuOpen=false;render()}else{state.globalMenuOpen=!state.globalMenuOpen;const panel=$('#global-menu-panel');if(panel)panel.hidden=!state.globalMenuOpen;const toggle=$('[data-global-menu-toggle]');if(toggle)toggle.setAttribute('aria-expanded',state.globalMenuOpen?'true':'false')}return}if(b.hasAttribute('data-member-back')){memberBack();render();return}if(b.dataset.globalNav){memberNavigate(b.dataset.globalNav);if(state.page==='transactions')state.txTab='history';state.globalMenuOpen=false;if(state.page==='messages'){state.notificationsOpen=false;await pollUserNotifications();render()}else render();return}if(b.dataset.ownerTab){const selected=String(b.dataset.ownerTab);if(['home','admins','system'].includes(selected)){state.ownerTab=selected;state.page='owner';state.globalMenuOpen=false;render()}return}if(b.dataset.tradeAssetsScroll){const viewport=$('.nx-trade-assets-viewport');if(viewport){const track=$('.nx-trade-assets');const card=track?.querySelector('.nx-trade-asset');const step=card?card.getBoundingClientRect().width+8:0;viewport.scrollBy({left:(b.dataset.tradeAssetsScroll==='next'?1:-1)*step*3,behavior:'smooth'});window.setTimeout(function(){const prev=$('[data-trade-assets-scroll="prev"]'),next=$('[data-trade-assets-scroll="next"]');if(prev)prev.disabled=viewport.scrollLeft<=2;if(next)next.disabled=viewport.scrollLeft+viewport.clientWidth>=viewport.scrollWidth-2;},260)}return}if(b.dataset.tradeSymbol){const selected=String(b.dataset.tradeSymbol).toUpperCase();if(['PAXG','BTC','ETH','BNB','SOL','XRP','GOLD'].includes(selected)){state.symbol=selected;state.tradeMarketKey='';loadTradeMarket(true);render()}return}if(b.dataset.tradeChartMode){if(['candles','line'].includes(b.dataset.tradeChartMode)){state.tradeChartType=b.dataset.tradeChartMode;render()}return}if(b.hasAttribute('data-trade-fullscreen')){const panel=b.closest('.nx-trade-chart-panel');if(panel){const expanded=panel.classList.toggle('is-expanded');b.setAttribute('aria-label',expanded?'Tutup grafik penuh':'Perbesar grafik');b.textContent=expanded?'×':'⛶'}return}if(b.dataset.heroGo!==undefined){heroGoTo(Number(b.dataset.heroGo));return}if(b.hasAttribute('data-notifications-toggle')){state.notificationsOpen=!state.notificationsOpen;render();return}if(b.hasAttribute('data-notifications-read-all')){const fromMessages=state.page==='messages';await api('/api/notifications',{method:'POST',body:{markAllRead:true}});state.notificationsOpen=!fromMessages;await refresh();render();return}if(b.dataset.notificationRead){const fromMessages=state.page==='messages';await api('/api/notifications',{method:'POST',body:{notificationId:b.dataset.notificationRead}});if(b.dataset.notificationMou){state.notificationsOpen=false;state.page='mou';await refresh();render();return}state.notificationsOpen=!fromMessages;await refresh();render();return}if(b.dataset.tab){state.portal='user';state.tab=b.dataset.tab;history.replaceState(null,'','/?auth='+state.tab);state.registerStep='phone';state.registerPhone='';render()}if(b.hasAttribute('data-register-back')){state.registerStep='phone';render()}if(b.hasAttribute('data-reveal-phone')){state.showPhone=!state.showPhone;render()}if(b.hasAttribute('data-reveal-bank')){state.showBankAccount=!state.showBankAccount;render()}if(b.dataset.copyValue){try{await navigator.clipboard.writeText(b.dataset.copyValue);toast('Data berhasil disalin.')}catch(copyError){toast('Clipboard tidak tersedia pada browser ini.')}}if(b.dataset.nav){memberNavigate(b.dataset.nav);if(state.page==='transactions')state.txTab='history';render()}if(b.hasAttribute('data-admin-notifications-toggle')){state.adminNotificationsOpen=!state.adminNotificationsOpen;if(!state.adminSoundReady){try{const AudioCtx=window.AudioContext||window.webkitAudioContext;if(AudioCtx){state.adminAudioContext=new AudioCtx();await state.adminAudioContext.resume();state.adminSoundReady=true;}}catch{}}const panel=document.getElementById('nx-admin-notice-panel');if(panel)panel.classList.toggle('is-open',state.adminNotificationsOpen);b.setAttribute('aria-expanded',state.adminNotificationsOpen?'true':'false');return}if(b.dataset.adminTab){const requested=String(b.dataset.adminTab);if(['dashboard','users','winrate','audit-log'].includes(requested)){state.adminTab=requested;state.adminNotificationsOpen=false;state.globalMenuOpen=false;const globalMenuPanel=$('#global-menu-panel');if(globalMenuPanel)globalMenuPanel.hidden=true;applyAdminTab();Array.from(document.querySelectorAll('[data-admin-tab]')).forEach(x=>x.classList.toggle('active',x.dataset.adminTab===state.adminTab));}}if(b.dataset.page){memberNavigate(b.dataset.page);if(b.dataset.txTab)state.txTab=b.dataset.txTab;else if(state.page==='transactions')state.txTab='history';if(b.dataset.symbol){state.symbol=b.dataset.symbol;if(state.page==='legacy-trade')state.side='LONG';}if(state.page==='exchange'){state.exchangeFrom='IDR';state.exchangeAmount='';state.exchangeUseAll=false;}render()}if(b.dataset.tx){state.txTab=b.dataset.tx;render()}if(b.hasAttribute('data-exchange-switch')){state.exchangeFrom=(state.exchangeFrom||'IDR')==='IDR'?'USDT':'IDR';state.exchangeAmount='';state.exchangeUseAll=false;render()}if(b.dataset.txFilter){state.txFilter=b.dataset.txFilter;state.listPages['user-transactions']=1;const host=$('#tx-results');if(host)host.innerHTML=transactionHistoryRows();$$('[data-tx-filter]').forEach(function(button){button.classList.toggle('active',button.dataset.txFilter===state.txFilter)})}if(b.dataset.ownerType){state.ownerActivityType=b.dataset.ownerType;state.ownerActivityOffset=0;render()}if(b.dataset.listPageKey){const key=b.dataset.listPageKey,current=Math.max(1,Number(state.listPages&&state.listPages[key])||1),next=b.dataset.listPageAction==='next'?current+1:current-1;state.listPages=state.listPages||{};state.listPages[key]=Math.max(1,next);render();return;}if(b.dataset.ownerAdminDelete){if(!window.confirm('Nonaktifkan akun Admin ini? Sesi aktifnya akan dicabut.'))return;await api('/api/owner/admins/'+encodeURIComponent(b.dataset.ownerAdminDelete),{method:'DELETE'});toast('Akun Admin dinonaktifkan.');state.page='owner';render()}if(b.dataset.ownerPageIndex){state.ownerActivityOffset=(Math.max(1,Number(b.dataset.ownerPageIndex)||1)-1)*10;render()}if(b.dataset.ownerPage){state.ownerActivityOffset=Math.max(0,state.ownerActivityOffset+(b.dataset.ownerPage==='next'?10:-10));render()}if(b.hasAttribute('data-owner-reset')){state.ownerActivityType='all';state.ownerActivityOffset=0;state.ownerActivitySearch='';state.ownerActivityFrom='';state.ownerActivityTo='';render()}if(b.dataset.depositPreset){const amountField=b.closest('#dipay-form')?.querySelector('input[name="amount"]');if(amountField)amountField.value=b.dataset.depositPreset;}if(b.dataset.proof){const proofData=await api('/api/admin/deposits/'+encodeURIComponent(b.dataset.proof)+'/proof');const host=document.getElementById('proof-'+b.dataset.proof);if(host)host.innerHTML='<img src="'+esc(proofData.proofDataUrl)+'" alt="Bukti transfer" style="display:block;width:min(100%,360px);max-height:260px;object-fit:contain;border:1px solid var(--line);border-radius:12px;margin:10px 0">';b.textContent='Bukti ditampilkan';}if(b.dataset.ownerProof){const proofData=await api('/api/owner/deposits/'+encodeURIComponent(b.dataset.ownerProof)+'/proof');showOwnerProofModal(proofData.proofDataUrl,'Bukti transfer deposit');}
if(b.dataset.ownerWithdrawalProof){const proofData=await api('/api/owner/withdrawals/'+encodeURIComponent(b.dataset.ownerWithdrawalProof)+'/proof');showOwnerProofModal(proofData.proofDataUrl,'Bukti pengiriman withdrawal');}
if(b.dataset.withdrawalProof){const proofData=await api('/api/admin/withdrawals/'+encodeURIComponent(b.dataset.withdrawalProof)+'/proof');const host=document.getElementById('withdrawal-proof-'+b.dataset.withdrawalProof);if(host)host.innerHTML='<img src="'+esc(proofData.proofDataUrl)+'" alt="Bukti pengiriman withdrawal" style="display:block;width:min(100%,360px);max-height:260px;object-fit:contain;border:1px solid var(--line);border-radius:12px;margin:10px 0">';b.textContent='Bukti ditampilkan';}if(b.dataset.adminClaimUser){const claim=await api('/api/admin/users/'+encodeURIComponent(b.dataset.adminClaimUser)+'/claim',{method:'POST',body:{}});toast(claim.claimed?'Member berhasil ditugaskan kepada Anda.':'Member sudah menjadi tanggung jawab Anda.');state.page='admin';state.adminTab='users';render();return}if(b.dataset.userStatus){const parts=b.dataset.userStatus.split('|');await api('/api/admin/users/'+encodeURIComponent(parts[0])+'/status',{method:'POST',body:{status:parts[1]}});toast('Status akun User diperbarui.');await refresh();state.page='admin';render()}if(b.dataset.side){state.side=b.dataset.side;render()}if(b.dataset.tradePeriod){state.tradePeriod=b.dataset.tradePeriod;state.tradeMarketKey='';loadTradeMarket(true)}if(b.dataset.tradeMultiplier){const selected=Number(b.dataset.tradeMultiplier);if(LEVERAGE_OPTIONS.includes(selected)){state.tradeMultiplier=selected;render()}}if(b.dataset.tradeQtyStep){const n=Math.max(0,Math.min(1000000,tradeNumber(state.tradeQuantity)+(b.dataset.tradeQtyStep==='+'?0.01:-0.01)));state.tradeQuantity=n?String(Number(n.toFixed(8))).replace('.',','):'';render()}if(b.dataset.margin){state.margin=b.dataset.margin;render()}if(b.dataset.step){state.margin=String(Math.max(.01,amount()+(b.dataset.step==='+' ? 0.01 : -0.01)).toFixed(2));render()}if(b.hasAttribute('data-refresh')){if(state.page==='admin'||state.page==='owner')render();else{await refresh();if(state.page==='trade'||state.page==='legacy-trade')await loadTradeMarket(true)}}if(b.dataset.close){const idemId='trade-close:'+b.dataset.close;const payload={};const idemKey=idemFor(idemId,payload);await api('/api/trading/positions/'+b.dataset.close+'/close',{method:'POST',body:payload,idem:true,idemKey});clearIdem(idemId);toast('Posisi berhasil ditutup.');await refresh()}if(b.dataset.review){const [kind,action,id]=b.dataset.review.split(':');await api('/api/admin/'+(kind==='deposit'?'deposits':'withdrawals')+'/'+id+'/'+action,{method:'POST',body:{note:'Diproses melalui Biner Admin'}});toast('Permintaan '+action+' berhasil.');await refresh();state.page='admin';render()}if(b.id==='logout'){document.querySelector('.biner-koin-modal-backdrop')?.remove();document.body.insertAdjacentHTML('beforeend',memberKoinLogoutConfirmHtml());document.querySelector('.biner-koin-modal-close')?.focus();return}if(b.hasAttribute('data-koin-logout-confirm')){const exitPortal=state.portal;state.globalMenuOpen=false;const endpoint=state.user.role==='owner'?'/api/owner/logout':state.user.role==='admin'?'/api/admin/logout':'/api/auth/logout';await api(endpoint,{method:'POST'});document.querySelector('.biner-koin-modal-backdrop')?.remove();state.user=null;state.page='home';state.memberBackStack=[];state.portal=exitPortal;const nextPath=exitPortal==='admin'?'/admin':exitPortal==='owner'?'/owner':'/';history.replaceState(null,'',nextPath);render();return}if(b.hasAttribute('data-open-trade-side')){
 state.side=b.getAttribute('data-open-trade-side')==='SHORT'?'SHORT':'LONG';
 const multiplier=Number(state.tradeMultiplier);
 const payload={symbol:state.symbol,side:state.side,direction:state.side.toLowerCase(),quantity:tradeNumber(state.tradeQuantity),multiplier};
 const market=state.tradeMarket,price=Number(market&&market.price||0),size=tradeTanganSize(state.symbol);
 if(!payload.quantity||!LEVERAGE_OPTIONS.includes(multiplier))throw new Error('Jumlah tangan atau leverage tidak valid. Pilih 5X, 10X, 20X, 40X, 80X, atau 160X.');
 if(!market||market.stale||!Number.isFinite(price)||price<=0)throw new Error('Harga live tidak tersedia. Trade belum dapat dikonfirmasi.');
 const estimate=Math.round((payload.quantity*size*price/multiplier+Number.EPSILON)*10000)/10000;
 if(!Number.isFinite(estimate)||estimate<=0||estimate>tradeBalance()||tradeBalance()<5)throw new Error('Saldo USDT tidak mencukupi untuk estimasi margin.');
 payload.expectedPrice=price;payload.expectedMargin=estimate;
 state.tradeConfirm={payload:payload,price:price,margin:estimate};state.tradeBusy=false;render();
}
if(b.hasAttribute('data-trade-cancel')){state.tradeConfirm=null;state.tradeBusy=false;render()}
if(b.hasAttribute('data-trade-result-close')){state.tradeResult=null;render()}
if(b.hasAttribute('data-trade-confirm')){
 const confirmation=state.tradeConfirm;if(!confirmation||state.tradeBusy)return;
 state.tradeBusy=true;render();
 try{
  const idemId='trade-open';const idemKey=idemFor(idemId,confirmation.payload);
  const opened=await api('/api/trade/open',{method:'POST',body:confirmation.payload,idem:true,idemKey});
  clearIdem(idemId);state.tradeConfirm=null;state.tradeBusy=false;state.tradeResult=opened;state.tradeQuantity='0.01';
  toast('Trade diterima. Status: '+String(opened.status||'PENDING')+'.');
  await refresh();state.page='trade';render();
 }catch(tradeError){state.tradeBusy=false;if(tradeError.code==='TRADE_QUOTE_CHANGED'){state.tradeConfirm=null;state.tradeMarketKey='';await loadTradeMarket(true);toast('Harga berubah. Periksa harga dan margin terbaru, lalu ajukan konfirmasi kembali.');return}render();throw tradeError;}
}}catch(err){toast(err.message);const app=$('#app');if(!state.user&&app){const notice=app.querySelector('.notice');if(notice){notice.textContent=err.message;notice.style.borderColor='var(--danger)'}}}});
document.addEventListener('change',e=>{if(e.target.id==='transaction-filter'){state.txFilter=e.target.value;const host=$('#tx-results');if(host)host.innerHTML=transactionHistoryRows()}if(e.target.id==='symbol'){state.symbol=e.target.value;render()}if(e.target.id==='trade-symbol'){state.symbol=e.target.value;state.tradeMarketKey='';loadTradeMarket(true)}if(e.target.id==='trade-quantity'){state.tradeQuantity=normalizeTradeDecimalInput(e.target.value);e.target.value=state.tradeQuantity;updateTradeOpenButton()}});
document.addEventListener('change',e=>{if(e.target.matches('[data-profit-filter]'))updateProfitPreview();});
document.addEventListener('input',e=>{
 const topupAmount=e.target.closest('[data-koin-topup-amount]');
 if(topupAmount){state.koinTopupAmount=String(topupAmount.value||'');const amount=Number(state.koinTopupAmount.replace(',','.'));const output=document.querySelector('[data-koin-topup-estimate]');if(output)output.textContent='Rp '+money(Number.isFinite(amount)&&amount>0?Math.ceil(amount*100):0,0);return;}
 const wager=e.target.closest('[data-koin-wager-input]');
 if(wager){state.koinSelectedAmount=String(wager.value||'');const ready=memberKoinCanStart(false);document.querySelectorAll('[data-koin-direction]').forEach(button=>{button.disabled=!ready.ok;});const status=document.querySelector('[data-koin-round-readiness]');if(status)status.textContent=ready.ok?'Pilih NAIK atau TURUN.':ready.reason;return;}
 const marketSearch=e.target.closest('[data-koin-symbol-search],[data-koin-all-symbol-search]');
 if(marketSearch){state.koinSymbolSearch=String(marketSearch.value||'');memberKoinApplyMarketFilters(marketSearch.closest('.biner-koin-page'));return;}
});
document.addEventListener('input',e=>{if(e.target.id==='exchange-amount'){state.exchangeAmount=e.target.value;const available=Number((state.wallet.find(w=>w.asset===(state.exchangeFrom||'IDR'))||{}).available||0);if(state.exchangeUseAll&&Number(e.target.value)!==available)state.exchangeUseAll=false;updateExchangePreview()}if(e.target.id==='transaction-search'){state.txSearch=e.target.value;const host=$('#tx-results');if(host)host.innerHTML=transactionHistoryRows()}if(e.target.id==='margin-input'){state.margin=e.target.value;const value=$('#trade-estimate');if(value)value.textContent=state.margin}if(e.target.id==='trade-quantity'){state.tradeQuantity=normalizeTradeDecimalInput(e.target.value);e.target.value=state.tradeQuantity;updateTradeOpenButton()}});
document.addEventListener('input',e=>{
 const slider=e.target.closest('[data-admin-winrate-slider]');
 if(!slider)return;
 const valueText=Number(slider.value).toFixed(2)+'%';
 const output=slider.closest('label')?.querySelector('[data-admin-winrate-value]');
 if(output)output.textContent=valueText;
 slider.setAttribute('aria-valuetext',valueText);
 const status=slider.form?.querySelector('[data-admin-winrate-status]');
 if(status)status.textContent='Perubahan belum disimpan. Lepas slider untuk menerapkan.';
});
document.addEventListener('change',e=>{
 const memberSelect=e.target.closest('[data-admin-winrate-user-select]');
 if(memberSelect){
  const option=memberSelect.selectedOptions&&memberSelect.selectedOptions[0];
  const form=memberSelect.form;
  const slider=form?.querySelector('[data-admin-winrate-slider="user"]');
  const output=form?.querySelector('[data-admin-winrate-value="user"]');
  const status=form?.querySelector('[data-admin-winrate-status="user"]');
  if(option&&slider){
   const selectedValue=String(option.dataset.winrate||'');
   slider.value=selectedValue;
   const selectedValueText=selectedValue?Number(selectedValue).toFixed(2)+'%':'Belum dikonfigurasi';
   if(output)output.textContent=selectedValueText;
   slider.setAttribute('aria-valuetext',selectedValueText);
   if(status)status.textContent=option.dataset.scope==='PER_USER'?'Override aktif untuk Member ini. Geser slider untuk memperbarui.':'Member ini mengikuti Winrate Global.';
  }
  return;
 }
 const slider=e.target.closest('[data-admin-winrate-slider]');
 if(slider){
  const form=slider.form;
  if(form&&!state.formSubmitBusy)form.requestSubmit();
 }
});
async function pollUserNotifications(){if(!state.user||state.user.role!=='user'||state.portal!=='user')return;const previous=Number(state.notificationsUnread||0);try{const result=await api('/api/notifications');const previousIds=new Set((state.notifications||[]).map(item=>String(item.id)));const nextItems=Array.isArray(result.items)?result.items:[];const newItems=nextItems.filter(item=>!previousIds.has(String(item.id)));state.notifications=nextItems;state.notificationsUnread=Number(result.unreadCount||0);state.notificationsError='';const bell=$('#global-notification-slot'),panel=$('#global-notifications-root');if(bell)bell.innerHTML=notificationBell();if(panel)panel.innerHTML=notificationsPanel();if(state.page==='messages'&&newItems.length){const messageApp=$('#app');if(messageApp)messageApp.innerHTML=memberKoinNotificationsView();}if(newItems.length){const message=newItems.length===1?String(newItems[0].title||'Notifikasi baru')+': '+String(newItems[0].body||'Ada aktivitas baru pada akun Anda.'):newItems.length+' pemberitahuan baru.';toast(message);}else if(state.notificationsUnread>previous){toast('Ada pemberitahuan yang belum dibaca.');}}catch(error){state.notificationsError=error.message||'Notifikasi belum dapat dimuat.';}}document.addEventListener('submit',async e=>{const f=e.target;if(!f.id.endsWith('-form'))return;e.preventDefault();if(f.id==='admin-mou-form')return;if(state.formSubmitBusy)return;state.formSubmitBusy=true;const submitButton=e.submitter||f.querySelector('button[type="submit"],button:not([type])');if(submitButton)submitButton.disabled=true;const data=Object.fromEntries(new FormData(f).entries());const needsIdem=f.id==='withdraw-form'||f.id==='exchange-form'||f.id==='admin-adjust-form'||f.id.startsWith('admin-trade-settle-')||f.id==='admin-koin-global-form'||f.id==='admin-koin-user-form'||f.id==='koin-topup-form'||f.id.startsWith('admin-koin-provision-');const idemKey=needsIdem?idemFor(f.id,data):null;const idemOpt=needsIdem?{idem:true,idemKey:idemKey}:{};try{if(f.id==='koin-topup-form'){
  const topup=await api('/api/koin/topups',{method:'POST',body:{amountKoin:data.amountKoin},...idemOpt});
  clearIdem(f.id);
  state.koinSelectedTopup=topup.topup||null;
  state.koinTopupAmount='';
  state.koinTopupRequestId=key();
  await loadMemberKoinData({includeLedger:true});
  if(state.koinSelectedTopup)state.koinSelectedTopup=(state.koinTopups||[]).find(item=>String(item.id)===String(state.koinSelectedTopup.id))||state.koinSelectedTopup;
  memberNavigate('koin-topup-detail');
  render();
  toast(topup.replayed?'Invoice Top Up yang sama dipulihkan.':'Invoice QRIS Top Up berhasil dibuat.');
}if(f.id==='control-form'){
  const endpoint=state.portal==='admin'?'/api/admin/login':'/api/owner/login';
  const res=await api(endpoint,{method:'POST',body:data});
  state.user=res.user;state.page=state.portal==='owner'?'owner':'admin';
  state.globalMenuOpen=false;
  document.body.classList.toggle('owner-portal-active',state.portal==='owner'&&res.user.role==='owner');
  document.body.classList.toggle('user-portal-active',false);
  document.body.classList.toggle('trade-page-active',false);
  document.body.classList.toggle('trade-sheet-open',false);
  const app=$('#app');
  document.body.classList.toggle('auth-screen',false);
  document.title='Biner | '+(state.portal==='owner'?'OWNER':'ADMIN');
  $('#whoami').textContent=res.user.display_name+' · '+res.user.role;
  
  $('#bottom').style.display='none';
  app.innerHTML='<div class="empty">Memuat '+(state.portal==='owner'?'Owner Console':'Admin Console')+'…</div>';
  try{
    const dashboard=state.portal==='owner'?await ownerView():await adminView();
    if(state.page==='admin'){app.innerHTML=dashboard;applyAdminTab();}
    else app.innerHTML=dashboard;
    toast('Login '+(state.portal==='owner'?'Owner':'Admin')+' berhasil.');
  }catch(err){
    app.innerHTML='<section class="card"><h3>Dashboard '+(state.portal==='owner'?'Owner':'Admin')+' belum dapat dimuat</h3><p class="muted">'+esc(err.message)+'</p><button type="button" data-refresh>Ulangi memuat dashboard</button></section>';
    toast(err.message);
  }
}if(f.id==='auth-form'){
  if(state.tab==='login'){
    const res=await api('/api/auth/login',{method:'POST',body:{identifier:data.identifier,password:data.password}});
    state.user=res.user;state.page='home';state.memberBackStack=[];render();toast('Selamat datang kembali.');try{await refresh()}catch(err){toast('Login berhasil, tetapi data dashboard gagal dimuat: '+err.message);render()}
  }else{
    const email=String(data.email||'').trim().toLowerCase();
    const displayName=String(data.displayName||'').trim();
    const digits=String(data.phone||'').replace(/[^0-9]/g,'');
    const normalizedPhone=digits.startsWith('62')?'0'+digits.slice(2):digits;
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){toast('Format email tidak valid.');return}
    if(displayName.length<2){toast('Masukkan nama lengkap minimal 2 karakter.');return}
    if(!/^0[0-9]{9,15}$/.test(normalizedPhone)){toast('Format nomor WhatsApp tidak valid. Gunakan nomor aktif dengan kode negara Indonesia atau awalan 08.');return}
    const res=await api('/api/auth/register',{method:'POST',body:{email,phone:normalizedPhone,displayName,password:data.password}});
    state.user=res.user;state.registerStep='phone';state.registerPhone='';state.page='home';render();toast('Pendaftaran berhasil. Akun dan sesi berhasil dibuat.');try{await refresh()}catch(err){toast('Registrasi berhasil, tetapi data dashboard gagal dimuat: '+err.message);render()}
  }
}if(f.id==='withdraw-form'){
  await api('/api/withdrawals',{method:'POST',body:{asset:'IDR',amount:data.amount},...idemOpt});
  clearIdem(f.id);toast('Permintaan withdrawal IDR tercatat.');f.reset();await refresh();
}if(f.id==='exchange-form'){const amount=Number(String(data.amount||'').replace(',','.')),available=Number((state.wallet.find(w=>w.asset===data.fromAsset)||{}).available||0);if(!data.amount||!Number.isFinite(amount)||amount<=0)throw new Error('Masukkan nominal penukaran yang valid.');if(amount>available)throw new Error('Nominal melebihi saldo tersedia.');const exchanged=await api('/api/exchange',{method:'POST',body:data,...idemOpt});clearIdem(f.id);state.exchangeAmount='';state.exchangeUseAll=false;toast('Berhasil menukar '+exchanged.from+' '+exchanged.fromAsset+' → '+exchanged.to+' '+exchanged.toAsset+'.');await refresh();render()}if(f.id.startsWith('admin-trade-settle-')){const payload={profitLoss:data.profitLoss,note:data.note||''};await api('/api/admin/trades/'+data.positionId+'/settle',{method:'POST',body:payload,...idemOpt});clearIdem(f.id);toast('Trade berhasil diselesaikan dan margin dikembalikan.');await refresh();state.page='admin';render()}if(f.id==='owner-activity-filter-form'){state.ownerActivitySearch=String(data.search||'').trim();state.ownerActivityFrom=String(data.from||'');state.ownerActivityTo=String(data.to||'');state.ownerActivityOffset=0;state.page='owner';render()}if(f.id==='profile-form'){await api('/api/profile',{method:'PATCH',body:data});const me=await api('/api/auth/me');state.user=me.user;toast('Profil diperbarui.');render()}if(f.id==='password-form'){await api('/api/profile/password',{method:'POST',body:{currentPassword:data.currentPassword,newPassword:data.newPassword}});f.reset();toast('Password berhasil diperbarui.');await refresh()}if(f.id==='admin-adjust-form'){await api('/api/admin/wallet/adjust',{method:'POST',body:data,...idemOpt});clearIdem(f.id);toast('Penyesuaian saldo tercatat di ledger.');await refresh();state.page='admin';render()}if(f.id.startsWith('admin-withdrawal-proof-')){const proofFile=f.querySelector('[name="proof"]')?.files?.[0];const proofDataUrl=await compressDepositProof(proofFile);await api('/api/admin/withdrawals/'+encodeURIComponent(data.withdrawalId)+'/proof',{method:'POST',body:{proofDataUrl}});toast('Bukti pengiriman withdrawal berhasil disimpan.');state.page='admin';render()}if(f.id==='owner-system-form'){const paused=String(data.paused)==='true';const res=await api('/api/owner/system',{method:'POST',body:{paused,reason:data.reason||''}});state.systemPaused=Boolean(res.system&&res.system.paused);state.systemPauseReason=res.system&&res.system.reason||'';toast(state.systemPaused?'Aktivitas transaksi User dijeda.':'Aplikasi dilanjutkan.');state.page='owner';render()}if(f.id==='owner-admin-create-form'){await api('/api/owner/admins',{method:'POST',body:{username:data.username,password:data.password}});toast('Akun Admin berhasil dibuat.');state.page='owner';render()}if(f.id==='admin-koin-global-form'){
  await api('/api/admin/koin/policies/global',{method:'POST',body:{targetWinrate:data.targetWinrate,reason:data.reason},...idemOpt});
  clearIdem(f.id);
  toast('Winrate Global tersimpan sebagai versi baru.');
  state.page='admin';state.adminTab='winrate';
  const app=$('#app');app.innerHTML=await adminView();applyAdminTab();
}
if(f.id==='admin-koin-user-form'){
  await api('/api/admin/koin/policies/per-user',{method:'POST',body:{userId:data.userId,targetWinrate:data.targetWinrate,reason:data.reason},...idemOpt});
  clearIdem(f.id);
  toast('Override Winrate Per User tersimpan.');
  state.page='admin';state.adminTab='winrate';
  const app=$('#app');app.innerHTML=await adminView();applyAdminTab();
}
if(f.id.startsWith('admin-koin-provision-')){
  await api('/api/admin/koin/accounts/'+encodeURIComponent(data.userId)+'/provision',{method:'POST',body:{amountKoin:data.amount,reason:data.reason},...idemOpt});
  clearIdem(f.id);
  toast('Provisioning Koin berhasil dicatat pada ledger.');
  state.page='admin';state.adminTab='users';
  const app=$('#app');app.innerHTML=await adminView();applyAdminTab();
}
}catch(err){toast(err.message)}finally{state.formSubmitBusy=false;if(submitButton&&submitButton.isConnected)submitButton.disabled=false;}});
document.addEventListener('click',e=>{if(e.target&&e.target.classList&&e.target.classList.contains('biner-koin-modal-backdrop'))e.target.remove()});document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelector('.biner-koin-modal-backdrop')?.remove()});document.addEventListener('change',e=>{const field=e.target.closest('[data-koin-log-date]');if(!field)return;if(field.dataset.koinLogDate==='from')state.koinLogFrom=field.value;else if(field.dataset.koinLogDate==='to')state.koinLogTo=field.value;});
document.addEventListener('input',e=>{const assetInput=e.target.closest('[data-koin-asset-search]');if(assetInput){const query=String(assetInput.value||'').trim().toLowerCase();let visible=0;document.querySelectorAll('.biner-koin-asset-option').forEach(item=>{const match=!query||item.textContent.toLowerCase().includes(query);item.hidden=!match;if(match)visible++});const empty=document.querySelector('[data-koin-asset-empty]');if(empty)empty.hidden=visible>0;return}const input=e.target.closest('[data-koin-help-search]');if(!input)return;const query=String(input.value||'').trim().toLowerCase();let visible=0;document.querySelectorAll('.biner-koin-faq details').forEach(item=>{const match=!query||item.textContent.toLowerCase().includes(query);item.hidden=!match;if(match)visible++});const empty=document.querySelector('[data-koin-help-empty]');if(empty)empty.hidden=visible>0});
boot();window.setInterval(()=>{if(state.user&&state.user.role==='user'&&state.portal==='user')pollUserNotifications().catch(()=>{})},30000);
</script></body></html>`;