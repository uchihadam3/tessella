# A grande reforma — todo o jogo na linguagem nova

O deserto mostrou o jogo que queremos: **todo painel é um caminho de luz entre dois poços** (um de
largura, sem ramificar, sem encostar em si mesmo; buracos não se atravessam; pares de cores ligam
cada um o seu par). O que muda de lugar para lugar é **onde o mundo esconde a resposta** — e cada
lugar tem as suas próprias ideias, que fazem sentido com ele e nunca repetem as de outro.

## Regras para todas as áreas

- **Nada de desenho do painel copiado e escondido.** A resposta sai de alguma coisa do mundo que só
  faz sentido quando se percebe o truque.
- **Cada painel com um truque próprio.** Dentro de uma área, o tema é um só (como "o sol" no
  deserto), mas os jeitos de achar não se repetem; entre áreas, nenhuma ideia se repete.
- **Ensinar pouco, às claras, no começo da área** (3–4 painéis mostrando o tema), depois esconder,
  cada vez mais difícil. **No coração de cada área, dois truques juntos.**
- **Cada área mais difícil que a anterior.** Não facilitar: pode ser difícil de verdade.
- **Nada visível de quem chega.** O truque se descobre; depois de descoberto, resolver é fácil.
- Desenhos deitados no chão têm poços em posições não simétricas (lê-se de qualquer lado).
- Testar cada um: foto de quem chega (não se vê) e de quem achou (dá para ler); dá para chegar a pé;
  a resposta bate com o painel.

## Estrutura do jogo (como o jogador avança)

- **Abertas desde o começo: nove áreas.** As **oito áreas de ensino** (Bosque, Terraços, Pedreira,
  Jardim, Templo das Areias, Penhascos, Vale dos Moinhos, Lago) — cada uma com alguns painéis que
  ensinam o seu conceito e depois cada vez mais difícil — e **a Cidadela (9ª)**, que não ensina
  nada: mistura os conceitos das oito **e o da 10ª**. Dá para entrar nela cedo, mas sem saber tudo
  não se resolve.
- **Com pelo menos sete das oito áreas acesas, abre a 10ª — a Caverna Ressonante.** Ela ensina o
  seu próprio conceito e é o **final normal**: terminá-la fecha o jogo (o encerramento).
- **Com o que se aprendeu na 10ª, volta-se à Cidadela** e se termina tudo lá.
- **Terminar a Cidadela abre a 11ª, o lugar secreto — a Torre do Céu**: a mais difícil do jogo, com o
  **final verdadeiro**.
- Tudo muito difícil, subindo de área em área.

## Ordem de trabalho

1. **O Despertar (prólogo)** — ensina o caminho: poços, um de largura, buracos, pares de cores; e a
   primeira leitura do mundo (a luz da janela, as pedras da praia). *(feito)*
2. **O Bosque Outonal** — tema: *a vida do bosque mostra o caminho* (folhas, bichos, árvores). *(feito)*
3. **Os Terraços** — tema: *a medida* (números, alturas, comprimentos — deduzir). *(feito)*
4. **A Pedreira** — tema: *as peças* (o caminho cortado em peças de pedra; trilhos e agulhas). *(feito)*
5. **O Jardim de Sebes** — tema: *o jardim* (sebes, flores, ancinho, chafarizes).
6. **O Templo das Areias** — pronto (o sol); é o nível fácil de referência.
7. **Os Penhascos dos Faróis** — tema: *o tempo e a luz que gira* (feixes, marés, sinais).
8. **O Vale dos Moinhos** — tema: *o vento* (pás paradas, cata-ventos, pipas, trigo).
9. **O Lago Espelhado** — tema: *a água parada* (sem repetir o reflexo do deserto).
10. **A Caverna Ressonante (10ª)** — o seu conceito próprio; final normal.
11. **A Cidadela (9ª)** — junta tudo, inclusive o da Caverna.
12. **A Torre do Céu (11ª, secreta)** — a mais difícil; final verdadeiro.
13. Ajustar o avanço no código: hoje a Caverna abre com sete totens (certo), mas o final está na Torre
    e a Torre abre com a Cidadela — mudar para: Caverna = final normal; Cidadela abre a Torre; Torre =
    final verdadeiro.

A técnica de cada área segue a do deserto: `tools/build-<área>.ts` escreve os painéis (e confere que
cada desenho é um caminho e, onde se vê só parte, que há uma resposta só), e as estações ficam num
módulo da área em `src/world/areas/`.

## O Bosque Outonal — "a vida do bosque mostra o caminho"

Nenhuma ideia do deserto (sol, cabo, som oco, panos, rastro, reflexo, vidro, sombra, canais,
alinhamento, labirinto). Aqui quem mostra o caminho são os seres vivos do bosque — e cada um mostra
de um jeito diferente.

**Ensino (às claras):**
1. *Folhas*: num piso de pedra com dois poços, o vento juntou folhas vermelhas só nas casas do caminho.
2. *Cogumelos*: num tapete de musgo entre dois tocos, cogumelos nascem só nas casas do caminho.
3. *Pássaros*: em mourões em grade, pássaros pousados só nos do caminho — e eles voam se você chega
   perto: é preciso olhar de longe.

