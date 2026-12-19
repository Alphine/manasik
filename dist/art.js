export const art=i=>'<span aria-hidden="true" class="art art'+i+'"></span>'
export function shortcuts(b,ic,list,large=false){
 const labels=['Tawaf','Sa’i','Lontar jumrah','Hari Nahr']
 const captions=['7 putaran','7 lintasan','10–13 Dzulhijjah','Urutan amalan']
 return '<div class="shortcuts '+(large?'gallery':'')+'">'+list(labels,(t,i)=>b('sim:'+i,art(i)+'<span class="front3d">3D</span><span class="cardname">'+t+'<small>'+captions[i]+'</small></span><span class="launch">'+ic('play')+'</span>','shortcut'))+'</div>'
}
export function heading(i,title,sub){return '<div class="pagehead">'+art(i)+'<div><h2>'+title+'</h2><p>'+sub+'</p></div></div>'}
