'use strict';
// tipo g = carga total em kg; h = kg em cada halter. Campo 10 = quanto subir
Object.assign(W,{
GA:[['g_agach','Agachamento livre com barra',3,6,10,'g',30,120,'Total com a barra. Pés na largura dos ombros, coluna firme. Use as travas de segurança.',5],
['g_flexm','Mesa flexora',3,10,12,'g',null,75,'Quadril apoiado, suba sem tranco e desça devagar.',5],
['g_supino','Supino reto com halteres',3,8,12,'h',14,90,'Pés firmes, desça até a linha do peito.',2],
['g_remb','Remada baixa no cabo',3,8,12,'g',null,90,'Peito aberto, puxe até o abdômen sem balançar.',5],
['g_pantp','Panturrilha em pé',4,10,15,'g',null,60,'Desça o calcanhar todo, pause 1 s, suba ao máximo.',5],
['g_abd','Abdominal na polia',3,10,15,'g',null,60,'Ajoelhado, enrole o tronco sem puxar com os braços.',5]],
GB:[['g_leg','Leg press 45°',4,8,12,'g',80,120,'Anote só as anilhas. Não tire o quadril do banco nem trave os joelhos.',10],
['g_rdl','Stiff com barra',3,8,10,'g',30,120,'Total com a barra. Quadril para trás, coluna reta.',5],
['g_pux','Puxada frontal',3,8,12,'g',null,90,'Puxe a barra até o alto do peito.',5],
['g_desm','Desenvolvimento de ombros',3,8,12,'h',10,90,'Banco com encosto, sem arquear a lombar.',2],
['g_ext','Cadeira extensora',3,10,15,'g',null,60,'Segure 1 s no alto. Se o joelho incomodar, pare.',5],
['g_pants','Panturrilha sentado',4,12,20,'g',null,60,'Amplitude completa, sem quicar.',5]],
GC:[['g_pelv','Elevação pélvica com barra',3,8,12,'g',40,120,'Costas no banco, almofada na barra, aperte o glúteo no alto.',5],
['g_bulg','Agachamento búlgaro com halteres',3,8,10,'h',8,90,'Repetições por perna.',2],
['g_flexc','Cadeira flexora',3,10,12,'g',null,75,'Tronco apoiado, segure 1 s embaixo.',5],
['g_supi','Supino inclinado com halteres',3,8,12,'h',12,90,'Banco inclinado em cerca de 30°.',2],
['g_rem1','Remada unilateral com halter',3,8,12,'h',16,75,'Aqui anote o peso do halter usado. Repetições por braço.',2],
['g_pantl','Panturrilha no leg press',4,12,15,'g',null,60,'Só a ponta dos pés na plataforma, travas acionadas.',10],
['g_rosca','2a · Rosca direta',2,10,15,'h',8,15,'Cotovelos junto ao corpo.',2],
['g_tric','2b · Tríceps na polia',2,10,15,'g',null,60,'Só o antebraço se mexe.',2.5]]});
const HOME=['A','B','C'],GYM=['GA','GB','GC'];
const isGym=d=>d[0]==='G';
const letter=d=>d.slice(-1);
const dname=d=>(isGym(d)?'Academia ':'Treino ')+letter(d);
const days=()=>S.mode==='gym'?GYM:HOME;
