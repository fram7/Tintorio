#!/usr/bin/env python3
"""Escribe index.html y compositions/ a partir de esta lista. python3 armar.py"""
import json
# La música va a 100 pulsos por minuto: cada toma dura múltiplos de 0,6 s y los cortes caen con el golpe.
TOMAS=[('inicio',3.6),('lavado',19.2),('escala',4.8),('variedades',7.2),('procesos',12),('mejora',6),('tiendas',7.2),('despacho',7.2),('visita',3.6),('valle',1.8),('cauca',1.8),('huila',1.8),('sierra',1.8),('mapa1',1.2),('mapa2',1.2),('mapa3',1.8),('casa',4.2),('adentro',6),('mascotas',6),('final',8)]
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
escena('t-inicio',
 '<div id="g1" class="clip sitio" style="top:240px" data-start="0" data-duration="3.6"><div id="g1-p" class="panel" style="font-size:70px;display:flex;align-items:center;gap:18px;padding:16px 26px 20px 12px"><img id="g1-abuelo" src="assets/abuelo.svg" alt="" style="width:210px;height:210px;flex:none"><span>Tu abuelo te dejó una finca cafetera.</span></div></div>\n'
 +letrero('g2','Está vacía.',1.8,3.6,523,104,'verde','flex-end'), cae('g2',1.8,3)+'tl.fromTo("#g1-abuelo",{rotation:-4},{rotation:4,duration:.6,ease:"sine.inOut",yoyo:true,repeat:5,transformOrigin:"50% 90%"},0);',3.6)
# 2. El lavado, paso a paso
C=['Siembra','Recoge','Despulpa','Fermenta','Lava','Seca','Empaca','¡Vende!']; PASO=2.4
def paso(i,x):
    a=round(i*PASO+.05,3); b=round((i+1)*PASO-.03,3)
    return f'<div id="c{i}" class="clip sitio" style="top:275px;align-items:center;gap:22px" data-start="{a}" data-duration="{round(b-a,3)}"><div id="c{i}-n" class="num">{i+1}</div><div id="c{i}-p" class="panel{" verde" if i==7 else ""}" style="font-size:120px"><span>{x}</span></div></div>\n'
escena('t-lavado',''.join(paso(i,x) for i,x in enumerate(C))+letrero('c8','+100 monedas',7*PASO+1.2,19.17,1010,84,'plata','center'),
 ''.join(lado(f'c{i}',round(i*PASO+.05,3))+f'tl.fromTo("#c{i}-n",{{scale:0,rotation:-90}},{{scale:1,rotation:0,duration:.4,ease:"back.out(2)"}},{round(i*PASO+.12,3)});\n' for i in range(8))
 +f'tl.fromTo("#c8-p",{{y:160,scale:.6,opacity:0}},{{y:0,scale:1,opacity:1,duration:.4,ease:"back.out(1.8)"}},{7*PASO+1.2});\n',19.2,'.num{width:130px;height:130px;flex:none;border-radius:50%;background:#f2b632;border:6px solid #33241a;display:grid;place-items:center;font-size:80px;font-weight:800;line-height:1;box-shadow:0 10px 0 rgba(40,26,16,.45)}.plata{background:#f2b632}')
# 3. La finca crece
escena('t-escala',letrero('e1','¿Y después?',.05,1.77,270,112)+letrero('e2','Automatízalo todo.',1.8,4.8,270,100,'verde'),cae('e1',.05)+cae('e2',1.8,3),4.8)
# Variedades y procesos: nombre grande y lo que cambia
def serie(id,L,cada,colores):
    q=lambda i:round(i*cada+.1,3); fin=lambda i:round((i+1)*cada-.03,3)
    escena(id,''.join(letrero(f'{id}{i}',x,q(i),fin(i),296,118 if len(x)<10 else 98)+letrero(f'{id}{i}d',y,round(q(i)+.3,3),fin(i),484,50,f'fino k{i}') for i,(x,y) in enumerate(L)),''.join(cae(f'{id}{i}',q(i),-3 if i%2 else 3)+lado(f'{id}{i}d',round(q(i)+.3,3)) for i in range(len(L))),round(cada*len(L),3),''.join(f'.k{i}{{background:{c};color:{t}}}' for i,(c,t) in enumerate(colores)))
