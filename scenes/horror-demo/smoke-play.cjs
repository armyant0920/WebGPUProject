// 操作腳本：npm run smoke -- scenes/horror-demo/index.html <輸出資料夾> scenes/horror-demo/smoke-play.cjs
module.exports = async (page, shot) => {
  const ev = s => page.evaluate(s);
  await ev(`__dbg.start()`);
  // 先讓第一個敵人靜止於原地，從近距離瞄準頭部
  await ev(`__dbg.S.enemies[0].x=25.75; __dbg.S.enemies[0].z=5; __dbg.tp(25,9); __dbg.cam(Math.PI,-0.06); __dbg.aim(true); for(let k=0;k<30;k++){ __dbg.S.enemies[0].active=false; __dbg.S.enemies[0].x=25.75; __dbg.S.enemies[0].z=5; __dbg.step(0.02);} `);
  await shot('aim-enemy');
  for (let k=0;k<3;k++){ await ev(`__dbg.fire(); __dbg.step(0.02); __dbg.S.p.fireCd=0;`); }
  await ev(`for(let k=0;k<8;k++) __dbg.step(0.02)`);
  await shot('after-shots');
  console.log(await ev(`JSON.stringify(__dbg.S.enemies.slice(0,1).map(e=>({hp:e.hp,dead:e.dead,active:e.active})))+' ammo '+__dbg.S.p.ammo+' parts '+__dbg.S.parts.length`));
  await ev(`for(let k=0;k<40;k++) __dbg.step(0.02)`);
  await shot('dead-enemy');
  await ev(`__dbg.aim(false); __dbg.tp(9,13); __dbg.cam(-Math.PI/2,-0.1); for(let k=0;k<30;k++) __dbg.step(0.02)`);
  await shot('corridor');
  // 鑰匙房
  await ev(`__dbg.tp(52,27); __dbg.cam(Math.PI*0.75,-0.2); for(let k=0;k<20;k++) __dbg.step(0.02)`);
  await shot('key-room');
  // 門
  await ev(`__dbg.S.p.key=true; __dbg.tp(33.6,7); __dbg.cam(-Math.PI/2,0); __dbg.use(); for(let k=0;k<120;k++) __dbg.step(0.02)`);
  await shot('door-open');
  console.log('door', await ev(`JSON.stringify(__dbg.S.door)`));
  await ev(`__dbg.tp(57,7); for(let k=0;k<5;k++) __dbg.step(0.02)`);
  console.log('mode after exit', await ev(`__dbg.S.mode`));
  for(let k=0;k<6;k++) await ev(`__dbg.render(0.3)`);
  await page.waitForTimeout(2500);
  await shot('win');
};
