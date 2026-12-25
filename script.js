(function(){
const Doc=document;
const ById=Id=>Doc.getElementById(Id);
const Esc=S=>String(S).replace(/[&<>"]/g,C=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[C]));
const GoTo=Sel=>{const El=Doc.querySelector(Sel);if(El)El.scrollIntoView({behavior:'smooth',block:'start'});};
const Pick=Arr=>Arr[Math.floor(Math.random()*Arr.length)];

const Hero=ById('cover');
const FishCanvas=ById('FishCanvas');
const FishCtx=FishCanvas.getContext('2d');
const Letters=['a','o','e','i','u','t','s','x','n','g','h','%','&','#','8','o','t','s','x'];
const Hanzi='提笔忘字写墨纸手心的地得候选输入法记忆犹豫惆怅尴尬徘徊忐忑辩解想念沉默温柔遗憾自由算了'.split('');
const Tiles=[
  {Bg:'#a63d2b',Fg:'#f7f2e4'},
  {Bg:'#8a3527',Fg:'#f5efe0'},
  {Bg:'#b8543d',Fg:'#fbf7ea'},
  {Bg:'#ded7c5',Fg:'#2b2720'},
  {Bg:'',Fg:'#4a4437'}
];
let FishW=0,FishH=0,FishDpr=1,Fishes=[],Ripples=[];

function BuildFish(Cols,Rows,Mode){
  const Cells=[],ShapeA=[],ShapeB=[];
  for(let R=0;R<Rows;R++){
    for(let C=0;C<Cols;C++){
      const X=(C+0.5)/Cols,Y=(R+0.5)/Rows;
      let Inside=false;
      const Ex=(X-0.64)/0.36,Ey=(Y-0.5)/0.44;
      if(Ex*Ex+Ey*Ey<=1)Inside=true;
      if(X<0.32){
        const Half=0.06+(0.32-X)/0.32*0.44;
        if(Math.abs(Y-0.5)<=Half)Inside=true;
      }
      if(!Inside)continue;
      if(Math.abs(X-0.88)<0.045&&Math.abs(Y-0.42)<0.10)continue;
      const IsLetter=Math.random()<0.5;
      const Roll=Math.random();
      const Tile=Mode===0?(Roll<0.40?Tiles[0]:Roll<0.52?Tiles[1]:Roll<0.68?Tiles[2]:Roll<0.86?Tiles[3]:Tiles[4]):(Roll<0.14?Tiles[0]:Roll<0.24?Tiles[1]:Roll<0.36?Tiles[2]:Roll<0.70?Tiles[3]:Tiles[4]);
      const Index=Cells.length;
      Cells.push({Ch:IsLetter?Pick(Letters):Pick(Hanzi),Letter:IsLetter,Tile});
      ShapeA.push({C,R,I:Index});
      let R2=R;
      if(X<0.32)R2=R+((C%2===0)?1:-1);
      if(R2<0)R2=R+1;
      if(R2>=Rows)R2=R-1;
      ShapeB.push({C,R:R2,I:Index});
    }
  }
  return {Cells,ShapeA,ShapeB};
}

function MakeFish(Cols,Rows,Cell,X,Y,Speed){
  const Built=BuildFish(Cols,Rows,Math.random()<0.7?0:1);
  return {Cols,Rows,Cell,X,Y,BaseY:Y,Vx:Speed,BaseVx:Speed,Vy:0,Dir:Speed<0?-1:1,Phase:Math.random()*6.28,W:Cols*Cell,H:Rows*Cell,Cells:Built.Cells,ShapeA:Built.ShapeA,ShapeB:Built.ShapeB};
}

function SetupFish(){
  const Rect=Hero.getBoundingClientRect();
  FishW=Rect.width;
  FishH=Rect.height;
  FishDpr=window.devicePixelRatio||1;
  FishCanvas.width=Math.round(FishW*FishDpr);
  FishCanvas.height=Math.round(FishH*FishDpr);
  FishCtx.setTransform(FishDpr,0,0,FishDpr,0,0);
  const Narrow=FishW<680;
  const Scale=Narrow?0.8:1;
  const Band=Narrow?200:Math.min(360,Math.max(280,FishH*0.38));
  const XFactor=FishW/1008;
  const Specs=[
    [17,7,20,90,0.08*Band,0.44],
    [15,6,18,560,0.45*Band,-0.34],
    [13,5,18,900,0.14*Band,0.30],
    [11,5,17,300,0.56*Band,-0.26],
    [12,5,16,760,0.62*Band,0.24],
    [9,4,15,470,0.22*Band,0.20],
    [9,4,15,1050,0.42*Band,-0.18],
    [8,4,14,20,0.64*Band,0.22],
    [10,4,16,640,0.34*Band,-0.28],
    [7,4,13,880,0.78*Band,0.20]
  ];
  Fishes=Specs.map(S=>MakeFish(S[0],S[1],Math.round(S[2]*Scale),S[3]*XFactor,S[4],S[5]));
}

function DrawFish(F,Shape){
  for(let N=0;N<Shape.length;N++){
    const S=Shape[N];
    const Cell=F.Cells[S.I];
    const Col=F.Dir===1?S.C:(F.Cols-1-S.C);
    const Px=F.X+Col*F.Cell;
    const Py=F.Y+S.R*F.Cell;
    if(Cell.Tile.Bg){
      FishCtx.fillStyle=Cell.Tile.Bg;
      FishCtx.fillRect(Px+1,Py+1,F.Cell-2,F.Cell-2);
    }
    FishCtx.fillStyle=Cell.Tile.Fg;
    if(Cell.Letter){
      FishCtx.font='700 '+Math.round(F.Cell*0.62)+'px Consolas,"Courier New",monospace';
    }else{
      FishCtx.font='700 '+Math.round(F.Cell*0.6)+'px "Songti SC","SimSun",serif';
    }
    FishCtx.textAlign='center';
    FishCtx.textBaseline='middle';
    FishCtx.fillText(Cell.Ch,Px+F.Cell/2,Py+F.Cell/2+1);
  }
}

function FishLoop(Now){
  FishCtx.clearRect(0,0,FishW,FishH);
  for(let I=0;I<Fishes.length;I++){
    const F=Fishes[I];
    F.X+=F.Vx;
    F.Vx+=(F.BaseVx-F.Vx)*0.018;
    F.Y+=F.Vy;
    F.Vy*=0.93;
    const TargetY=F.BaseY+Math.sin(Now*0.0012+F.Phase)*14;
    F.Y+=(TargetY-F.Y)*0.02;
    if(F.X>FishW+40)F.X=-F.W-40;
    if(F.X<-F.W-40)F.X=FishW+40;
    const Shape=(Math.floor(Now/230+F.Phase)%2===0)?F.ShapeA:F.ShapeB;
    DrawFish(F,Shape);
  }
  for(let I=Ripples.length-1;I>=0;I--){
    const R=Ripples[I];
    R.R+=2.4;
    R.A*=0.955;
    if(R.A<0.02){Ripples.splice(I,1);continue;}
    FishCtx.beginPath();
    FishCtx.arc(R.X,R.Y,R.R,0,Math.PI*2);
    FishCtx.strokeStyle='rgba(166,61,43,'+R.A.toFixed(3)+')';
    FishCtx.lineWidth=1.2;
    FishCtx.stroke();
  }
  window.requestAnimationFrame(FishLoop);
}

FishCanvas.addEventListener('pointerdown',E=>{
  const Rect=FishCanvas.getBoundingClientRect();
  const Px=E.clientX-Rect.left;
  const Py=E.clientY-Rect.top;
  Ripples.push({X:Px,Y:Py,R:4,A:0.55});
  for(let I=0;I<Fishes.length;I++){
    const F=Fishes[I];
    const Cx=F.X+F.W/2;
    const Cy=F.Y+F.H/2;
    const Dx=Cx-Px;
    const Dy=Cy-Py;
    const Dist=Math.sqrt(Dx*Dx+Dy*Dy)||1;
    if(Dist<340){
      const Power=(1-Dist/340)*7;
      F.Vx+=(Dx/Dist)*Power*1.6;
      F.Vy+=(Dy/Dist)*Power*0.7;
    }
  }
});

let Logs=[];
function AddLog(Chapter,Text){
  const Now=new Date();
  const Time=String(Now.getHours()).padStart(2,'0')+':'+String(Now.getMinutes()).padStart(2,'0');
  Logs.push({Chapter,Text,Time});
  RenderLogs();
}
function RenderLogs(){
  ById('LedgerCount').textContent=Logs.length;
  ById('Logs').innerHTML=Logs.length?Logs.map(X=>'<div class="LogItem"><span class="LogMeta">'+Esc(X.Chapter)+' · '+Esc(X.Time)+'</span>'+Esc(X.Text)+'</div>').join(''):'<div class="Note">每一次选择，都会留下不同的回声。</div>';
  ById('Summary').innerHTML=Logs.length?Logs.map(X=>'<div class="SummaryItem"><span class="SummaryTime">'+Esc(X.Time)+'</span><span>'+Esc(X.Text)+'</span></div>').join(''):'<div class="Note">你的选择会留在回声账本里。</div>';
}

const Phrases=[
  {Html:'他认真<span class="Blank"></span>听着',Answer:'地',Why:'“认真地听着”中，“地”连接状语和动作。'},
  {Html:'她跑<span class="Blank"></span>很快',Answer:'得',Why:'“跑得很快”中，“得”连接动作和补充说明。'},
  {Html:'窗外<span class="Blank"></span>风景',Answer:'的',Why:'“窗外的风景”中，“的”连接修饰语和名词。'}
];
let PhraseIndex=0;
function SetPhrase(){
  PhraseIndex=Math.floor(Math.random()*Phrases.length);
  ById('QuizPhrase').innerHTML=Phrases[PhraseIndex].Html;
}
ById('QuizChoices').addEventListener('click',E=>{
  const Btn=E.target.closest('button[data-v]');
  if(!Btn)return;
  Doc.querySelectorAll('#QuizChoices .Choice').forEach(X=>X.classList.remove('Selected'));
  Btn.classList.add('Selected');
  const P=Phrases[PhraseIndex];
  const Ok=Btn.dataset.v===P.Answer;
  ById('QuizFeedback').textContent=Ok?'选择正确。你停下来辨认了它。':P.Why;
  ById('QuizFeedback').style.color=Ok?'#a63d2b':'#1d1b17';
  ById('NextChoice').disabled=false;
  AddLog('03 / 选择',Ok?'主动辨认并选择了正确的字。':'选择了一个字，并看见了字形之间的差异。');
});
ById('NextChoice').onclick=()=>GoTo('#suggest');

const Suffixes=['天气很好','有点想你','不想说话','还是老样子','突然下雨了'];
let SelectedSuggestion='';
ById('TypeInput').addEventListener('input',()=>{
  const Val=ById('TypeInput').value.trim();
  const Row=ById('Suggestions');
  Row.innerHTML='';
  SelectedSuggestion='';
  ById('NextSuggest').disabled=true;
  if(Val.length>=2){
    Suffixes.forEach(S=>{
      const Btn=Doc.createElement('button');
      Btn.className='SuggestChip';
      Btn.textContent=Val+S;
      Btn.onclick=()=>{
        SelectedSuggestion=Val+S;
        Doc.querySelectorAll('#Suggestions .SuggestChip').forEach(X=>X.classList.remove('Active'));
        Btn.classList.add('Active');
        ById('TypeFeedback').textContent='你接受了候选：「'+Val+S+'」';
        ById('NextSuggest').disabled=false;
      };
      Row.appendChild(Btn);
    });
    ById('TypeFeedback').textContent='系统根据常见表达，给出了这些候选。';
    ById('NextSuggest').disabled=false;
  }else{
    Row.innerHTML='<span class="Note">继续输入，候选词会出现。</span>';
    ById('TypeFeedback').textContent='';
  }
});
ById('NextSuggest').onclick=()=>{
  AddLog('04 / 候选',SelectedSuggestion?'接受了一句候选推荐：「'+SelectedSuggestion+'」。':'看见候选推荐，但没有选择其中的词。');
  GoTo('#write');
};

const Words=[
  {Word:'犹豫',Py:'yóu yù'},
  {Word:'辩解',Py:'biàn jiě'},
  {Word:'惆怅',Py:'chóu chàng'},
  {Word:'忐忑',Py:'tǎn tè'},
  {Word:'尴尬',Py:'gān gà'},
  {Word:'徘徊',Py:'pái huái'}
];
let TimerId=null,WordIndex=0,WriteAnswered=false,TimerStarted=false;
const Pad=ById('Pad');
const PadCtx=Pad.getContext('2d');
let Drawing=false;

function SizePad(){
  const Rect=Pad.getBoundingClientRect();
  const Dpr=window.devicePixelRatio||1;
  Pad.width=Math.round(Rect.width*Dpr);
  Pad.height=Math.round(Rect.height*Dpr);
  PadCtx.setTransform(Dpr,0,0,Dpr,0,0);
  DrawGrid();
}
function DrawGrid(){
  const Rect=Pad.getBoundingClientRect();
  const W=Rect.width,H=Rect.height;
  PadCtx.clearRect(0,0,W,H);
  PadCtx.save();
  PadCtx.strokeStyle='rgba(166,61,43,0.34)';
  PadCtx.lineWidth=1;
  PadCtx.setLineDash([6,6]);
  const M=16;
  PadCtx.strokeRect(M,M,W-M*2,H-M*2);
  PadCtx.beginPath();
  PadCtx.moveTo(W/2,M);PadCtx.lineTo(W/2,H-M);
  PadCtx.moveTo(M,H/2);PadCtx.lineTo(W-M,H/2);
  PadCtx.moveTo(M,M);PadCtx.lineTo(W-M,H-M);
  PadCtx.moveTo(W-M,M);PadCtx.lineTo(M,H-M);
  PadCtx.stroke();
  PadCtx.restore();
  PadCtx.lineWidth=5;
  PadCtx.lineCap='round';
  PadCtx.lineJoin='round';
  PadCtx.strokeStyle='#23201a';
}
function StartWritingTimer(){
  clearInterval(TimerId);
  WordIndex=Math.floor(Math.random()*Words.length);
  WriteAnswered=false;
  const W=Words[WordIndex];
  ById('Timer').textContent='05.0';
  ById('Pinyin').textContent=W.Py;
  ById('Answer').textContent=W.Word;
  ById('Answer').classList.remove('Show');
  ById('Judge').classList.remove('Show');
  ById('WriteEcho').textContent='倒计时开始。先写下你记得的样子。';
  ById('NextWrite').disabled=true;
  DrawGrid();
  const Start=Date.now();
  TimerId=setInterval(()=>{
    const Left=Math.max(0,5-(Date.now()-Start)/1000);
    ById('Timer').textContent=Left.toFixed(1).padStart(4,'0');
    if(Left<=0){
      clearInterval(TimerId);
      ById('Answer').classList.add('Show');
      ById('Judge').classList.add('Show');
      ById('WriteEcho').textContent='正确写法已经出现。你觉得自己写对了吗？';
    }
  },60);
}
function JudgeWriting(Ok){
  if(WriteAnswered)return;
  WriteAnswered=true;
  const W=Words[WordIndex].Word;
  if(Ok){
    ById('WriteEcho').textContent=['这一次，你把它留在了自己的笔下。','你认出了它，也亲手写下了它。','这一笔没有交给候选框。'][Math.floor(Math.random()*3)];
    AddLog('05 / 手写','你判断自己写对了「'+W+'」，保留了这次手写。');
  }else{
    ById('WriteEcho').textContent=['你认得它，却没能顺利把它写出来。','字还在记忆里，只是落笔时迟疑了。','这一次，你需要借助正确字形找回它。'][Math.floor(Math.random()*3)];
    AddLog('05 / 手写','你判断自己没有写对「'+W+'」，查看了正确写法。');
  }
  ById('NextWrite').disabled=false;
}
ById('YesWrite').onclick=()=>JudgeWriting(true);
ById('NoWrite').onclick=()=>JudgeWriting(false);
ById('ClearPad').onclick=()=>DrawGrid();
ById('NewWord').onclick=()=>{TimerStarted=true;StartWritingTimer();};
ById('NextWrite').onclick=()=>GoTo('#words');

function PadPoint(E){
  const Rect=Pad.getBoundingClientRect();
  return {X:E.clientX-Rect.left,Y:E.clientY-Rect.top};
}
Pad.addEventListener('pointerdown',E=>{
  E.preventDefault();
  Drawing=true;
  try{Pad.setPointerCapture(E.pointerId);}catch(Err){}
  const P=PadPoint(E);
  PadCtx.beginPath();
  PadCtx.moveTo(P.X,P.Y);
});
Pad.addEventListener('pointermove',E=>{
  if(!Drawing)return;
  E.preventDefault();
  const P=PadPoint(E);
  PadCtx.lineTo(P.X,P.Y);
  PadCtx.stroke();
});
['pointerup','pointercancel','lostpointercapture'].forEach(T=>Pad.addEventListener(T,()=>{Drawing=false;}));

if('IntersectionObserver' in window){
  const Observer=new IntersectionObserver(Entries=>{
    Entries.forEach(Entry=>{
      if(Entry.isIntersecting&&!TimerStarted){
        TimerStarted=true;
        StartWritingTimer();
      }
    });
  },{threshold:0.3});
  Observer.observe(ById('write'));
}

const WordItems=Array.from(Doc.querySelectorAll('.Word'));
function ResetWords(){
  WordItems.forEach(Item=>{
    Item.textContent=Item.dataset.word;
    Item.classList.remove('Gone','Back');
    Item.dataset.state='word';
  });
  const Silent=WordItems.find(Item=>Item.dataset.word==='沉默');
  if(Silent){
    Silent.textContent=Silent.dataset.py;
    Silent.classList.add('Gone');
    Silent.dataset.state='gone';
  }
  ById('WordEcho').textContent='词语的去留，也是一种选择。';
}
ById('DeleteWord').onclick=()=>{
  const Alive=WordItems.filter(Item=>Item.dataset.state==='word');
  if(!Alive.length){
    ById('WordEcho').textContent='这里已经没有可以删去的词了。';
    return;
  }
  const Target=Pick(Alive);
  const W=Target.dataset.word;
  Target.textContent=Target.dataset.py;
  Target.classList.remove('Back');
  Target.classList.add('Gone');
  Target.dataset.state='gone';
  ById('WordEcho').textContent='你删去了「'+W+'」，它只剩下一串拼音。';
  AddLog('06 / 去留','删除了一个词：「'+W+'」。');
};
ById('SaveWord').onclick=()=>{
  const Lost=WordItems.filter(Item=>Item.dataset.state==='gone');
  if(!Lost.length){
    ById('WordEcho').textContent='没有被删去的词，等你去救。';
    return;
  }
  const Target=Pick(Lost);
  const W=Target.dataset.word;
  Target.textContent=W;
  Target.classList.remove('Gone');
  Target.classList.add('Back');
  Target.dataset.state='word';
  setTimeout(()=>Target.classList.remove('Back'),900);
  ById('WordEcho').textContent='你把「'+W+'」救了回来。它不必是高频词，也值得被表达。';
  AddLog('06 / 去留','救回了一个词：「'+W+'」。');
};

ById('LedgerBtn').onclick=()=>ById('LedgerModal').classList.add('Show');
ById('CloseLedger').onclick=()=>ById('LedgerModal').classList.remove('Show');
ById('LedgerModal').addEventListener('click',E=>{
  if(E.target===ById('LedgerModal'))ById('LedgerModal').classList.remove('Show');
});
Doc.addEventListener('keydown',E=>{
  if(E.key==='Escape')ById('LedgerModal').classList.remove('Show');
});

ById('Restart').onclick=()=>{
  Logs=[];
  RenderLogs();
  Doc.querySelectorAll('#QuizChoices .Choice').forEach(X=>X.classList.remove('Selected'));
  ById('QuizFeedback').textContent='选一个你认为准确的字。';
  ById('QuizFeedback').style.color='#a63d2b';
  ById('NextChoice').disabled=true;
  SetPhrase();
  ById('TypeInput').value='';
  ById('Suggestions').innerHTML='<span class="Note">输入后，候选词会出现在这里。</span>';
  ById('TypeFeedback').textContent='';
  ById('NextSuggest').disabled=true;
  SelectedSuggestion='';
  ResetWords();
  TimerStarted=true;
  StartWritingTimer();
  GoTo('#write');
};
ById('Finish').onclick=()=>GoTo('#cover');

let ResizeTimer=null;
window.addEventListener('resize',()=>{
  clearTimeout(ResizeTimer);
  ResizeTimer=setTimeout(()=>{SetupFish();SizePad();},200);
});

SetPhrase();
RenderLogs();
ResetWords();
SetupFish();
window.requestAnimationFrame(FishLoop);
SizePad();
})();
