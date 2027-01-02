"""One side-view silhouette per animal, for the size picture: public/img/side/<id>.svg and the heights in src/side.ts.

    uv run --with opencv-python-headless --with numpy tools/make-sides.py <folder for the downloads, outside the repo>

The shapes are PhyloPic images marked CC0 or Public Domain Mark. The downloaded SVG is untrusted: only the path data is
read, with a pattern that lets nothing but numbers and path letters through, and it is drawn anew as one small path.
`flip` turns an animal that faces right. A few are posed anew (a raised tail or neck laid down, a curled body rolled out),
so that the animal is as long as its ruler. Four flyers have no free shape with the wings out: theirs is our own painting's.
Those in HAND are drawn by hand, because every shape to borrow contradicted what the page says about the animal or lost what is special about it.
"""
import json,math,re,sys,urllib.request
from pathlib import Path
import numpy as np, cv2

ROOT=Path(__file__).resolve().parent.parent
RAW=Path(sys.argv[1]).resolve()
if ROOT in RAW.parents or RAW==ROOT: sys.exit('put the downloads outside the repo')
RAW.mkdir(parents=True,exist_ok=True)
OWN=['anurognathus','yi-qi','kunpengopterus','nyctosaurus']

def fetch(uuid):
    f=RAW/f'{uuid}.svg'
    if not f.exists(): f.write_bytes(urllib.request.urlopen(f'https://images.phylopic.org/images/{uuid}/vector.svg').read())
    return f.read_text('utf8')

