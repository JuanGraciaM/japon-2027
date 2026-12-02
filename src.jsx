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
 ['transportTypes','¿Qué transportes considerarías?','multi',['Tren bala','Tren regional','Vuelo interno','Auto de alquiler','Autobús nocturno','Bicicleta',pending]]]],
['Habitaciones',[
 ['rooms','¿Cómo preferís compartir el alojamiento?','select',['Habitación compartida','Habitaciones individuales','Depende del alojamiento y precio',pending]]]],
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
function LodgingArt({kind}){
 const bg={'Ryokan tradicional':'#f3dfb1','Hotel cápsula':'#dce5ff','Templo budista':'#f7d7c3','Hostel':'#d9efe5','Machiya o casa tradicional':'#f1dfcf','Hotel convencional':'#e7e2fa'}[kind]||'#eee';
 return <svg viewBox="0 0 120 76" role="img" aria-label={'Ilustración de '+kind} className="lodging-art"><rect width="120" height="76" rx="9" fill={bg}/>{kind==='Hotel cápsula'?<g fill="#fff" stroke="#365bc8" strokeWidth="2">{[8,64].map(x=><g key={x}><rect x={x} y="9" width="48" height="25" rx="6"/><rect x={x} y="41" width="48" height="25" rx="6"/><path d={'M'+(x+9)+' 28h30M'+(x+9)+' 60h30'} stroke="#91a5da"/></g>)}</g>:kind==='Templo budista'||kind==='Machiya o casa tradicional'?<g stroke="#70493c" strokeWidth="2" strokeLinejoin="round"><path d="M13 33 60 8 107 33Z" fill="#b74e43"/><rect x="23" y="33" width="74" height="33" fill="#fff6dd"/><path d="M46 66V43h28v23M28 43h12v12H28zM80 43h12v12H80z" fill="#c69c72"/></g>:kind==='Ryokan tradicional'?<g stroke="#a98450" strokeWidth="2"><rect x="8" y="8" width="104" height="59" fill="#f7e7b9"/><path d="M8 37h104M60 8v59"/><rect x="34" y="36" width="53" height="25" rx="5" fill="#fff9ed"/><rect x="38" y="39" width="14" height="18" rx="3" fill="#f5b5a4"/><path d="M80 9v26M95 9v26M65 22h47"/></g>:kind==='Hostel'?<g stroke="#426859" strokeWidth="3" fill="#fff"><path d="M20 11v56M100 11v56"/><rect x="20" y="18" width="80" height="15" rx="3"/><rect x="20" y="46" width="80" height="15" rx="3"/><path d="M84 34v30M84 42h16M84 54h16"/></g>:<g stroke="#675a9c" strokeWidth="2"><rect x="16" y="18" width="88" height="43" rx="6" fill="#fff"/><rect x="22" y="22" width="34" height="13" rx="4" fill="#d0c5ec"/><rect x="64" y="22" width="34" height="13" rx="4" fill="#d0c5ec"/><path d="M16 40h88M16 61v7M104 61v7"/></g>}</svg>
}
function Field({q,answers,change}){
 const [k,label,type,opts]=q,v=answers[k],list=Array.isArray(v)?v:[];
 const [editing,Edit]=useState(false);
 const toggle=o=>{if(o===pending||o==='Ninguna en particular')change(k,list.includes(o)?[]:[o]);else change(k,list.includes(o)?list.filter(x=>x!==o):[...list.filter(x=>x!==pending&&x!=='Ninguna en particular'),o]);};
 const move=(i,delta)=>{const n=[...list];[n[i],n[i+delta]]=[n[i+delta],n[i]];change(k,n)};
 return <div className="question"><label htmlFor={k}>{label}</label>
 {type==='rating'?<div className="ratings">{[1,2,3,4,5].map(n=><button key={n} className={Number(v)===n?'selected':''} aria-pressed={Number(v)===n} onClick={()=>change(k,n)}>{n}</button>)}</div>
 :type==='select'||type==='multi'||type==='duration'||type==='lodging'?<>{type!=='select'&&<small>Podés seleccionar más de una opción.</small>}<div className={'choices ordered '+(type==='duration'?'duration-grid':type==='lodging'?'lodging-grid':opts.some(o=>descriptions[o])?'described':'')}>
 {opts.map(o=>{const selected=type==='select'?v===o:list.includes(o);return <button key={o} aria-pressed={selected} className={selected?'selected':''} onClick={()=>type==='select'?change(k,o):toggle(o)}>
 {type==='lodging'&&o!==pending&&o!=='Ninguna en particular'&&<LodgingArt kind={o}/>}
 <span className="choice-label">{type==='duration'&&o!==pending?o+' días en total':o}</span>
 {type==='duration'&&o!==pending?<small>{Number(o)-4} días en Japón · 4 de viaje</small>:descriptions[o]&&<small>{descriptions[o]}</small>}
 </button>})}</div></>
 :type==='rank'?<><small>Tocá las opciones en orden de importancia. Después podés reordenarlas.</small><ol className="ranking">{list.filter(x=>opts.includes(x)).map((x,i)=><li key={x}><span className="rank-number">{i+1}</span><div className="rank-name">{x}{k==='placeRank'&&<small>{descriptions[x]}</small>}</div><div className="rank-arrows"><button className="quiet" aria-label={'Subir '+x} disabled={!i} onClick={()=>move(i,-1)}>↑</button><button className="quiet" aria-label={'Bajar '+x} disabled={i===list.length-1} onClick={()=>move(i,1)}>↓</button></div></li>)}</ol><div className="choices ordered described">{opts.filter(x=>!list.includes(x)).map(x=><button key={x} onClick={()=>change(k,[...list,x])}><span>{x}</span>{k==='placeRank'&&<small>{descriptions[x]}</small>}</button>)}<button onClick={()=>change(k,[])}>Reiniciar orden</button><button className={v===pending?'selected':''} onClick={()=>change(k,pending)}>{pending}</button></div></>
 :type==='personal'?<><div className="choices ordered"><button className={editing||(!!v&&v!=='Nada en particular'&&v!==pending)?'selected':''} onClick={()=>{Edit(true);if(v==='Nada en particular'||v===pending)change(k,'')}}>Sí</button><button className={v==='Nada en particular'?'selected':''} onClick={()=>{Edit(false);change(k,'Nada en particular')}}>No, por ahora</button><button className={v===pending?'selected':''} onClick={()=>{Edit(false);change(k,pending)}}>{pending}</button></div>{(editing||(v&&v!=='Nada en particular'&&v!==pending))&&<textarea id={k} rows="3" placeholder={k==='must'?'¿Qué lugar o experiencia?':'¿Qué preferís evitar?'} value={v===pending||v==='Nada en particular'?'':v??''} onChange={e=>change(k,e.target.value)}/>}</>
 :<><textarea id={k} rows="2" value={v??''} onChange={e=>change(k,e.target.value)}/><div className="choices ordered"><button className={v==='Nada en particular'?'selected':''} onClick={()=>change(k,'Nada en particular')}>Nada en particular</button><button className={v===pending?'selected':''} onClick={()=>change(k,pending)}>{pending}</button></div></>}
 </div>
}

