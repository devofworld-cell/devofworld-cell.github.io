/* Devofworld website measurement: opt-in only, no user-entered values. */
(() => {
  'use strict';
  const ID='G-SLXH0JZYH2', KEY='dw_analytics_v1';
  const host=location.hostname;
  if(location.protocol!=='https:' || !['devofworld.xyz','en.devofworld.xyz'].includes(host)) return;
  const zh=document.documentElement.lang.toLowerCase().startsWith('zh');
  const copy=zh?{
    title:'网站访问统计',body:'我们使用 Google Analytics 了解访问来源、工具使用和 App 下载点击。仅在你同意后启用统计 Cookie，不发送你输入的金额、宠物资料、订阅名称或照片。Google 可能处理浏览器、设备和大致地区等访问信息。',
    yes:'允许统计',no:'仅必要功能',settings:'隐私设置',learn:'Google 如何处理数据',gpc:'你的浏览器已开启隐私保护信号，网站不会启用可选统计。'
  }:{
    title:'Website analytics',body:'We use Google Analytics to understand traffic sources, tool usage and app download clicks. Analytics cookies are enabled only with your consent. We never send entered amounts, pet details, subscription names or photos. Google may process browser, device and approximate location information.',
    yes:'Allow analytics',no:'Essential only',settings:'Privacy settings',learn:'How Google processes data',gpc:'Your browser has enabled a privacy preference; optional analytics will stay off.'
  };
  let choice=null,started=false,toolUsed=false;
  const readChoice=()=>{try{return localStorage.getItem(KEY)}catch(_){return null}};
  choice=readChoice();
  const gpc=navigator.globalPrivacyControl===true;
  const cleanPage=()=>location.origin+location.pathname;
  const cleanRef=()=>{try{return document.referrer?new URL(document.referrer).origin+'/':''}catch(_){return ''}};
  const config={send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,allow_enhanced_conversions:false,page_location:cleanPage(),page_referrer:cleanRef()};
  const consent=(granted)=>({analytics_storage:granted?'granted':'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  function event(name,params={}){
    if(!syncChoice()||!started)return;
    window.gtag('event',name,{page_location:cleanPage(),page_referrer:cleanRef(),site_language:zh?'zh-Hans':'en',...params});
  }
  function start(){
    if(started||gpc||choice!=='yes')return;
    started=true;
    window['ga-disable-'+ID]=false;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments)};
    window.gtag('consent','default',consent(false));
    window.gtag('consent','update',consent(true));
    window.gtag('js',new Date());
    window.gtag('config',ID,config);
    event('page_view');
    const tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.appendChild(tag);
  }
  function disable(){
    window['ga-disable-'+ID]=true;
    if(started)window.gtag('consent','update',consent(false));
    for(const item of document.cookie.split(';')){
      const name=item.split('=')[0].trim();
      if(name==='_ga'||name.startsWith('_ga_')){
        document.cookie=name+'=; Max-Age=0; Path=/; Secure; SameSite=Lax';
        document.cookie=name+'=; Max-Age=0; Path=/; Domain=.devofworld.xyz; Secure; SameSite=Lax';
      }
    }
  }
  const tool=location.pathname.match(/^\/tools\/(stock-average-cost-calculator|pet-calorie-calculator|subscription-cost-calculator|photo-color-palette)\/?$/)?.[1];
  const ids={'6760959496':'kokoi','6780344320':'momopie','6777414936':'littlebig','6843598546':'awesnap'};
  function markTool(e){
    if(!syncChoice()||!tool||toolUsed||!e.target.closest('.tool'))return;
    if(e.type==='change'||e.target.closest('button')){toolUsed=true;event('tool_use',{tool_name:tool})}
  }
  document.addEventListener('change',markTool,true);
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-dw-privacy]')){show();return}
    markTool(e);
    if(!syncChoice())return;
    const a=e.target.closest('a[href]');if(!a)return;
    let u;try{u=new URL(a.href)}catch(_){return}
    let app=null,store=null;
    if(u.hostname==='apps.apple.com'){const m=u.pathname.match(/\/id(\d+)/);app=m&&ids[m[1]];store='app_store'}
    if(u.hostname==='play.google.com'&&u.searchParams.get('id')==='com.kokoi.stockcost'){app='kokoi';store='google_play'}
    if(app&&store)event('app_download_click',{app_name:app,store});
  },true);
  // Consent is authoritative in same-origin storage, including other open tabs.
  // Recheck before each event: a storage event can arrive after a click or resume.
  function syncChoice(){
    const next=gpc?'no':readChoice();
    if(next!==choice){
      choice=next;
      if(choice==='yes'){
        if(started){window['ga-disable-'+ID]=false;window.gtag('consent','update',consent(true));event('page_view')}else start()
      }else disable();
      if(choice==='yes'||choice==='no')document.getElementById('dw-consent-panel')?.remove();
    }
    return choice==='yes'&&!gpc;
  }
  window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null){syncChoice();if(choice===null&&!gpc)show()}});
  function resume(){syncChoice();if(choice===null&&!gpc)show()}
  window.addEventListener('pageshow',resume);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')resume()});
  function set(v){
    try{localStorage.setItem(KEY,v)}catch(_){}
    if(!syncChoice())disable();
    document.getElementById('dw-consent-panel')?.remove();
  }
  function button(label,v){
    const b=document.createElement('button');b.type='button';b.textContent=label;
    b.style.cssText='font:inherit;font-weight:600;border:1px solid #252525;border-radius:6px;padding:8px 14px;cursor:pointer;'+(v==='yes'?'background:#252525;color:white;':'background:#fff;color:#252525;');
    b.addEventListener('click',()=>set(v));return b;
  }
  function show(){
    if(document.getElementById('dw-consent-panel'))return;
    const el=document.createElement('aside');el.id='dw-consent-panel';el.setAttribute('role','region');el.setAttribute('aria-label',copy.title);
    el.style.cssText='box-sizing:border-box;position:fixed;z-index:2147481000;bottom:16px;right:16px;max-width:380px;width:calc(100% - 32px);padding:14px 16px;background:white;color:#252525;border:1px solid #ddd;border-radius:10px;box-shadow:0 4px 20px #0002;font:13px/1.5 system-ui,-apple-system,sans-serif;';
    const t=document.createElement('strong');t.textContent=copy.title;t.style.cssText='font-size:14px;display:block;margin-bottom:6px';el.append(t);
    const p=document.createElement('p');p.textContent=gpc?copy.gpc:copy.body;p.style.cssText='margin:0 0 8px;color:#404040';el.append(p);
    const link=document.createElement('a');link.href='https://policies.google.com/technologies/partner-sites'+(zh?'?hl=zh-CN':'?hl=en');link.textContent=copy.learn;link.target='_blank';link.rel='noopener noreferrer';link.style.cssText='font-size:12px;color:#252525;text-decoration:underline;display:inline-block;margin-bottom:10px';el.append(link);
    const row=document.createElement('div');row.style.cssText='display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end';row.append(button(copy.no,'no'));if(!gpc)row.append(button(copy.yes,'yes'));el.append(row);document.body.append(el);
  }
  if(gpc){choice='no';disable()}
  else if(choice==='yes')start();
  else if(choice==='no')disable();
  else{window['ga-disable-'+ID]=true;show()}
})();
