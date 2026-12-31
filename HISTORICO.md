# Histórico das medidas e correções

[English version](HISTORY.en.md)

Como cada valor do Lemon Leaf chegou ao que é, com os erros encontrados no caminho. Os textos são os que estavam na
seção "Precisão" do [README](README.md), sem mudanças; lá ficou só o que vale hoje. As "rodadas" são as etapas de
revisão do projeto, em ordem. Um número que apareça aqui pode já ter mudado: em caso de diferença, vale o README.

## Dezembro de 2026: o zoom e as fontes

- **O zoom entra na célula que está sob o cursor.** Antes, onde quer que o cursor estivesse no bloco, a vista ia para
  a mesma célula do paliçádico, no meio. Agora qualquer coluna do paliçádico, célula do lacunoso ou par de
  células-guarda aberto pelo corte pode ser a célula em foco. Dos cortes e da face de baixo se chega a uma célula do mesmo
  ponto da folha.
- **A vista parada escorregava no corte.** Com o corte ligado e o centro da vista longe do meio da lâmina, ela andava
  sozinha: 4,4 mm em 12 s no corte longitudinal, com um campo de 0,63 mm. O ponto da lâmina era procurado na vertical, e
  não ao longo da normal da folha.
- **Fontes trocadas.** Saíram uma notícia da Abrafrutas (o citrumelo Swingle como principal porta-enxerto), trocada por dois
  artigos que dizem isso das mudas novas, e não dos pomares; uma tabela no ResearchGate que nunca foi aberta; e uma página da
  UC Davis que saiu do ar, trocada por dois artigos de microtomografia.
- **A cor da folha foi medida de novo**, com os valores RGB gravados no README. A comparação anterior não guardou os números.
- **Cloroplastos das células-guarda: de 12 para 6 por célula.** O 12 vinha de uma revisão geral, e o projeto dizia não haver
  contagem em *Citrus*. Há uma, em limoeiro, incerta, mas que aponta para menos.
- **A busca responde ao Enter também no motor do Safari**, e repete um termo já buscado.

## Rodadas de revisão

- **Tamanho das aréolas: agora vem de medida em folha de limoeiro.** O tamanho das aréolas deixou de ser uma
  descrição ("~0,4 mm") e passou a sair do **número de aréolas** (*vein-islet number*), uma medida clássica de
  farmacognosia: quantas malhas fechadas de nervura cabem em 1 mm² de lâmina, contadas entre a nervura central e a
  margem. Em *Citrus limon* foram contadas **16,0 no ápice, 17,3 no meio e 17,0 na base** (Gupta e Singh 2019).
  Em outras espécies de *Citrus* os valores são da mesma ordem: laranjeira 'Jaffa' 10,0–**13,5**–16,5 e toranjeira
  'Redblush' 8,0–**9,5**–14,0 (Sohi e Shri 2018, tabela lida no PDF), e pomelo ~9,5–10,3 (visto só em resumo de busca). O modelo usava
  aréolas de 0,42 mm, isto é **5,7 por mm² — abaixo de todas as espécies medidas**. Passou a 0,25 mm, ou seja
  **16 por mm²**, o valor do limoeiro. **Cuidado com a fonte do limoeiro:** o mesmo artigo traz uma tabela de
  estômatos que não se sustenta — dá 606–711 por mm² na face de **cima** e ~290 na de baixo, contra o próprio texto
  dele ("upper epidermis devoid of stomata") e contra o fato, bem estabelecido, de a folha de *Citrus* ser
  hipoestomática; também diz estômatos paracíticos, onde as outras fontes dizem anomocíticos. Nada de estômatos foi
  tirado dele. **Confirmado depois (rodada 26) em folha de limão:** um estudo anatômico feito em folhas frescas de
  *Citrus limon* descreve a folha como dorsiventral, a lâmina como hipoestomática e o aparelho estomático como
  **anomocítico** (Cheryatova e Makhova 2021; só o resumo pôde ser lido). **Essa conclusão foi desfeita na rodada 29,
  e deixo a história à vista:** eu havia escrito que o paracítico do Gupta e Singh era o ponto fora da curva. Não é.
  Ogundare e Saheed (2012), em folhas **frescas** de *Citrus limon*, descrevem os estômatos da face de baixo como
  *"abundant, largely paracytic, circular or elliptic in shape"*. Ficam então **duas fontes em limão dizendo
  paracítico contra uma dizendo anomocítico** — e a que diz anomocítico é justamente a única que não pude ler além
  do resumo. O ponto está **em aberto**, não resolvido, e o texto do painel do estômato foi corrigido para dizer
  isso em vez de afirmar o anomocítico. O desenho das células-guarda não foi mexido: mudar a anatomia desenhada por
  causa de um ponto em disputa seria trocar um palpite por outro. O número de aréolas é outra medida, e cai dentro do que as outras espécies mostram, por isso foi usado.
