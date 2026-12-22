export const foods=[
['Куриная грудка с рисом',180,'290 г','Горячее',18,'Куриное филе на гриле, рис, томаты и петрушка.'],
['Цезарь с курицей',155,'180 г','Салаты',9,'Салат романо, куриное филе, томаты черри, сухарики, пармезан и соус «Цезарь».'],
['Тыквенный крем-суп',95,'250 г','Супы',14,'Запечённая тыква, сливки, овощной бульон и тыквенные семечки.'],
['Тефтели с пюре',195,'310 г','Горячее',8,'Говяжьи тефтели, картофельное пюре со сливочным маслом, подлива и укроп.'],
['Борщ со сметаной',110,'270 г','Супы',15,'Говядина, свёкла, капуста, картофель, сметана и зелень.'],
['Паста болоньезе',210,'280 г','Горячее',12,'Спагетти с говядиной в томатном соусе, пармезан и базилик.'],
['Овощной салат',85,'150 г','Салаты',13,'Огурцы, помидоры, зелень и подсолнечное масло.'],
['Сырники с ягодами',145,'190 г','Десерты',7,'Творог, яйцо, мука, сахар, сметана и свежие ягоды.'],
['Чай с лимоном',35,'250 мл','Напитки',45,'Чёрный чай с долькой лимона.']
] as const
const time=(n:number)=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
export const slots=Array.from({length:8},(_,i)=>time(720+i*15)+'–'+time(735+i*15))
export type Cart=Record<number,number>
export type Order={id:number,cart:Cart,slot:number,s:number,log:[number,number][]}
export const statuses=['Ожидает оплаты','Принят','Готовится','Готов','Выдан','Отменён','Не востребован']
export const total=(c:Cart)=>Object.keys(c).reduce((a,k)=>a+c[+k]*foods[+k][1],0)
export function left(os:Order[],i:number){return foods[i][4]-os.reduce((a,o)=>a+(o.s===5?0:o.cart[i]||0),0)}
export const places=(os:Order[],i:number)=>12-os.filter(o=>o.slot===i&&o.s!==5).length
export function change(o:Order,s:number,t:number){o.s=s;o.log.push([s,t])}
export function act(os:Order[],a:any,t:number){
 if(a.s===0){
 if(!Number.isInteger(a.slot)||!slots[a.slot]||!places(os,a.slot))throw Error('Выберите свободное время')
 if(!a.cart||!Object.keys(a.cart).length||Object.keys(a.cart).some(k=>!/^\d$/.test(k)||!foods[+k]||!Number.isInteger(a.cart[k])||a.cart[k]<1||a.cart[k]>left(os,+k)))throw Error('Проверьте количество блюд в корзине')
 if(os.some(o=>o.s===0))throw Error('Уже есть заказ на оплату')
 os.unshift({id:101+os.length,cart:a.cart,slot:a.slot,s:0,log:[[0,t]]})
 }else{
 const o=os.find(x=>x.id===a.id)
 if(!o||![[1,5],[2,5],[3],[4,6],[],[],[]][o.s].includes(a.s))throw Error('Статус изменился. Проверьте заказ')
 if(a.s===4&&String(a.code)!==String(o.id))throw Error('Номер не совпадает')
 change(o,a.s,t)
 }
}
