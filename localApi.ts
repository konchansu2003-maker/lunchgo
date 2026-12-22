import {act,change,type Order} from './model.ts'
export const STORAGE_KEY='lunchgo.github.orders.v1'
export async function localApi(a?: any) {
 const run=()=>{
  const t=Date.now(),day=new Date(t+10800000).toISOString().slice(0,10)
  const data=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null')
  const os:Order[]=data?.day===day?data.os:[]
  let dirty=false,error=''
  for(const o of os)if(o.s===0&&t-o.log[0][1]>=300000){change(o,5,t);dirty=true}
  if(a){
   try{if(a.day!==day)throw Error('Обновите меню на сегодня');act(os,a,t);dirty=true}catch(e){error=(e as Error).message}
  }
  if(dirty)localStorage.setItem(STORAGE_KEY,JSON.stringify({day,os}))
  return {os,day,t,error}
 }
 return navigator.locks ? navigator.locks.request(STORAGE_KEY,run) : run()
}