- **Densidade de nervuras.** Medida no próprio modelo (somando as poligonais das nervuras e a rede de
  veinlets, sobre os 2.482 mm² de lâmina): **9,8 mm de nervura por mm² de folha**, sem contar a nervura
  central — ao todo uns 24,5 m de nervura numa folha (sem as terminações livres seriam 8,0 mm/mm² e uns 20 m). Desse
  total, **93% vem das nervuras miúdas que fecham as aréolas ou terminam dentro delas**, o que bate com a regra geral de que as nervuras menores respondem por mais de 80% do comprimento
  total em angiospermas (Sack e Scoffoni 2013). A distância média de um ponto da lâmina à nervura mais próxima
  é de 0,04 mm, e 98,4% da lâmina fica a menos de 0,2 mm de alguma nervura. As exceções são duas faixas finas
  onde o modelo não desenha veinlets: sobre a nervura central e os 0,12 mm mais externos da margem; na base
  estreita da folha, essa faixa da margem chega a ficar a 4 mm de qualquer nervura. Numa folha real haveria
  nervuras ali.
  **Como esse número foi parar aqui.** Ele não foi escolhido: é consequência do tamanho das aréolas, que veio da
  contagem em folha de limoeiro (item acima). Antes de essa contagem ser achada, o modelo dava 5,0 mm/mm², e isso
  já parecia baixo: é exatamente o limiar que a revisão de Sack e Scoffoni usa para separar as angiospermas de
  densidade alta (> 5 mm/mm²), e Sack et al. (2014) situam a angiosperma típica entre 7 e 10. Com as aréolas
  corrigidas, o modelo caiu dentro dessa faixa sem que ninguém mirasse nela — duas medidas independentes
  (número de aréolas e densidade de nervura) passaram a concordar.
  **O que continua faltando:** nenhum valor de densidade de nervuras medido em *Citrus* foi encontrado com o
  número publicado. Hernandez-Santana et al. (2023) mediram limoeiro, laranjeira e toranjeira, mas os valores por
  espécie aparecem só num gráfico de caixas; o texto dá apenas o da amendoeira (11,51 mm/mm²), maior que o das
  demais. Então os 9,8 mm/mm² descrevem o desenho, e o que os sustenta é a contagem de aréolas e de terminações, não uma medida
  direta de densidade.
- **As células da epiderme de baixo eram pequenas demais, e quem mostrou isso foi o índice estomático (rodada 29).**
  Ogundare e Saheed (2012) mediram, em folhas **frescas** de *Citrus limon*, um **índice estomático de 11,2 % a 23,7 %**
  — a proporção entre estômatos e o total de estômatos mais células epidérmicas, que é uma razão, e por isso não
  depende de ampliação nem de calibração. O modelo dava **7,0 %**: com a grade de 12,5 µm, 6.400 células por mm²,
  menos os ~16,5 % descartados junto aos estômatos, dão 5.343 células contra 400,6 estômatos. Fora da faixa.
  **O que estava errado era o tamanho das células, não o número de estômatos:** os 400 por mm² são medida em
  limão-cravo, a própria espécie modelada, e puxá-los para 674 só para fechar a conta seria contrariar a medida
  mais direta que o projeto tem. A grade passou de 12,5 para **16,5 µm**, a menor correção que põe o modelo dentro
  da faixa: 3.066 células por mm² e **índice de 11,6 %**. A mudança bate, de forma independente, com as células que
  o mesmo artigo mediu na face de baixo (13,8–44,9 × 6,9–13,8 µm): 272 µm² por célula. **De quebra, a face de cima
  foi conferida:** as células medidas em cima dão 17,3–31,1 × 6,9–13,8 µm, e a grade dela, hexagonal, é de 17 µm, ou
  ~250 µm² por célula, a mesma no bloco 3D e no corte. (Os 16,5 µm da face de baixo são de uma conta de grade quadrada; na
  grade hexagonal do desenho a mesma área pede 17,7 µm.) O texto do painel da epiderme abaxial dizia "células menores": foi corrigido, porque
  a medida mostra que elas não são menores que as de cima, são mais variáveis.
- **A cor das duas faces, conferida contra descrições de cultivar de limoeiro (rodada 29).** As descrições de
  cultivar registram a cor da folha em códigos da carta RHS, que são lascas de cor padronizadas. Duas patentes de
  limoeiro, independentes, dão quase a mesma coisa. A do 'Glueck' (*Citrus limon*): *"Dark green blades (RHS 137A) are
  found on the upper surface and light green blades (RHS 146C) are found on the underside"*. A da PP36742:
  *"Color: Upper surface (adaxial): RHS N 137B (Green Group). Lower surface (abaxial): RHS 143C (Green Group)"*.
  **O modelo não foi ajustado por elas — foi conferido contra elas, e passou.** Lendo os pixels renderizados da
  lâmina (não o albedo do shader, porque a lasca RHS descreve a folha *como aparece*): a ponta da face de cima,
  menos iluminada, cai entre as duas lascas de cima (137A e 137B), e o meio é mais claro. No meio da face de baixo, contra
  a lasca 143C, o vermelho é idêntico e o verde fica a três pontos de 255. Nada foi mudado. (Os valores em RGB dessa
  leitura não ficaram gravados neste texto e não foram medidos de novo.) **Ressalva:** os valores em RGB das
  lascas vêm de uma tabela de aproximação de domínio público, não de uma conversão oficial da RHS, e a lasca é uma
  cor de superfície sob luz padrão, enquanto o pixel é o resultado da iluminação da cena; a comparação vale como
  ordem de grandeza e tendência, não como colorimetria.
