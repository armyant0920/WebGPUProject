// 動作測試：npm run smoke -- scenes/horror-demo/index.html <輸出資料夾> scenes/horror-demo/smoke-anim.cjs
module.exports = async (page, shot) => {
  const ev = s => page.evaluate(s);
  const st = () => ev(`(()=>{const p=__dbg.S.p;return JSON.stringify({aim:+__dbg.S.aimT.toFixed(2),ammo:p.ammo,res:p.reserve,reload:+p.reload.toFixed(2),pending:p.pending,kick:+p.kick.toFixed(2)})})()`);
  await ev(`__dbg.start(); __dbg.S.enemies.forEach(e=>{e.x=1;e.z=1;}); __dbg.tp(9,5); __dbg.cam(0.5,-0.05); for(let k=0;k<10;k++) __dbg.step(0.02)`);
  await __dbg_render_and(shot,'idle');
  // 未瞄準時按左鍵：先舉槍再擊發
  await ev(`__dbg.fire(); __dbg.step(0.02); __dbg.step(0.02); __dbg.step(0.02)`);
  console.log('raising', await st()); await shot('raising');
  await ev(`for(let k=0;k<12;k++){ __dbg.step(0.02); if(__dbg.S.p.kick>0.9) break; }`);
  console.log('fired', await st()); await shot('fire-kick');
  await ev(`for(let k=0;k<6;k++) __dbg.step(0.02)`); await shot('casing');
  await ev(`for(let k=0;k<50;k++) __dbg.step(0.02)`); console.log('lowered', await st());
  await ev(`__dbg.reload(); __dbg.step(0.02)`);
  for (const [r,name] of [[0.22,'mag-out'],[0.4,'grab-mag'],[0.64,'mag-in'],[0.88,'rack']]) {
    await ev(`while(__dbg.S.p.reload>0 && 1-__dbg.S.p.reload/1.4 < ${r}) __dbg.step(0.01)`);
    await shot('reload-'+name);
  }
  await ev(`for(let k=0;k<30;k++) __dbg.step(0.02)`); console.log('after reload', await st());
};
async function __dbg_render_and(shot,n){ await shot(n); }
