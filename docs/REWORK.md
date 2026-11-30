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
5. **O Jardim de Sebes** — tema: *o jardim* (sebes, flores, ancinho, chafarizes). *(feito)*
6. **O Templo das Areias** — pronto (o sol); é o nível fácil de referência.
7. **Os Penhascos dos Faróis** — tema: *o tempo e a luz que gira* (feixes, marés, sinais). *(feito)*
8. **O Vale dos Moinhos** — tema: *o vento e o tear* (cartões perfurados, o avesso do pano, engrenagens). *(feito)*
9. **O Lago Espelhado** — tema: *a água parada guarda* (o fundo visto do alto, o gelo, as redes). *(feito)*
10. **A Caverna Ressonante (10ª)** — *a caverna responde* (o eco das tentativas); final normal. *(feito)*
11. **A Cidadela (9ª)** — junta tudo, inclusive o da Caverna. *(feito)*
12. **A Torre do Céu (11ª, secreta)** — a mais difícil; final verdadeiro. *(feito)*
13. *(feito)* Ajustar o avanço no código: hoje a Caverna abre com sete totens (certo), mas o final está na Torre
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

No jardim o caminho não aparece nem em peças nem em números: está **no desenho do próprio jardim**, e
cada canteiro pede um jeito de ler. Três jeitos, cada um conferido para dar uma resposta só
(`tools/build-garden.ts`):

- *Pedaços de sebe*: todo canteiro de um parterre tem um pedaço de sebe baixa — reto, dobrado, ou uma
  ponta com uma bola podada. Os do caminho se juntam numa sebe só, de um chafariz ao outro; os outros
  estão soltos. Onde o jardineiro deixou crescer (uma moita), deduzir o que há por baixo. No jardim
  seco, os mesmos pedaços estão riscados a ancinho no cascalho, e as pedras escondem alguns.
- *O nó*: no jardim de nós, fitas de sebe se cruzam (uma passa, a outra é cortada); o caminho é a fita
  que sai de um chafariz e chega ao outro. Os nós altos só se leem do alto do mirante; bolas de buxo
  escondem alguns cruzamentos.
- *Os gêmeos*: dois parterres de flores, um feito do outro (espelhado, girado de um quarto, de cabeça
  para baixo), às vezes longe um do outro: o caminho é onde diferem. Vasos de pedra tapam canteiros —
  outros em cada cópia — e o que fica tapado nos dois se deduz.

**Ensino:** a sebe de chafariz a chafariz (às claras); todos os canteiros com pedaço; dois parterres
espelhados. **Escondidos:** sebes crescidas; o jardim seco; gêmeos girados nas pontas da alameda; o
nó; gêmeos com vasos; sebes maiores. **Do mirante:** nó alto; um gêmeo murado de sebe alta (só se vê
de cima) e o outro longe; jardim seco com pedras; nó com bolas de buxo; gêmeos de cabeça para baixo.
**Coração (dois de uma vez):** dois canteiros de sebe gêmeos, cada um crescido num lugar (o que um
esconde o outro mostra); um nó riscado no cascalho; gêmeos grandes girados e longe, cheios de vasos;
o maior nó sob bolas de buxo; sebes gêmeas, uma murada (vista do mirante).

## Os Penhascos dos Faróis — "o tempo e a luz que gira" (mais difícil que o jardim)

Aqui o caminho só aparece **no tempo**: é preciso esperar, olhar na hora certa, lembrar e decifrar.

- *Lampejos*: um farolete pisca uma cor para cada direção (vermelho norte, verde leste, amarelo sul,
  azul oeste — o norte é o alto do painel); um lampejo branco longo recomeça a mensagem. A rosa dos
  ventos com as cores só existe no primeiro. Depois: um lampejo por trecho reto (para onde vira, não
  quanto anda) e lâmpadas queimadas (os passos para um lado nunca aparecem) — conferidos para dar uma
  resposta só, lendo de qualquer um dos poços (`tools/build-beacon.ts`, `tools/find-signal.ts`).
- *O facho que aponta*: o farol de pedra para e aponta o facho para cada direção, sem cores.
- *A maré*: na piscina natural a maré sobe e desce (um minuto); na cheia só as pedras do caminho ficam
  de fora; a ressaca joga espuma por cima de algumas (deduzir).
- *A onda grande*: pedras logo abaixo do mar; só a onda grande quebra branca em cima delas; a névoa
  cobre parte da enseada.
- *O lampejo da lente*: a lente do farol grande, ao girar, joga o desenho num muro caiado por meio
  segundo a cada volta (às vezes metade num muro, metade noutro).
- *O rastro*: uma barra de lâmpadas girando em volta de um poste desenha o caminho com o rastro.

**Coração:** o facho apontando os trechos retos; maré e onda grande; a lente e a barra de lâmpadas;
trechos retos com lâmpada queimada; névoa no muro e o facho — só os dois juntos decidem.

