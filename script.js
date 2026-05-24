const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const turnBox = document.getElementById('turnBox');
const scoreBox = document.getElementById('scoreBox');

const W = canvas.width;
const H = canvas.height;

const BALL_R = 16;
const POCKET_R = 24;
const FRICTION = 0.99;

let playerScore = 0;
let computerScore = 0;

let currentTurn = 'PLAYER';

const pockets = [
  {x: 0, y: 0},
  {x: W/2, y: 0},
  {x: W, y: 0},
  {x: 0, y: H},
  {x: W/2, y: H},
  {x: W, y: H},
];

class Ball {
  constructor(x,y,color,id,isCue=false){
    this.x = x;
    this.y = y;
    this.dx = 0;
    this.dy = 0;
    this.color = color;
    this.id = id;
    this.active = true;
    this.isCue = isCue;
  }

  draw(){
    if(!this.active) return;

    ctx.beginPath();
    ctx.arc(this.x,this.y,BALL_R,0,Math.PI*2);
    ctx.fillStyle = this.color;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(this.x-3,this.y-3,3,0,Math.PI*2);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fill();

    if(!this.isCue){
      ctx.fillStyle='white';
      ctx.font='10px Arial';
      ctx.textAlign='center';
      ctx.fillText(this.id,this.x,this.y+3);
    }
  }

  update(){
    if(!this.active) return;

    this.x += this.dx;
    this.y += this.dy;

    this.dx *= FRICTION;
    this.dy *= FRICTION;

    if(Math.abs(this.dx)<0.02) this.dx=0;
    if(Math.abs(this.dy)<0.02) this.dy=0;

    if(this.x < BALL_R || this.x > W-BALL_R){
      this.dx *= -1;
    }

    if(this.y < BALL_R || this.y > H-BALL_R){
      this.dy *= -1;
    }

    for(let p of pockets){
      let d = Math.hypot(this.x-p.x,this.y-p.y);
      if(d < POCKET_R){

        if(this.isCue){
          this.x = 220;
          this.y = H/2;
          this.dx = 0;
          this.dy = 0;
        } else {
          this.active = false;

          if(currentTurn==='PLAYER') playerScore++;
          else computerScore++;

          updateUI();
        }
      }
    }
  }
}

const colors = [
 '#f1c40f','#3498db','#e74c3c','#9b59b6','#1abc9c',
 '#e67e22','#ecf0f1','#2ecc71','#f39c12','#2980b9',
 '#c0392b','#8e44ad','#16a085','#d35400','#bdc3c7'
];

const balls = [];

const cueBall = new Ball(220,H/2,'white',0,true);
balls.push(cueBall);

let sx = 720;
let sy = H/2;
let n=1;

for(let row=0; row<5; row++){
  for(let col=0; col<=row; col++){

    balls.push(
      new Ball(
        sx + row*22,
        sy - row*12 + col*24,
        colors[(n-1)%colors.length],
        n
      )
    );

    n++;
  }
}

let aiming=false;
let mouse={x:0,y:0};

canvas.addEventListener('mousedown',(e)=>{
  if(currentTurn !== 'PLAYER') return;
  if(!allStopped()) return;

  aiming=true;
  mouse.x=e.offsetX;
  mouse.y=e.offsetY;
});

canvas.addEventListener('mousemove',(e)=>{
  mouse.x=e.offsetX;
  mouse.y=e.offsetY;
});

canvas.addEventListener('mouseup',()=>{
  if(!aiming) return;

  shoot(cueBall.x-mouse.x,cueBall.y-mouse.y);

  aiming=false;

  setTimeout(()=>{
    currentTurn='COMPUTER';
    updateUI();

    setTimeout(computerPlay,1200);
  },2500);
});

function shoot(dx,dy){
  const angle=Math.atan2(dy,dx);
  const power=Math.min(Math.hypot(dx,dy)/8,20);

  cueBall.dx=Math.cos(angle)*power;
  cueBall.dy=Math.sin(angle)*power;
}

function computerPlay(){
  if(currentTurn!=='COMPUTER') return;

  let target = balls.find(b=>!b.isCue && b.active);

  if(!target){
    alert('Game Over');
    return;
  }

  let dx = cueBall.x-target.x;
  let dy = cueBall.y-target.y;

  shoot(dx + (Math.random()*100-50), dy + (Math.random()*100-50));

  setTimeout(()=>{
    currentTurn='PLAYER';
    updateUI();
  },2500);
}

function updateUI(){
  turnBox.innerHTML = 'Turn: ' + currentTurn;
  scoreBox.innerHTML = `Player: ${playerScore} | Computer: ${computerScore}`;
}

function allStopped(){
  return balls.every(b=>Math.abs(b.dx)<0.05 && Math.abs(b.dy)<0.05);
}

function collide(a,b){
  if(!a.active || !b.active) return;

  let dx=b.x-a.x;
  let dy=b.y-a.y;
  let dist=Math.hypot(dx,dy);

  if(dist < BALL_R*2){

    let angle=Math.atan2(dy,dx);

    let speed1=Math.hypot(a.dx,a.dy);
    let speed2=Math.hypot(b.dx,b.dy);

    a.dx=Math.cos(angle)*speed2;
    a.dy=Math.sin(angle)*speed2;

    b.dx=Math.cos(angle)*speed1;
    b.dy=Math.sin(angle)*speed1;

    let overlap = BALL_R*2 - dist;

    a.x -= overlap/2*Math.cos(angle);
    a.y -= overlap/2*Math.sin(angle);

    b.x += overlap/2*Math.cos(angle);
    b.y += overlap/2*Math.sin(angle);
  }
}

function drawTable(){
  ctx.fillStyle='#119c48';
  ctx.fillRect(0,0,W,H);

  ctx.strokeStyle='rgba(255,255,255,0.4)';
  ctx.lineWidth=2;

  ctx.beginPath();
  ctx.moveTo(250,0);
  ctx.lineTo(250,H);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(250,H/2,65,0,Math.PI*2);
  ctx.stroke();

  for(let p of pockets){
    ctx.beginPath();
    ctx.arc(p.x,p.y,POCKET_R,0,Math.PI*2);
    ctx.fillStyle='black';
    ctx.fill();
  }
}

function drawCueStick(){
  if(!aiming) return;

  let angle=Math.atan2(mouse.y-cueBall.y,mouse.x-cueBall.x);

  ctx.beginPath();
  ctx.moveTo(
    cueBall.x-Math.cos(angle)*130,
    cueBall.y-Math.sin(angle)*130
  );

  ctx.lineTo(cueBall.x,cueBall.y);
  ctx.strokeStyle='#d2a679';
  ctx.lineWidth=6;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cueBall.x,cueBall.y);
  ctx.lineTo(mouse.x,mouse.y);
  ctx.strokeStyle='white';
  ctx.lineWidth=1;
  ctx.setLineDash([5,5]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function gameLoop(){
  requestAnimationFrame(gameLoop);

  drawTable();

  for(let i=0;i<balls.length;i++){

    balls[i].update();

    for(let j=i+1;j<balls.length;j++){
      collide(balls[i],balls[j]);
    }

    balls[i].draw();
  }

  drawCueStick();
}

updateUI();
gameLoop();