# id: (PhyloPic image, flip, how it is posed anew in a 450 px wide drawing)
P={
'tyrannosaurus-rex':('6a38b924-85c4-46b6-a04a-0e53f2f4d77f',0),'triceratops':('c85d760c-f4ec-466b-906f-e9f43e7a1406',0),'stegosaurus':('429d71d8-2940-449b-838b-a5b7f1733eba',1),'brachiosaurus':('2431b273-7b21-482e-b971-70377686335d',1),'velociraptor':('fc9271c1-c59d-41bf-941e-9c5a084169c7',0),'diplodocus':('e3c44862-20f0-407c-9776-bcbbadf87229',0,{'rot':((95,62),18,60),'keep':lambda x,y:x>95}),
'ankylosaurus':('8a8a2525-e97d-4505-8085-7958f8d36137',0),'pteranodon':('0b4b95c2-615a-45df-adaa-a63fbd039eb2',0),'spinosaurus':('0dd7eaf6-1caf-4579-9f42-340fa9f34c48',0),'allosaurus':('9b427a5c-8c38-457d-8b58-fab118780871',0),'giganotosaurus':('cf75413c-6985-400e-9389-81d7007e5d91',1),'carnotaurus':('07ac345a-7b69-4f99-a3fd-84b4d08fcd80',0),
'dilophosaurus':('a850f783-f3ae-4bd7-abe2-649c890367d1',0,{'add':[[(8,60),(12,46),(22,36),(36,33),(46,38),(46,58)]]}),'deinonychus':('925f4b74-6f33-4572-bf8d-be0c6d0f0d12',0),'compsognathus':('44fdc1c0-7028-4c45-a890-6a31cd94c8e5',0),'gallimimus':('72d740f3-17f2-460f-b04b-fa9bb6b3e00f',1),'oviraptor':('0de79605-b06b-4efe-8617-397fa715b59e',0),
'archaeopteryx':('5b18bbbd-516e-40ba-8f2a-3e77aad72230',0),'microraptor':('90bf7ae5-8653-4dbf-ae36-8854ac711dab',0),'apatosaurus':('0a53dee8-ea6a-44f9-95b1-d142846110cd',0),'iguanodon':('0fd97fa9-7d64-4a36-b713-a72e073866f7',0),'parasaurolophus':('ef954cac-604a-4e1f-9b8d-bd92bf3cc3f6',0),
'maiasaura':('e564cbd6-352d-4bb4-804f-697f6e5c4f87',1),'protoceratops':('0848cef8-8984-4dab-aae3-fc06334c1f9a',0,{'open':51}),'plateosaurus':('23027ce7-713d-4c28-97e2-aec0219266df',0),
'plesiosaurus':('d3a6f6eb-1b95-4d5f-9c3b-99d8b271911a',0,{'point':(398,23,5)}),'coelophysis':('13cd74e3-5ced-4411-a39a-8f0a0feb428b',1,{'rot':((88,62),24,50),'keep':lambda x,y:x>88 or y>88}),
'herrerasaurus':('3d1b4e68-f523-47c2-8945-c701a5e5d40f',0,{'old':[(120,160),(215,145),(265,128),(300,100),(340,58),(390,22),(450,2)],'turn':[-9,-8,-4,-2,0,2],'keep':lambda x,y:x<205 or y>190 or (x>200 and y>150+max(0,(240-x))*.6)}),
'eoraptor':('b6d2f753-f0e0-4b31-9f35-19412d6f33e0',0),'ceratosaurus':('4d7d38eb-0973-4bac-b7c7-99e63c40fe82',0),'ichthyosaurus':('8d7843dd-3f6d-476c-83ed-961610c4d1ef',0),'baryonyx':('2aa3ad0e-5026-436b-9998-f08d588d37c8',0,{'add':[[(112,98),(98,106),(90,126),(95,129),(104,116),(120,110)]]}),'styracosaurus':('b5131da6-f158-46bd-812d-5cda4a0a2254',1),
'edmontosaurus':('b077bbf7-1d16-4ce2-a54d-05d9aeb37543',0,{'close':61}),'shonisaurus':('37684912-714b-473e-9aba-5d48add6c8da',0),
'cryolophosaurus':('6655838b-ba6a-4889-92f4-879444d1b931',0,{'old':[(120,160),(205,160),(260,155),(310,125),(355,75),(410,0)],'turn':[0,3,0,-3,-3],'keep':lambda x,y:x<195 or (y>202-(x-195)*.35)}),
'liopleurodon':('e9040105-d131-40ed-acfb-7399a9771669',0),
'ouranosaurus':('2d16ee00-8793-4c02-8208-94ed13b35dfe',0),'deinocheirus':('79676d45-ee23-469a-be96-2d79acfe6dcb',0,{'rot':((205,165),18,110),'keep':lambda x,y:x>205 or (y>188 and x>118)}),'psittacosaurus':('79ebd00e-2745-4b89-840a-641e62fe3341',1),'borealopelta':('9fc1ef9e-509c-4ba4-8809-11de1b7505aa',0,{'add':[[(74,24),(84,8),(122,-16),(108,8),(102,24)]]}),'corythosaurus':('9f34bd6e-160b-4efc-91fd-d269441dd544',1),'tanystropheus':('2a60cfcf-6b46-42d1-9914-4eb9904ad9d2',1),
'heterodontosaurus':('1e8f0d85-cecf-49e9-8a3f-876d96b2929f',0),'scelidosaurus':('4dce0a55-264e-46d9-9404-d79260da57c4',0,{'add':[[(x-7,y+6),(x+4,y-7),(x+8,y+6)] for x,y in [(34,22),(50,27),(66,31),(82,26),(98,14),(114,3),(131,1),(148,0),(165,0),(182,1),(199,3),(216,7),(233,12),(250,19),(267,27),(284,34),(301,41),(318,47),(335,53),(352,58),(369,62)]]}),'monolophosaurus':('f6a21095-26cf-4a32-8943-832fdcf34783',0),
'epidexipteryx':('c1e18ba4-2b9c-46a8-9e6d-4082fe3d61f6',0,{'rot':((112,142),-50,1),'keep':lambda x,y:x<106 or y>146}),
'archelon':('84447dd6-0a90-44ac-96d6-8668be2709a4',0),'einiosaurus':('141e2aa7-d6a2-4b28-a347-322f7fbe5f9c',0,{'nohorn':1,'add':[[(56,76),(44,66),(28,63),(13,70),(5,84),(5,104),(13,90),(24,82),(38,86),(50,98)],[(84,8),(140,-40),(102,20)],[(90,22),(156,-16),(106,34)]]}),
'caudipteryx':('f8df3f09-64ed-4982-8b96-ffc4996c22d1',0),'mononykus':('e175b06d-60c1-4d0b-8596-fd2543738d19',0,{'add':[[(84,112),(66,120),(52,142),(57,146),(72,132),(90,124)]]}),
}

