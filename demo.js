const tour=[
 ['Identificar el equipo','Del QR a la estación','El técnico llega al sitio y lee la etiqueta del equipo. Probá el recorrido con La Cumbre o creá una estación desde el panel web.','Simular lectura QR','scan'],
 ['Confirmar ubicación','El equipo correcto','Antes de conectarse, el técnico compara el identificador y las coordenadas con la instalación que tiene delante.','Conectar equipo','connect'],
 ['Configurar envíos','Dos ritmos de envío','Ajustá los minutos entre envíos normales y en alarma. Los parámetros de red son de ejemplo.','Revisar ajustes','review'],
 ['Revisar cambios','Antes de guardar','Revisá los intervalos y el destino de los datos. La confirmación representa la autorización del técnico en campo.','Confirmar y guardar','save'],
 ['Probar la recepción','Comprobar el envío','Elegí un modo y ejecutá la prueba. El reloj acelerado representa tres transmisiones al servidor.','Probar modo normal','normal'],
 ['Consultar historial','La intervención registrada','Consultá qué se configuró y cómo respondió la estación. Podés cambiar de equipo desde el historial.','Volver al inicio','page0']
]
const sites=[['Córdoba','-30.982','-64.491','ESP32'],['Córdoba','-31.245','-64.465','ESP32'],['Córdoba','-32.171','-64.456','ESP32']]
let step=0,free=false,result='',last=''
function size(){document.body.style.setProperty('--z',Math.min(1,Math.max(.79,(innerHeight-134)/748),(innerWidth*.48-20)/350))}
function showPanel(open){$('#panel').hidden=!open;$('main').hidden=open;$('#admin').setAttribute('aria-pressed',open);$('#field').setAttribute('aria-pressed',!open&&!free);$('#free').setAttribute('aria-pressed',!open&&free)}
function jump(i){step=i;page=[0,0,2,2,4,3][i];manual=false;filter=false;scanner=i===1;if(i!==4)result=''}
function dataQR(){
 const [region,lat,lon,model]=sites[site],q=qrcode(0,'M');const decode=v=>v.replaceAll('&lt;','<').replaceAll('&quot;',String.fromCharCode(34)).replaceAll('&amp;','&')
 q.addData(['COMSI1',...[ids[site],locations[site],region,lat,lon,model].map(v=>encodeURIComponent(decode(v)))].join('|'),'Byte');q.make()
 return '<div class="plate"><img class="qr" alt="Etiqueta de demostración" src="'+q.createDataURL(4,16)+'"><small>COMSI / '+ids[site]+'</small></div>'
}
function review(){
 const c=configs[site],prev=saved[site]
 return '<h1>Revisar ajustes</h1><p>'+locations[site]+' · '+ids[site]+'</p>'+['normal','alarm','wifi','ip','port'].map((k,i)=>'<div class="row"><div><b>'+['Normal','Alarma','Red WiFi','Servidor','Puerto'][i]+'</b><span>'+(prev[k]!=c[k]?esc(prev[k])+' → ':'')+esc(c[k])+(i<2?' min':'')+'</span></div></div>').join('')+btn('edit','Volver a editar','manual')+btn('save',icon('check')+'Confirmar y guardar','cta')
}
function tests(){
 const c=saved[site]
 return '<h1>Pruebas</h1><p>'+locations[site]+' · '+ids[site]+'</p><div class="results"><p>Destino · '+esc(c.ip)+':'+esc(c.port)+'</p>'+['normal','alarm'].map((k,i)=>btn(k,icon('signal')+'<div><b>Probar modo '+(i?'alarma':'normal')+'</b><span>0 min · '+c[k]+' min · '+2*c[k]+' min</span></div>','row')).join('')+'</div>'+(result?'<div class="start good"><b>Recepción confirmada</b>Modo '+result+' · 3 de 3 envíos simulados</div>':'<p>Elegí un modo para simular la recepción.</p>')+btn('page3',icon('history')+'Ver historial','cta')
}
function render(){
 size();showPanel(false)
 let t=tour[step],action=result?'page3':t[4],label=result?'Ver historial':t[3]
 if(manual){action='lookup';label='Buscar equipo'}
 if(page===1){action='page0';label='Identificar equipo'}
 const mainButton=btn(action,label)
 $('.intro').innerHTML='<div class="kicker">Estaciones de detección de incendios</div><h1>'+(free?'Exploración libre':t[1])+'</h1><p>'+(free?'Usá la app de campo como lo haría un técnico. Para generar otra etiqueta, abrí el panel web.':t[2])+'</p><div class="steps">'+(free?[...screens,'Pruebas']:tour.map(x=>x[0])).map((x,i)=>btn((free?'page':'step')+i,'<em>0'+(i+1)+'</em><span>'+x+'</span>'+icon((free?icons[i]:['scan-line','map-pin','sliders-horizontal','check','signal','history'][i])||'signal'),(free?page:step)===i?'active':'')).join('')+'</div><div class="guide">'+(free?btn('guided','Iniciar recorrido'):mainButton+'<small>Paso '+(step+1)+' de 6</small>')+'</div><div class="fine">Demostración con datos ficticios. La lectura, el Bluetooth y los envíos son simulados.</div>'
 $('.mini').innerHTML='<div><small>Simulación · '+(free?'Exploración libre':'Paso '+(step+1)+' de 6')+'</small><b>'+(free?'Datos de ejemplo':t[0])+'</b></div>'+(free?btn('guided','Ver guía'):mainButton)
 if(!pendingSites.size)filter=false;const inner=page===4?tests():step===3?review():[home,stations,settings,history][page](2)
 $('.bounds').innerHTML='<div class="phone v2 revision screen'+page+'"><div class="status">14:35<div class="flex">'+icon('signal')+icon('wifi')+icon('battery-full')+'</div></div><div class="top"><img alt="ComsI" src="logo.svg"><small>SIMULACIÓN</small></div><div class="body">'+inner+'</div><div class="nav">'+screens.map((s,i)=>btn('page'+i,icon(icons[i])+s,i===(page===4?2:page)?'on':'')).join('')+'</div><div class="bar"></div></div>'
 if(last!==page+':'+step){scrollTo(0,0);last=page+':'+step}
}
function toast(s){$('.notice')?.remove();let e=document.createElement('div');e.className='notice';e.role='status';e.textContent=s;$('.phone').append(e);setTimeout(()=>e.remove(),3000)}
document.addEventListener('input',e=>{if(e.target.dataset.k)configs[site][e.target.dataset.k]=e.target.value})
function valid(){
 let c=configs[site]
 return c.wifi.trim()&&/^\d{1,5}$/.test(c.port)&&+c.port>0&&+c.port<=65535&&c.ip.split('.').length===4&&c.ip.split('.').every(i=>/^\d{1,3}$/.test(i)&&+i<=255)
}
document.addEventListener('click',e=>{
 const a=e.target.closest('button')?.dataset.a;if(!a)return
 let n=Number(a.match(/\d+$/)?.[0]),msg=''
 if(a==='admin'){showPanel(true);return}
 if(a==='reset'){location.reload();return}
 if(a==='guided'||a==='free'){free=a==='free';jump(0)}
 else if(a.startsWith('page')){jump([0,0,2,5,4][n]);page=n;if(n===1)free=true}
 else if(a.startsWith('step')){if(n===3&&!valid())return toast('Revisá la red, la dirección IP y el puerto.');jump(n)}
 else if(a==='scan')jump(1)
 else if(a==='connect'||a==='edit')jump(2)
 else if(a==='manual')manual=true
 else if(a==='cancel')jump(0)
 else if(a==='lookup'){let i=ids.indexOf($('.id').value.toUpperCase().trim());if(i<0)return toast('Código desconocido. Probá CB-014.');site=i;jump(1)}
 else if(a==='filter'){if(!pendingSites.size)return toast('Todas las estaciones están en línea.');filter=!filter}
 else if(a==='next')site=(site+1)%ids.length
 else if(a.startsWith('station')){site=n;jump(2)}
 else if(a.startsWith('more')||a.startsWith('less')){let k=a.slice(4);configs[site][k]=Math.max(1,Math.min(1440,configs[site][k]+(a.startsWith('more')?1:-1)))}
 else if(a==='review'){if(!valid())return toast('Revisá la red, la dirección IP y el puerto.');jump(3)}
 else if(a==='save'){
 if(!valid())return toast('Revisá los campos antes de guardar.')
 let c=configs[site];pendingSites.add(site);saved[site]={...c};events[site].unshift(['14:35','Configuración guardada','Normal '+c.normal+' min · Alarma '+c.alarm+' min']);jump(4);msg='Configuración guardada en la demo'
 }else if(a==='normal'||a==='alarm'){
 pendingSites.delete(site);result=a==='normal'?'normal':'alarma';events[site].unshift(['14:35','Prueba de '+(a==='normal'?'modo normal':'alarma'),'3 envíos · Cada '+saved[site][a]+' min'])
 }
 render();if(msg)toast(msg)
})
window.receiveSite=(d)=>{
 pendingSites.add(ids.includes(d.code)?ids.indexOf(d.code):ids.length);let i=ids.indexOf(d.code)
 if(i<0){i=ids.length;ids.push(d.code);configs.push({normal:10,alarm:5,wifi:'Antena-'+d.code,ip:'192.0.2.10',port:'8080'});saved.push({...configs[i]});events.push([])}
 locations[i]=esc(d.place);sites[i]=[esc(d.region),esc(d.lat),esc(d.lon),esc(d.model)]
 events[i].unshift(['14:35','Ficha importada','Etiqueta QR · '+d.code])
 site=i;free=false;jump(1);render()
}
onresize=size;render()

