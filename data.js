'use strict';
// Cargas = soma das ANILHAS (sem a barra)
const PAIR=[0,4,6,10];                 // por halter, usando dois
const ONE=[0,4,6,8,10,12,14,16,20];    // um halter só
// [id, nome, séries, min, max, tipo(p=par,o=um,b=corpo,t=tempo), carga inicial, descanso, dica]
const W={
A:[['bulg','Agachamento búlgaro',3,8,12,'p',0,75,'Pé de trás em apoio firme. Desça em 3 s. Repetições por perna.'],
['flex','1a · Flexão',3,8,15,'b',0,15,'Corpo reto, peito quase no chão. Faça a remada em seguida.'],
['rem1','1b · Remada com um braço',3,10,15,'o',12,75,'Apoie a outra mão, coluna reta, puxe o cotovelo ao quadril.'],
['stiff','Stiff com halteres',3,12,15,'p',10,75,'Joelhos levemente dobrados, quadril para trás, coluna reta.'],
['desenv','Desenvolvimento de ombros',2,10,15,'p',6,75,'Abdômen firme, sem arquear a lombar.'],
['prancha','Prancha',3,30,45,'t',0,45,'Segure o tempo, sem deixar o quadril cair.']],
B:[['goblet','Agachamento com halter no peito',3,12,20,'o',14,75,'Desça em 3 s e pause 1 s embaixo.'],
['stiff1','Stiff em uma perna',3,8,12,'o',10,60,'Use a parede para equilibrar. Repetições por perna.'],
['flexp','1a · Flexão com pés elevados',3,8,12,'b',0,15,'Pés no sofá ou cadeira firme.'],
['remc','1b · Remada curvada',3,12,15,'p',10,75,'Tronco inclinado, coluna reta.'],
['lat','2a · Elevação lateral',2,12,15,'p',0,15,'Suba até a altura dos ombros, sem balançar.'],
['rosca','2b · Rosca direta',2,10,15,'p',6,60,'Cotovelos junto ao corpo.']],
C:[['avanco','Avanço para trás',3,10,15,'p',4,75,'Passo longo para trás. Repetições por perna.'],
['quadril','Elevação de quadril em uma perna',3,10,15,'o',8,60,'Halter no quadril, aperte o glúteo no alto.'],
['flexs','1a · Flexão com pausa',3,8,12,'b',0,15,'Pare 2 s embaixo.'],
['pull','1b · Pullover no chão',3,12,15,'o',10,75,'Braços quase retos, leve o halter atrás da cabeça.'],
['pant','Panturrilha no degrau',3,12,20,'p',10,60,'Amplitude completa, pause no alto.'],
['martelo','2a · Rosca martelo',2,10,15,'p',6,15,'Palmas voltadas uma para a outra.'],
['tric','2b · Tríceps acima da cabeça',2,10,15,'o',8,60,'Segure um halter com as duas mãos, cotovelos fechados.']]};