# Drawn by hand in a 1000 wide space, head to the left: 't' is a limb or a body as (x, y, half its thickness), 's' a rounded shape, 'p' one with corners.
# Proportions from the texts and figures in Mateus et al. 2009 and Costa & Mateus 2019 (Miragaia), Zhang 1988 as told by Wikipedia (Shunosaurus),
# Costa & Mateus 2019 and the mounted skeleton in Berlin (Kentrosaurus), Salgado & Bonaparte 1991 (Amargasaurus), Motani et al. 2015 (Cartorhynchus),
# Witton & Naish 2008 (Quetzalcoatlus), Codorniú et al. 2013 (Pterodaustro), Currie et al. 2008 (Pachyrhinosaurus), Sampson et al. 2010 (Kosmoceratops),
# NHM (Pachycephalosaurus), Street & Caldwell 2016 (Mosasaurus), Wilson & Chin 2014 (Hesperornis) and Riguetti et al. 2022 (Jakapil).
def spikes(pts,w): # small triangles standing on a line: (x, y, height, lean)
    return [('p',[(x-w*h/40,y+8),(x+lean,y-h),(x+w*h/40,y+8)]) for x,y,h,lean in pts]
def both(*parts): # wings and legs: the same on the other side of x = 500
    return [(k,[(1000-p[0],*p[1:]) for p in pts] if m else pts) for m in (0,1) for k,pts in parts]
