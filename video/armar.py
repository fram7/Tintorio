#!/usr/bin/env python3
"""Escribe index.html y compositions/ a partir de esta lista. python3 armar.py"""
import json
TOMAS=[('gancho',5),('armado',8),('camino',12),('variedades',9.6),('procesos',16),('niveles',6.6),('valle',3.8),('cauca',4.6),('huila',4),('sierra',4.4),('casa',5.2),('final',8)]
# La canción dura lo que da el empalme: el cierre se ajusta a ella.
import os
if os.path.exists('assets/musica.txt'): TOMAS[-1]=('final',round(float(open('assets/musica.txt').read())-sum(d for _,d in TOMAS[:-1]),2))
ini={}; t=0
for n,d in TOMAS: ini[n]=round(t,3); t+=d
TOTAL=round(t,3); DUR=dict(TOMAS)
FUENTE="@font-face{font-family:'Bricolage';src:url('assets/fonts/bricolage.woff2') format('woff2');font-weight:200 800}"
ESTILO=FUENTE+"""
#root{position:absolute;inset:0;font-family:'Bricolage';color:#33241a}
.sitio{position:absolute;left:124px;right:194px;display:flex}
.panel{background:#fbf1d9;border:6px solid #33241a;border-radius:28px;box-shadow:0 12px 0 rgba(40,26,16,.45);padding:26px 40px 30px;font-weight:800;line-height:1.04;letter-spacing:-.02em}
.verde{background:#2f6f4f;color:#fff}.fino{font-weight:600;letter-spacing:-.01em}
.raya{height:16px;border-radius:0 0 20px 20px;background:linear-gradient(90deg,#f2b632 0 34%,#1d5f8a 34% 67%,#c8352b 67%)}"""
def escena(id,cuerpo,anim,dur,extra=''):
    open(f'compositions/{id}.html','w').write(f"""<template>
<style>{ESTILO}{extra}</style>
<div id="root" data-composition-id="{id}" data-width="1080" data-height="1920">
{cuerpo}
</div>
<script>
const tl = gsap.timeline({{ paused: true }});
{anim}
window.__timelines["{id}"] = tl;
</script>
</template>
""")
def letrero(id,txt,a,b,y,px,clase='',alinea='flex-start',dentro=''):
    return f'<div id="{id}" class="clip sitio" style="top:{y}px;justify-content:{alinea}" data-start="{a}" data-duration="{round(b-a,3)}"><div id="{id}-p" class="panel {clase}" style="font-size:{px}px">{dentro}<span>{txt}</span></div></div>\n'
def cae(id,a,rot=-3): return f'tl.fromTo("#{id}-p",{{scale:.7,rotation:{rot},opacity:0}},{{scale:1,rotation:0,opacity:1,duration:.32,ease:"back.out(1.7)"}},{a});\n'
def lado(id,a): return f'tl.fromTo("#{id}-p",{{x:-1000}},{{x:0,duration:.38,ease:"power4.out"}},{a});\n'
# 1. Gancho: el primer cuadro ya se lee.
escena('t-gancho',
 '<div id="g1" class="clip sitio" style="top:292px" data-start="0" data-duration="5"><div id="g1-p" class="panel" style="font-size:70px;display:flex;align-items:center;gap:18px;padding:16px 26px 20px 12px"><img id="g1-abuelo" src="assets/abuelo.svg" alt="" style="width:210px;height:210px;flex:none"><span>Tu abuelo te dejó una finca cafetera.</span></div></div>\n'
 +letrero('g2','Hazla crecer.',2.2,5,575,100,'verde','flex-end'), cae('g2',2.2,3)+'tl.fromTo("#g1-abuelo",{rotation:-4},{rotation:4,duration:.5,ease:"sine.inOut",yoyo:true,repeat:7,transformOrigin:"50% 90%"},0);',5)
# 2. Armado
A=[('Siembra.',.15,2.6),('Conecta.',2.65,5.1),('Y mira cómo se mueve.',5.15,8)]
escena('t-armado',''.join(letrero(f'a{i}',x,a,b,300,124 if i<2 else 92) for i,(x,a,b) in enumerate(A)),''.join(cae(f'a{i}',a,-3 if i%2 else 3) for i,(x,a,b) in enumerate(A)),8)
# 3. De la mata al costal
C=[('Se recoge',.0,1.85),('Se despulpa',1.9,3.75),('Se fermenta',3.8,5.65),('Se lava',5.7,7.55),('Se seca',7.6,9.55),('Y sale en burro',9.6,12)]
escena('t-camino',''.join(letrero(f'c{i}',x,a,b,300,112) for i,(x,a,b) in enumerate(C)),''.join(lado(f'c{i}',a) for i,(x,a,b) in enumerate(C)),12)
# Variedades y procesos: nombre grande y lo que cambia
def serie(id,L,cada,colores):
    q=lambda i:round(i*cada+.1,3); fin=lambda i:round((i+1)*cada-.03,3)
    escena(id,''.join(letrero(f'{id}{i}',x,q(i),fin(i),296,118 if len(x)<10 else 98)+letrero(f'{id}{i}d',y,round(q(i)+.3,3),fin(i),484,42,f'fino k{i}') for i,(x,y) in enumerate(L)),''.join(cae(f'{id}{i}',q(i),-3 if i%2 else 3)+lado(f'{id}{i}d',round(q(i)+.3,3)) for i in range(len(L))),round(cada*len(L),3),''.join(f'.k{i}{{background:{c};color:{t}}}' for i,(c,t) in enumerate(colores)))
