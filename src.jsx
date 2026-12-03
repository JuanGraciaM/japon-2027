import React,{useState,useEffect,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {createClient} from '@supabase/supabase-js';
import './style.css';
const db=createClient(import.meta.env.VITE_SUPABASE_URL,import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
const sections=['Inicio','Nuestros perfiles','Descubrir Japón','Experiencias','Festivales y eventos','Favoritos','Fechas y clima','Itinerario','Presupuesto','Reservas y preparativos','Diario'];
const visibleSections=[0,1];
const symbols=['⌂','✦','⌘','☀','✺','♡','◷','↗','$','✓','▤'];
const chapterColors=['#e94b45','#365bc8','#008b80','#cf7218','#a43b78','#365bc8','#008b80','#e94b45'];
const pending='Todavía no lo sé';
const durations=[21,25,28,30,32,35].map(n=>String(n));
const placeRank=['Ciudades y vida urbana','Tradición y cultura','Naturaleza y paisajes'];
const descriptions={
 'Relajado':'Pocas actividades por día, tiempo para descansar y recorrer sin apuro.',
 'Equilibrado':'Combinar actividades y visitas con momentos de descanso e improvisación.',
 'Intenso':'Días activos, muchas visitas y aprovechar al máximo el tiempo.',
 'Ciudades y vida urbana':'Tokio, Osaka, barrios, gastronomía, tecnología y vida nocturna.',
 'Tradición y cultura':'Templos, barrios históricos, pueblos y costumbres locales.',
 'Naturaleza y paisajes':'Montañas, bosques, lagos, senderos y espacios abiertos.',
 'Económico':'Limpio y funcional; priorizar el ahorro.',
 'Intermedio':'Cómodo, buena ubicación y baño privado.',
 'Confort superior':'Mayor comodidad, instalaciones y servicios.',
 'Combinar categorías':'Adaptar la calidad a cada destino y al presupuesto.',
 'Hotel convencional':'Habitación y servicios de un hotel habitual.',
 'Ryokan tradicional':'Tatami, futón y hospitalidad japonesa.',
 'Hotel cápsula':'Una pequeña cabina individual para dormir.',
 'Templo budista':'Alojamiento en un templo, llamado shukubō.',
 'Hostel':'Ambiente compartido y áreas comunes.',
 'Machiya o casa tradicional':'Una vivienda japonesa tradicional adaptada a huéspedes.',
 'Ninguna en particular':'No tengo una experiencia especial en mente.'
};
const spend=['Gastronomía','Alojamiento','Experiencias únicas y excursiones','Transporte y comodidad','Compras personales','Extender el viaje','Entretenimiento y vida nocturna'];
const blocks=[
['Fechas y duración',[
 ['month','¿Cuándo nos vamos?','select',['Septiembre 2027','Octubre 2027','Otro mes',pending]],
 ['otherMonth','¿Qué otro mes considerarías?','select',['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Noviembre','Diciembre',pending]],
 ['durationOptions','¿Qué duraciones considerarías para el viaje?','duration',[...durations,pending]],
 ['flex','¿Cuántos días podrías mover las fechas?','select',['Sin flexibilidad','1 día','2 días','3 días','5 días','7 días',pending]],
 ['dates','¿Hay fechas en las que no podrías viajar?','optional']]],
['Presupuesto',[
 ['budgetRange','Presupuesto total individual en USD (incluidos vuelos)','select',['Menos de USD 3.000','USD 3.000–4.000','USD 4.000–5.000','USD 5.000–6.000','USD 6.000–8.000','Más de USD 8.000',pending]],
 ['spendRank','Ordená las prioridades de gasto, de mayor a menor','rank',spend]]],
['Intereses', [['placeRank','¿Qué tipo de Japón te gustaría priorizar? Ordená del 1 al 3.','rank',placeRank],...['Gastronomía','Historia y arquitectura','Templos y espiritualidad','Naturaleza y paisajes','Senderismo y aventura','Música y conciertos','Anime y videojuegos','Tecnología','Vida nocturna','Festivales y tradiciones','Compras','Descanso y onsen','Experiencias rurales','Artes, artesanía y deportes'].map((x,i)=>['interest'+i,x,'rating'])]],
['Estilo de viaje',[
 ['pace','¿Con qué ritmo preferís viajar?','select',['Relajado','Equilibrado','Intenso',pending]],
 ['planning','Nivel de planificación','select',['Todo organizado','Actividades principales y tiempo libre','Mucha improvisación',pending]],
 ['route','Tipo de destinos','select',['Clásicos','Poco turísticos','Combinación',pending]],
 ['walk','¿Cuánto te gusta caminar?','select',['Poco','Varias horas','Caminatas largas',pending]],
 ['hours','Horarios','select',['Madrugar','Sin horarios rígidos','Prefiero salir tarde',pending]],
 ['moves','Frecuencia de traslados','select',['Pocas bases','Cambios cada pocos días','Me adapto',pending]]]],
['Alojamiento y transporte',[
 ['stayQuality','¿Qué calidad de alojamiento preferís para la mayoría de las noches?','select',['Económico','Intermedio','Confort superior','Combinar categorías',pending]],
 ['stayTypes','¿Qué experiencias de alojamiento te gustaría probar alguna vez?','lodging',['Hotel convencional','Ryokan tradicional','Hotel cápsula','Templo budista','Hostel','Machiya o casa tradicional','Ninguna en particular',pending]],
 ['rooms','¿Cómo preferís compartir el alojamiento?','select',['Habitación compartida','Habitaciones individuales','Depende del alojamiento y precio',pending]],
 ['transportTypes','¿Qué transportes considerarías?','multi',['Tren bala','Tren regional','Vuelo interno','Auto de alquiler','Autobús nocturno','Bicicleta',pending]]]],
['Estacionalidad',[
 ['seasonFactors','¿Qué factores priorizás al elegir la fecha?','multi',['Temperaturas agradables','Menos lluvias y tifones','Colores del otoño','Festivales tradicionales','Conciertos y eventos','Menos turistas','Precios económicos',pending]],
 ['eventFlex','¿Moverías las fechas para un evento excepcional?','select',['Sí','Depende','No',pending]],
 ['season','¿Cambiarías el otoño por otra estación? (implica cambiar el mes del viaje)','select',['Prefiero otoño','Consideraría primavera','Consideraría verano','Consideraría invierno','Cualquier estación',pending]]]],
['Preferencias personales',[
 ['must','¿Hay algo que quieras hacer o conocer sí o sí en Japón?','personal'],
 ['avoid','¿Hay alguna actividad o lugar que prefieras excluir del viaje?','personal']]]
];
const questions=blocks.flatMap(b=>b[1]);
const active=(qs,a)=>qs.filter(([k])=>k!=='otherMonth'||a.month==='Otro mes');
function answered(q,a){const [k,,type,opts]=q,v=a[k];if(v===pending||v==='Por definir'||v==null)return false;if(type==='rank')return Array.isArray(v)&&v.length===opts.length&&new Set(v).size===opts.length&&v.every(x=>opts.includes(x));if(['multi','duration','lodging'].includes(type))return Array.isArray(v)&&v.length>0&&!v.includes(pending)&&v.every(x=>opts.includes(x));if(type==='rating')return Number(v)>=1&&Number(v)<=5;if(type==='select')return opts.includes(v);return String(v).trim()!=='';}
const blockDone=(b,a)=>active(b[1],a).every(q=>answered(q,a));
const stepState=(b,a)=>blockDone(b,a)?'done':active(b[1],a).some(([k])=>Array.isArray(a[k])?a[k].length>0:String(a[k]??'').trim()!=='')?'partial':'empty';
const migrate=a=>{const b={...a};if(!b.durationOptions){const old=[b.min,b.ideal,b.max].map(v=>String(v??'').match(/^\d+/)?.[0]).filter(v=>durations.includes(v));if(old.length)b.durationOptions=[...new Set(old)];}if(b.flex==='Una semana')b.flex='7 días';if(Array.isArray(b.spendRank))b.spendRank=b.spendRank.map(x=>x==='Experiencias únicas'?'Experiencias únicas y excursiones':x).filter(x=>spend.includes(x));return b;};
const formatAnswer=(q,v)=>q[2]==='duration'&&Array.isArray(v)?v.map(x=>x===pending?x:x+' días').join(', '):Array.isArray(v)?v.join(' · '):String(v??'—');
const countDone=a=>blocks.filter(b=>blockDone(b,a)).length;
const percent=a=>Math.round(countDone(a)*100/blocks.length);
const photos={
 'Ciudades y vida urbana':['Tokyo_Shibuya_Scramble_Crossing_2018-10-09.jpg','c/c5',330,'Benh LIEU SONG','by-sa/2.0'],
 'Tradición y cultura':['Yasaka-dori_early_morning_with_street_lanterns_and_the_Tower_of_Yasaka_(Hokan-ji_Temple),_Kyoto,_Japan.jpg','e/ed',330,'Basile Morin','by-sa/4.0'],
 'Naturaleza y paisajes':['Kamikochi_-_Kamikochi6530.jpg','9/98',330,'lumoplank','zero/1.0'],
 'Japón':['Chureito_Pagoda_and_Mount_Fuji_20241022.jpg','3/3b',960,'Supanut Arunoprayote','by/4.0'],
 'Hotel convencional':['Cross_Hotel_Osaka_Comfort_Floor_twin_bedroom_20120217-001.jpg','6/64',330,'J o','by-sa/4.0'],
 'Ryokan tradicional':['My_room_in_the_ryokan_in_Kyoto.jpg','e/e6',500,'Esme Vos','by/2.0'],
 'Hotel cápsula':['First_Cabin_Ichigaya_Capsule.jpg','9/9f',330,'Kanesue','by/2.0'],
 'Templo budista':['Our_Japanese-style_room_in_Zenkoji_shukubo_(6155510607).jpg','3/38',330,'Maarten Heerlien','by/2.0'],
 'Hostel':['Bunka_Hostel_(25204308015).jpg','6/63',330,'kennejima','by/2.0'],
 'Machiya o casa tradicional':['Narai-juku_-_Naraijuku6562.jpg','1/13',500,'lumoplank','zero/1.0']
};
const photoUrl=key=>{const [f,hash,w]=photos[key];return 'https://thumb.wikimedia.org/wikipedia/commons/thumb/'+hash+'/'+encodeURIComponent(f)+'/'+w+'px-'+encodeURIComponent(f)};
function PhotoCredits(){return <details className="photo-credits"><summary>Créditos de fotografías</summary>{Object.entries(photos).map(([name,[f,,,author,license]])=><p key={name}>{name}: <a href={'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(f)} target="_blank" rel="noreferrer">{author}</a> · <a href={'https://creativecommons.org/'+(license.startsWith('zero')?'publicdomain/':'licenses/')+license+'/'} target="_blank" rel="noreferrer">{license.startsWith('zero')?'CC0':'CC '+license.toUpperCase()}</a> · recorte de visualización</p>)}</details>}
function LodgingArt({kind}){return <img className="lodging-art" src={photoUrl(kind)} alt={'Ejemplo real: '+kind} loading="lazy" decoding="async" onError={e=>{if(!e.currentTarget.dataset.retried){e.currentTarget.dataset.retried='1';e.currentTarget.src=photoUrl(kind).replace('thumb.wikimedia.org','upload.wikimedia.org')}else{e.currentTarget.hidden=true}}}/>}
function Field({q,answers,change}){
 const [k,label,type,opts]=q,v=answers[k],list=Array.isArray(v)?v:[];
 const [editing,Edit]=useState(false);
 const toggle=o=>{if(o===pending||o==='Ninguna en particular')change(k,list.includes(o)?[]:[o]);else change(k,list.includes(o)?list.filter(x=>x!==o):[...list.filter(x=>x!==pending&&x!=='Ninguna en particular'),o]);};
 const move=(i,delta)=>{const n=[...list];[n[i],n[i+delta]]=[n[i+delta],n[i]];change(k,n)};
 return <div className={'question '+(type==='rating'?'interest-question':k==='placeRank'?'place-question':'')}><div className="question-title" id={'question-'+k}>{label}</div>
 {type==='rating'?<><div className="ratings" role="group" aria-labelledby={'question-'+k}>{[1,2,3,4,5].map(n=><button key={n} className={Number(v)===n?'selected':''} aria-label={label+': '+n+' de 5'} aria-pressed={Number(v)===n} onClick={()=>change(k,n)}>{n}</button>)}</div><div className="rating-labels"><span>Poco interés</span><span>Mucho interés</span></div></>
 :type==='select'||type==='multi'||type==='duration'||type==='lodging'?<>{type!=='select'&&<small>Podés seleccionar más de una opción.</small>}<div className={'choices ordered '+(type==='duration'?'duration-grid':type==='lodging'?'lodging-grid':opts.some(o=>descriptions[o])?'described':'')}>
 {opts.map(o=>{const selected=type==='select'?v===o:list.includes(o);return <button key={o} aria-pressed={selected} className={selected?'selected':''} onClick={()=>type==='select'?change(k,o):toggle(o)}>
 {type==='lodging'&&o!==pending&&o!=='Ninguna en particular'&&<LodgingArt kind={o}/>}
 <span className="choice-label">{type==='duration'&&o!==pending?o+' días en total':o}</span>
 {type==='duration'&&o!==pending?<small>{Number(o)-4} días en Japón · 4 de viaje</small>:descriptions[o]&&<small>{descriptions[o]}</small>}
 </button>})}</div></>
 :type==='rank'?<><small>Tocá las opciones en orden de importancia. Después podés reordenarlas.</small><ol className="ranking">{list.filter(x=>opts.includes(x)).map((x,i)=><li key={x} className={k==='placeRank'?'place-ranked':''}><span className="rank-number">{i+1}</span><div className="rank-name">{k==='placeRank'&&<LodgingArt kind={x}/>}<span>{x}</span>{k==='placeRank'&&<small>{descriptions[x]}</small>}</div><div className="rank-arrows"><button className="quiet" aria-label={'Subir '+x} disabled={!i} onClick={()=>move(i,-1)}>↑</button><button className="quiet" aria-label={'Bajar '+x} disabled={i===list.length-1} onClick={()=>move(i,1)}>↓</button></div></li>)}</ol><div className="choices ordered described">{opts.filter(x=>!list.includes(x)).map(x=><button key={x} className={k==='placeRank'?'place-card':''} onClick={()=>change(k,[...list,x])}>{k==='placeRank'&&<LodgingArt kind={x}/>}<span className="place-card-copy"><strong>{x}</strong>{k==='placeRank'&&<small>{descriptions[x]}</small>}</span></button>)}<button onClick={()=>change(k,[])}>Reiniciar orden</button><button className={v===pending?'selected':''} onClick={()=>change(k,pending)}>{pending}</button></div></>
 :type==='personal'?<><div className="choices ordered"><button className={editing||(!!v&&v!=='Nada en particular'&&v!==pending)?'selected':''} onClick={()=>{Edit(true);if(v==='Nada en particular'||v===pending)change(k,'')}}>Sí</button><button className={v==='Nada en particular'?'selected':''} onClick={()=>{Edit(false);change(k,'Nada en particular')}}>No, por ahora</button><button className={v===pending?'selected':''} onClick={()=>{Edit(false);change(k,pending)}}>{pending}</button></div>{(editing||(v&&v!=='Nada en particular'&&v!==pending))&&<textarea id={k} rows="3" placeholder={k==='must'?'¿Qué lugar o experiencia?':'¿Qué preferís evitar?'} value={v===pending||v==='Nada en particular'?'':v??''} onChange={e=>change(k,e.target.value)}/>}</>
 :<><textarea id={k} rows="2" value={v??''} onChange={e=>change(k,e.target.value)}/><div className="choices ordered"><button className={v==='Nada en particular'?'selected':''} onClick={()=>change(k,'Nada en particular')}>Nada en particular</button><button className={v===pending?'selected':''} onClick={()=>change(k,pending)}>{pending}</button></div></>}
 </div>
}

function compareStatus(q,a,b){
 const [k,,type]=q, x=a[k], y=b[k];
 if(!active([q],a).length||!active([q],b).length||!answered(q,a)||!answered(q,b))return ['Pendiente','pending',[]];
 if(['multi','duration','lodging'].includes(type)){
   const common=x.filter(v=>y.includes(v));
   return [common.length===x.length&&common.length===y.length?'Coinciden':common.length?'Coincidencia parcial':'Diferencia',common.length===x.length&&common.length===y.length?'match':common.length?'partial':'different',common];
 }
 const equal=type==='rank'?JSON.stringify(x)===JSON.stringify(y):type==='rating'?Number(x)===Number(y):String(x).trim().toLocaleLowerCase('es')===String(y).trim().toLocaleLowerCase('es');
 return [equal?'Coinciden':'Diferencia',equal?'match':'different',[]];
}
function Comparison({answers,other,profile,names}){
 const rows=questions.filter(q=>active([q],answers).length||active([q],other.answers).length).map(q=>({q,status:compareStatus(q,answers,other.answers)}));
 const count=t=>rows.filter(r=>r.status[1]===t).length;
 const otherName=names.find(n=>n.id===other.user_id)?.display_name||'Otro viajero';
 const value=(q,a)=>!active([q],a).length?'No aplica':a[q[0]]==null||a[q[0]]===''||(Array.isArray(a[q[0]])&&!a[q[0]].length)?'Sin responder':formatAnswer(q,a[q[0]]);
 return <div className="comparison"><p className="muted">Comparación de las respuestas guardadas. No hace falta terminar el cuestionario.</p><div className="comparison-counts">{[['match','Coinciden'],['partial','Parciales'],['different','Diferencias'],['pending','Pendientes']].map(([key,title])=><span key={key} className={'compare-status '+key}><b>{count(key)}</b> {title}</span>)}</div>{rows.map(({q,status:[title,kind,common]})=><div className="compare-row" key={q[0]}><strong>{q[1]}</strong><span className={'compare-status '+kind}>{title}</span><p><b>{profile.display_name}:</b> {value(q,answers)}<br/><b>{otherName}:</b> {value(q,other.answers)}</p>{kind==='partial'&&<small>En común: {common.map(x=>q[2]==='duration'?x+' días':x).join(' · ')}</small>}</div>)}</div>
}

function App(){
 const [session,S]=useState(null),[ready,R]=useState(false),[profile,P]=useState(null),[page,G]=useState(0),[answers,A]=useState({}),[completed,C]=useState(false),[other,O]=useState(null),[names,N]=useState([]),[msg,M]=useState(''),[busy,B]=useState(false),[loaded,L]=useState(false),[email,E]=useState(''),[password,W]=useState(''),[newPass,NP]=useState('');
 const [step,Step]=useState(0),[saved,Saved]=useState(null),[saveError,SaveError]=useState(false),[showPass,ShowPass]=useState(false);
 const queue=useRef(Promise.resolve()),generation=useRef(0);
 const total=blocks.length,progress=percent(answers),dirty=saved!==null&&JSON.stringify(answers)!==saved;
 useEffect(()=>{db.auth.getSession().then(({data,error})=>{S(data.session);R(true);if(error)M(error.message)});const {data}=db.auth.onAuthStateChange((e,s)=>S(s));return()=>data.subscription.unsubscribe()},[]);
 const uid=session?.user.id;
 async function refresh(id=uid){const {data:p,error:pe}=await db.from('profiles').select('id,display_name');if(pe)throw pe;const me=p.find(x=>x.id===id);if(!me)throw Error('Esta cuenta no pertenece al viaje.');const {data:q,error:qe}=await db.from('questionnaires').select('*');if(qe)throw qe;const mine=q.find(x=>x.user_id===id);if(!mine)throw Error('No se encontró tu cuestionario.');P(me);N(p);const migrated=migrate(mine.answers);A(migrated);Saved(JSON.stringify(mine.answers));C(mine.completed&&percent(migrated)===100);const theirs=q.find(x=>x.user_id!==id);O(theirs?{...theirs,answers:migrate(theirs.answers)}:null);L(true);}
 useEffect(()=>{generation.current++;L(false);P(null);O(null);Saved(null);SaveError(false);Step(0);if(uid)refresh(uid).catch(e=>M(e.message));},[uid]);
 async function save(finish=false){if(!loaded||!uid)return;const snapshot=answers,serialized=JSON.stringify(snapshot),done=percent(snapshot),gen=generation.current;const final=done===100&&(finish||completed);B(true);SaveError(false);const task=queue.current.catch(()=>{}).then(async()=>{const {error}=await db.from('questionnaires').update({answers:snapshot,progress:done,completed:final}).eq('user_id',uid).select('user_id').single();if(error)throw error;});queue.current=task;try{await task;if(gen===generation.current){Saved(serialized);C(final);M('Respuestas guardadas.');}return true;}catch(e){if(gen===generation.current){SaveError(true);M('No se pudo guardar: '+e.message)}return false;}finally{if(gen===generation.current)B(false);}}
 useEffect(()=>{if(!loaded||!dirty||busy||saveError)return;const timer=setTimeout(()=>save(),850);return()=>clearTimeout(timer)},[answers,loaded,dirty,busy,uid,saveError]);
 useEffect(()=>{if(!dirty)return;const warn=e=>{e.preventDefault();e.returnValue=''};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)},[dirty]);
 async function logout(){if(dirty||busy){if(!await save())return;}await db.auth.signOut();}
 async function login(e){e.preventDefault();B(true);M('');const {error}=await db.auth.signInWithPassword({email,password});if(error)M('No se pudo ingresar: '+error.message);W('');B(false)}
 const change=(k,v)=>{SaveError(false);A(old=>({...old,[k]:v}));};
 
 const go=i=>{if(!visibleSections.includes(i))return;G(i);M('');window.scrollTo({top:0,behavior:'instant'});};
 const goStep=i=>{Step(i);window.scrollTo({top:0,behavior:'instant'});};
 const resume=()=>{const next=blocks.findIndex(b=>!blockDone(b,answers));Step(next<0?total-1:next);go(1);};
 if(!ready)return <main>Conectando…</main>;
 if(!session)return <main className="login"><div className="login-art" style={{backgroundImage:"linear-gradient(180deg,#172b4740,transparent 55%),url("+photoUrl("Japón")+")"}}><span>日本</span><small>旅 / 2027</small></div><p className="eyebrow">JUAN + PABLO · JAPÓN 2027</p><h1>Viaje a<br/><em>Japón 2027</em></h1><form onSubmit={login}><label>Correo electrónico<input type="email" autoComplete="username" autoCapitalize="none" required value={email} onChange={e=>E(e.target.value)}/></label><label>Contraseña<span className="password-wrap"><input type={showPass?"text":"password"} autoComplete="current-password" required value={password} onChange={e=>W(e.target.value)}/><button type="button" className="quiet" onClick={()=>ShowPass(!showPass)}>{showPass?"Ocultar":"Ver"}</button></span></label><button disabled={busy}>{busy?"Ingresando…":"Ingresar"}</button></form><p role="status">{msg}</p><PhotoCredits/></main>;
 return <><header><button className="brand" onClick={()=>go(0)}><b>日本</b><span>JAPÓN / 2027</span></button><div><span className="avatar" title={profile?.display_name}>{profile?.display_name?.[0]}</span><button className="quiet" onClick={logout}>Salir</button></div></header><div className="layout"><nav className="side-nav">{visibleSections.map(i=><button key={i} className={page===i?'active':''} onClick={()=>go(i)}><span className="nav-symbol">{symbols[i]}</span>{sections[i]}</button>)}</nav><main>{!loaded?<p role="status">{msg||'Cargando perfil…'}</p>:<>{page===0?<><div className="hero" style={{backgroundImage:"linear-gradient(0deg,#10243bdb 0%,#10243b30 58%,#10243b66 100%),url("+photoUrl("Japón")+")"}}><div className="hero-top"><span>JUAN &amp; PABLO</span><span>日本 / 2027</span></div><h1><small>Viaje a</small>Japón<span>.</span></h1><p className="hero-year">2027</p><span className="photo-caption">Fujiyoshida · Monte Fuji</span></div><div className="mission"><div><p className="eyebrow">01 · NUESTRO PRÓXIMO PASO</p><h2>¿Qué Japón<br/>queremos vivir?</h2><p>{countDone(answers)} de {total} etapas completadas</p><progress value={progress} max="100"/></div><button onClick={resume}>{progress?'Continuar mi perfil':'Empezar mi perfil'} <span>→</span></button></div><details><summary>Cambiar contraseña</summary><form onSubmit={async e=>{e.preventDefault();const {error}=await db.auth.updateUser({password:newPass});M(error?error.message:'Contraseña actualizada');NP('')}}><input type="password" minLength={8} required value={newPass} onChange={e=>NP(e.target.value)} placeholder="Nueva contraseña"/><button>Actualizar</button></form></details></>:page===1?<><div className="quiz-head"><p className="eyebrow">PLANIFICACIÓN · {profile?.display_name?.toUpperCase()}</p><div className="quiz-title"><h2>Mi perfil</h2><strong>{progress}%</strong></div><progress value={progress} max="100"/><div className="quiz-meta"><span>{countDone(answers)} de {total} etapas completas</span><span role="status" className={saveError?"save-error":dirty?"save-pending":""}>{saveError?'Error al guardar':busy?'Guardando…':dirty?'Por guardar':'✓ Guardado'}</span></div></div><div className="steps" style={{gridTemplateColumns:"repeat("+total+",minmax(0,1fr))"}}>{blocks.map((b,i)=><button key={b[0]} className={stepState(b,answers)+(step===i?' current':'')} onClick={()=>goStep(i)} aria-label={b[0]+': '+({done:'Completo',partial:'Incompleto',empty:'Sin empezar'}[stepState(b,answers)])} aria-current={step===i?'step':undefined}>{i+1}{blockDone(b,answers)?' ✓':''}</button>)}</div><div className="step-legend"><span>Sin empezar</span><span>Incompleto</span><span>Completo</span></div><section className="stage" style={{'--chapter':chapterColors[step]}}><div className="stage-banner"><div><p className="eyebrow">ETAPA {step+1} DE {total} · {active(blocks[step][1],answers).filter(q=>answered(q,answers)).length}/{active(blocks[step][1],answers).length} RESPUESTAS</p><h3>{blocks[step][0]}</h3></div><span>{String(step+1).padStart(2,'0')}</span></div>{step===0&&<div className="flightnote"><strong>✈ Ida: 2 días estimados · Vuelta: 2 días estimados</strong><p>Reservamos 4 días del viaje total para vuelos, escalas y cambios de fecha. El resto son días en Japón. Los días definitivos dependen de los vuelos que elijamos.</p></div>}{step===1&&<p className="muted">Los rangos de presupuesto son orientativos.</p>}{step===2&&<p className="muted">Primero ordená los tres tipos de destino para distribuir los días. Después valorá cada experiencia según cuánto te interese.</p>}{step===total-1&&<p className="muted">Podés volver y actualizar estas preferencias a medida que descubramos Japón.</p>}{active(blocks[step][1],answers).map((q,i)=><React.Fragment key={q[0]}>{step===2&&i===1&&<div className="interest-intro"><h4>¿Qué experiencias te interesan?</h4><p>Valorá cada tema del 1 al 5.</p><div className="rating-guide"><span><b>1</b> Poco</span><span><b>3</b> Medio</span><span><b>5</b> Mucho</span></div></div>}<Field q={q} answers={answers} change={change}/></React.Fragment>)}</section><div className="save"><button className="quiet" disabled={step===0} onClick={()=>goStep(step-1)}>Anterior</button>{step<total-1?<button onClick={()=>goStep(step+1)}>{blockDone(blocks[step],answers)?"Siguiente →":"Continuar →"}</button>:<button disabled={busy||progress!==100} onClick={()=>save(true)}>Finalizar cuestionario</button>}<button className="quiet manual-save" disabled={busy} onClick={()=>save()}>{saveError?"Reintentar guardado":"Guardar ahora"}</button><p role="status">{msg}</p></div><details className="compare-panel"><summary>Comparar respuestas</summary><button className="quiet" disabled={busy} onClick={async()=>{if(dirty&&!await save())return;try{await refresh();M('Datos actualizados')}catch(e){M(e.message)}}}>Actualizar respuestas</button>{other?<Comparison answers={answers} other={other} profile={profile} names={names}/>:<p className="muted">Todavía no se pudieron cargar las respuestas del otro viajero. Tocá Actualizar respuestas.</p>}</details></>:<><p className="eyebrow">ETAPA {String(page).padStart(2,'0')}</p><h2>{sections[page]}</h2><section><p className="muted">Por desarrollar</p><p>Vamos a completar esta sección juntos a medida que avancemos en la planificación.</p></section></>}{page!==1&&<p role="status">{msg}</p>}</>}</main></div><div className="bottom-nav">{[[0,'Inicio'],[1,'Mi perfil']].map(([i,label])=><button key={i} className={page===i?'active':''} onClick={()=>go(i)}><span>{symbols[i]}</span>{label}</button>)}</div><footer><PhotoCredits/>日本 · JAPÓN 2027</footer></>
}
createRoot(document.getElementById('root')).render(<App/>);