- **Glândulas de óleo: densidade e tamanho vêm de folha de limoeiro.** Cavidades secretoras típicas de Rutaceae,
  distribuídas na lâmina a ~0,67 mm umas das outras, com **114–165 µm de diâmetro (média 139,6 µm)** — ao todo
  **~5.000 na folha**, ou **2,0 por mm²** dos ~2.500 mm² de lâmina. Os dois números saem da descrição de uma cultivar
  de limoeiro, 'Glueck' (*Citrus limon*), feita em **folhas diafanizadas e clarificadas** e coradas com violeta de
  cresila: *"density 1-2/mm², diameter 139.40±25.72 μm, with larger dimensions in the recesses of the margin of the
  blade (diameter 275.22±45.69 μm)"*. O modelo usa 2,0 por mm², **o topo da faixa**: como a fonte é a descrição de uma
  única cultivar e o "1–2" vem sem desvio (ao contrário do diâmetro), foi escolhida a menor correção que põe o modelo
  dentro da medida. **Antes o modelo tinha 2,94 por mm² e ~7.300 glândulas**, acima de tudo que se mediu, e o README já
  registrava que ele estava "no lado denso"; aquele valor não tinha fonte, era escolha de desenho. O diâmetro, que
  antes ia de 100 a 170 µm, foi centrado na média medida. Nenhuma contagem por mm² em folha de *Citrus* foi encontrada
  em artigo revisado por pares — nem em limão-cravo. A formação das glândulas de *Citrus* depende
  do gene LMI1, que também regula o recorte da margem da folha (Wang et al. 2024, visto em resumo);
  o painel da glândula menciona isso.
- **Quantos estômatos a folha tem, afinal: ~615 mil, e não 1 milhão.** Até a rodada 25 o projeto dizia "cerca de 1
  milhão", número que saía de multiplicar 400/mm² pelos 2.482 mm² de lâmina. Está errado, porque **não há estômatos
  sobre as nervuras**: o modelo não põe nenhum a menos de 21 µm da borda de um veinlet, nem sobre a nervura central,
  nem na faixa da margem. Contando de verdade, sobram **1.537 mm² livres de nervura (62% da lâmina)** e **~615 mil
  estômatos**, ou seja uma média de **~250 por mm² de folha inteira**, embora a densidade *entre* as nervuras continue
  sendo os 400/mm² medidos. É assim que se deve ler o valor medido: contagens de densidade estomática são feitas em
  campos de epiderme entre nervuras, não na folha toda. O erro ficou maior depois que as aréolas foram corrigidas na
  rodada 24 (de 5,7 para 16 por mm²): as nervuras miúdas passaram a ocupar mais superfície, e o total caiu de
  ~720 mil para ~615 mil. **Incerteza:** quanto a nervura ocupa depende da largura dos veinlets, que o modelo põe em
  25 µm por descrição, sem medida em folha de limoeiro; se eles forem mais finos, sobra mais espaço e o total sobe.
- **As células do lacunoso estavam erradas, e foram precisas duas rodadas para acertá-las (31 e 32).**
  **O tamanho (rodada 31).** Allario et al. (2011) mediram, em **limão-cravo diploide** — a própria planta que
  este projeto desenha —, **518 ± 32 µm²** de área no corte para as células do parênquima lacunoso, contra
  **263 ± 10 µm²** para as do paliçádico: no lacunoso as células são as **maiores**, por quase dois para um. O
  modelo tinha a razão **invertida**, em 0,62. O que se confia aqui é a razão, e não cada número sozinho: ela dá
  **1,97** num conjunto de plantas e **2,12** no outro, e, por ser razão, **vale qualquer que seja a coluna do
  diploide** naquele artigo (veja a nota da bibliografia sobre as colunas trocadas). O viés de corte não explica
  uma inversão, porque age igual nos dois tipos de célula — um plano qualquer erra o equador e lê menos —, e por
  isso os 518 µm² são **piso, não teto**. **O paliçádico foi deixado como estava**, justamente por isso: 357 µm²
  no modelo contra um piso de 263 µm² é o que esse viés prevê, e não há ali o que corrigir.
  **A forma (rodada 32), e o que a rodada 31 quebrou.** A rodada 31 escalou a célula redonda antiga por 1,587 em
  todas as direções. Isso acertou a área e **quebrou outra coisa**: as fileiras passaram a 19,8 µm e sobraram só
  **7 camadas** de lacunoso na faixa de 132 µm. Mas em *Citrus × limon* o lacunoso tem **"de oito a dez camadas"**
  e o paliçádico **"duas, raramente três"** (Coutinho et al. 2026). Oito a dez camadas de uma célula redonda de
  26 µm simplesmente **não cabem** numa folha de 250 µm: as duas medidas só se conciliam se a célula for
  **achatada**. Ela ficou **larga e chata, de ~35 × 19 µm** — o que dá os mesmos 518 µm² de área e deixa
  **9 camadas** na faixa, dentro das 8–10 medidas. É também a forma que a literatura descreve para o lacunoso,
  lobada e anisotrópica, e não esférica (Borsuk et al. 2022). Uma **contagem de camadas** sobrevive ao
  encolhimento de material herborizado do mesmo jeito que uma razão sobrevive à calibração: por isso é ela que se
  usa daquele artigo, e não os tamanhos.
  **O resto.** O **limiar de ar não foi tocado** em nenhuma das duas rodadas, porque o próprio Allario mostra que
  é assim que esta espécie faz: entre as duas ploidias a área das células mudou ~1,7× enquanto a "% of lacunar
  area" ficou estatisticamente igual (28,0 contra 29,2). O tamanho da célula escala; a fração de ar, não. Os
  cloroplastos por célula do lacunoso foram de 26 para **83**, porque eles forram a parede e a superfície da
  elipsoide subiu de 856 para 2.724 µm² — fator 3,18, mais do que os 2,51 de um escalonamento simples, porque
  **célula achatada carrega mais parede por volume**, que é justamente por que o lacunoso é construído assim.
