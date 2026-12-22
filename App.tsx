'use client'
import {useEffect,useRef,useState} from 'react'
import {Utensils,ShoppingBag,MessageCircle,ReceiptText,ChevronDown,ChevronRight,Clock3,Plus,Minus,X,Heart,Search,GraduationCap,ChefHat,Trash2,Bot,Send,MapPin,Check,Download,ArrowLeft,BellRing,CheckCircle2} from 'lucide-react'
import {localApi} from './localApi'
import {foods,slots,statuses,total,left,places,type Cart,type Order} from './model'
const cats=['Всё меню','Горячее','Супы','Салаты','Десерты','Напитки','Избранное']
const rub=(n:number)=>n+' ₽'
const stamp=(t:number)=>new Date(t).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Moscow'})
function Photo({i}:{i:number}){return <div className="photo" style={{backgroundPosition:(i%3*50)+'% '+(Math.floor(i/3)*50)+'%'}}/>}
export default function App(){
const [os,set]=useState<Order[]>([]),[day,date]=useState(''),[page,go]=useState('Меню'),[staff,role]=useState(false),[drop,show]=useState(false),[cat,category]=useState(cats[0]),[q,search]=useState(''),[basket,b]=useState<Cart>({}),[fav,f]=useState<number[]>([]),[modal,m]=useState(''),[idx,pick]=useState(0),[slot,choose]=useState(-1),[now,clock]=useState(0),[busy,wait]=useState(false),[err,msg]=useState(''),[offline,off]=useState(false),[filter,filterBy]=useState(-1),[code,type]=useState(''),[chat,say]=useState<string[]>([]),[draft,write]=useState(''),[notice,notify]=useState('')
const lock=useRef(false),offset=useRef(0),prev=useRef<Order[]|null>(null),end=useRef<HTMLDivElement>(null)
const pending=os.find(o=>o.s===0),active=os.filter(o=>o.s<4),selected=os.find(o=>o.id===idx)
function open(s=''){msg('');m(s);show(false);type('')}
function nav(p:string){open();go(p);window.scrollTo(0,0);if(p==='Чат с ботом')notify('')}
async function sync(a?:any){
 if(lock.current){if(a&&!busy){wait(true);setTimeout(()=>sync(a),120)}return}
 lock.current=true
 if(a){wait(true);msg('')}
 try{
 const d=await localApi(a?{...a,day}:undefined)
 if(d.os){
 const updated:Order[]=d.os
 const changed=updated.find(o=>o.s>=2&&prev.current?.some(p=>p.id===o.id&&p.s!==o.s))
 if(changed)notify('Заказ №'+changed.id+' · '+statuses[changed.s])
 prev.current=updated
 set(updated);date(d.day);offset.current=d.t-Date.now();clock(d.t);off(false)
 }
 if(d.error){msg(d.error);return}
 if(a){
 open()
 if(a.s===0){save({});choose(-1);m('pay')}
 if(a.s===1)nav('Мои заказы')
 }
 }catch{off(true);if(a)msg('Не удалось получить подтверждение. Проверьте список заказов.')}
 finally{lock.current=false;if(a)wait(false)}
}
useEffect(()=>{
 try{b(JSON.parse(localStorage.lgcart_github_v1||'{}'));f(JSON.parse(localStorage.lgfav_github_v1||'[]'));say(JSON.parse(localStorage.lgchat_github_v1||'[]'))}catch{}
 sync()
 const id=setInterval(()=>sync(),3000),t=setInterval(()=>clock(Date.now()+offset.current),1000)
 return()=>{clearInterval(id);clearInterval(t)}
},[])
useEffect(()=>{if(page==='Чат с ботом')end.current?.scrollIntoView({block:'nearest'})},[page,chat,os[0]?.s])
useEffect(()=>{document.body.style.overflow=modal?'hidden':'';const esc=(e:KeyboardEvent)=>{if(e.key==='Escape')open()};window.addEventListener('keydown',esc);return()=>window.removeEventListener('keydown',esc)},[modal])
function save(c:Cart){b(c);localStorage.lgcart_github_v1=JSON.stringify(c)}
function adjust(i:number,n:number){
 const c={...basket},v=(c[i]||0)+n
 if(v>left(os,i)&&n>0)return
 if(v<=0)delete c[i];else c[i]=v
 save(c)
}
function counter(i:number){return <div className="step">{basket[i]>0&&<><button aria-label="Убрать порцию" onClick={()=>adjust(i,-1)}><Minus/></button>{basket[i]}</>}<button aria-label={'Добавить '+foods[i][0]} disabled={(basket[i]||0)>=left(os,i)} onClick={()=>adjust(i,1)}><Plus/></button></div>}
const count=Object.values(basket).reduce((a,v)=>a+v,0)
const list=foods.map((_,i)=>i).filter(i=>(cat===cats[0]||cat===foods[i][3]||cat===cats[6]&&fav.includes(i))&&foods[i][0].toLowerCase().includes(q.trim().toLowerCase()))
function lines(c:Cart,edit=false){return Object.keys(c).map(Number).map(i=><div className="line" key={i}><Photo i={i}/><div className="grow"><strong>{foods[i][0]}</strong>{edit?counter(i):<small>{c[i]} × {rub(foods[i][1])}</small>}</div><b>{rub(c[i]*foods[i][1])}</b></div>)}
const bag=<><div className="between"><h2>Корзина{count>0?' · '+count:''}</h2>{!!count&&<button aria-label="Очистить корзину" onClick={()=>save({})}><Trash2/></button>}</div>
{count?<>{lines(basket,true)}<div className="between total">Итого <b>{rub(total(basket))}</b></div><button className="primary" disabled={!day||busy} onClick={()=>open(pending?'pay':'time')}>{pending?'Завершить оплату':'Выбрать время'}<ChevronRight/></button></>:<div className="empty"><div className="art"><ShoppingBag/><i>+</i><em>✦</em></div><h3>Здесь пока пусто</h3><p>Добавьте блюда из меню,<br/>чтобы собрать обед</p>{modal==='bag'&&<button className="soft" onClick={()=>nav('Меню')}>К меню</button>}</div>}</>
function pay(o:Order){const t=Math.max(0,300-Math.floor((now-o.log[0][1])/1000));return <><div className="sbp">СБП <small>Учебная оплата</small></div><h1>{rub(total(o.cart))}</h1><p>Заказ №{o.id} · {slots[o.slot]}</p>{lines(o.cart)}<p>Резерв на {Math.floor(t/60)}:{String(t%60).padStart(2,'0')}. Деньги не списываются.</p><button className="primary" disabled={!t||busy} onClick={()=>sync({s:1,id:o.id})}>Подтвердить оплату</button><button className="red" disabled={busy} onClick={()=>sync({s:5,id:o.id})}>Отменить заказ</button></>}
function order(o:Order){return <article className="panel order" key={o.id}><div className="between"><h2>Заказ №{o.id}</h2><span className={'tag s'+o.s}>{statuses[o.s]}</span></div>
<p className="flex"><Clock3/>{slots[o.slot]} · Стойка предзаказов</p>
{!staff&&o.s>0&&o.s<=4&&<div className="progress">{statuses.slice(1,5).map((s,i)=><div className={i<o.s?'done':''} key={s}>{s}</div>)}</div>}
{lines(o.cart)}<div className="between total"><small>{o.s===0?'К оплате':o.s===5?(o.log.some(l=>l[0]===1)?'Возврат · демо':'Отменён'):'Оплачено · СБП (демо)'}</small>{rub(total(o.cart))}</div>
{staff&&o.s>=1&&o.s<=3&&<><button className="primary" disabled={busy} onClick={()=>{pick(o.id);if(o.s===3)open('code');else sync({id:o.id,s:o.s+1})}}>{['','Начать сборку','Заказ готов','Выдать заказ'][o.s]}</button><button className="red" onClick={()=>{pick(o.id);open('cancel')}}>{o.s===3?'Не востребован':'Отменить заказ'}</button></>}
{!staff&&o.s===0&&<button className="primary" onClick={()=>open('pay')}>Перейти к оплате</button>}
{!staff&&o.s===3&&<div className="soft"><BellRing/>Покажите на выдаче номер {o.id}</div>}
{!staff&&o.s===1&&<button className="red" onClick={()=>{pick(o.id);open('cancel')}}>Отменить заказ</button>}
<details><summary>История заказа</summary>{o.log.map(([s,t])=><p className="between" key={s}>{statuses[s]} <span>{stamp(t)}</span></p>)}</details></article>}
function send(v:string){if(!v.trim())return
 const text=v.toLowerCase(),a=/статус|заказ|готов/.test(text)?(os.length?'Заказ №'+os[0].id+' · '+statuses[os[0].s]+'. Время выдачи '+slots[os[0].slot]+'.':'Заказов пока нет. Выберите блюда в меню.'):/где|забра|выдач/.test(text)?'Подойдите к стойке предзаказов в столовой МИСИС и назовите номер заказа.':/оплат|сбп/.test(text)?'После выбора времени у вас будет 5 минут на подтверждение учебной оплаты СБП. Деньги не списываются.':/меню|обед|поесть/.test(text)?'Откройте меню кнопкой ниже. Нажмите плюс рядом с блюдом, затем выберите время в корзине.':'Я помогу с меню, оплатой, статусом заказа и местом выдачи. Выберите вопрос ниже.'
 const next=[...chat,v,a].slice(-20);say(next);localStorage.lgchat_github_v1=JSON.stringify(next);write('')}
function csv(){const data=['Заказ;Интервал;Сумма;Статус;Дата и время (МСК)',...os.flatMap(o=>o.log.map(([s,t])=>[o.id,slots[o.slot],total(o.cart),statuses[s],new Date(t).toLocaleString('ru-RU',{timeZone:'Europe/Moscow'})].join(';')))].join('\n')
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+data],{type:'text/csv;charset=utf-8'}));a.download='LunchGo-'+day+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
const queue=os.filter(o=>o.s>0&&(filter===-1?o.s<4:filter===4?o.s>=4:o.s===filter)).sort((a,b)=>a.slot-b.slot||a.id-b.id)
const tabs=['Меню','Мои заказы','Чат с ботом']
return <>
<header><div className="wrap bar">
<button className="brand" onClick={()=>{role(false);nav('Меню');category(cats[0]);search('')}}><img src={import.meta.env.BASE_URL+'favicon.svg'} alt=""/>Lunch<span>&amp;Go</span></button>
{!staff&&<nav>{tabs.map((v,i)=><button key={v} className={page===v?'on':''} onClick={()=>nav(v)}>{[<Utensils key="u"/>,<ReceiptText key="r"/>,<MessageCircle key="m"/>][i]}{v}{i===1&&!!active.length&&<sup>{active.length}</sup>}</button>)}</nav>}
<div className="who"><button className="role" onClick={()=>show(!drop)}>{staff?<ChefHat/>:<GraduationCap/>}{staff?'Сотрудник':'Студент'}<ChevronDown/></button>
{drop&&<><div className="shield" onClick={()=>show(false)}/><div className="dropdown panel">{['Студент','Сотрудник столовой'].map((v,i)=><button key={v} onClick={()=>{role(!!i);nav('Меню');filterBy(-1)}}>{i?<ChefHat/>:<GraduationCap/>}{v}{!!i===staff&&<Check/>}</button>)}</div></>}</div>
</div></header>
<main className="wrap">
{offline&&<div className="warning">Не удалось открыть локальное хранилище браузера. Проверьте его настройки.</div>}
{err&&!modal&&<div className="warning">{err}</div>}
{notice&&!staff&&page==='Меню'&&<button className="soft" onClick={()=>nav('Чат с ботом')}><BellRing/>{notice}<ChevronRight/></button>}
{staff?<><div className="between heading"><h1>Заказы столовой</h1><button className="soft" onClick={csv}><Download/>Журнал CSV</button></div>
<div className="chips">{['В работе','Принят','Готовится','Готов','Архив'].map((v,i)=>{const j=i||-1;return <button key={v} className={filter===j?'chosen':''} onClick={()=>filterBy(j)}>{v} · {os.filter(o=>j===-1?o.s>0&&o.s<4:j===4?o.s>=4:o.s===j).length}</button>})}</div>
{!queue.length&&<div className="empty panel"><ChefHat/><h2>Здесь пока нет заказов</h2><p>Оплаченные заказы появятся в разделе «В работе».</p><button className="soft" onClick={()=>{role(false);nav('Меню')}}>Открыть меню студента</button></div>}
{slots.map((s,i)=>queue.some(o=>o.slot===i)&&<section key={s}><h2 className="flex"><Clock3/>{s} · {12-places(os,i)} из 12 мест занято</h2><div className="grid">{queue.filter(o=>o.slot===i).map(order)}</div></section>)}</>:page==='Меню'?<>
<div className="heading between"><div><div className="location flex"><MapPin/>Столовая МИСИС</div><h1>Меню на сегодня</h1></div>
<label className="search"><Search/><input placeholder="Найти блюдо" value={q} onChange={e=>search(e.target.value)}/>{q&&<button aria-label="Очистить" onClick={()=>search('')}><X/></button>}</label></div>
<div className="layout"><div>
<div className="chips">{cats.map((v,i)=><button key={v} title={v} aria-label={v} className={cat===v?'chosen':''} onClick={()=>category(v)}>{i===6?<Heart/>:v}</button>)}</div>
<div className="grid">{list.map(i=>{const [name,price,g]=foods[i],l=left(os,i)
return <article className="dish" key={i}><button className="cover" onClick={()=>{pick(i);open('food')}} aria-label={name}><Photo i={i}/></button><button aria-label="В избранное" aria-pressed={fav.includes(i)} className="heart" onClick={()=>{const n=fav.includes(i)?fav.filter(k=>k!==i):[...fav,i];f(n);localStorage.lgfav_github_v1=JSON.stringify(n)}}><Heart/></button><div className="info"><button className="name" onClick={()=>{pick(i);open('food')}}>{name}</button><small>{g}{l<=5&&' · '+(l?'Осталось '+l:'Закончилось')}</small><div className="between"><strong>{rub(price)}</strong>{counter(i)}</div></div></article>})}</div>
{!list.length&&<div className="empty panel"><h3>{cat===cats[6]&&!q?'Добавьте блюда в избранное':'Ничего не найдено'}</h3><button className="soft" onClick={()=>{category(cats[0]);search('')}}>Всё меню</button></div>}
</div><aside><div className="panel">{bag}</div><button className="botlink" onClick={()=>nav('Чат с ботом')}><Bot/><div>Чат с ботом ВК<small>Помощь и статус заказа</small></div><ChevronRight/></button></aside></div>
<button className="mobilebag primary" onClick={()=>open('bag')}><ShoppingBag/>Корзина · {count}<b>{rub(total(basket))}</b></button></>:page==='Мои заказы'?<><h1>Мои заказы</h1>{!os.length&&<div className="empty panel"><ReceiptText/><h2>Заказов пока нет</h2><button className="soft" onClick={()=>nav('Меню')}>Посмотреть меню</button></div>}<div className="grid">{os.map(order)}</div></>:
<div className="chat panel"><div className="flex chathead"><Bot/><div>Lunch&amp;Go<small>Чат-бот ВК · демонстрация</small></div></div><div className="talk"><div>Привет! Я помогу заказать обед в столовой МИСИС. Выберите блюда и время, а я сообщу, когда можно забирать заказ.</div>
{chat.map((v,i)=><div key={i} className={i%2?'':'mine'}>{v}</div>)}
{os.slice(0,3).reverse().map(o=><button className="bubble" onClick={()=>nav('Мои заказы')} key={o.id}><b>Заказ №{o.id} · {statuses[o.s]}</b><br/>{['Подтвердите оплату в течение 5 минут.','Оплата подтверждена. Сообщу о готовности.','Сотрудник собирает ваш обед.','Обед готов! Покажите номер на стойке предзаказов.','Приятного аппетита!','Заказ отменён.','Заказ не забрали.'][o.s]}<small>{slots[o.slot]} · {rub(total(o.cart))}</small></button>)}<div ref={end} className="end"/></div>
<div className="actions"><button className="chosen" onClick={()=>nav('Меню')}>Открыть меню</button>{['Статус заказа','Где забрать?','Как оплатить?'].map(v=><button key={v} onClick={()=>send(v)}>{v}</button>)}</div>
<form className="flex" onSubmit={e=>{e.preventDefault();send(draft)}}><input placeholder="Сообщение" maxLength={300} value={draft} onChange={e=>write(e.target.value)}/><button aria-label="Отправить"><Send/></button></form></div>}
</main>
{modal&&<div className="back" onClick={()=>open()}><div className="panel dialog" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}><button className="close" aria-label="Закрыть" onClick={()=>open()}><X/></button>
{modal==='food'&&<><Photo i={idx}/><h2>{foods[idx][0]}</h2><p>{foods[idx][5]}</p><p>{foods[idx][2]} · В наличии {left(os,idx)} шт.</p><div className="between"><h2>{rub(foods[idx][1])}</h2>{counter(idx)}</div><button className="primary" onClick={()=>open('bag')}>В корзину · {rub(total(basket))}</button></>}
{modal==='bag'&&bag}
{modal==='time'&&<><h2>Время выдачи</h2><p>Сегодня · Столовая МИСИС<br/>Учебные интервалы по 15 минут</p><div className="slots">{slots.map((v,i)=><button disabled={!places(os,i)} className={slot===i?'picked':''} key={v} onClick={()=>choose(i)}>{v}<small>{places(os,i)?'Свободно '+places(os,i)+' из 12':'Мест нет'}</small></button>)}</div><button disabled={slot<0||busy||!places(os,slot)} className="primary" onClick={()=>sync({s:0,slot,cart:basket})}>К оплате · {rub(total(basket))}</button></>}
{modal==='pay'&&(pending?pay(pending):<h2>Резерв завершён</h2>)}
{selected&&modal==='code'&&<><h2>Выдача заказа</h2><p>Введите номер, который назвал студент.</p><input className="code" inputMode="numeric" placeholder="Номер заказа" value={code} onChange={e=>type(e.target.value)}/><button className="primary" disabled={!code||busy} onClick={()=>sync({id:idx,s:4,code})}>Подтвердить выдачу</button></>}
{selected&&modal==='cancel'&&<><h2>Заказ №{idx}</h2><p>{selected.s===3?'Отметить заказ как невостребованный?':'Отменить заказ и оформить учебный возврат?'}</p><button className="primary" disabled={busy} onClick={()=>sync({id:idx,s:selected.s===3?6:5})}>Подтвердить</button></>}
{err&&<p className="warning">{err}</p>}</div></div>}
</>}