V=[('Castillo','Resiste la roya'),('Caturra','Paga más, pide cuidado'),('SL28','Paga más del doble'),('Geisha','La más fina')]
serie('t-variedades',V,1.8,[('#b3261e','#fff'),('#f2b632','#33241a'),('#7a2f90','#fff'),('#c93a86','#fff')])
P=[('Honey','Con su miel: más dulce'),('Natural','Se seca entero: sabe a fruta'),('Anaeróbico','Sin aire: el que más paga'),('Cofermentado','Con fruta de verdad'),('Tostado','Directo a la taza')]
serie('t-procesos',P,2.4,[('#f2b632','#33241a'),('#b3261e','#fff'),('#5b2f86','#fff'),('#b8560c','#fff'),('#5b3a22','#fff')])
# 4. Mejoras: la ficha de verdad
escena('t-mejora',letrero('m0','Mejora tus máquinas',.05,6,196,62,'verde'),lado('m0',.05),6)
# Las tres tiendas
S3=[('D1','Naranja y abono'),('Olímpica','Maracuyá y abono premium'),('Carulla','Lulo y fertilizante')]
escena('t-tiendas',letrero('ti','¿Qué te falta?',.05,7.2,250,50,'verde')+''.join(letrero(f'ti{i}',x,round(i*2.4+.1,3),round(i*2.4+2.37,3),352,104)+letrero(f'ti{i}d',y,round(i*2.4+.4,3),round(i*2.4+2.37,3),990,44,'fino k','center') for i,(x,y) in enumerate(S3)),lado('ti',.05)+''.join(cae(f'ti{i}',round(i*2.4+.1,3),-3 if i%2 else 3)+cae(f'ti{i}d',round(i*2.4+.4,3),0) for i in range(3)),7.2,'.k{background:#f2b632}')
# Los tres transportes y una visita: las marcas se ven en el dibujo, no se nombran
D3=['En Willys','En camión','¡Y en avión!']
escena('t-despacho',letrero('de','Despacha tu café',.05,7.2,250,50,'verde')+''.join(letrero(f'de{i}',x,round(i*2.4+.1,3),round(i*2.4+2.37,3),352,104) for i,x in enumerate(D3)),lado('de',.05)+''.join(cae(f'de{i}',round(i*2.4+.1,3),-3 if i%2 else 3) for i in range(3)),7.2)
escena('t-visita',letrero('vi1','¿Y esa moto?',.05,1.77,270,104)+letrero('vi2','Vino por un tinto.',1.8,3.6,270,92,'verde'),cae('vi1',.05)+cae('vi2',1.8,3),3.6)
# 5. Las cuatro fincas
for id,nom,dice in [('valle','Valle del Cauca','Aquí empieza todo'),('cauca','Cauca','Cruza en garrucha'),('huila','Huila','Tierra de cafés finos'),('sierra','Sierra Nevada','Del mar al monte')]:
    d=DUR[id]; escena(f't-{id}',letrero(f'{id}1',nom,.05,d,270,80 if len(nom)>13 else 96)+letrero(f'{id}2',dice,.3,d,440,50,'verde fino'),lado(f'{id}1',.05)+lado(f'{id}2',.3),d)