## O Vale dos Moinhos — "o vento e o tear" (mais difícil que os penhascos)

Os moinhos movem uma tecelagem, e o caminho está na tecelagem:

- *Cartões perfurados*: cada cartão do tear é uma fileira; cada furo, uma casa do caminho; um ilhós de
  latão, um poço. O canto cortado fica em cima à esquerda quando o cartão está do lado certo (um
  cartão caído de bruços mostra o canto à direita e os furos espelhados); os entalhes na borda contam a
  fileira. Pendurados em ordem; passando um a um no tear; espalhados pelo vento; faltando (deduzir).
- *O avesso do pano*: a frente do pano no varal tem um bordado de enfeite — às vezes um caminho errado;
  o fio do caminho aparece no avesso, espelhado; dobras cobrem partes (deduzir).
- *As engrenagens*: no trem de engrenagens do moinho, as de latão estão na frente, as de ferro atrás, as
  duplas nos dois planos; lado a lado no mesmo plano, engatam. O caminho é o trem do eixo das velas
  até a mó (conferido para ter uma resposta só); com vento, giram todas as engatadas — inclusive
  soltas; tiradas (deduzir).

**Coração:** cartões pelo vale inteiro faltando dois; o maior trem; o maior pano mentiroso e dobrado;
o tear com as fileiras pares e as engrenagens com as ímpares; o avesso coberto e as engrenagens.

## O Lago Espelhado — "a água parada guarda" (mais difícil que o vale)

- *O fundo*: as pedras do caminho no fundo do lago. A água parada só mostra o fundo a quem olha bem de
  cima — do píer em cima delas, das torres nos deques, da torre da ilha; mais baixo, ela espelha o céu.
  Lodo cobre algumas (deduzir). Os poços: dois postes saindo da água.
- *O gelo*: blocos de gelo da casa do gelo, com bolhas presas em várias alturas, cada camada um desenho;
  o caminho é a camada mais funda, rente às linhas riscadas no chão do bloco — mexer a cabeça para
  separar as camadas. Rachaduras escondem casas.
- *As redes dos gêmeos*: o peixe grande atravessou as duas redes; cada uma tem também os seus próprios
  rasgos. O caminho está rasgado nas duas; uma malha remendada não diz nada (deduzir). As redes ficam
  longe uma da outra, às vezes em margens opostas.

**Coração:** o fundo com lodo e as redes por cima (só juntos); cinco camadas com rachaduras; as redes
mais gastas em margens opostas; o fundo quase todo no lodo; um bloco enorme.

## A Caverna Ressonante — "a caverna responde" (10ª, final normal)

A única área em que o mundo responde ao que se tenta: nada mostra o caminho; mande um caminho de
verdade (de poço a poço, sem encostar) e errado, e a caverna ecoa — num canteiro de cristais (azul onde
a casa acertou, vermelho onde errou), ou só contando os acertos nos anéis de um pilar, ou só onde o seu
caminho vira, ou contando os erros; às vezes espelhado (o eco bate na parede), longe (noutra galeria),
atrasado, ou com metade dos cristais quebrados. Terminar a Caverna é o final normal (a luz sobe da
cratera ao amanhecer, a Torre ainda escura). Terminar a Cidadela abre a Torre; terminar a Torre é o final
verdadeiro (a coroa acende e a onda de luz corre a ilha).

## A Cidadela — "todas as linguagens" (9ª)

Não ensina nada. Cada painel junta dois jeitos da ilha (três ou quatro na coroa), cada um mostrando só
uma parte do desenho: o sol no chão com areia por cima, as folhas com montes, o arrozal com arrozais
alagados, os encaixes da muralha com entulho, os canteiros gêmeos com vasos, o lampejo do farol (fora da
muralha norte) com névoa no muro, o avesso do pano com dobras, o gelo com rachaduras. Nenhum sozinho
decide; juntos, sim (conferido em `tools/build-citadel.ts`). Onde há cristais, a caverna responde o
resto. Os jeitos se espalham pelo pátio, pelos dois salões e, os da coroa, em volta da muralha.

## A Torre do Céu — secreta, a mais difícil (11ª)

Um patamar por painel, subindo a torre por degraus de luz; em volta de cada patamar, três a seis jeitos
da ilha (agora também os cartões perfurados e o rastro das lâmpadas, com fileiras faltando), nas
maiores grades do jogo (7×7 e 8×8). Nenhum par de jeitos decide — só todos juntos; nos últimos, a caverna
responde o que nenhum mostra. No alto, a lente gira. Terminar a Torre é o final verdadeiro.

## O Cofre Escondido (as constelações)

O painel do cofre também virou um caminho (9×9): o mapa de estrelas sob a cúpula mostra parte dele —
estrela onde o caminho passa, anel apagado onde não passa, nuvem onde não se sabe — e os cristais da
caverna contam o resto.