CERA=[ # a horned dinosaur behind its frill
 ('t',[(250,222,70),(340,212,96),(440,206,104),(540,210,94),(620,224,68),(720,250,40),(830,278,21),(1000,312,4)]),
 ('t',[(300,270,50),(276,345,27),(290,415,22)]),('t',[(352,270,48),(364,345,25),(352,415,21)]),
 ('t',[(545,270,66),(522,345,36),(550,395,21),(534,418,22)]),('t',[(596,268,58),(606,345,33),(634,395,20),(620,418,21)]),
 ('f',428),
]
HAND={
'kentrosaurus':[
 ('t',[(250,285,44),(330,268,66),(430,246,80),(520,236,84),(590,236,72),(680,243,44),(780,240,26),(890,230,14),(1000,218,4)]),
 ('t',[(60,304,15),(130,292,22),(200,284,34),(260,282,48)]),
 ('p',[(0,318),(12,300),(50,284),(92,278),(104,302),(82,320),(30,328),(4,326)]),
 ('t',[(296,300,46),(276,356,23),(286,425,18)]),('t',[(346,300,44),(356,358,22),(346,425,17)]),
 ('t',[(548,270,64),(526,345,36),(552,400,19),(540,426,20)]),('t',[(600,266,58),(608,345,32),(636,400,18),(624,426,19)]),
 ('f',434),
 *spikes([(112,276,26,5),(146,272,32,6),(184,258,42,7),(226,244,50,8),(272,232,58,9),(320,212,66,10),(370,192,74,12),(420,174,82,16)],17),
 *spikes([(472,158,100,42),(526,152,122,52),(582,164,136,62),(640,186,140,70),(700,206,136,78),(758,216,126,84),(816,220,112,86),(872,222,92,84)],6),
],
'amargasaurus':[
 ('t',[(280,182,56),(350,186,74),(430,181,76),(500,178,66),(580,182,44),(690,192,24),(810,204,13),(1000,222,3)]),
 ('t',[(42,150,13),(90,134,16),(150,134,24),(220,152,38),(290,178,56)]),
 ('p',[(0,176),(4,160),(24,142),(50,134),(62,150),(50,170),(24,182),(6,184)]),
 ('t',[(325,220,40),(312,272,22),(318,316,19)]),('t',[(372,220,38),(382,272,21),(374,316,18)]),
 ('t',[(480,215,48),(466,268,27),(476,316,21)]),('t',[(530,212,42),(540,268,25),(532,316,20)]),
 ('f',322),
 *spikes([(70,130,26,16),(92,122,38,22),(114,118,50,28),(137,115,60,32),(160,114,66,34),(184,114,66,34),(208,116,60,32),(232,120,50,28),(256,124,40,22),(280,126,32,16)],5),
 ('s',[(280,136),(330,106),(400,92),(470,98),(540,124),(590,146),(520,160),(400,150)]),
],
'argentinosaurus':[
 ('t',[(320,192,50),(400,202,62),(480,202,68),(560,198,60),(640,196,42),(730,206,24),(840,228,12),(1000,262,3)]),
 ('t',[(44,32,11),(72,40,14),(120,68,16),(180,106,20),(250,150,32),(330,190,50)]),
 ('p',[(0,42),(4,28),(20,18),(46,14),(62,24),(58,42),(30,48),(6,48)]),
 ('t',[(376,240,38),(362,310,20),(368,382,17)]),('t',[(424,240,36),(436,310,19),(428,382,16)]),
 ('t',[(556,232,44),(538,308,25),(552,382,19)]),('t',[(604,228,38),(614,308,23),(612,382,18)]),
 ('f',386),
],
'therizinosaurus':[
 ('t',[(290,246,66),(360,262,100),(450,280,116),(540,292,98),(630,300,64),(750,318,38),(870,338,23),(1000,360,9)]),
 ('t',[(84,42,20),(130,74,22),(172,130,26),(220,192,40),(290,240,66)]),
 ('p',[(0,58),(8,40),(44,20),(84,16),(108,32),(102,60),(60,68),(12,68)]),
 ('t',[(300,280,36),(262,330,24),(206,344,18),(180,346,16)]),
 ('t',[(182,338,9),(138,352,8),(98,392,6),(74,444,2)]),('t',[(186,346,9),(152,372,8),(122,420,6),(108,472,2)]),('t',[(194,352,9),(176,388,8),(158,434,6),(152,480,2)]),
 ('t',[(340,310,34),(320,368,22),(274,390,17),(256,394,15)]),
 ('t',[(252,392,9),(222,420,8),(200,464,6),(194,508,2)]),('t',[(264,398,9),(250,434,8),(238,472,5),(238,506,2)]),
 ('t',[(470,340,84),(420,420,42),(462,474,20),(440,530,13)]),('p',[(430,520),(392,536),(372,552),(460,552),(458,520)]),('t',[(550,345,74),(560,425,37),(602,476,19),(584,530,12)]),('p',[(574,520),(538,536),(518,552),(606,552),(602,520)]),
 ('f',552),
],
'cartorhynchus':[
 ('s',[(0,122),(22,104),(60,84),(110,72),(160,80),(184,112),(150,146),(90,148),(28,136)]),
 ('t',[(130,110,34),(200,118,42),(290,132,66),(380,138,72),(470,134,54),(570,124,33),(700,110,19),(850,90,10),(1000,70,3)]),
 ('s',[(262,160),(330,160),(376,215),(412,280),(424,338),(400,352),(350,324),(300,268),(266,212)]),
 ('s',[(206,140),(262,160),(252,216),(214,276),(168,306),(156,284),(174,226),(192,178)]),
 ('s',[(494,150),(556,140),(606,180),(646,226),(640,244),(590,230),(530,196)]),
],
'quetzalcoatlus':[
 *both(('p',[(500,322),(440,316),(376,324),(306,290),(200,302),(100,330),(0,372),(90,384),(190,404),(290,432),(380,472),(440,526),(468,570),(500,480)]),
  ('p',[(312,294),(290,266),(300,264),(326,290)]),('p',[(300,294),(270,276),(276,270),(316,288)]),
  ('t',[(486,470,15),(472,540,9),(462,600,5),(458,622,5)])),
 ('t',[(500,330,28),(500,380,36),(500,440,28),(500,492,12)]),
 ('t',[(500,334,24),(499,270,15),(496,200,14),(488,150,16)]),
 ('p',[(262,44),(390,76),(436,84),(446,62),(474,58),(502,82),(514,122),(504,152),(476,162),(428,142),(340,88)]),
],
'pterodaustro':[
 *both(('p',[(500,232),(440,222),(372,212),(302,188),(200,208),(90,246),(0,300),(100,290),(200,278),(300,280),(390,302),(440,344),(464,388),(500,330)]),
  ('p',[(306,192),(288,168),(296,166),(318,190)]),
  ('t',[(488,330,11),(474,384,7),(466,430,4),(460,446,5)])),
 ('t',[(500,240,24),(500,275,30),(500,320,22),(500,350,8)]),
 ('t',[(500,244,20),(508,190,12),(506,146,11),(492,112,15)]),
 ('p',[(322,36),(340,66),(368,86),(408,96),(446,92),(476,84),(502,94),(508,116),(490,132),(450,128),(406,118),(364,104),(334,78)]),
],
'pachyrhinosaurus':[*CERA,
 ('p',[(0,316),(0,276),(14,236),(40,204),(112,168),(140,134),(186,70),(222,44),(248,62),(264,120),(262,200),(236,256),(170,288),(110,300),(70,310),(36,304),(18,312),(8,330)]),
 ('s',[(18,226),(22,194),(46,170),(86,164),(116,178),(110,206),(60,222)]),
 ('t',[(200,62,12),(188,30,8),(196,2,3)]),('t',[(234,56,13),(250,20,9),(276,-4,3)]),
 *[('s',[(x-10,y),(x,y-10),(x+12,y),(x,y+10)]) for x,y in [(258,84),(268,116),(270,150),(268,184),(260,216)]],
],
'kosmoceratops':[*CERA,
 ('p',[(0,308),(0,268),(18,240),(50,226),(58,206),(74,206),(84,218),(122,184),(146,120),(184,58),(222,40),(248,62),(262,120),(258,200),(232,254),(160,286),(90,298),(40,300),(20,306),(8,322)]),
 ('t',[(128,184,15),(104,158,12),(72,158,9),(48,182,6),(40,204,2)]),
 ('t',[(184,70,11),(166,50,9),(142,54,6),(130,72,2)]),('t',[(212,48,12),(200,18,10),(172,8,7),(152,22,2)]),('t',[(240,56,12),(244,20,10),(222,-6,7),(198,-4,2)]),('t',[(256,86,11),(282,64,9),(288,38,6),(274,22,2)]),
 *[('p',[(x-4,y-12),(x+24,y-12),(x-2,y+14)]) for x,y in [(258,98),(264,134),(264,170),(258,206)]],
],
'miragaia':[
 ('t',[(8,92,5),(30,90,13),(62,88,17),(92,96,15),(170,122,18),(260,153,24),(330,178,40),(390,190,64)]),
 ('t',[(360,190,55),(430,185,82),(520,165,98),(600,160,95),(680,175,62),(770,196,36),(870,200,20),(1000,178,4)]),
 ('t',[(410,225,42),(400,285,22),(412,335,17),(404,362,17)]),('t',[(455,225,40),(462,290,20),(448,335,16),(444,362,16)]),
 ('t',[(590,200,62),(575,270,34),(598,320,20),(590,362,19)]),('t',[(640,200,58),(648,275,30),(662,322,18),(656,362,18)]),
 *spikes([(104,92,20,3),(138,102,24,4),(176,116,29,4),(218,128,33,5),(264,140,38,5),(312,146,44,6),(362,138,52,6),(416,118,60,7),(474,92,68,8),(536,76,74,8),(598,76,70,10),(656,94,58,12),(708,126,44,12),(752,152,32,10)],24),
 ('f',358),
 ('p',[(880,196),(930,120),(900,200)]),('p',[(905,196),(962,128),(925,198)]),('p',[(930,192),(990,142),(948,196)]),
],
'shunosaurus':[
 ('t',[(8,62,6),(26,58,15),(52,57,18),(78,68,15),(150,100,20),(225,138,32),(300,170,58)]),
 ('t',[(290,175,52),(360,180,74),(440,178,82),(520,175,76),(590,178,52),(680,188,31),(780,192,18),(900,182,9),(955,176,9)]),
 ('t',[(335,215,38),(328,265,22),(332,305,20),(328,322,22)]),('t',[(385,215,36),(392,268,20),(386,305,18),(382,322,20)]),
 ('t',[(530,205,50),(520,262,26),(530,302,21),(526,322,23)]),('t',[(580,205,44),(592,262,23),(588,302,19),(584,322,21)]),
 ('f',318),
 ('s',[(930,174),(946,150),(972,144),(994,158),(1000,176),(988,196),(962,204),(938,194)]),
 ('p',[(952,154),(970,112),(974,152)]),('p',[(976,154),(1002,124),(993,164)]),
],
'pachycephalosaurus':[
 ('t',[(250,215,46),(320,205,66),(400,200,68),(480,192,56),(560,186,38),(680,178,23),(820,166,12),(1000,150,3)]),
 ('t',[(128,128,30),(160,160,31),(205,195,38),(270,210,50)]),
 ('p',[(4,122),(10,106),(30,94),(50,84),(140,84),(160,112),(150,140),(110,150),(60,150),(26,148),(12,142)]),
 ('s',[(46,92),(50,62),(70,38),(100,26),(130,32),(150,52),(156,84),(130,98),(80,100)]),
 *[('s',[(x-7,y),(x,y-7),(x+7,y),(x,y+7)]) for x,y in [(34,92),(44,86),(22,98)]],
 ('p',[(146,48),(168,38),(156,64)]),('p',[(152,64),(180,60),(158,82)]),('p',[(154,82),(182,84),(158,98)]),('p',[(152,98),(176,108),(150,112)]),('p',[(134,36),(150,20),(148,46)]),
 ('t',[(262,245,20),(250,278,12),(226,288,9),(214,300,7)]),('p',[(220,290),(200,304),(206,310),(222,304)]),
 ('t',[(430,215,62),(405,275,38),(440,322,17),(428,368,11),(412,390,10),(370,394,8)]),
 ('t',[(470,210,56),(500,275,32),(540,318,15),(528,362,10),(515,388,10),(474,394,8)]),
],
'hesperornis':[
 ('p',[(0,70),(118,52),(118,72)]),
 ('t',[(112,62,11),(145,58,20),(175,62,17),(225,82,14),(290,98,17),(350,104,34)]),
 ('t',[(330,104,28),(420,108,52),(520,112,62),(620,112,56),(720,108,36),(800,104,18),(862,100,8)]),
 ('p',[(790,92),(892,86),(884,108),(790,118)]),
 ('t',[(690,134,26),(770,158,13),(840,160,9)]),('p',[(834,150),(1000,132),(990,150),(996,166),(972,172),(974,188),(940,184),(836,170)]),
 ('t',[(660,142,22),(720,182,12),(775,196,9)]),('p',[(768,186),(930,196),(914,210),(916,224),(890,224),(886,238),(856,228),(768,206)]),
],
'mosasaurus':[
 ('p',[(0,62),(60,50),(130,38),(178,36),(196,60),(196,112),(150,112),(80,98),(6,84),(70,82),(118,82),(70,72)]),
 ('t',[(180,76,38),(240,80,46),(330,84,58),(440,86,62),(540,86,54),(640,84,40),(740,78,29),(840,72,21),(900,78,15),(930,92,10)]),
 ('s',[(880,70),(905,44),(940,24),(958,20),(950,44),(938,68),(920,90)]),
 ('s',[(880,84),(915,112),(950,148),(985,172),(998,170),(990,140),(962,100),(925,68)]),
 ('s',[(262,112),(300,118),(326,128),(340,160),(352,196),(350,224),(330,214),(300,182),(272,148)]),
 ('s',[(312,124),(352,128),(380,150),(412,176),(424,196),(396,194),(352,172),(322,148)]),
 ('s',[(586,112),(622,108),(644,122),(664,150),(672,176),(654,174),(620,152),(594,130)]),
],
'jakapil':[
 ('t',[(250,178,52),(320,168,72),(410,166,76),(500,172,62),(580,184,42),(700,196,26),(840,196,13),(1000,182,3)]),
 ('t',[(120,104,40),(170,128,42),(220,155,50),(270,175,58)]),
 ('p',[(14,128),(10,112),(16,92),(32,76),(58,64),(96,58),(126,66),(146,90),(146,128),(120,150),(78,154),(52,148),(46,138),(30,142),(22,136)]),
 ('t',[(252,218,18),(236,250,11),(212,262,8)]),('p',[(214,254),(190,262),(192,272),(216,272)]),
 ('t',[(430,190,64),(402,258,40),(440,308,17),(426,350,12),(412,372,11),(366,378,8)]),
 ('t',[(480,190,58),(512,258,32),(548,306,15),(536,346,11),(522,372,11),(480,378,8)]),
 *spikes([(118,62,13,6),(142,72,16,7),(164,86,18,8),(188,98,18,8),(214,102,20,8),(246,112,22,8),(282,106,24,8),(320,100,24,8),(360,96,24,8),(400,94,24,8),(440,98,24,8),(480,108,22,8),(520,122,20,8),(560,138,18,8),(600,152,16,8),(642,162,14,8),(686,170,12,8),(730,176,10,6),(776,180,9,6)],30),
],
}

