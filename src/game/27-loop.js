/* ---------- Loop ---------- */
let last=performance.now();
function frame(now){
  const dt=Math.max(0,Math.min(0.05,(now-last)/1000));last=now;
  pollPads();
  netTick(now);
  if(G&&G.client)clientTick(dt);
  else if(G&&!G.paused&&!G.over)update(dt);
  if(G){render();updateHud();}else ctx.drawImage(THUMBS[save.map]||THUMBS[0],0,0);
  setSong(G?MAPS[G.mi].id:'menu');
  if(visible('char'))drawPick(now);
  if(visible('local')&&Math.floor(now/1000)!==Math.floor((now-dt*1000)/1000))renderLocal();
  requestAnimationFrame(frame);
}
updateKeyHint();applyTouch();
show('menu');fit();
requestAnimationFrame(frame);