- **Quatro coisas do modelo confirmadas numa fonte nova, e na própria espécie (rodada 32).** Coutinho et al.
  (2026) descrevem o corte da folha de *Citrus × limon* e confirmam, de forma independente, quatro coisas que o
  projeto já desenhava a partir de fontes mais fracas ou de parentes: (1) **duas camadas de paliçádico**,
  "raramente três"; (2) **idioblastos com cristais de oxalato de cálcio sob as duas epidermes, e os de baixo
  menores que os de cima** — o projeto desenhava isso a partir de limão-rugoso (Storey e Leigh 2004), e agora há
  a confirmação em *C. limon*; (3) folha **hipoestomática**, com estômatos restritos à face de baixo; (4) na
  nervura central, um sistema vascular **em anel, parecido com um eustelo**, com medula parenquimática no centro,
  xilema em volta e floema por fora, **delimitado por fibras** — o projeto desenha exatamente esse anel com o
  anel de fibras, até aqui apoiado num resumo em russo (Cheryatova e Makhova 2021) e em Ogundare e Saheed (2012).
  Eles acrescentam que as **cavidades de óleo ficam predominantemente voltadas para a face de cima, mas também
  ocorrem na de baixo**; Ogundare e Saheed as davam como ausentes embaixo. **Cuidado com esta fonte:** o material
  é **herborizado e reidratado**, e o artigo é de técnica de preparo, não de anatomia. Por isso dela só se usam
  **contagens e feições qualitativas**, nunca medidas de tamanho.
- **Translucidez em luz natural: descartada por medida, não por gosto (rodada 32).** Folha de verdade deixa
  passar luz, e a lâmina deste projeto é **totalmente opaca** em luz natural — só o modo **Contraluz** mostra a
  luz atravessando. Antes de acrescentar translucidez, fui medir. Em **folhas maduras de laranjeira**
  (*Citrus sinensis*), média de 10 folhas, medidas na face de cima com espectrofotômetro DK-2A e corrigidas
  contra padrão de MgO, a reflectância, a transmitância e a absortância no pico verde de **550 nm** são
  **10 %, 2 % e 90 %** (Gausman, Cardenas e Hart 1972). **Dois por cento.** Folha de citros é grossa e coriácea:
  no visível, em luz natural, ela é opaca para efeito prático. Acrescentar um brilho de translucidez deixaria a
  folha **menos** fiel, não mais — por isso nada mudou. E o modo Contraluz, que precisa de luz forte por trás, é
  exatamente como se enxergam esses 2 % na vida real. No infravermelho próximo a história é outra — ~55 % de
  reflectância e ~40 % de transmitância entre 750 e 1350 nm —, mas isso o olho não vê e a tela não mostra.
  O mesmo relatório ainda apoia, de lado, duas coisas que o modelo desenha: o espalhamento dentro da folha
  acontece nas interfaces entre **parede hidratada e ar** (índices de refração 1,4 e 1,0), e folha **madura**,
  mais lacunosa, reflete ~5 % mais no visível que folha **jovem** compacta, justamente por ter mais espaços de ar.