def rings(text):
    """potrace SVG -> flattened rings, y down. Only path data is read."""
    h=float(re.search(r'translate\(0(?:\.0+)?,([\d.]+)\)',text).group(1))
    out=[]
    for d in re.findall(r'<path d="([^"<>]*)"',text):
        if not re.fullmatch(r'[MmCcLlZz\d\s.,+-]*',d): raise ValueError('odd path')
        tok=re.findall(r'[A-Za-z]|-?\d+\.?\d*',d); i=0; x=y=0; cur=[]; cmd=None; sx=sy=0
        def num():
            nonlocal i; v=float(tok[i]); i+=1; return v
        while i<len(tok):
            if tok[i].isalpha(): cmd=tok[i]; i+=1
            if cmd in 'zZ':
                if cur: out.append(cur)
                cur=[]; x,y=sx,sy; continue
            rel=cmd.islower()
            if cmd in 'mM':
                a,b=num(),num(); x,y=(x+a,y+b) if rel else (a,b); sx,sy=x,y; cur=[(x,y)]; cmd='l' if rel else 'L'
            elif cmd in 'lL':
                a,b=num(),num(); x,y=(x+a,y+b) if rel else (a,b); cur.append((x,y))
            elif cmd in 'cC':
                p=[num() for _ in range(6)]
                if rel: p=[p[0]+x,p[1]+y,p[2]+x,p[3]+y,p[4]+x,p[5]+y]
                for k in range(1,7):
                    t=k/6;u=1-t
                    cur.append((u**3*x+3*u*u*t*p[0]+3*u*t*t*p[2]+t**3*p[4],u**3*y+3*u*u*t*p[1]+3*u*t*t*p[3]+t**3*p[5]))
                x,y=p[4],p[5]
    return [[(a*.1,h-b*.1) for a,b in r] for r in out]
