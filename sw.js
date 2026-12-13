const SB='https://inkbvfewxwnedfmkjxti.supabase.co',KEY='sb_publishable_Dw89LyAhNT2PTRVraI3OCA_CMTuMN__';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
/* the open app hands us the courier's current token, so "accept" works straight from the notification */
self.addEventListener('message',e=>{if(e.data&&e.data.tok)e.waitUntil(caches.open('sc-meta').then(c=>c.put('/__tok',new Response(e.data.tok))));});
const getTok=async()=>{try{const r=await (await caches.open('sc-meta')).match('/__tok');return r?await r.text():null;}catch(_){return null;}};
self.addEventListener('push',e=>{
  let d={};try{d=e.data.json();}catch(_){d={title:'משלוחים',body:e.data?e.data.text():''};}
  const offer=!!(d.offer&&d.oid);
  e.waitUntil(self.registration.showNotification(d.title||'משלוחים',{
    body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag,renotify:true,
    requireInteraction:!!d.urgent,vibrate:d.urgent?[500,200,500,200,500,200,500]:[200,100,200],
    actions:offer?[{action:'accept',title:'✅ קבל'},{action:'decline',title:'✖ דחה'}]:[],
    dir:'rtl',lang:'he',data:{url:d.url,oid:d.oid,offer}}));
});
async function rpc(fn,args){const r=await fetch(`${SB}/rest/v1/rpc/${fn}`,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(args)});
  if(!r.ok){let m='';try{m=(await r.json()).message;}catch(_){}throw new Error(m||String(r.status));}return r.json();}
async function openApp(url){
  const cs=await clients.matchAll({type:'window',includeUncontrolled:true});
  for(const c of cs){if('focus' in c){await c.focus();try{if(url&&c.url!==url)await c.navigate(url);}catch(_){}return;}}
  await clients.openWindow(url||self.registration.scope);
}
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const d=e.notification.data||{},url=d.url||self.registration.scope;
  e.waitUntil((async()=>{
    if(d.offer&&(e.action==='accept'||e.action==='decline')){
      const t=await getTok();if(!t)return openApp(url);
      try{
        if(e.action==='decline'){await rpc('c_decline',{t,p_id:d.oid});return;}
        await rpc('c_accept',{t,p_id:d.oid});
        await self.registration.showNotification('✅ המשלוח שלך',{body:'לחצו לפתיחת הניווט והפרטים',icon:'icon-192.png',badge:'icon-192.png',tag:'acc-'+d.oid,dir:'rtl',lang:'he',data:{url}});
      }catch(err){
        await self.registration.showNotification('המשלוח כבר לא זמין',{body:'כנראה שליח אחר לקח אותו',icon:'icon-192.png',badge:'icon-192.png',tag:'acc-'+d.oid,dir:'rtl',lang:'he',data:{url}});
      }
      return;
    }
    await openApp(url);
  })());
});