- **Oclusão de contato entre as organelas e a parede (rodada 33).** Era a última lacuna de realismo
  registrada: dentro da célula aberta, cada organela parecia **colada** numa parede lisa, porque nada
  escurecia o encontro entre as duas. Luz que chega a um ponto de parede vem do alto aberto da célula; um
  ponto logo ao lado de um plastídio ou do núcleo enxerga menos desse alto, e por isso é mais escuro. Esse
  termo não existia. A oclusão em espaço de tela (SSAO) foi **descartada** na rodada 30 com um motivo que
  continua válido: este tecido é translúcido e desenhado em camadas, e a biblioteca usada aqui não traz
  passes de pós-processamento. A saída foi assar a oclusão **por vértice, em espaço de objeto**, na hora de
  construir: para cada vértice da parede somam-se as contribuições dos corpos próximos, com a mesma métrica
  de pegada que o tonoplasto já usava para drapejar sobre eles, só que com um núcleo mais estreito — o que
  aparece é a **auréola logo em volta** de cada corpo, porque atrás dele a parede está escondida de todo
  jeito. O valor vai num atributo novo (`aA`) e o shader da parede o aplica.
  **Custo medido, não estimado:** a função roda 5,3 ms sobre os 11.529 vértices de parede reais, contra os
  ~40 s que a construção do bloco levava quando isso foi medido — 0,013 % (com uma placa GTX 1650 SUPER ela leva ~3 s). Por quadro o custo é **zero chamada de desenho nova**:
  um atributo float a mais numa malha e uma multiplicação no shader. A distribuição do resultado tem a forma
  certa para uma oclusão: média 0,896, com 41 % da parede em penumbra e 9,5 % em fresta funda, em vez de um
  escurecimento geral. A primeira versão errou justamente nisso — com núcleo largo, 90 % da parede escurecia
  e o efeito virava um filtro cinza, perdendo o contraste em vez de ganhar; o núcleo foi apertado até a
  distribuição ficar correta.
- **O ritmo da viagem guiada, medido e acertado (rodada 34).** Cada voo da viagem carregava uma duração
  escrita à mão, qualquer que fosse a distância em escala que tivesse de vencer. Instrumentei o simulador
  para registrar a escala a cada passo de 1/60 s e medi os catorze trechos em que a viagem muda de zoom:
  a velocidade ia de **0,074 a 0,808 décadas de escala por segundo**, uma diferença de **onze vezes**. Os
  mergulhos longos disparavam e os pulos curtos se arrastavam. Entrou um **teto de velocidade de zoom** de
  0,42 décadas/s, logo acima da mediana medida (0,332), de modo que a maior parte dos trechos não muda e só
  os que corriam demais são contidos. O teto **só pode alongar** um voo, nunca encurtar: encurtar
  estragaria os trechos que são sobretudo uma volta em torno da folha, onde a pouca mudança de escala não é
  o assunto do voo. Resultado: entre os trechos dominados por zoom a diferença caiu de **3,9× para 2,3×**, e
  o trecho mais veloz de 0,808 para 0,48 décadas/s. A viagem ficou 1,8 s mais longa, de 63,6 s para 65,4 s.
  Há ainda uma trava: o teto não pode esticar um voo além de 2,5 vezes o que ele pediu. Sem ela, um recuo
  como "ver um estômato" a partir de dentro de um tilacoide, que atravessa ~4,6 décadas, passaria de 1,8 s
  para 11 s — deixaria de ser um voo e viraria uma espera. Nenhum trecho da viagem guiada chega a essa
  trava; o mais esticado precisa de 1,9×. **Isto não altera o zoom manual da roda do mouse**, que não passa
  por esses voos.
  Vale dizer o que **não** foi feito: eu pretendia calibrar isso pelo artigo clássico de navegação suave em
  escala (van Wijk e Nuij, 2003), mas não consegui ler o texto — o PDF redireciona para uma página vazia.
  Como não li, não usei: a constante aqui vem da mediana medida **neste projeto**, não de um número que eu
  não pude conferir.
- **O alvo do zoom: um valor que tinha dois papéis, e a trava que isso causava (rodadas 35 e 36).** Medindo
  o zoom manual em décadas de escala por segundo, uma roda **comum** anda a 0,788 de mediana com pico de
  1,435, mas uma roda **girada com força** chegava a 3,54 de mediana e **pico de 8,05** — a folha inteira
  até a membrana do tilacoide em cerca de dois segundos, cinco níveis passando sem que nada se leia. Pôr um
  limite de velocidade parecia simples. Não era: o limite **travava o zoom para dentro do corte**, que é o
  travamento que já tinha sido relatado aqui. Ele foi revertido, e a investigação achou duas causas, uma
  dentro da outra.
  **A primeira: decisões tomadas sobre a animação, não sobre o pedido.** Três pontos perguntavam "estamos
  fundo no corte?" lendo `view.L`, que é apenas onde a animação chegou. Como uma rajada de cliques cai toda
  num único quadro, `view.L` ainda nem se moveu quando a pergunta é feita. O ponto decisivo rodava a cada
  quadro: com o limiar em −1,45 e a vista partindo de −1,4, o zoom sem limite chegava a ≈−1,80 antes da
  checagem e passava; com limite andava 0,04, parava em −1,44 e o modo corte caía — o piso saltava para
  −2,85 e a vista ficava presa **para sempre**. Os três pontos passaram a ler a profundidade **pedida**.
  **A segunda, mais funda: `Lgoal` carregava o pedido E a permissão no mesmo valor.** A permissão se move
  enquanto a cena carrega (o piso é −2,85 até o bloco de tecido ficar pronto e −7,45 depois), então recortar
  o pedido contra ela **destruía o pedido**, e nada o trazia de volta. Uma roda comum escondia isso, porque
  os cliques seguintes reempurravam o alvo para baixo; uma roda em rajada gasta tudo num quadro e não tem
  com que empurrar. Por isso a vista parava em −6,00. Agora são três valores com papéis separados: o
  **pedido** (sem recorte, limitado só pelas pontas absolutas da escala), o **permitido** (derivado a cada
  quadro a partir do pedido e do piso, nunca guardado) e **onde a animação chegou**. Quando o bloco termina
  de construir e o piso cai, a vista **retoma a descida sozinha**, porque o pedido continuava intacto.
  **Resultado medido:** a roda forçada vai de pico 8,05 para **2,40 décadas/s**, uma queda de 70 %, e a roda
  comum fica intacta. O caso que parava em −6,00 agora alcança **−7,45**, o piso da escala. O caminho deixou
  de depender de velocidade **por construção**, e não por sorte de cronometragem — e por isso o orçamento de
  quadros do teste da roda rápida, que eu esperava ter de alargar, **não precisou ser tocado**.
