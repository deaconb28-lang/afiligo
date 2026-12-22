export function forecast(p:{active:number;sales:number;price:number;reward:number;first:boolean}):{
  count:number;plan:number;fee:number;revenue:number;cost:number;net:number;roi:number;breakEven:number|null
};
export function rank(brief:string,channel:string):Array<{id:number;name:string;bio:string;channel:string;score:number;why:string}>;
