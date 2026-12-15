import fs from 'node:fs'
let seed=348
const r=()=>((seed=seed*16807%2147483647)/2147483647)
const n=Math.round
let v=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 480" fill="none">
<title>Radio telescopes in the desert at sunset</title>
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#402764"/><stop offset=".38" stop-color="#b34a71"/><stop offset=".69" stop-color="#ff864d"/><stop offset="1" stop-color="#ffc96a"/></linearGradient>
<linearGradient id="veil"><stop offset=".21" stop-color="#201831"/><stop offset=".48" stop-color="#201831" stop-opacity="0"/></linearGradient>
<pattern id="dots" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#300e3b" opacity=".23"/></pattern>
<clipPath id="sun"><circle cx="968" cy="225" r="158"/></clipPath>
<style>@media(prefers-reduced-motion:no-preference){.ping{animation:ping 2s ease-out 2;transform-origin:0px -150px}@keyframes ping{0%{opacity:0;transform:scale(.3)}42%{opacity:1}100%{opacity:0;transform:scale(1.25)}}.meteor{animation:move 3s ease-out forwards}@keyframes move{0%{transform:translate(150px,-90px);opacity:0}30%{opacity:1}100%{transform:translate(-75px,45px);opacity:0}}.lights{animation:blink 1.4s 3}@keyframes blink{50%{opacity:.25}}}</style></defs>\n`
const add=t=>v+=t+'\n', ink='#201831',black='#160f28',wine='#44203e', peach='#ff9963',gold='#ffe998',cream='#fff3ce',pink='#ff6583'
const path=(d,f='none',s='none',w=1)=>add(`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`)
const rect=(x,y,w,h,f)=>add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`)
const circle=(x,y,r,f)=>add(`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`)
const line=(x,y,a,b,s=black,w=1)=>path('M'+x+' '+y+'L'+a+' '+b,'none',s,w)
rect(0,0,1440,480,'url(#sky)')
for(let i=0;i<264;i++){
 const x=n(r()*950)+490,y=n(r()*165),z=r()*1.3
 circle(x,y,z.toFixed(1),cream)
 if(i%18===0){line(x-4,y,x+4,y,gold);line(x,y-5,x,y+5,gold)}
}
add('<g class="meteor">');line(740,93,829,40,cream,1.6);circle(740,93,2.3,cream);add('</g>')
add('<g clip-path="url(#sun)">');rect(800,65,340,161,'#fff1a4')
for(let j=0;j<14;j++)rect(800,226+j*12,340,Math.max(2,11-j),'#ffe589')
add('</g>')
for(let i=0;i<46;i++){
 const y=146+n(r()*156),x=480+n(r()*966)
 path(`M${x} ${y}l${n(r()*151)+18} -2l-51 4Z`,i%3===0?'#ffae73':'#ffcd89')
}
path('M280 331L620 238 654 223 681 229 699 193 760 193 782 240 804 252 835 296 942 312 997 288 1032 285 1110 244 1150 225 1194 234 1270 194 1323 165 1334 104 1387 104 1395 125 1440 130V480H280Z','#a53b58')
path('M579 305L690 234 699 193 745 193 728 204 716 245 753 250 749 233 773 229 790 276 819 287 835 310Z','#de5a50')
path('M1218 246L1324 167 1334 104 1387 104 1356 119 1344 179 1312 177 1298 193 1321 198Z','#ed6550')
path('M344 355L612 309 674 291 739 314 840 325 931 350 1030 347 1174 269 1230 265 1285 215 1307 215 1335 248 1389 202 1440 195V480H344Z','#71284d')
path('M400 399L615 370 692 337 781 374 945 359 1040 377 1151 332 1265 341 1440 250V480H400Z',wine)
for(let j=0;j<80;j++){const x=n(540+r()*800), y=n(358+r()*28);rect(x,y,1+n(r()*6),1.5,r()<.5?gold:peach)}
path('M300 427L636 398 805 409 909 393 966 406 1092 371 1177 369 1290 330 1440 347V480H300Z',ink)
path('M725 480Q1105 423 955 405Q902 398 945 386Q915 397 967 403Q1157 424 821 480Z',peach)
path('M758 480Q1129 423 964 405Q1135 423 777 480Z',wine)
function dish(x,y,sc,angle){
 add(`<g transform="translate(${x} ${y}) scale(${sc})">`)
 path('M-62 176L-17 31H15L65 176H36L3 81 -32 176Z',black)
 path('M-63 176L-18 30H-12L-53 176Z',peach)
 for(let i=0;i<4;i++){const t=i*29+55,a=i*10+14;line(-a,t,a+9,t+29,black,5);line(a,t,-a-9,t+29,black,5)}
 rect(-71,164,144,14,black);rect(-30,30,62,22,black)
 add(`<g transform="rotate(${angle})">`)
 path('M-178 -58 Q0 152 178 -58Z',black,black,5)
 path('M-165 -47 Q-76 37 -5 42L-62 -39Z',wine)
 for(let i=-160;i<=160;i+=20)line(i,-54,0,43,ink,3)
 for(let i=0;i<4;i++)path(`M${-178+i*24} ${-58+i*22} Q0 ${155-i*21} ${178-i*24} ${-58+i*22}`,'none',black,3)
 path('M-178 -58C-178 -104 178 -104 178 -58C178 -8 -178 -8 -178 -58Z',ink,black,5)
 path('M-178 -58C-178 -104 178 -104 178 -58','none',peach,5)
 for(let j=-150;j<=150;j+=25)line(j,-57,0,-36,'#703554',1)
 for(const j of [-120,-24,24,120])line(j,-52,0,-149,black,4)
 path('M-178 -58C-178 -8 178 -8 178 -58','none','#be445c',4)
 path('M-14 -154H14L8 -132H-8Z',black)
 circle(0,-155,6,black);circle(0,-156,3,gold)
 if(sc>1){
  add('<g class="ping">')
  for(const a of [24,39,56])path(`M${-a} ${-158-a*.55}q${a} ${-a} ${2*a} 0`,'none',cream,3)
  add('</g>')
 }
 circle(0,32,22,black);circle(0,32,14,wine);circle(0,32,7,peach)
 add('</g></g>')
}
dish(620,344,.32,-31);dish(828,323,.49,-28);dish(1152,219,1.05,-33)
path('M909 480L1086 391 1213 360 1395 304 1440 311V480Z',black)
for(const [x,y,h] of [[1329,324,140],[1370,320,92],[595,387,90]]){
 for(let i=-1;i<=1;i+=2)line(x+i*10,y,x,y-h,black,3)
 for(let i=0;i<9;i++){line(x-10+i,y-i*h/10,x+9-i,y-(i+1)*h/10,black,2);line(x+10-i,y-i*h/10,x-9+i,y-(i+1)*h/10,black,2)}
 add('<g class="lights">');circle(x,y-h,4,pink);circle(x,y-h,2,cream);add('</g>')
}
for(let i=0;i<110;i++){let x=n(r()*510)+960,y=n(r()*50)+449;path(`M${x} ${y}l-16 -20 14 9 2 -24 3 24 15 -11 -13 21Z`,black)}
rect(0,0,1440,480,'url(#dots)');rect(0,0,1440,480,'url(#veil)')
fs.writeFileSync('docs/desert.svg',v+'</svg>')
const txt=(x,y,s,size,c,ff='Arial,sans-serif',extra='')=>add(`<text x="${x}" y="${y}" font-family="${ff}" font-size="${size}" font-weight="bold" fill="${c}" ${extra}>${s}</text>`)
txt(55,74,'03  /  REQUIREMENTS ANALYSIS',23,peach,'monospace','letter-spacing="2"')
txt(43,201,'Signal',139,cream,'Georgia,serif','font-style="italic" letter-spacing="-7"')
txt(47,325,'Desk',150,cream,'Arial,sans-serif','letter-spacing="-8"')
for(let i=0;i<25;i++){const h=n(10+r()*Math.sin(i/25*Math.PI)*75);rect(424+6*i,282-h/2,3,h,peach)}
rect(54,373,342,65,peach);txt(77,415,'Review meeting notes',24,ink);path('M348 405h28m-13 -13 13 13 -13 13','none',ink,4)
fs.writeFileSync('art/signal.svg',v+'</svg>')