- **A grade hexagonal lida como quadrada: 27 % de estômatos a mais do que o projeto dizia desenhar
  (rodada 36).** Na revisão geral, o painel do nível do mesofilo entregou o defeito sozinho: ele anuncia
  "neste bloco de 0,42 × 0,42 mm: ... 90 estômatos", e 90 em 0,1764 mm² são **510 por mm²**, enquanto o
  texto da face de baixo afirma ao usuário **~400 por mm², valor medido em limão-cravo**. Os dois números
  estão na mesma página e não fechavam.
  A causa é uma só, e vale para o arquivo inteiro: `jitterGrid` monta uma grade **hexagonal** — as fileiras
  ficam a `sp × 0,866` uma da outra —, mas toda conversão entre espaçamento e densidade tinha sido feita
  como se a grade fosse **quadrada**. Numa grade hexagonal cada célula ocupa `0,866 × sp²`, e não `sp²`:
  a densidade real é **1,1547 vez maior** que a conta. Daí o espaçamento de 47,4 µm, escolhido por
  `0,9 / 47,4² = 400,6 por mm²`, desenhar na verdade 462 por mm². O mesmo erro estava na epiderme de baixo,
  onde 16,5 µm tinha sido tirado de `16,5² = 272 µm²` por célula (a área medida em folha fresca de
  limoeiro), mas desenhava células de 236 µm², 13 % pequenas.
  Corrigido onde o erro de fato estava: as duas grades que vieram de uma **área ou densidade medida**
  passaram a 50,9 µm (estômatos) e 17,7 µm (epiderme abaxial). As outras três grades do arquivo — epiderme
  de cima, paliçádico e lacunoso — **não foram tocadas**, porque nelas o espaçamento é a *largura da
  célula*, que numa grade hexagonal é o próprio `sp`: ali não há conversão e não havia erro.
  **Medido no modelo rodando, antes e depois: 510 → 431 por mm² no bloco**, com o interior da grade agora em
  `0,9 / (0,866 × 50,9²)` = **401 por mm²**, que é a medida. Os ~8 % que sobram são efeito de borda de um
  bloco de só 420 µm, que conta as fileiras das duas pontas — artefato de contagem, não de densidade. O
  índice estomático **não se mexe** com a correção (11,5 %, dentro dos 11,2–23,7 % medidos), porque é uma
  razão e os dois termos escalavam pelo mesmo fator: foi por isso que o erro passou despercebido tanto
  tempo. Os comentários do código foram reescritos com a fórmula do 0,866, para o erro não voltar.
- **Uma tag de HTML aparecendo como texto no painel (rodada 37).** O usuário viu na tela, no verbete
  "Parede celular", um `<i>Citrus</i>` escrito por extenso, com as tags à vista. A causa não é um descuido
  isolado: **o projeto tem duas convenções de texto, e elas se parecem.** Os painéis montados em
  `src/main.js` passam por um template literal `tr` e são HTML de verdade, então ali o `<i>` funciona — há quatro
  usos legítimos dele, que devem ficar. Já os verbetes de célula, em `src/tissue.js` e `src/info.js`, são
  desenhados com `esc()`, que **escapa HTML de propósito**, para que texto de dado nunca vire marcação. Uma
  frase copiada de um lado para o outro levou a tag junto, e no destino ela virou texto visível.
  Corrigido tirando as tags: *Citrus* em texto puro, que já era a convenção do resto do arquivo — o verbete
  do cristal de oxalato, logo acima, escreve "A folha de Citrus" sem itálico. Os quatro usos de `main.js`
  não foram tocados. A correção exigiu cuidado num ponto: **cada chave do `src/en.js` é a frase portuguesa
  inteira**, então mudar só o `tissue.js` quebraria o pareamento e jogaria a frase na lista de não
  traduzidas; foram três lugares em sincronia (a frase, a chave e a tradução). Conferido na página rodando,
  nos dois idiomas: nenhuma tag literal no documento e `__untranslated` em zero. O `src/` inteiro foi
  varrido atrás de outros casos — havia exatamente este.
