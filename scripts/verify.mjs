const fb=new ArrayBuffer(4),f32=new Float32Array(fb),i32=new Int32Array(fb);
function fisr(x,iters=1){
  const x2=x*0.5;
  f32[0]=x; i32[0]=0x5f3759df-(i32[0]>>1);
  let y=f32[0];
  for(let k=0;k<iters;k++) y=y*(1.5-x2*y*y);
  return y;
}
function raw(x){ f32[0]=x; i32[0]=0x5f3759df-(i32[0]>>1); return f32[0]; }
const show=(x)=>{
  const t=1/Math.sqrt(x);
  console.log(`x=${x}  true=${t.toFixed(7)}  guess=${raw(x).toFixed(7)} (${(100*Math.abs(raw(x)-t)/t).toFixed(3)}%)  1 iter=${fisr(x).toFixed(7)} (${(100*Math.abs(fisr(x)-t)/t).toFixed(4)}%)  2 iter=${fisr(x,2).toFixed(7)} (${(100*Math.abs(fisr(x,2)-t)/t).toFixed(6)}%)`);
};
[2,0.15625,10,100,3.14159].forEach(show);
// max relative error sweep
let m0=0,m1=0,m2=0,at0=0,at1=0;
for(let k=0;k<400000;k++){
  const x=1+k*(4-1)/400000;
  const t=1/Math.sqrt(x);
  const e0=Math.abs(raw(x)-t)/t, e1=Math.abs(fisr(x)-t)/t, e2=Math.abs(fisr(x,2)-t)/t;
  if(e0>m0){m0=e0;at0=x;} if(e1>m1){m1=e1;at1=x;} if(e2>m2)m2=e2;
}
console.log(`MAX raw err  = ${(m0*100).toFixed(4)}%  at x=${at0.toFixed(4)}`);
console.log(`MAX 1-iter   = ${(m1*100).toFixed(4)}%  at x=${at1.toFixed(4)}`);
console.log(`MAX 2-iter   = ${(m2*100).toFixed(6)}%`);
// bit pattern of a sample
f32[0]=2; console.log('float 2.0 bits =', (i32[0]>>>0).toString(2).padStart(32,'0'), '= int', i32[0]>>>0);
f32[0]=0.15625; console.log('float 0.15625 bits =', (i32[0]>>>0).toString(2).padStart(32,'0'), '= int', i32[0]>>>0);
console.log('magic =', (0x5f3759df).toString(2).padStart(32,'0'), 0x5f3759df);