# El premio del final: mapas propios, uno por corte
escena('t-mapa1',letrero('ma1','¿Terminaste las cuatro?',0,1.2,270,84),cae('ma1',0),1.2)
escena('t-mapa2',letrero('ma2','¿Terminaste las cuatro?',0,1.2,270,84),'',1.2)
escena('t-mapa3',letrero('ma3','Crea tu propio mapa.',0,1.8,270,96,'verde'),cae('ma3',0,3),1.8)
# 6. La casa y los que la cuidan
escena('t-casa',letrero('k1','Decora tu casa.',.05,4.2,1085,84,'verde'),cae('k1',.05),4.2)
escena('t-adentro',letrero('ad1','Por dentro, toca todo.',.05,3.57,250,92,'verde')+letrero('ad2','¿Y aquí qué hay?',3.7,6,250,100),cae('ad1',.05)+cae('ad2',3.7,3),6)
escena('t-mascotas',letrero('q1','Ellos ya están listos.',3,6,250,92,'verde'),cae('q1',3),6)
# 7. Cierre
escena('t-final',letrero('f1','¿Y tú?',.05,2.37,330,190,'','center')+
 """<div id="f2" class="clip" data-start="2.4" data-duration="FALTA" style="position:absolute;inset:0"><div id="f2-p" class="panel" style="position:absolute;left:140px;right:214px;top:430px;padding:0;overflow:hidden;text-align:center"><div style="padding:46px 30px 40px"><div id="f2-t" style="font-size:158px;letter-spacing:-.045em;line-height:1">Tintorio</div><div id="f2-s" class="fino" style="font-size:46px;margin-top:18px;line-height:1.12">Arma tu finca cafetera.<br>Gratis, en el celular<br>o en el computador.</div></div><div id="f2-r" class="raya" style="border-radius:0"></div></div>
<div id="f2-b" class="panel" style="position:absolute;left:140px;right:214px;top:905px;background:#f2b632;text-align:center;font-size:66px;padding:26px 10px 34px">tintorio.pages.dev</div>
</div>\n""".replace('FALTA',str(round(DUR['final']-2.4,2))),
 cae('f1',.05)+"""tl.fromTo("#f2-p",{scale:.6,opacity:0,rotation:-3},{scale:1,opacity:1,rotation:0,duration:.45,ease:"back.out(1.6)"},2.42);
tl.fromTo("#f2-r",{scaleX:0,transformOrigin:"0% 50%"},{scaleX:1,duration:.5,ease:"power3.out"},2.8);
tl.fromTo("#f2-b",{y:260,opacity:0},{y:0,opacity:1,duration:.4,ease:"back.out(1.5)"},3.0);
""",DUR['final'])
# Franjas de la bandera del título, al pasar de una finca a otra
CORTES=[ini[k] for k in ('variedades','procesos','mejora','tiendas','despacho','valle','casa','mascotas')]
cuerpo=anim=''
for i,c in enumerate(CORTES):
    c0=round(c-.4,3); cuerpo+=f'<div id="w{i}" class="clip" data-start="{c0}" data-duration="0.95" style="position:absolute;inset:0;overflow:hidden" data-layout-allow-overflow>'+''.join(f'<div id="w{i}-{j}" class="franja" style="background:{k}"></div>' for j,k in enumerate(['#f2b632','#1d5f8a','#c8352b']))+'</div>\n'
    for j in range(3): anim+=f'tl.fromTo("#w{i}-{j}",{{x:-2300,skewX:-12}},{{x:2300,skewX:-12,duration:.7,ease:"power1.inOut"}},{round(c-.3+(j-1)*.07,3)});\n'