- **Anatomia do corte.** Espessura de ~250 µm (em limão-cravo foram medidos 231 e 242 µm), epiderme com idioblastos de
  cristais de oxalato de cálcio logo abaixo e outros menores sobre a de baixo, duas camadas de paliçádico, lacunoso com
  ~29 % de espaços de ar (em limão-cravo foram medidos 28 a 29 %; Allario et al. 2011) e células de ~500 µm² em corte, e
  feixes com bainha. As extensões da bainha até as duas epidermes, nas nervuras maiores do corte, são estimativa: nenhuma
  das fontes lidas as descreve em *Citrus*, e o bloco 3D não as desenha. Junto à nervura central, o paliçádico e o lacunoso afinam aos poucos sobre
  a lateral dela; a forma dessa passagem também é estimativa. Fora a espessura e a cutícula, são valores típicos de folhas de *Citrus*, não medidas desta espécie. As
  duas camadas de paliçádico batem com o que se descreve em *Citrus*, inclusive em limoeiro (duas camadas de
  paliçádico; Gupta e Singh 2019) e em pomelo (Tutushkina et al. 2025).
  **Correção de fonte (rodada 24), e a correção dela (rodada 26):** este README dizia que "as duas camadas de
  paliçádico e as ~8–10 de lacunoso batem com o descrito numa laranjeira (Tutushkina et al. 2025)". Na rodada 24 isso
  foi dado como errado em três pontos; **dois dos três estavam errados, e a frase original estava certa no essencial**.
  O que o artigo diz, literalmente, sobre a **laranjeira 'Uzbekistan'**: *"the palisade layer consisting of 2 rows and
  the spongy layer being multi-layered (8–10 layers)"*. É exatamente o que o modelo desenha, e a frase original
  procede. O erro da rodada 24 foi ter lido só a primeira contagem do artigo: ele traz **duas**, em trechos
  diferentes, e a outra é a do **pomelo**, com 2 de paliçádico e **14 a 18 de lacunoso**. O único ponto da correção
  que continua valendo: **o artigo não estudou limoeiro nenhum** (as espécies são pomelo, laranjeira 'Uzbekistan' e
  tangerina 'Medovka'), então as ~8–10 camadas do modelo têm fonte numa **laranjeira**, não em folha de limão.
  A distância entre 8–10 e 14–18 dentro do mesmo artigo mostra que o número varia bastante entre espécies de *Citrus*,
  e em limão-cravo não foi achada contagem. Depois apareceu uma em *Citrus × limon*: 8 a 10 camadas (Coutinho et al. 2026).
- **Cutícula.** Versões anteriores a desenhavam com 3,5 µm. Em laranja-azeda de estufa, a de cima mede ~1 µm, a mais fina de
  oito espécies; sem as ceras, a água atravessa a cutícula isolada ~140 vezes mais depressa (conta feita com a tabela 2 de
  Jetter e Riederer 2016). Em laranjeira 'Valência' a pleno sol ela é 1,7 a 1,9 vez mais grossa que em folhas protegidas
  (Bernardi et al. 2026). O desenho usa 1,5 µm em cima e 1 µm embaixo (estimativa). Outros autores a chamam de espessa, sem
  dar medida (Etxeberria et al. 2016). Para limão-cravo não foi achada medida.
- **Células e organelas.** De células da folha de *C. × limonia* só foram encontradas áreas médias em corte
  (paliçádico 263 µm², lacunoso 518 µm²). A forma e a disposição seguem micrografias publicadas de laranja-doce 'Valencia' (células estreitas e
  apertadas no paliçádico, células lisas e arredondadas em cadeias no lacunoso, idioblastos com
  cristais sob a epiderme, cavidade de óleo com várias camadas de epitélio, cloroplastos finos e
  curvos colados à parede) e de outras plantas. Os tamanhos lidos nas figuras são estimativas:
  cloroplasto de ~5 × 3,5 × 1,5 µm, mitocôndrias de ~0,7–1 µm. **A parede do mesofilo deixou de ser estimativa
  (rodada 27):** o código usava 0,32 µm (0,34 na célula em foco), e passou a usar **0,5 µm**, o valor medido abaixo. Em tangerina (*C. reticulata*, um
  dos pais do limão-cravo) foram medidos, em microscopia eletrônica, parede de 0,51 ± 0,07 µm, citoplasma de
  0,173 ± 0,002 µm e cloroplastos de 3,86 ± 0,17 µm de comprimento por 1,41 ± 0,10 µm de espessura (Tomás et al. 2013).
  A espessura do cloroplasto bate com o modelo, e **a parede agora é essa medida**, não mais uma leitura de figura — vale
  notar que 0,51 µm é das paredes mais grossas das quinze espécies, e é justamente o que o projeto conta sobre a
  difusão do CO₂ em *Citrus*, agora também no desenho; o comprimento medido é menor que os 5 µm do desenho, mas é
  medida feita em corte, e um corte ao acaso atravessa a placa fora do meio, dando um comprimento menor que o real.
  A mesma folha tem 200,7 ± 7,9 µm de espessura, **duas** camadas de paliçádico (55,7 µm) e lacunoso de 128,7 µm: as duas
  camadas e a proporção entre paliçádico e lacunoso do modelo batem com essa folha, embora a espessura seja a do limão-cravo. A célula em
  foco tem ~11 × 35 µm e dezenas de cloroplastos; o número vem da geometria (quantos cabem junto à
  parede). O vacúolo é ~70–80 % do volume em folhas de cevada e espinafre. Somando as células do bloco de tecido
  (paliçádico em duas camadas, com ~50–60 cloroplastos por célula, e lacunoso com ~83), o modelo tem ~1,5 a 2 milhões de
  cloroplastos por mm² de folha; numa lâmina de ~2.500 mm² são alguns bilhões. É uma conta do modelo, não uma contagem
  em limão-cravo. **Procurado na rodada 28 e não encontrado:** nenhuma contagem de cloroplastos por célula em folha
  de *Citrus* em artigo revisado por pares. As ~50–60 por célula de paliçádico que a geometria do modelo produz caem
  em cima do valor que se cita como típico de paliçádico em geral, mas isso é coincidência confortável, não fonte.
  No desenho elas cobrem ~60 % da parede. Em tangerina os cloroplastos cobrem 0,32 da superfície voltada para o ar (Tomás
  et al. 2013): as duas medidas não são a mesma, mas o desenho pode ter cloroplastos demais, e o painel diz isso.