def bbox(rs):
    X=[p[0] for r in rs for p in r];Y=[p[1] for r in rs for p in r]
    return min(X),min(Y),max(X),max(Y)

def dense(rs,step):
    out=[]
    for r in rs:
        q=[]
        for (a,b),(c,d) in zip(r,r[1:]+r[:1]):
            n=max(1,int(math.hypot(c-a,d-b)/step)); q+=[(a+(c-a)*k/n,b+(d-b)*k/n) for k in range(n)]
        out.append(q)
    return out
def smooth(pts,n=40):
    P=[np.array(p,float) for p in pts]; P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; o=[]
    for i in range(1,len(P)-2):
        for k in range(n):
            t=k/n; o.append(.5*((2*P[i])+(-P[i-1]+P[i+1])*t+(2*P[i-1]-5*P[i]+4*P[i+1]-P[i+2])*t*t+(-P[i-1]+3*P[i]-3*P[i+1]+P[i+2])*t**3))
    return np.array(o+[P[-2]])
def spine(rs,o):
    S=smooth(o['old']); seg=np.diff(S,axis=0); L=np.hypot(*seg.T); ang=np.arctan2(seg[:,1],seg[:,0])
    n=len(o['turn']); want=np.interp(np.linspace(0,n-1,len(L)),range(n),[math.radians(a) for a in o['turn']])
    N=np.vstack([S[:1],S[0]+np.cumsum(np.c_[L*np.cos(want),L*np.sin(want)],axis=0)])
    keep=o.get('keep'); res=[]
    for r in rs:
        q=[]
        for x,y in r:
            if keep and keep(x,y): q.append((x,y)); continue
            at=next((c for b,c in o.get('rigid',[]) if b[0]<x<b[1] and b[2]<y<b[3]),(x,y))
            d=np.hypot(S[:,0]-at[0],S[:,1]-at[1]); i=min(int(d.argmin()),len(L)-1)
            t=np.array([math.cos(ang[i]),math.sin(ang[i])]); v=np.array([x,y])-S[i]; a=v@t; b=v@np.array([-t[1],t[0]])
            u=np.array([math.cos(want[i]),math.sin(want[i])]); q.append(tuple(N[i]+a*u+b*np.array([-u[1],u[0]])))
        res.append(q)
    return res
