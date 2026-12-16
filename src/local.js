function connect(page){
 const key='shanhe.local.v1'
 const embedded=document.body.dataset.offline==='true'
 const native=Boolean(window.TravelFiles)
 Object.assign(page.data,{busy:false,offlineReady:embedded,embedded,native,standalone:embedded||native||!!navigator.standalone||(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches),installable:false,ios:/iPhone|iPod|iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),android:/Android/i.test(navigator.userAgent)})
 let loaded=null,installEvent
 function load(){
  try{
   const raw=localStorage.getItem(key)
   const clean=raw===null?[]:validate(JSON.parse(raw))
   loaded=raw
   page.show(clean)
  }catch{page.notify('无法读取本机记录，请检查浏览器存储权限')}
 }
 page.onLoad=()=>{
  load()
  addEventListener('storage',e=>{if(e.key===key&&!page.data.panel)load()})
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;page.setData({installable:true})})
  addEventListener('appinstalled',()=>{page.setData({standalone:true,installable:false});page.close()})
  if(!embedded&&'serviceWorker' in navigator){
   navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(()=>navigator.serviceWorker.ready).then(()=>page.setData({offlineReady:true})).catch(()=>{})
  }
 }
 page.store=list=>{
  try{
   if(localStorage.getItem(key)!==loaded){
    load();page.cancelConfirm()
    if(page.data.form.id){let form={...page.data.form};delete form.id;page.setData({form})}
    page.notify('另一个窗口已修改记录。已保留草稿，请核对后再保存。')
    return false
   }
   const clean=validate(list)
   const raw=JSON.stringify(clean)
   localStorage.setItem(key,raw)
   loaded=raw
   page.show(clean)
   return true
  }catch{page.notify('未能保存，请检查本机可用空间和存储权限');return false}
 }
 page.installHelp=()=>{page.setData({panel:'install',query:''})}
 page.install=async()=>{
  if(!installEvent)return
  await installEvent.prompt();installEvent=null;page.setData({installable:false})
 }
 if(native){
  page.exportData=()=>window.TravelFiles.save(JSON.stringify({app:'shanhe',version:1,items:validate(page.data.items)},null,2))
  window.travelBack=()=>{
    const d=page.data
    if(d.confirmText)page.cancelConfirm()
    else if(d.pick)page.back()
    else if(d.panel)page.close()
    else if(d.query)page.clearSearch()
    else if(d.tab!=='map')page.switchTab('map')
    else return false
    return true
  }
 }
}