V=[('Castillo','Resiste la roya'),('Caturra','Paga más, pero hay que cuidarla'),('SL28','Da menos y paga más del doble'),('Geisha','La más fina: paga cuatro veces')]
serie('t-variedades',V,2.4,[('#b3261e','#fff'),('#f2b632','#33241a'),('#7a2f90','#fff'),('#c93a86','#fff')])
P=[('Lavado','Sin miel: taza limpia'),('Honey','Se seca con su miel: más dulce'),('Natural','Se seca entero: sabe a fruta'),('Cofermentado','Fermenta con fruta de verdad'),('Tostado','Y directo a la taza')]
serie('t-procesos',P,3.2,[('#1d5f8a','#fff'),('#f2b632','#33241a'),('#b3261e','#fff'),('#e07b1a','#fff'),('#5b3a22','#fff')])
# 4. Niveles
N=[('Nivel 1',.2,2.25,''),('Nivel 2',2.3,4.45,'azul'),('Nivel 3',4.5,6.6,'verde')]
escena('t-niveles',letrero('n0','Mejora tus máquinas',0,6.6,296,64)+''.join(letrero(f'n{i+1}',x,a,b,412,80,k,'flex-end') for i,(x,a,b,k) in enumerate(N)),lado('n0',0)+''.join(cae(f'n{i+1}',a,4) for i,(x,a,b,k) in enumerate(N)),6.6,'.azul{background:#1d5f8a;color:#fff}')
# 5. Las cuatro fincas
for id,nom,dice in [('valle','Valle del Cauca','Empieza a la orilla de la quebrada'),('cauca','Cauca','El café cruza el cañón en garrucha'),('huila','Huila','Cafés finos junto al Magdalena'),('sierra','Sierra Nevada','Del mar a la montaña')]:
    d=DUR[id]; escena(f't-{id}',letrero(f'{id}1',nom,.12,d,296,88)+letrero(f'{id}2',dice,.4,d,456,42,'verde fino'),lado(f'{id}1',.12)+lado(f'{id}2',.4),d)
# 6. La casa
escena('t-casa',letrero('k1','Arregla la casa.',.15,5.2,296,88)+letrero('k2','Y consiente al gato.',2.3,5.2,456,66,'verde','flex-end'),cae('k1',.15)+cae('k2',2.3,3),5.2)
# 7. Cierre
escena('t-final',letrero('f1','¿Hasta dónde llega la tuya?',.3,3.2,300,92)+
 """<div id="f2" class="clip" data-start="3.4" data-duration="FALTA" style="position:absolute;inset:0"><div id="f2-p" class="panel" style="position:absolute;left:160px;right:194px;top:430px;padding:0;overflow:hidden;text-align:center"><div style="padding:46px 30px 40px"><div id="f2-t" style="font-size:158px;letter-spacing:-.045em;line-height:1">Tintorio</div><div id="f2-s" class="fino" style="font-size:46px;margin-top:18px;line-height:1.12">Arma tu finca cafetera.<br>Gratis, en el celular<br>o en el computador.</div></div><div id="f2-r" class="raya" style="border-radius:0"></div></div>
<div id="f2-b" class="panel" style="position:absolute;left:160px;right:194px;top:905px;background:#f2b632;text-align:center;font-size:66px;padding:26px 10px 34px">tintorio.pages.dev</div>
</div>\n""".replace('FALTA',str(round(DUR['final']-3.4,2))),
 cae('f1',.3)+"""tl.fromTo("#f2-p",{scale:.6,opacity:0,rotation:-3},{scale:1,opacity:1,rotation:0,duration:.45,ease:"back.out(1.6)"},3.45);
tl.fromTo("#f2-r",{scaleX:0,transformOrigin:"0% 50%"},{scaleX:1,duration:.5,ease:"power3.out"},3.8);
tl.fromTo("#f2-b",{y:260,opacity:0},{y:0,opacity:1,duration:.4,ease:"back.out(1.5)"},4.1);
""",DUR['final'])
# Franjas de la bandera del título, al pasar de una finca a otra
CORTES=[ini['variedades'],ini['procesos'],ini['niveles'],ini['valle'],ini['cauca'],ini['huila'],ini['sierra'],ini['casa']]
cuerpo=anim=''
for i,c in enumerate(CORTES):
    c0=round(c-.4,3); cuerpo+=f'<div id="w{i}" class="clip" data-start="{c0}" data-duration="0.95" style="position:absolute;inset:0;overflow:hidden" data-layout-allow-overflow>'+''.join(f'<div id="w{i}-{j}" class="franja" style="background:{k}"></div>' for j,k in enumerate(['#f2b632','#1d5f8a','#c8352b']))+'</div>\n'
    for j in range(3): anim+=f'tl.fromTo("#w{i}-{j}",{{x:-2300,skewX:-12}},{{x:2300,skewX:-12,duration:.7,ease:"power1.inOut"}},{round(c-.3+(j-1)*.07,3)});\n'
