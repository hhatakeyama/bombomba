/* ---------- Serras ---------- */
function fold(s,u){const P2=2*s.len;let q=((u%P2)+P2)%P2;return q>s.len?P2-q:q;}
function sawXY(s,q){const k=s.len?q/s.len:0;return {x:s.ax+(s.bx-s.ax)*k,y:s.ay+(s.by-s.ay)*k};}
function sawPlace(s,dt){s.u+=s.sp*dt;const p=sawXY(s,fold(s,s.u));s.x=p.x;s.y=p.y;}

/* ---------- Morte súbita: um bloco por vez cai das bordas para o centro (em todos os pisos) ---------- */
function suddenStep(){
  while(G.sdIdx<SPIRAL.length){
    const [x,y]=SPIRAL[G.sdIdx++];let any=false;
    for(let z=0;z<G.levels.length;z++){
      useLevel(z);if(G.grid[y][x]===1)continue;any=true;
      G.grid[y][x]=1;G.L.pit[y][x]=0;G.L.ramp[y][x]=null;G.L.stair[y][x]=0;G.pu[y][x]=null;G.hid[y][x]=null;G.fl[y][x]=0;G.fallT[y][x]=G.clock;
      for(const b of G.bombs)if(!b.dead&&!b.fly&&!b.held&&(b.z|0)===z&&b.x===x&&b.y===y){b.dead=true;release(b);}
      for(const p of G.players)if(p.alive&&!p.jump&&(p.z|0)===z&&rx(p)===x&&ry(p)===y)kill(p,null,'crush');
    }
    G.stairs=G.stairs.filter(s=>s.x!==x||s.y!==y);
    if(any){snd('crush');return;}
  }
}
