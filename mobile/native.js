import {Capacitor, registerPlugin} from '@capacitor/core';
import {LocalNotifications} from '@capacitor/local-notifications';

const gps = registerPlugin('BackgroundGeolocation');
async function watch(fix, fail){
  if(Capacitor.getPlatform()==='android')await LocalNotifications.requestPermissions();
  return gps.addWatcher({
    backgroundTitle:'Life OS · Corrida',
    backgroundMessage:'O GPS está registrando sua corrida.',
    requestPermissions:true, stale:false, distanceFilter:0
  },(location,error)=>{
    if(error)fail({code:error.code==='NOT_AUTHORIZED'?1:2});
    else if(location)fix({coords:location,timestamp:location.time});
  });
}
async function setReminders(items){
  const {notifications}=await LocalNotifications.getPending();
  const old=notifications.filter(x=>x.extra?.lifeReminder);
  const wanted=items.map((x,i)=>({
    id:10000+i,title:'Life OS',body:x.body,schedule:{at:new Date(x.time),allowWhileIdle:true},
    extra:{lifeReminder:true,time:x.time}
  }));
  const same=(x,y)=>x?.id===y.id && x.body===y.body && x.extra?.time===y.extra.time;
  const obsolete=old.filter(x=>!wanted.some(y=>same(x,y))).map(({id})=>({id}));
  if(obsolete.length)await LocalNotifications.cancel({notifications:obsolete});
  const add=wanted.filter(y=>!old.some(x=>same(x,y)));
  if(add.length)await LocalNotifications.schedule({notifications:add});
}
if(Capacitor.isNativePlatform())window.lifeNative={
  watch, stop:id=>gps.removeWatcher({id}),setReminders,
  permit:async()=>(await LocalNotifications.requestPermissions()).display==='granted',
  test:()=>LocalNotifications.schedule({notifications:[{id:2,title:'Life OS',body:'Lembretes locais ativados.'}]})
};