def rot(rs,o):
    (px,py),deg,bl=o['rot']; res=[]
    for r in rs:
        q=[]
        for x,y in r:
            if o['keep'](x,y): q.append((x,y)); continue
            w=min(1,max(0,abs(x-px)/bl)) if bl>1 else 1
            a=-math.radians(deg*w); dx,dy=x-px,y-py
            q.append((px+dx*math.cos(a)-dy*math.sin(a),py+dx*math.sin(a)+dy*math.cos(a)))
        res.append(q)
    return res
def outline(id):
    k,flip,*rest=P[id]; o=rest[0] if rest else {}
    rs=rings(fetch(k))
    x0,y0,x1,y1=bbox(rs); s=450/(x1-x0) if (x1-x0)/(y1-y0)>450/310 else 310/(y1-y0)
    rs=[[((x1-x if flip else x-x0)*s,(y-y0)*s) for x,y in r] for r in rs]
    if 'old' in o: rs=spine(dense(rs,1.5),o)
    if 'rot' in o: rs=rot(dense(rs,1.5),o)
    if 'nohorn' in o: rs=[[(x,y) if not(x<64 and 66<y<116) else (max(x,49+5*((y-88)/24)**2),y) for x,y in r] for r in rs]
    if 'point' in o: # a tail fin that looks like a second head: the tail ends in a point instead
        px,py,half=o['point']; lim=lambda x:half*(450-x)/(450-px)+.5
        rs=[[(x,y) if x<px or y>py+17 else (x,min(max(y,py-lim(x)),py+lim(x))) for x,y in r] for r in dense(rs,1.5)]
    add=o.get('add',[]) # drawn by hand: crests, horns and spikes the borrowed shape lacks
    x0,y0,x1,y1=bbox(rs+add); S=3000/(x1-x0); M=60
    im=np.zeros((int((y1-y0)*S)+2*M,3000+2*M),np.uint8)
    for r in rs: # xor = even-odd; potrace holes wind the other way
        m=np.zeros_like(im); cv2.fillPoly(m,[np.round([((x-x0)*S+M,(y-y0)*S+M) for x,y in r]).astype(np.int32)],255); im=cv2.bitwise_xor(im,m)
    for r in add: cv2.fillPoly(im,[np.round([((x-x0)*S+M,(y-y0)*S+M) for x,y in r]).astype(np.int32)],255)
    if 'old' in o or 'rot' in o: im=cv2.morphologyEx(im,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
    if o.get('close'): im=cv2.morphologyEx(im,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(o['close'],)*2))
    im=cv2.morphologyEx(im,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(o.get('open',1),)*2))
    return trace(im)