function App(){
 const [session,S]=useState(null),[ready,R]=useState(false),[profile,P]=useState(null),[page,G]=useState(0),[answers,A]=useState({}),[completed,C]=useState(false),[other,O]=useState(null),[names,N]=useState([]),[msg,M]=useState(''),[busy,B]=useState(false),[loaded,L]=useState(false),[email,E]=useState(''),[password,W]=useState(''),[newPass,NP]=useState('');
 const [step,Step]=useState(0),[saved,Saved]=useState(null);
 const queue=useRef(Promise.resolve()),generation=useRef(0);
 const progress=percent(answers),dirty=saved!==null&&JSON.stringify(answers)!==saved;
 useEffect(()=>{db.auth.getSession().then(({data,error})=>{S(data.session);R(true);if(error)M(error.message)});const {data}=db.auth.onAuthStateChange((e,s)=>S(s));return()=>data.subscription.unsubscribe()},[]);
 const uid=session?.user.id;
 async function refresh(id=uid){const {data:p,error:pe}=await db.from('profiles').select('id,display_name');if(pe)throw pe;const me=p.find(x=>x.id===id);if(!me)throw Error('Esta cuenta no pertenece al viaje.');const {data:q,error:qe}=await db.from('questionnaires').select('*');if(qe)throw qe;const mine=q.find(x=>x.user_id===id);if(!mine)throw Error('No se encontró tu cuestionario.');P(me);N(p);const migrated=migrate(mine.answers);A(migrated);Saved(JSON.stringify(mine.answers));C(mine.completed&&percent(migrated)===100);const theirs=q.find(x=>x.user_id!==id);O(theirs?{...theirs,answers:migrate(theirs.answers)}:null);L(true);}
 useEffect(()=>{generation.current++;L(false);P(null);O(null);Saved(null);Step(0);if(uid)refresh(uid).catch(e=>M(e.message));},[uid]);
 async function save(finish=false){if(!loaded||!uid)return;const snapshot=answers,serialized=JSON.stringify(snapshot),done=percent(snapshot),gen=generation.current;const final=done===100&&(finish||completed);B(true);const task=queue.current.catch(()=>{}).then(async()=>{const {error}=await db.from('questionnaires').update({answers:snapshot,progress:done,completed:final}).eq('user_id',uid).select('user_id').single();if(error)throw error;});queue.current=task;try{await task;if(gen===generation.current){Saved(serialized);C(final);M('Respuestas guardadas.');}return true;}catch(e){if(gen===generation.current)M('No se pudo guardar: '+e.message);return false;}finally{if(gen===generation.current)B(false);}}
 useEffect(()=>{if(!loaded||!dirty||busy)return;const timer=setTimeout(()=>save(),850);return()=>clearTimeout(timer)},[answers,loaded,dirty,busy,uid]);
 useEffect(()=>{if(!dirty)return;const warn=e=>{e.preventDefault();e.returnValue=''};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)},[dirty]);
 async function logout(){if(dirty||busy){if(!await save())return;}await db.auth.signOut();}
 async function login(e){e.preventDefault();B(true);M('');const {error}=await db.auth.signInWithPassword({email,password});if(error)M('No se pudo ingresar: '+error.message);W('');B(false)}
 const change=(k,v)=>A(old=>({...old,[k]:v}));
 
 const go=i=>{if(!visibleSections.includes(i))return;G(i);M('');window.scrollTo({top:0,behavior:'instant'});};
 const goStep=i=>{Step(i);window.scrollTo({top:0,behavior:'instant'});};
 const resume=()=>{const next=blocks.findIndex(b=>!blockDone(b,answers));Step(next<0?7:next);go(1);};
 if(!ready)return <main>Conectando…</main>;
 if(!session)return <main className="login"><div className="login-art"><span>日本</span><small>旅 / 2027</small></div><p className="eyebrow">JUAN + PABLO · JAPÓN 2027</p><h1>Viaje a<br/><em>Japón 2027</em></h1><form onSubmit={login}><label>Correo electrónico<input type="email" required value={email} onChange={e=>E(e.target.value)}/></label><label>Contraseña<input type="password" required value={password} onChange={e=>W(e.target.value)}/></label><button disabled={busy}>Ingresar</button></form><p role="status">{msg}</p></main>;
 return <><header><button className="brand" onClick={()=>go(0)}><b>日本</b><span>JAPÓN / 2027</span></button><div><span className="avatar" title={profile?.display_name}>{profile?.display_name?.[0]}</span><button className="quiet" onClick={logout}>Salir</button></div></header><div className="layout"><nav className="side-nav">{visibleSections.map(i=><button key={i} className={page===i?'active':''} onClick={()=>go(i)}><span className="nav-symbol">{symbols[i]}</span>{sections[i]}</button>)}</nav><main>{!loaded?<p role="status">{msg||'Cargando perfil…'}</p>:<>{page===0?<><div className="hero"><div className="hero-top"><span>JUAN &amp; PABLO</span><span>日本 / 2027</span></div><h1><small>Viaje a</small>Japón<span>.</span></h1><p className="hero-year">2027</p><span className="hero-stamp">次の<br/>冒険</span></div><div className="stats">{['Fechas','Duración','Presupuesto','Destinos'].map(x=><div key={x}><small>{x}</small><strong>Por definir</strong></div>)}</div><div className="mission"><div><p className="eyebrow">01 · NUESTRO PRÓXIMO PASO</p><h2>¿Qué Japón<br/>queremos vivir?</h2><p>{countDone(answers)} de 8 etapas completadas</p><progress value={progress} max="100"/></div><button onClick={resume}>{progress?'Continuar mi perfil':'Empezar mi perfil'} <span>→</span></button></div><details><summary>Cambiar contraseña</summary><form onSubmit={async e=>{e.preventDefault();const {error}=await db.auth.updateUser({password:newPass});M(error?error.message:'Contraseña actualizada');NP('')}}><input type="password" minLength={8} required value={newPass} onChange={e=>NP(e.target.value)} placeholder="Nueva contraseña"/><button>Actualizar</button></form></details></>:page===1?<><div className="quiz-head"><p className="eyebrow">TU PERFIL DE VIAJERO</p><div className="quiz-title"><h2>Vamos a Japón.</h2><strong>{progress}%</strong></div><progress value={progress} max="100"/><div className="quiz-meta"><span>{countDone(answers)} de 8 etapas completas</span><span role="status">{busy?'Guardando…':dirty?'Por guardar':'✓ Guardado'}</span></div></div><div className="steps">{blocks.map((b,i)=><button key={b[0]} className={stepState(b,answers)+(step===i?' current':'')} onClick={()=>goStep(i)} aria-label={b[0]+': '+({done:'Completo',partial:'Incompleto',empty:'Sin empezar'}[stepState(b,answers)])} aria-current={step===i?'step':undefined}>{i+1}{blockDone(b,answers)?' ✓':''}</button>)}</div><div className="step-legend"><span>Sin empezar</span><span>Incompleto</span><span>Completo</span></div><section className="stage" style={{'--chapter':chapterColors[step]}}><div className="stage-banner"><div><p className="eyebrow">ETAPA {step+1} / 8</p><h3>{blocks[step][0]}</h3></div><span>{String(step+1).padStart(2,'0')}</span></div>{step===0&&<div className="flightnote"><strong>✈ Ida: 2 días estimados · Vuelta: 2 días estimados</strong><p>Reservamos 4 días del viaje total para vuelos, escalas y cambios de fecha. El resto son días en Japón. Los días definitivos dependen de los vuelos que elijamos.</p></div>}{step===1&&<p className="muted">Los rangos de presupuesto son orientativos.</p>}{step===2&&<p className="muted">Primero ordená los tres tipos de destino para distribuir los días. Después valorá cada interés del 1 (poco) al 5 (mucho).</p>}{step===7&&<p className="muted">Podés volver y actualizar estas preferencias a medida que descubramos Japón.</p>}{active(blocks[step][1],answers).map(q=><Field key={q[0]} q={q} answers={answers} change={change}/>)}</section><div className="save"><button className="quiet" disabled={step===0} onClick={()=>goStep(step-1)}>Anterior</button>{step<7?<button onClick={()=>goStep(step+1)}>Siguiente →</button>:<button disabled={busy||progress!==100} onClick={()=>save(true)}>Finalizar cuestionario</button>}<button className="quiet" disabled={busy} onClick={()=>save()}>Guardar ahora</button><p role="status">{msg}</p></div><details className="compare-panel"><summary>Comparar con el otro viajero</summary><button className="quiet" disabled={busy} onClick={async()=>{if(dirty&&!await save())return;try{await refresh();M('Datos actualizados')}catch(e){M(e.message)}}}>Actualizar respuestas</button>{other&&completed&&progress===100?<div className="comparison">{questions.filter(q=>active([q],answers).length||active([q],other.answers).length).map(q=>{const [k,label]=q;return<div key={k}><strong>{label}</strong><p>{profile.display_name}: {formatAnswer(q,answers[k])}<br/>{names.find(n=>n.id===other.user_id)?.display_name}: {formatAnswer(q,other.answers[k])}</p></div>})}</div>:<p>Disponible cuando ambos hayan terminado.</p>}</details></>:<><p className="eyebrow">ETAPA {String(page).padStart(2,'0')}</p><h2>{sections[page]}</h2><section><p className="muted">Por desarrollar</p><p>Vamos a completar esta sección juntos a medida que avancemos en la planificación.</p></section></>}{page!==1&&<p role="status">{msg}</p>}</>}</main></div><div className="bottom-nav">{[[0,'Inicio'],[1,'Mi perfil']].map(([i,label])=><button key={i} className={page===i?'active':''} onClick={()=>go(i)}><span>{symbols[i]}</span>{label}</button>)}</div><footer>日本 · JAPÓN 2027 / El viaje empieza antes de viajar.</footer></>
}
createRoot(document.getElementById('root')).render(<App/>);