**Escondidos (cada um um truque):**
4. *Pedras do riacho*: travessia em grade; as do caminho são firmes, as outras afundam e te jogam
   n'água (volta à margem). Descobre-se atravessando.
5. *Formigas*: uma trilha de formigas minúsculas de um formigueiro ao outro, nas lajes — só quem
   olha para o chão vê.
6. *As árvores que perdem folhas*: num bosque em grade, só as árvores do caminho soltam folhas — no
   meio das folhas que caem por todo lado.
7. *Árvores inclinadas*: cada árvore do caminho se inclina para a próxima; seguir as inclinações.
8. *O esquilo*: de tempos em tempos um esquilo corre de uma toca à outra pela grade de tocos.
9. *Vaga-lumes*: piscam raramente sobre as moitas do caminho.
10. *Sapos*: só se ouvem — coaxam nas folhas de lírio do caminho, escondidos.
11. *O bando*: de tempos em tempos um bando de pássaros passa no céu em formação: o caminho.
12. *Casca roçada*: um cervo roçou a casca só das árvores do caminho, na altura dele.
13. *Gotas*: pingos da copa caem só em certas poças e fazem ondinhas.
14. *Neblina*: a neblina rasteira é mais rala onde corre água por baixo — o caminho.

**Coração (dois de uma vez):** formigas sobre as pedras firmes; o esquilo que só corre se os
pássaros estão calmos (de longe); sapos na neblina; vaga-lumes sobre as poças com gotas; o bando e as
árvores inclinadas.

## Os Terraços — "a medida" (mais difícil que o bosque)

O bosque mostra o caminho; os terraços só dão **medidas**. Nada aqui desenha o caminho: o mundo dá
números, alturas, comprimentos — e o caminho se deduz deles com as regras do caminho (um de largura,
sem encostar, de poço a poço). Cada painel tem a sua medida, e é conferido que ela leva a uma resposta só.

**Ensino:** o arrozal colhido (o desenho, às claras); os feixes nas varas (quantas casas do caminho
em cada fileira, com metade do desenho à vista); o nível da água (as casas do caminho com a água na
altura da marca dos poços).

**Escondidos:** feixes por fileira e por coluna (sem desenho nenhum); níveis da água que diferem
por dois dedos; os bambus do aqueduto (o comprimento de cada trecho do caminho, em ordem); os
degraus das escadas entre os terraços (cada lance, um trecho); as mudas em cada canteiro (quantos
vizinhos do caminho cada casa tem); as marcas da cheia nos muros (quantas casas do caminho em cada
coluna); o arroz que cresce passo a passo (a altura conta a distância desde o poço).

**Coração:** duas medidas que só juntas decidem.

## A Pedreira — "as peças" (mais difícil que os terraços)

O tema da Pedreira é o corte da pedra: **o caminho foi cortado em pedaços**, e cada pedaço é uma
peça de pedra com a forma de um trecho do caminho (um reto de três, uma curva, um zigue-zague...).
Nada desenha o caminho inteiro: é preciso achar as peças pela pedreira e montá-las na cabeça, com os
poços e as regras do caminho — e a montagem é conferida para dar uma resposta só.

**Ensino:** os encaixes vazios na parede de onde os blocos saíram (o desenho, às claras); as peças
deitadas ao lado da moldura; os trilhos do vagonete e as agulhas (por onde o vagonete passa).

**Escondidos:** peças espalhadas pela pedreira; peças empilhadas que só se separam vistas de cima;
uma peça que falta (deduzir a última); trilhos com mais agulhas e voltas; peças de duas cores
misturadas de dois painéis; peças no fundo do poço de água; peças penduradas no guindaste.

**Coração:** peças e trilhos juntos; peças faltando e trilhos.

## O Jardim de Sebes — "ler o jardim" (mais difícil que a pedreira)

No jardim o caminho não aparece nem em peças nem em números: está **na lógica do jardim**, e cada
canteiro pede um jeito de ler.

- *Flores-cano*: cada flor diz por onde o caminho passa por ela — vermelha em linha reta de frente,
  amarela em linha reta de lado, e quatro cores para as quatro curvas. Fora do caminho as flores
  são das mesmas cores, soltas: só uma corrente de flores liga um poço ao outro.
- *Os sete erros*: dois canteiros iguais, um espelho do outro — o caminho são as casas onde eles
  diferem (de longe parecem idênticos).
- *O nó*: num jardim de nós, várias fitas de sebe se cruzam por cima e por baixo; o caminho é a fita
  que sai de um poço e chega ao outro.
- *A trepadeira*: na treliça coberta de trepadeiras emaranhadas, a de flor branca vai de um vaso ao
  outro.

**Ensino:** flores abertas só no caminho; flores-cano com poucas soltas; os sete erros pequenos.
**Escondidos e coração:** os mesmos jeitos de ler, maiores, com partes murchas, com cópias giradas
em vez de espelhadas, com mais fitas e mais trepadeiras — e dois juntos no coração.