escena('t-franjas',cuerpo,anim,TOTAL,'.franja{position:absolute;left:-460px;top:-20px;width:2000px;height:1960px}')
# Raíz
v=''.join(f'<video id="v-{n}" class="clip" src="assets/tomas/{n}.mp4" muted playsinline data-start="{ini[n]}" data-duration="{d}" data-track-index="0" style="position:absolute;left:0;top:0;width:1080px;height:1920px;object-fit:cover;z-index:1"></video>\n' for n,d in TOMAS)
h=''.join(f'<div id="t-{n}" data-composition-id="t-{n}" data-composition-src="compositions/t-{n}.html" data-start="{ini[n]}" data-duration="{d}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:5"></div>\n' for n,d in TOMAS)
h+=f'<div id="t-franjas" data-composition-id="t-franjas" data-composition-src="compositions/t-franjas.html" data-start="0" data-duration="{TOTAL}" data-track-index="2" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:9"></div>\n'
S=[]
def suena(f,t,vol,d=None): S.append((f,round(t,3),vol,d))
suena('pop',ini['inicio']+1.8,.8)
for i in range(8): suena('whoosh-short',ini['lavado']+i*PASO,.3); suena('juego-poner',ini['lavado']+i*PASO+.3,.9)
suena('juego-venta',ini['lavado']+7*PASO+1.2,.9)
suena('pop',ini['escala'],.6); suena('maquinas',ini['escala']+1.8,.6)
for k in range(1,4): suena('pop',ini['variedades']+1.8*k+.1,.55)
for k in range(1,5): suena('whoosh-short',ini['procesos']+2.4*k-.05,.4)
for t in (1.8,3.6): suena('click',ini['mejora']+t-.03,.8); suena('juego-mejora',ini['mejora']+t+.05,.9)
for k in range(3): suena('pop',ini['tiendas']+2.4*k+.1,.65)
for k in range(3): suena('pop',ini['despacho']+2.4*k+.1,.6)
suena('whoosh-short',ini['visita'],.4); suena('juego-moneda',ini['visita']+2.4,.9)
for k in ('mapa1','mapa2','mapa3'): suena('whoosh-short',ini[k]-.15,.45)
suena('juego-madera',ini['adentro']+.3,.8); suena('whoosh-short',ini['adentro']+1.7,.35); suena('juego-olla',ini['adentro']+2.1,.7); suena('whoosh-short',ini['adentro']+3.5,.35); suena('click',ini['adentro']+5.9,.7)
for k in ('cauca','huila','sierra'): suena('whoosh-short',ini[k]-.15,.5)
for i,c in enumerate(CORTES): suena('whoosh' if i%2 else 'whoosh-short',c-.2,.6)
for k in range(12): suena('click-soft' if k%3 else 'pop',ini['casa']+.6+.27*k,.4)
suena('juego-miau',ini['mascotas']+.4,1); suena('juego-quiqui',ini['mascotas']+1.3,.9); suena('juego-rebuzno',ini['mascotas']+3.2,.9); suena('juego-guau',ini['mascotas']+4.7,1); suena('juego-guau',ini['mascotas']+5.3,1)
suena('pop',ini['final']+.05,.7); suena('marimba',ini['final']+2.4,.6); suena('juego-logro',ini['final']+3,.6)
DS={**{k:float(os.popen(f'ffprobe -v error -show_entries format=duration -of csv=p=0 assets/sonidos/{k}.mp3').read()) for k in ('juego-guau','juego-miau','juego-venta','juego-mejora','juego-poner','juego-logro','juego-quiqui','juego-rebuzno','juego-moneda','juego-madera','juego-olla')},'pop':.72,'click-soft':.37,'click':.37,'whoosh-short':.57,'whoosh':.57,'sparkle':1.8,'maquinas':1.76,'marimba':1.76}
# Las voces: el abuelo (Lalo) abre y cierra, y Lina cuenta el juego. Mientras hablan, la música baja.
VOCES=[('abuelo-finca',ini['inicio']),*[(f'lina-paso{i}',ini['lavado']+i*PASO+(.15 if i else .9)) for i in range(8)],('lina-sola',ini['escala']+.35),*[(f'lina-cafe{i}',ini['procesos']+2.4*i+.2) for i in range(5)],('lina-mejora',ini['mejora']+.4),('lina-tiendas',ini['tiendas']+.4),*[(f'lina-carro{i}',ini['despacho']+2.4*i+.2) for i in range(3)],('lina-fincas',ini['cauca']+1.5),('lina-mapa',ini['mapa1']+1.3),('abuelo-casa',ini['casa']+.5),('abuelo-tinto',ini['final']+.5),('lina-cierre',ini['final']+2.7)]
dura=lambda f: float(os.popen(f'ffprobe -v error -show_entries format=duration -of csv=p=0 {f}').read())
HABLA=[(round(t,3),round(t+dura(f'assets/voces/{n}.mp3'),3)) for n,t in VOCES]
for (n,t),(a,b),c in zip(VOCES,HABLA,HABLA[1:]+[(TOTAL,0)]): assert b<=c[0]+.01,(n,b,c[0])
if os.path.exists('assets/musica.mp3'):
    # Palabra por palabra baja poquito y sin subir y bajar entre una y otra; en las frases baja más.
    T=[]
    for (n,_),(a,b) in zip(VOCES,HABLA):
        suelta=n[:-1] in ('lina-paso','lina-cafe','lina-carro')
        if suelta and T and T[-1][2]==.35 and a-T[-1][1]<2.3: T[-1][1]=b
        else: T.append([a,b,.35 if suelta else .62])
    baja='+'.join(f'{h}*min(1,max(0,min((t-{a-.25})/.25,({b+.35}-t)/.35)))' for a,b,h in T)
    assert os.system(f'''ffmpeg -nostdin -loglevel error -y -i assets/musica.mp3 -af "volume='1-min(0.62,{baja})':eval=frame" -b:a 192k assets/musica-voz.mp3''')==0
au=''.join(f'<audio id="s{i}" src="assets/sonidos/{f}.mp3" data-start="{t}" data-duration="{d or DS[f]}" data-volume="{vol}" data-track-index="{10+i%6}"></audio>\n' for i,(f,t,vol,d) in enumerate(S))
au+=''.join(f'<audio id="voz-{n}" src="assets/voces/{n}.mp3" data-start="{a}" data-duration="{round(b-a,3)}" data-volume="1" data-track-index="21"></audio>\n' for (n,_),(a,b) in zip(VOCES,HABLA))
if os.path.exists('assets/musica.mp3'): au+=f'<audio id="musica" src="assets/musica-voz.mp3" data-start="0" data-duration="{TOTAL}" data-volume="0.6" data-fade-out="1.2" data-track-index="20"></audio>\n'
open('index.html','w').write(f"""<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>Tintorio: teaser</title>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>html,body{{margin:0;background:#2f6f4f}}#root{{position:relative;width:1080px;height:1920px;overflow:hidden;background:#2f6f4f}}</style></head>
<body><div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920" data-fps="30">
{v}{h}{au}</div>
<script>
window.__timelines = window.__timelines || {{}};
const tl = gsap.timeline({{ paused: true }});
window.__timelines["main"] = tl;
</script></body></html>
""")
print(TOTAL,ini)