escena('t-franjas',cuerpo,anim,TOTAL,'.franja{position:absolute;left:-460px;top:-20px;width:2000px;height:1960px}')
# Raíz
v=''.join(f'<video id="v-{n}" class="clip" src="assets/tomas/{n}.mp4" muted playsinline data-start="{ini[n]}" data-duration="{d}" data-track-index="0" style="position:absolute;left:0;top:0;width:1080px;height:1920px;object-fit:cover;z-index:1"></video>\n' if n!='casa' else f'<div id="caja-casa" style="position:absolute;inset:0;z-index:1;overflow:hidden" data-layout-allow-overflow><video id="v-casa" class="clip" src="assets/tomas/casa.mp4" muted playsinline data-start="{ini[n]}" data-duration="{d}" data-track-index="0" style="position:absolute;left:0;top:0;width:1080px;height:1920px;object-fit:cover"></video></div>\n' for n,d in TOMAS)
h=''.join(f'<div id="t-{n}" data-composition-id="t-{n}" data-composition-src="compositions/t-{n}.html" data-start="{ini[n]}" data-duration="{d}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:5"></div>\n' for n,d in TOMAS)
h+=f'<div id="t-franjas" data-composition-id="t-franjas" data-composition-src="compositions/t-franjas.html" data-start="0" data-duration="{TOTAL}" data-track-index="2" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:9"></div>\n'
S=[]
def suena(f,t,vol,d=None): S.append((f,round(t,3),vol,d))
suena('pop',ini['gancho']+2.22,.8)
for k in range(1,29): suena('click-soft' if k%3 else 'click',ini['armado']+.3+6/31*k,.35 if k%2 else .5)
for x,a,b in A: suena('pop',ini['armado']+a,.6)
for x,a,b in C: suena('whoosh-short',ini['camino']+a-.05 if a else ini['camino'],.32); 
for k in range(1,4): suena('pop',ini['variedades']+2.4*k+.1,.55)
for k in range(1,5): suena('whoosh-short',ini['procesos']+3.2*k-.05,.4)
for x,a,b,k in N[1:]: suena('sparkle',ini['niveles']+a,.5)
for i,c in enumerate(CORTES): suena('whoosh' if i%2 else 'whoosh-short',c-.2,.6)
suena('pop',ini['casa']+.15,.6); suena('pop',ini['casa']+2.3,.7); suena('pop',ini['final']+.3,.6)
fin=ini['final']+3.5; suena('riser',fin-10.03,.28,10.03); suena('impact-bass-2',fin-.25,.7); suena('pop',ini['final']+4.1,.8)
DS={'pop':.72,'click-soft':.37,'click':.37,'whoosh-short':.57,'whoosh':.57,'sparkle':1.8,'impact-bass-2':2.59}
au=''.join(f'<audio id="s{i}" src="assets/sonidos/{f}.mp3" data-start="{t}" data-duration="{d or DS[f]}" data-volume="{vol}" data-track-index="{10+i%6}"></audio>\n' for i,(f,t,vol,d) in enumerate(S))
if os.path.exists('assets/musica.mp3'): au+=f'<audio id="musica" src="assets/musica.mp3" data-start="0" data-duration="{TOTAL}" data-volume="0.6" data-fade-out="1.2" data-track-index="20"></audio>\n'
open('index.html','w').write(f"""<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>Tintorio: teaser</title>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>html,body{{margin:0;background:#2f6f4f}}#root{{position:relative;width:1080px;height:1920px;overflow:hidden;background:#2f6f4f}}</style></head>
<body><div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920" data-fps="30">
{v}{h}{au}</div>
<script>
window.__timelines = window.__timelines || {{}};
const tl = gsap.timeline({{ paused: true }});
tl.fromTo("#caja-casa", {{ scale: 1, transformOrigin: "58% 38%" }}, {{ scale: 1.22, duration: .7, ease: "power2.inOut" }}, {round(ini['casa']+1.7,3)});
window.__timelines["main"] = tl;
</script></body></html>
""")
print(TOTAL,ini)
