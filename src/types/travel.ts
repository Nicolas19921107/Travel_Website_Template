export interface Place { id:string; region:string; name:string; city:string; type:string; recommended:number; price:number|null; note:string; query:string }
export interface Entry { key:string; placeId?:string; name?:string; kind:'place'|'meal'|'activity'|'fixed'; stay:number|null; move:number|null; fixedStart?:string }
export interface Day { id:string; date:string; title:string; region:string; description:string; transport:number; perPersonTransport?:boolean; deadline:string|null; notes:string[] }
export interface Plan { start:string; end:string|null; people:number; returnMinutes:number|null; entries:Entry[] }
export interface Trip { title:string; dates:string; subtitle:string; regions:string[]; days:Day[]; defaultPlans:Record<string,Plan> }
