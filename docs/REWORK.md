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

## Ordem

1. **O Despertar (prólogo)** — ensina o caminho: poços, um de largura, buracos, pares de cores; e a
   primeira leitura do mundo (a luz da janela, as pedras da praia).
2. **O Bosque Outonal** — tema: *a vida do bosque mostra o caminho* (folhas, bichos, árvores).
3. **Os Terraços** — tema: *a água dos terraços* (níveis, irrigação, névoa, colheita).
4. **A Pedreira** — tema: *a pedra* (cortes, camadas, poeira, guindastes, ecos no poço).
5. **O Jardim de Sebes** — tema: *o jardim* (sebes, flores, abelhas, ancinho, chafarizes).
6. **O Templo das Areias** — pronto (o sol).
7. **Os Penhascos dos Faróis** — tema: *o tempo e a luz que gira* (feixes, marés, sinais).
8. **O Vale dos Moinhos** — tema: *o vento* (pás paradas, cata-ventos, pipas, trigo).
9. **O Lago Espelhado** — tema: *a água parada* (sem repetir o reflexo do deserto: refração,
   o fundo, a névoa, as ondas).
10. **A Cidadela** — junta as ideias de todas as áreas, duas ou três de uma vez.
11. **A Caverna Ressonante** — o lugar secreto, o mais difícil: escuro e som.
12. **A Torre do Céu** — o fim.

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
