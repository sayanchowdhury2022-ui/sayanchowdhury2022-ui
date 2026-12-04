export const INPUT_LIMIT=300000;
export const probability=d=>Math.log1p(1/d)/Math.LN10;
const number=/^[+-]?((?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+))(?:e[+-]?[0-9]+)?$/i;
export function parse(text){
 if(text.length>INPUT_LIMIT)throw new RangeError('Input is too long. Limit: 300,000 characters.');
 const out={digits:[],zeros:0,invalid:0};
 for(const token of text.trim().split(/[\s,;]+/)){
  if(!token)continue;
  const match=number.exec(token);
  if(!match){out.invalid++;continue}
  const digit=match[1].match(/[1-9]/)?.[0];
  if(digit)out.digits.push(Number(digit));else out.zeros++;
 }
 return out;
}
export function analyze(text){
 const {digits,zeros,invalid}=parse(text),n=digits.length,counts=Array(9).fill(0);
 for(const digit of digits)counts[digit-1]++;
 const rows=counts.map((count,i)=>({digit:i+1,count,observed:n?count/n:null,expected:probability(i+1)}));
 return {rows,n,zeros,invalid,mad:n?rows.reduce((sum,r)=>sum+Math.abs(r.observed-r.expected),0)/9:null};
}
const sample=fn=>Array.from({length:360},(_,i)=>fn(i)).join(' ');
// NASA JPL Planetary Satellite Mean Elements, Main Table, Jupiter rows 3–117.
const jupiterKm = '421800 671100 1070400 1882700 181400 221900 129000 128000 11439000 11710700 23463200 23679300 11699100 23139200 21029500 11145200 23789400 7397000 23640100 23103400 22926300 20887500 23298000 21062300 23027200 22976300 20931100 23785200 20972700 21103600 23059400 22894500 20822900 19261900 20897800 23538700 23047800 22840800 23342600 20815800 23773100 20972300 23093200 23017100 20911400 17039500 23062400 23650000 24203300 23146700 23185600 20786900 12257900 20796700 20332800 22903400 23051300 22600200 23739600 20763400 23153100 18690100 22949600 20936500 11479600 23202000 23251200 20960400 22819600 21764200 11399400 23120800 20992900 22922300 23195100 23384400 20959300 20877500 23824000 22882400 11716800 11419700 23400200 20954700 20926600 20776600 23019700 23414600 22870400 22719300 23113900 16328500 22744700 23073400 21015100 21075800 22991300 11104600 23269900 23462100 23527800 23862900 22793400 23581000 21489800 23238700 23270500 22842700 23412500 23170300 23007800 11776100 22923800 23305900 20978900'.split(' ').map(Number);
const KM_PER_INTERNATIONAL_MILE=1.609344;
function calendar(year=2001){
 const dates=[];
 const end=Date.UTC(year+1,0,1);
 for(let time=Date.UTC(year,0,1);time<end;time+=86400000){
  const d=new Date(time);
  dates.push(year*(d.getUTCMonth()+1)*d.getUTCDate());
 }
 return dates.join(' ');
}
export const examples={
 log:()=>sample(i=>10**(Math.floor(i/60)+(i%60+(Math.floor(i/60)+.5)/6)/60)),
 calendar,
 squares:(end=100)=>Array.from({length:end},(_,i)=>(i+1)**2).join(' '),
 powers:()=>Array.from({length:1000},(_,i)=>String(2n**BigInt(i))).join("\n"),
 dice:()=>Array.from({length:36},(_,i)=>2+Math.floor(i/6)+i%6).join(" "),
 bounded:()=>sample(i=>100+i%200),
 ids:()=>sample(i=>1000+i),
 jupiter:(unit='km')=>jupiterKm.map(km=>unit==='mi'?km/KM_PER_INTERNATIONAL_MILE:km).join(' ')
};