def handmade(id):
    S=3; M=60; im=np.zeros((640*S+2*M,1000*S+2*M),np.uint8)
    at=lambda x,y:(round(x*S)+M,round(y*S)+M)
    for kind,pts in HAND[id]:
        if kind=='f': im[pts*S+M:]=0 # flat feet: nothing below the ground
        elif kind=='t':
            for x,y,k in smooth(pts): cv2.circle(im,at(x,y),max(2,round(k*S)),255,-1)
        else:
            if kind=='s': n=len(pts); pts=smooth(pts[-2:]+pts+pts[:2])[40*2:40*(n+2)]
            cv2.fillPoly(im,[np.array([at(*p) for p in pts],np.int32)],255)
    return trace(im)

def trace(im):
    im=cv2.GaussianBlur(im,(0,0),3); im=(im>110).astype(np.uint8)*255
    cs,h=cv2.findContours(im,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    big=max(cv2.contourArea(c) for c in cs)
    out=[]
    for c,hh in zip(cs,h[0]):
        a=cv2.contourArea(c)
        if hh[3]<0 and a<big*.02: continue            # loose specks
        if hh[3]>=0 and a<big*.004: continue          # pinholes
        out.append(cv2.approxPolyDP(c,2.6,True)[:,0,:].astype(float))
    A=np.vstack(out); mn=A.min(0); sc=1000/(A[:,0].max()-mn[0])
    out=[np.round((c-mn)*sc).astype(int) for c in out]; H=int(np.vstack(out)[:,1].max())
    d=''
    for c in out:
        prev=c[0]; d+=f'M{prev[0]} {prev[1]}l'; first=True
        for p in c[1:]:
            v=p-prev; prev=p
            if not v.any(): continue
            d+=('' if first or v[0]<0 else ' ')+str(v[0])+('' if v[1]<0 else ' ')+str(v[1]); first=False
        d+='z'
    return d,H

def painting(id):
    a=cv2.imread(str(ROOT/f'public/img/{id}.webp'),cv2.IMREAD_UNCHANGED)[:,:,3]
    a=(cv2.resize(a,None,fx=3,fy=3)>128).astype(np.uint8)*255
    return trace(np.pad(a,60))

OUT=ROOT/'public/img/side'; OUT.mkdir(parents=True,exist_ok=True)
heights={}
for id in [*P,*OWN,*HAND]:
    d,h=painting(id) if id in OWN else handmade(id) if id in HAND else outline(id)
    (OUT/f'{id}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 {h}"><path fill="#4a4438" fill-rule="evenodd" d="{d}"/></svg>\n',newline='\n')
    heights[id]=h/1000
src=(ROOT/'src/side.ts').read_text('utf8')
wrong={i:h for i,h in heights.items() if not re.search(rf"^  '?{i}'?: {{ h: {h:g}[, ]",src,re.M)}
print('src/side.ts should say:',json.dumps(wrong)) if wrong else print('ok  ',len(heights),'silhouettes')
sys.exit(bool(wrong))
