const $=s=>document.querySelector(s),names=['Precision','Field','Pure','Atlas','Command'],desc=['Grilla precisa, lectura rápida y datos alineados.','Contraste alto y controles grandes para trabajar con guantes.','Menos información a la vez y acciones al alcance del pulgar.','El lugar y los equipos cercanos guían la navegación.','Telemetría y diagnóstico sobre fondo oscuro.'],screens=['Inicio','Estaciones','Ajustes','Historial'],icons=['scan-line','radio-tower','sliders-horizontal','history']
const locations=['La Cumbre','Cosquín','Villa del Dique'],ids=['CB-014','CB-027','CB-035'],dist=['120 m','27 km','126 km']
let page=0,site=0,visible=[0,1,2,3,4],selected=[],saved,configs,events,scanner=false,filter=false,manual=false
const defaults=()=>locations.map((_,i)=>({normal:10,alarm:5,wifi:'Antena-'+ids[i],ip:'192.0.2.10',port:'8080'}))
function reset(){saved=defaults();configs=defaults();events=locations.map(()=>[]);site=0;page=0;manual=filter=scanner=false}
reset()
const icon=n=>'<svg class="i" aria-hidden="true" viewBox="0 0 24 24"><use href="#i-'+n+'"/></svg>'
const btn=(act,html,cls='',title='')=>'<button data-a="'+act+'" class="'+cls+'" '+(title?'title="'+title+'" aria-label="'+title+'"':'')+'>'+html+'</button>'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const pendingSites=new Set([1,2])
function row(i){
 const pending=pendingSites.has(i),time=events[i][0]?.[0]||['14:32','13:48','12:03'][i]||'14:35'
 return btn('station'+i,icon('radio-tower')+'<div><b>'+locations[i]+'</b><span>'+ids[i]+' · '+(pending?'Sin confirmar':'En línea')+'</span></div><div class="end">'+time+'</div>','row')
}

function home(v){
 let corners='<svg viewBox="0 0 300 220" fill="none" stroke="'+(v==1?'white':'#006ac4')+'" stroke-width="3"><path d="M66 54V26H94M206 26H234V54M66 166V194H94M206 194H234V166"/></svg>'
 let action=btn('scan',icon('scan-line')+'Simular lectura QR'+(v===1?icon('arrow-right'):''),'cta')
 let plate=dataQR();let hero=v===3?map(244,true):v===4?dial(212,plate):'<div class="scan">'+(v===2?'':corners)+plate+'</div>'
 let h='<h1>'+['Identificar equipo','Leer etiqueta','Identificar estación','Identificar sitio','Escáner de red'][v]+'</h1>'
 let sub='<p>'+['Enfocá el código de la estación.','Centrá el QR dentro del marco.','Tocá el botón para simular la lectura.','Verificá la etiqueta antes de conectar.','Lector listo · Bluetooth activo'][v]+'</p>'
 if(scanner)return '<div class="eyebrow">Lectura simulada</div><h1>'+locations[site]+'</h1><p>'+ids[site]+' · '+sites[site][0]+'</p>'+hero+'<div class="row">'+icon('cpu')+'<div><b>'+sites[site][3]+'</b><span>'+sites[site][1]+', '+sites[site][2]+'</span></div></div>'+btn('connect','Conectar y configurar','cta')+btn('cancel','Cancelar','manual')
 if(manual)return '<h1>Ingresar código</h1><p>Usá el identificador de la etiqueta.</p><label>Identificador<input class="id" value="'+ids[site]+'"></label>'+btn('lookup','Buscar equipo','cta')+btn('cancel','Cancelar','manual')
 return (v===3?hero+h+sub:(v===0?'<div class="eyebrow">01 / Acceso de campo</div>':'')+h+sub+hero)+action+btn('manual',icon('keyboard')+'Ingresar código','manual')+'<div class="group">'+row(site,v)+'</div>'
}
function stations(v){
 let stats='<div class="stats pair"><div><b>' +String(ids.length-pendingSites.size).padStart(2,'0')+'</b><span class="sub">En línea</span></div><div><b>'+String(pendingSites.size).padStart(2,'0')+'</b><span class="sub">Sin confirmar</span></div></div>'
 return (v===3?map(207,true):'')+'<h1>Estaciones</h1><p>' +ids.length+' equipos en la demo</p>'+(v===4?dial(169,'<b class="heroNum">2/3</b><small>En línea</small>'):v===3?'':stats)+btn('filter',icon('list-filter')+(filter?'Mostrar todas':'Solo sin confirmar'),'manual')+'<div class="group">'+locations.map((_,i)=>filter&&!pendingSites.has(i)?'':row(i,v)).join('')+'</div>'
}
function settings(v){
 let c=configs[site]
 const step=(key,title)=>'<div class="row"><div><b>'+title+'</b><span>Minutos</span></div><div class="step end">'+btn('less'+key,icon('minus'),'','Reducir '+title)+'<b>'+c[key]+'</b>'+btn('more'+key,icon('plus'),'','Aumentar '+title)+'</div></div>'
 const input=(k,l)=>'<label>'+l+'<input data-k="'+k+'" value="'+esc(c[k])+'" maxlength="32"></label>'
 return (v===3?map(79,false):'')+'<h1>'+locations[site]+'</h1><div class="badge">'+icon('bluetooth')+ids[site]+' · Bluetooth conectado</div>'+(v===4?'<div class="flex"><span class="eyebrow">Señal WiFi</span><b>−58 dBm</b></div>':'')+'<h2>Frecuencia de envío</h2><div class="group frequencies">'+step('normal','Normal')+step('alarm','Alarma')+'</div>'+input('wifi','Red WiFi')+'<div class="pair">'+input('ip','Servidor IPv4')+input('port','Puerto')+'</div>'+btn('review',icon('check')+'Revisar cambios','cta')
}
function history(v){
 let list=site>2?[...events[site]]:[...events[site],['14:32',site!==0?'Recepción pendiente':'Recepción confirmada','Servidor de Buenos Aires'],['14:26','Configuración guardada','Envío normal · 10 min'],['14:18','Conexión Bluetooth',ids[site]+' · ESP32'],['13:52','Prueba de alarma','3 envíos confirmados']]
 return (v===3?map(77,false):'')+'<h1>Historial</h1>'+btn('next',locations[site]+' · '+ids[site]+icon('chevron-down'),'badge','Cambiar estación')+(v===4?'<svg viewBox="0 0 296 72" width="100%">'+Array.from({length:46},(_,i)=>'<rect x="'+i*6.4+'" y="'+(14+12*Math.sin(i*.35)+i%6*3)+'" width="4" height="65" fill="'+(i==18?'#ff8838':'#278bd9')+'"/>').join('')+'</svg>':'')+'<h2>Hoy</h2><div class="timeline group">'+list.map(([time,title,detail],i)=>'<div class="row">'+(v===2||v===1?icon(title.includes('Configuración')?'sliders-horizontal':title.includes('Bluetooth')?'bluetooth':title.includes('Prueba')?'radio-tower':'signal')+'<time>'+time+'</time>':'<time>'+time+'</time>'+dots(title.includes('pendiente')?1:0))+'<div><b>'+title+'</b><span>'+detail+'</span></div></div>').join('')+'</div>'
}