- **Porta-enxerto, tristeza e morte súbita.** A tristeza chegou ao Brasil no fim dos anos 1930 e matou milhões de
  laranjeiras enxertadas em laranja-azeda; trocar a laranja-azeda pelo limão-cravo, tolerante, resolveu o problema, e
  em 2005 mais de 85% dos ~200 milhões de árvores do país estavam sobre ele. A morte súbita dos citros, vista em 1999 em
  Minas Gerais, matou ~1 milhão de laranjeiras até 2003. Atinge copas sobre limão-cravo e limão-volkameriano; as
  tangerinas Cleópatra e Sunki e o trifoliata parecem tolerantes. No porta-enxerto aparece uma mancha amarela forte no
  floema e o floema degenera na região da enxertia. O vírus CSDaV foi achado em 350 de 351 árvores doentes e em nenhuma
  de 161 de áreas sem a doença (Maccheroni et al. 2005); é o agente provável, sem prova completa. A proporção de 85% é de
  2005; depois da morte súbita o citrumelo Swingle avançou, e em 2022 já era o principal porta-enxerto de São Paulo
  (Abrafrutas 2022).
- **Forma e tamanho da folha.** Lâmina elíptica-lanceolada de 8,85 × 4,25 cm, com a maior largura um
  pouco abaixo do meio, base cuneada, ápice atenuado, margem inteira a levemente crenulada e um pouco
  enrolada para baixo, lâmina dobrada em V raso ao longo da nervura central e pecíolo de 13 mm estreitamente
  alado. Agora isso vem de **medida com régua, em limão-cravo**: duas folhas do pé que o projeto acompanha —
  um pé **identificado como limão-cravo pelo fruto** — deram lâminas de **95 × 45 mm e 82 × 40 mm**
  (razões 2,11 e 2,05). O modelo usa a média das duas, 88,5 × 42,5 mm (razão 2,08). É a primeira vez que o
  tamanho da lâmina vem de uma medida na própria espécie do projeto, e não de literatura sobre outra planta.
  São só duas folhas de um pé, medidas pelo dono do projeto; folhas de citros variam muito. Antes o modelo usava
  8,6 × 4,5 cm (razão 1,91), largo demais.
  Uma foto das mesmas duas folhas, medida contando os pixels verdes, concorda: razões de 2,00 e 2,05 cortando a
  lâmina a 20% da largura máxima, e 2,08 e 2,16 cortando a 10%. A foto também mostra que os 95 e 82 mm são só da
  lâmina: pela escala das larguras medidas, a lâmina dá 93,7 e 86,5 mm na foto, e com o pecíolo daria 112 e 99 mm.
  O ponto mais largo ficou a 0,53 e 0,47 do comprimento a partir da base; o modelo usa 0,476.
  **Correção de fonte:** as versões anteriores diziam que a lâmina de 89,6 × 53,3 mm fora medida em limão-cravo
  num estudo de Punjab. Está errado. Esses valores são de genótipos de **lima ácida** (*Citrus aurantifolia*) do
  noroeste da Índia (Kumari et al. 2021), onde a maior média de comprimento, 89,60 mm, é da JMU-Chet46 e a maior
  média de largura, 53,26 mm, é da JMU-Godd55 — ou seja, de plantas diferentes, e de outra espécie. Naquele estudo a
  razão comprimento/largura vai de 1,33 a 2,83 entre genótipos. Existe um estudo separado de cepas de limão-cravo,
  mas não foi possível abri-lo (o site recusa o acesso) e a tabela de folha dele é qualitativa.
  Folhas reais variam muito com a idade, a posição no ramo e o clone.
