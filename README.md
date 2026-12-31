# Lemon Leaf — da folha à fotossíntese

[English version](README.en.md)

Visualizador 3D com zoom contínuo de uma folha de limão-cravo (*Citrus × limonia* Osbeck), da folha
inteira (~9 cm) até os complexos de proteína da membrana do tilacoide (~10 nm): cerca de 7 ordens de
grandeza. A visita começa na folha presa ao ramo, com o pecíolo alado, as nervuras e as glândulas de
óleo (os pontos translúcidos que se veem contra a luz). Sempre olhando a folha de cima, o zoom
desce pela epiderme, abre uma janela redonda na lâmina, mostra os tecidos cortados em degraus (corte
paradérmico), entra numa célula aberta do parênquima paliçádico com suas organelas, mergulha num
cloroplasto e termina na membrana de um tilacoide, onde a fase luminosa da fotossíntese é animada
passo a passo, como o disparo do potencial de ação no Brain Zoom. A hora do dia pode ser mudada em qualquer
nível, e uma nervura aberta mostra a água chegando pelo xilema e o açúcar saindo pelo floema. Também dá para virar a folha
e descer pela face de baixo até um estômato, e abrir uma glândula de óleo.

**Abrir no navegador:** <https://userhardt.github.io/LemonLeaf/>

## Como executar

Não precisa instalar nada. No Windows, basta dar dois cliques em:

```
iniciar.bat
```

No macOS, dois cliques em:

```
iniciar.command
```

No Linux, no terminal, dentro da pasta do projeto:

```
./iniciar.sh
```

Ou, no PowerShell (Windows):

```powershell
powershell -ExecutionPolicy Bypass -File serve.ps1          # abre http://localhost:8070
```

Se a porta 8070 estiver ocupada, o servidor usa a próxima livre (8071, 8072...) e mostra qual escolheu.

Use um navegador com WebGL 2 (Chrome ou Edge 80+, Firefox 114+, Safari 16.4+). O Three.js (r160)
está em `vendor/`, e a folha, os tecidos e o cloroplasto são gerados no próprio navegador, então
funciona offline. Abrir o `index.html` direto do disco (`file://`) não funciona, porque os
navegadores bloqueiam módulos ES nesse modo.

No macOS, na primeira vez, o sistema pode bloquear o `iniciar.command` por ter vindo da internet:
clique nele com o botão direito, escolha "Abrir" e confirme. Se os scripts perderem a permissão de
execução, rode `chmod +x iniciar.sh iniciar.command` ou use `bash iniciar.sh`.

## Níveis de escala

O zoom é um único valor contínuo (log₁₀ do campo de visão em metros). Não há troca de cena: cada
modelo é um sistema de coordenadas colocado no lugar real que ocupa na folha, e a mesma câmera
passa de um para o outro. Ao aproximar, a vista se endireita para olhar a lâmina de cima e assim
continua até o fim; arrastando, ainda dá para girar.

| Nível | Campo de visão | O que aparece |
|---|---|---|
| Folha inteira | ~10 cm | Folha no ramo jovem (afinando, com lenticelas e pontas cortadas), com espinho axilar curvo, gema axilar com escamas, pecíolo alado com pulvino na base e articulação contínua com a lâmina |
| Lâmina — nervuras e glândulas | 0,6–3 cm | Nervura central, ~11 pares de secundárias com alças junto à margem, terciárias, rede de nervuras menores, glândulas de óleo, margem quase inteira, estômatos e células da epiderme |
| Superfície — epiderme | 1–6 mm | A face superior vista de cima: células poligonais da epiderme (sem estômatos: a folha é hipoestomática), glândulas logo abaixo, nervuras menores quase invisíveis |
| Mesofilo — tecidos | 0,1–1 mm | Uma janela redonda se abre na lâmina sobre um bloco de 0,42 × 0,42 mm de tecido em 3D, cortado paralelamente à superfície em quatro degraus cada vez mais fundos: epiderme adaxial (e, através dela, os cristais de oxalato de cálcio dos idioblastos logo abaixo), paliçádico, lacunoso com os espaços de ar e epiderme abaxial vista por dentro, com os estômatos. Nervuras e glândulas aparecem onde a folha as tem |
| Célula do paliçádico | 20–180 µm | Células abertas pelo corte, vistas por dentro: parede com lamela média, camada fina de citoplasma, cloroplastos em placa curva colados à parede (no corte: grana, amido, plastoglóbulos), núcleo com nucléolo, vacúolo com gotas de fenólicos. Na célula em foco, também mitocôndrias, peroxissomos, pilhas de Golgi e retículo endoplasmático, em movimento, e o CO₂ e o O₂ trocados com o espaço de ar |
| Cloroplasto | 1–20 µm | Envelope duplo, grana irregulares de 4 a 27 tilacoides, lamelas do estroma em hélice em volta deles e em lençóis perfurados entre eles, grãos de amido, plastoglóbulos presos às bordas dos tilacoides, RuBisCO, ribossomos e DNA. Em volta, o citoplasma com retículo endoplasmático e mitocôndrias (posição e forma ilustrativas) e os outros cloroplastos da mesma célula, no lugar em que estão nela |
| Tilacoide — fotossíntese | 35 nm–1 µm | O tilacoide do topo de um granum, visto de cima: por uma janela aberta na membrana de cima aparecem o lúmen e a membrana de baixo com o PSII, as antenas LHCII, a plastoquinona e o citocromo b₆f; em volta, na membrana de cima, o PSI com a ferredoxina e a FNR, a ATP sintase girando e a RuBisCO no estroma |

### O ciclo de Calvin

No painel do cloroplasto e do tilacoide, **Ver o ciclo de Calvin, carbono por carbono** (ou a busca) abre um esquema
animado de três voltas do ciclo: 3 CO₂ entram, 9 ATP e 6 NADPH são gastos e sai um açúcar de 3 carbonos. Cada
carbono é desenhado, e os que vieram do CO₂ aparecem em amarelo até a regeneração. Clicar numa fase vai até ela. À noite o
ciclo fica parado.

### A fotorrespiração

**Fotorrespiração** (painéis da célula, do cloroplasto e do tilacoide, ou a busca) abre outro esquema: o que acontece quando a
RuBisCO fixa O₂ em vez de CO₂. O desvio passa pelo cloroplasto, pelo peroxissomo e pela mitocôndria. De cada 10
carbonos que entram, 9 voltam e 1 se perde como CO₂. À noite também para.

### Dia e noite

O controle **Hora do dia** (embaixo, à esquerda; no celular, o botão com o sol) vale para todos os níveis. O
botão ▶ deixa o dia passar (24 horas em 48 segundos).

| Hora | O que muda |
|---|---|
| Amanhecer | Os estômatos se abrem, o amido está quase no fim |
| Manhã | Estômatos bem abertos, fotossíntese perto do máximo |
| Meio do dia | Os estômatos se fecham em parte (depressão do meio-dia) |
| Entardecer | Estômatos se fechando, grãos de amido no maior tamanho |
| Noite | Estômatos quase fechados; a fotossíntese para; na célula, entra O₂ e sai CO₂ (só respiração); o amido é gasto e o floema continua levando açúcar |

Em **Ver um estômato** (painel do mesofilo, ou a busca) o poro é visto de perto, com o CO₂ entrando e o vapor de
água saindo.

Na célula do paliçádico, os cloroplastos do fundo das células vizinhas vão para as paredes laterais quando o sol
fica forte e voltam ao fundo com luz fraca e à noite.

### A face de baixo

**Ver a face de baixo** (controles da folha, ou a busca) vira a folha. Dali o zoom desce pela epiderme abaxial, com
células alongadas e os estômatos entre elas, até um estômato visto de fora: as duas células-guarda, o rebordo de
cutina e o poro, que abre e fecha com a hora do dia. Por esse lado o zoom termina na superfície; **Ver por dentro
da folha** leva ao mesmo tipo de estômato visto do mesofilo.

### A glândula aberta

**Abrir uma glândula de óleo** (painéis da glândula e do mesofilo, ou a busca) corta uma cavidade perto do meio: a
bainha de células tabulares, as camadas de epitélio secretor, as células que se projetam para dentro e o óleo.

### A nervura aberta

**Abrir uma nervura** (painéis da folha, do mesofilo e da célula, ou a busca por xilema ou floema) leva a uma
nervura secundária desta folha, aberta de cima em duas profundidades lado a lado. De um lado, o **xilema**: vasos com
anéis e hélices de lignina ou parede pontoada, e a água correndo da nervura central para a margem e saindo para o
mesofilo. Do outro, mais fundo, o **floema**: tubos crivados com placas crivadas, células companheiras, e a
sacarose entrando do mesofilo e correndo no sentido contrário. Em volta, a bainha do feixe. O ritmo da água
segue a abertura dos estômatos; o do açúcar diminui à noite, mas não para. O painel conta também como o greening (HLB) entope o floema.

### A folha com greening

**Folha com greening (HLB)** (controles da folha, painéis ou busca) mostra a mesma folha doente, em todos os níveis até o
cloroplasto: na lâmina, o mosqueado amarelo e assimétrico, também contra a luz; na nervura aberta, a calose nas placas crivadas, as
bactérias nos tubos, as células companheiras colapsadas e o açúcar quase parado; nas células e no cloroplasto, o
amido acumulado, que quase não diminui à noite; no corte transversal, o amido, o floema colapsado e o verde que amarela
onde a folha tem manchas. O mesmo botão volta à folha sadia, e o link da vista guarda a escolha.

### A fotossíntese animada

No nível do tilacoide, o botão **☀ Iluminar** (ou a tecla espaço) começa um ciclo de 9 etapas,
mostradas também na lista do painel:

1. Um fóton é absorvido pela antena LHCII e a excitação chega ao centro de reação P680 do PSII.
2. P680 cede um elétron à feofitina e às quinonas QA e QB.
3. O complexo de Mn₄CaO₅ quebra a água: 2 H₂O → O₂ + 4 H⁺ (no lúmen) + 4 e⁻.
4. A plastoquinona reduzida (PQH₂) leva os elétrons ao citocromo b₆f e libera prótons no lúmen
   (ciclo Q).
5. A plastocianina leva o elétron pelo lúmen até o PSI.
6. Um segundo fóton excita P700 no PSI.
7. A ferredoxina e a FNR reduzem NADP⁺ a NADPH, no estroma.
8. Os prótons voltam ao estroma pela ATP sintase: o anel c₁₄ gira e a cabeça α₃β₃ forma ATP.
9. No estroma, a RuBisCO fixa CO₂ (ciclo de Calvin), usando o ATP e o NADPH.

Na folha real, a absorção leva femtossegundos a picossegundos e a etapa mais lenta (no citocromo
b₆f) leva milissegundos: a animação está muito desacelerada. Com **automático** marcado, um novo
ciclo começa a cada 16 s, mas só de dia. Com a preferência "reduzir movimento" do sistema, nada começa sozinho.

## Controles

- **Roda do mouse / pinça**: zoom em direção ao cursor. **Arrastar**: girar. **Botão direito ou
  Shift + arrastar**: mover. **Duplo clique**: aproximar. **Setas, + e −**: girar e aproximar.
- **Clique** numa parte da folha ou numa célula do bloco 3D para ver o que é. Na lâmina, o botão
  **Mergulhar neste ponto** desce até o tecido naquele lugar.
- **Cor**: natural, contraluz (as glândulas de óleo aparecem como pontos claros, como ao olhar a
  folha contra o sol) ou nervuras coloridas por ordem.
- **Hora do dia**: luz, estômatos, amido, trocas de gás e fluxo nas nervuras (ver acima).
- **No celular e no tablet**: um dedo gira, dois movem e aproximam (pinça), dois toques rápidos aproximam. Com o
  aparelho em pé a folha fica em pé; deitado, o painel vai para o lado. As proteínas são desenhadas com menos
  facetas, e a resolução cai sozinha se o aparelho não der conta.
- **Ver a face de baixo / de cima**: vira a folha.
- **Corte**: plano transversal ou longitudinal que atravessa a folha inteira, com os tecidos na face.
  Com o cursor na face cortada, o zoom entra nela, de frente, até um campo de ~50 µm, com as células; arrastar com o botão
  direito anda ao longo do corte, e o controle deslizante leva a vista junto. Fora da face, o zoom entra pela superfície.
  Ligado de perto, o corte leva a vista até ele. Os botões de nível continuam indo ao tecido em 3D.
- **Busca**: partes da folha, tecidos e moléculas, sem precisar de acento.
- **Viagem guiada**, **⌂** (voltar à folha) e **Copiar link** (link que reabre a mesma vista, até o
  mesmo cloroplasto).

- **English / Português**: troca o idioma da página sem perder a vista. `?lang=en` no endereço abre direto em inglês;
  a escolha fica guardada no navegador.

## Testes

A pasta `tests/` tem testes que abrem o aplicativo num Chromium sem janela (Playwright), com WebGL
por software. Eles conferem o carregamento da folha, a viagem guiada até o tilacoide, o zoom
contínuo pela roda (também com a roda girada rápido: a vista tem de chegar à membrana olhando de
cima, sem ficar parada no estroma vazio), os botões de nível, a busca sem acento, o link da vista (volta ao mesmo
cloroplasto), a preferência "reduzir movimento", a versão em inglês (nenhum texto sem tradução), o foco da janela "Dados e fontes", o ciclo do dia (com os cloroplastos que mudam de lugar), a
nervura aberta, a folha com greening (também no corte), o zoom até as células nas faces dos cortes transversal e longitudinal, o contorno redondo da nervura central, a face de baixo, a glândula aberta, a conta dos carbonos dos dois esquemas, o toque duplo, a pinça e o layout de celular, em pé e deitado. Qualquer erro de script ou mensagem de erro no console reprova o teste. A viagem e os voos
usam o modo de simulação do aplicativo (`?debug&sim=tour`, `?debug&sim=level&to=6`,
`?debug&sim=zoom`): a lógica real de cada quadro roda a 60 passos por segundo sem desenhar.

O GitHub Actions roda os testes a cada envio (`.github/workflows/testes.yml`) e confere se a janela
"Dados e fontes" do `index.html` está em dia com este README. Localmente, basta o Node.js 20+ (o servidor dos testes, `tests/servidor.mjs`, é em Node):

```
cd tests
npm install
npx playwright install chromium
npx playwright test
```

Para rodar em outro motor, instale-o (`npx playwright install firefox webkit`) e defina a variável `NAVEGADOR` como
`firefox` ou `webkit` (o motor do Safari). Os três motores foram testados no Windows; num Safari ou celular de
verdade, ainda não.

A janela "Dados e fontes" é gerada a partir das seções "Origem dos dados" e "Bibliografia" deste
README por `powershell -ExecutionPolicy Bypass -File tools/build-sources.ps1`, que também gera a versão em inglês
(`sources.en.html`) a partir do `README.en.md`.

Os textos da página são escritos em português no código; a tradução de cada um está em `src/en.js`, pela frase em
português. Ao mudar um texto, mude também a chave e a tradução lá.

## Precisão

O que segue dados publicados para *Citrus × limonia* ou para o gênero, e o que é aproximação:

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
- **Nervação.** Padrão broquidódromo, típico de *Citrus*: secundárias que se ligam em alças perto da
  margem, intersecundárias, terciárias e aréolas de ~0,25 mm com terminações livres. O número de
  pares (~11) e o desenho de cada nervura são gerados por regras, não copiados de uma folha.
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
  veinlets, sobre os 2.482 mm² de lâmina): **7,9 mm de nervura por mm² de folha**, sem contar a nervura
  central — ao todo uns 20 m de nervura numa folha. Desse total, **91% vem das nervuras miúdas que fecham as
  aréolas**, o que bate com a regra geral de que as nervuras menores respondem por mais de 80% do comprimento
  total em angiospermas (Sack e Scoffoni 2013). A distância média de um ponto da lâmina à nervura mais próxima
  é de 0,04 mm, e 98,5% da lâmina fica a menos de 0,2 mm de alguma nervura. As exceções são duas faixas finas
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
  demais. Então os 7,9 mm/mm² descrevem o desenho, e o que os sustenta é a contagem de aréolas, não uma medida
  direta de densidade.
- **Nervura central e pecíolo.** A nervura central tem ~1 mm de largura no meio da lâmina e o pecíolo ~1,45 mm, como
  medido em limão-cravo diploide (1,02 e 1,47 mm; Allario et al. 2011). O afinamento da base à ponta é estimado.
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
  foi conferida e não precisou de nada:** a grade dela já era de 16 µm, ou 256 µm², e as células medidas em cima
  dão 17,3–31,1 × 6,9–13,8 µm. O texto do painel da epiderme abaxial dizia "células menores": foi corrigido, porque
  a medida mostra que elas não são menores que as de cima, são mais variáveis.
- **A cor das duas faces, conferida contra descrições de cultivar de limoeiro (rodada 29).** As descrições de
  cultivar registram a cor da folha em códigos da carta RHS, que são lascas de cor padronizadas. Duas patentes de
  limoeiro, independentes, dão quase a mesma coisa. A do 'Glueck' (*Citrus limon*): *"Dark green blades (RHS 137A) are
  found on the upper surface and light green blades (RHS 146C) are found on the underside"*. A da PP36742:
  *"Color: Upper surface (adaxial): RHS N 137B (Green Group). Lower surface (abaxial): RHS 143C (Green Group)"*.
  **O modelo não foi ajustado por elas — foi conferido contra elas, e passou.** Lendo os pixels renderizados da
  lâmina (não o albedo do shader, porque a lasca RHS descreve a folha *como aparece*): a face de cima vai de
   na ponta, menos iluminada, a  no meio, e as duas lascas de cima são  (137A) e
   (137B) — a ponta cai entre as duas. A face de baixo dá  no meio, contra  da lasca 143C:
  o vermelho é idêntico e o verde fica a três pontos de 255. Nada foi mudado. **Ressalva:** os valores em RGB das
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
- **Estômatos.** A folha de *Citrus* é hipoestomática (estômatos só na face inferior). A densidade
  usada (400/mm²) e o tamanho do estômato (comprimento × largura de ~290 µm²) foram medidos em limão-cravo diploide
  (400 ± 27/mm² e 290 ± 25 µm², plantas de 6 meses; Allario et al. 2011). Em outras espécies de *Citrus* a densidade vai de
  420 a 686/mm². As células
  comuns da face de baixo (~21 × 12 µm) estão na faixa medida em *C. limon* (13,8–44,9 × 6,9–13,8 µm). A abertura do poro
  (até ~4,4 µm de largura) e a disposição regular dos estômatos são aproximações.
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
- **Glândula aberta.** Em *Citrus* a cavidade tem 3 a 5 camadas de células epiteliais e mais 3 a 5 de bainha, de parede
  grossa (Turner e Lange 2015, sobre toranja, que descreve assim as glândulas de toda a parte aérea); o desenho usa
  quatro e quatro. O número exato em folhas de limão-cravo não foi medido. Como a cavidade se forma é discutido: só por
  afastamento das células (esquizogenia) ou também por ruptura das de dentro (lisigenia). Estudos com fixação melhor
  acharam o epitélio inteiro e atribuem a ruptura ao preparo. Em folha de limão, um estudo farmacognóstico descreve
  as cavidades como **lisígenas**, redondas, formadas tanto no paliçádico quanto no lacunoso (e no pecíolo), com as
  células secretoras sofrendo autólise (Cheryatova e Makhova 2021, resumo). Vale como voz da própria espécie, mas não
  encerra a discussão: é justamente o tipo de preparo de rotina que o outro lado aponta como causa do artefato. No desenho só ficou parte do óleo, para que se vejam as células.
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
  ~40 s que a construção do bloco já leva — 0,013 %. Por quadro o custo é **zero chamada de desenho nova**:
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
  Como não li, não citei: a constante aqui vem da mediana medida **neste projeto**, não de um número que eu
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
  cristais de oxalato de cálcio logo abaixo, duas camadas de paliçádico, lacunoso com ~35 % de espaços de ar e feixes com
  bainha e extensões. Fora a espessura e a cutícula, são valores típicos de folhas de *Citrus*, não medidas desta espécie. As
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
  e não foi achada contagem em *C. limon* nem em limão-cravo.
- **Feixes cortados ao comprido.** No corte longitudinal os vasos aparecem deitados, com perfurações simples, como descrito no
  lenho de laranjeira (Hassanpoor Tichi et al. 2020). Na nervura central os elementos de vaso têm ~200 µm e as fibras ~700 µm: em
  laranjeira foram medidos ~213 µm (Eromosele 2016, citado no mesmo artigo) e 0,65–0,76 mm, mas no **tronco**; na nervura de
  uma folha podem ser mais curtos. A placa crivada é desenhada como uma parede transversal única. Entre árvores e
  arbustos há placas simples e compostas, e a simples acompanha tubos de elementos mais curtos (Liesche et al. 2017); qual é a
  de *Citrus* não foi conferido. O comprimento dos elementos crivados, das companheiras e do parênquima, a largura das fibras
  e o passo dos anéis são estimativas.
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
  (paliçádico em duas camadas, com ~50–60 cloroplastos por célula, e lacunoso com ~26), o modelo tem ~1,5 a 2 milhões de
  cloroplastos por mm² de folha; numa lâmina de ~2.500 mm² são alguns bilhões. É uma conta do modelo, não uma contagem
  em limão-cravo. **Procurado na rodada 28 e não encontrado:** nenhuma contagem de cloroplastos por célula em folha
  de *Citrus* em artigo revisado por pares. As ~50–60 por célula de paliçádico que a geometria do modelo produz caem
  em cima do valor que se cita como típico de paliçádico em geral, mas isso é coincidência confortável, não fonte.
- **Caminho do CO₂ no mesofilo.** Folhas de *Citrus* são grossas, hipoestomáticas e compactas, e a condutância do
  mesofilo ao CO₂ (da câmara de ar até o cloroplasto) é baixa: em laranja-azeda (*C. aurantium*) baixa a ponto de limitar a
  fotossíntese no CO₂ do ar (Loreto et al. 1992). Mesmo nessas folhas, a resistência maior está na parede molhada e no
  citoplasma, e não nos espaços de ar (Syvertsen et al. 1995, citado por Jifon e Syvertsen 2003). O painel da célula conta
  isso. Em tangerina (*C. reticulata*), medida junto com outras catorze espécies, a condutância do mesofilo foi a menor de
  todas, e a anatomia explica: a parede do mesofilo tem 0,51 ± 0,07 µm (a segunda mais grossa das quinze) e os
  cloroplastos cobrem só 0,32 ± 0,02 da superfície das células voltada para o ar (S_c/S_m), a menor cobertura das quinze
  (Tomás et al. 2013, tabelas suplementares S4 e S5). Loreto et al. 1992 e Jifon e Syvertsen 2003 continuam vistos só em resumo.
- **Cálcio e cristais.** Em limão-rugoso (*C. jambhiri*), parente próximo, idioblastos grandes ficam logo abaixo da
  epiderme adaxial, alguns com cristais de oxalato de cálcio, e outros menores sob a abaxial; um idioblasto com cristal
  costuma estar ao lado de outro sem cristal, rico em potássio. O cálcio fica sobretudo dissolvido nos vacúolos do
  paliçádico e do lacunoso, e é baixo na epiderme e na bainha (Storey e Leigh 2004, por microanálise de raios X). No bloco
  3D os cristais ficam em idioblastos arredondados e incolores logo abaixo da epiderme, no alto da 1ª camada do
  paliçádico (~19 a 38 µm de profundidade), e são vistos através da epiderme no primeiro degrau; no corte transversal o
  idioblasto aparece no mesmo lugar, com uma coluna de paliçádico mais curta embaixo. Os idioblastos menores sob a
  epiderme abaxial e as células vizinhas ricas em potássio não estão desenhados.
- **Fotossíntese e seca do limão-cravo.** Em mudas de limão-cravo bem regadas foram medidos ~8,3 µmol de CO₂ m⁻² s⁻¹ e
  condutância estomática de ~0,17 mol m⁻² s⁻¹ (Santana-Vieira et al. 2016, tabela 1; o cabeçalho da tabela traz outra
  unidade para a condutância, a legenda traz esta). Na seca, o limão-cravo evita a desidratação e mantém o crescimento,
  mas chega antes ao ponto de murcha que a tangerina Sunki Maravilha, que tolera a desidratação. O painel da manhã usa o
  valor de fotossíntese; as curvas do dia continuam qualitativas.
- **Porta-enxerto, tristeza e morte súbita.** A tristeza chegou ao Brasil no fim dos anos 1930 e matou milhões de
  laranjeiras enxertadas em laranja-azeda; trocar a laranja-azeda pelo limão-cravo, tolerante, resolveu o problema, e
  em 2005 mais de 85% dos ~200 milhões de árvores do país estavam sobre ele. A morte súbita dos citros, vista em 1999 em
  Minas Gerais, matou ~1 milhão de laranjeiras até 2003. Atinge copas sobre limão-cravo e limão-volkameriano; as
  tangerinas Cleópatra e Sunki e o trifoliata parecem tolerantes. No porta-enxerto aparece uma mancha amarela forte no
  floema e o floema degenera na região da enxertia. O vírus CSDaV foi achado em 350 de 351 árvores doentes e em nenhuma
  de 161 de áreas sem a doença (Maccheroni et al. 2005); é o agente provável, sem prova completa. A proporção de 85% é de
  2005; depois da morte súbita o citrumelo Swingle avançou, e em 2022 já era o principal porta-enxerto de São Paulo
  (Abrafrutas 2022).
- **O corte em degraus** é um recurso didático: num corte real, cada profundidade é uma lâmina
  separada. As cores também são ilustrativas (o núcleo, por exemplo, é transparente sem corante), e o
  movimento das organelas e os marcadores de CO₂ e O₂ não estão em escala.
- **Ciclo do dia.** As curvas são qualitativas. A depressão do meio-dia foi descrita em laranjeiras e toranjeiras;
  em laranjeiras no clima subtropical, os estômatos se abrem mais entre 9 h e 10 h 30 (Ribeiro e Machado 2007). O consumo
  noturno de amido é alto em laranjeiras 'Valência' no verão (Ribeiro et al. 2012, resumo), mas a forma quase linear da curva
  vem de *Arabidopsis*. O quanto os estômatos de *Citrus* se fecham à noite varia: em laranja-azeda ficaram
  fechados no escuro, e em limão-rugoso (*C. jambhiri*) se abriram por ~20 min a cada 60–85 min. Para limão-cravo não foi
  achada medida. O limão-rugoso é a melhor referência disponível: como o limão-cravo, é um híbrido de *C. reticulata* com
  *C. medica* (Curk et al. 2016). Por isso é provável que o limão-cravo também perca alguma água à noite (em plantas C₃ e C₄
  em geral, 5–15 % da transpiração do dia), mas isso é uma inferência: o projeto usa o fechamento quase completo e não
  mostra as aberturas periódicas. As porcentagens do controle são do modelo, não medidas, e o tamanho do poro é aproximado.
  **O que fecha os estômatos ao meio-dia** ganhou apoio medido: em toranjeira e tangerina de campo, o ABA da folha não
  explicou a regulação estomática, e quem comandou o fechamento foi a hidráulica da planta (Romero-Trigueros et al. 2021;
  o mesmo trabalho achou a toranjeira isoídrica e a tangerina anisoídrica, porém iso-hidrodinâmica). Numa comparação de
  cinco fruteiras do Mediterrâneo, o limoeiro foi o que mais cedo parou de aumentar o fluxo de seiva conforme o ar
  secava — a 2,88 ± 0,16 kPa de déficit de pressão de vapor, contra 4,85 ± 0,22 da amendoeira e 4,28 ± 0,21 da oliveira —,
  com a menor condutância estomática máxima medida (0,11 mol m⁻² s⁻¹) e a menor condutância hidráulica da planta
  (1,25 mol m⁻² s⁻¹ MPa⁻¹) do grupo (Hernandez-Santana et al. 2023). ATENÇÃO: nesse trabalho **a laranjeira ficou no grupo
  dos valores altos**, junto da amendoeira e da oliveira, e entre as três espécies de *Citrus* as diferenças não foram
  significativas — então o limiar baixo é do limoeiro, não "dos citros". Para limão-cravo não há medida desse tipo.
  Isso justifica o texto do painel, não a forma da curva: as curvas do dia continuam qualitativas e simétricas em torno
  das 13 h, e nenhuma medida de histerese manhã/tarde em *Citrus* foi encontrada (o artigo das cinco fruteiras só diz que
  descartou os dados da tarde para evitá-la, citando um estudo em oliveira).
- **Nervura aberta.** O arranjo (xilema para a face de cima, floema para a de baixo, bainha em volta) é o de um feixe
  colateral. Nenhuma medida foi encontrada para nervuras secundárias de *Citrus*. No pecíolo do limão-cravo a célula do
  xilema tem em média 399 µm² (~22 µm de diâmetro), e em ramos de limoeiro os vasos têm 18–22 µm; como os vasos afinam
  em direção à ponta (em *Acer*, de 20–25 para 5–7 µm ao longo da folha), os ~8–14 µm usados são uma interpolação. Os
  tubos crivados (~5–6 µm) continuam sendo estimativa, na ponta fina da faixa geral de 5–20 µm. Os pontos de água e de sacarose são muito maiores que as
  moléculas, e a velocidade não está em escala (na planta, a seiva do xilema corre metros por hora, e a
  do floema, cerca de um). Em folha de laranjeira, um corante foi da lâmina ao pecíolo pelo floema a 3,9 ± 2,7 µm/s
  (~1,4 cm por hora), contando o tempo de entrar nele, bem menos que o valor geral (Etxeberria et al. 2016).
- **Greening (HLB).** A bactéria *Candidatus* Liberibacter asiaticus vive nos tubos crivados. Em brotos de laranjeira
  e toranjeira, a calose estreita os poros das placas crivadas: a abertura média cai de ~265 nm (planta sadia) para
  ~130 nm (infectada sem sintomas) e ~105 nm (com sintomas) na laranjeira; as formas redondas da bactéria, de até ~1 µm,
  não passam (Achor et al. 2020). Em folhas novas de laranjeira 'Valência', a calose aparece só no floema e cresce junto
  com o amido; as células companheiras morrem antes dos tubos crivados (Ma et al. 2022). Em folhas de campo, o floema de
  substituição ocupa ~66% da largura do floema no limoeiro 'Bearss' e ~15% na 'Valência', e o limoeiro acumula pouco
  amido (Deng et al. 2019). No caule de laranjeiras doentes, quanto mais depósitos de calose, mais devagar anda o floema
  (Welker et al. 2022, resumo). Folhas de laranjeira com sintomas têm 3,1 vezes o
  amido das sadias, com menos maltose e a quebra do amido prejudicada (Fan et al. 2010). As manchas amarelas atravessam
  as nervuras e são desiguais nos dois lados da folha (Jackson, ficha 230). Para limão-cravo nada disso foi medido.
- **Corte da nervura central.** Xilema e floema ficam em camadas em volta de uma medula, dentro de um anel incompleto de
  fibras (Deng et al. 2019, vários *Citrus*); o feixe também é concêntrico em tangerina e pomelo (Tutushkina et al. 2025). **Em folha de limão** (*C. limon*), a
  nervura central e o pecíolo trazem um feixe colateral de **secção em anel** (Cheryatova e Makhova 2021, resumo):
  é a forma que o modelo desenha, agora com fonte na própria espécie e não só em parentes.
  Em híbridos de *Poncirus* com *Citrus*, o anel é mais marcado embaixo e tem
  vãos largos nos dois lados; o floema de baixo mede ~52–75 µm num feixe de ~370–400 µm (Ammar et al. 2014). O desenho
  segue essas proporções; o do limão-cravo não foi visto. A posição dos vãos estreitos é ilustrativa.
- **Greening em limoeiros e em limão-cravo.** O greening atinge laranjeiras, limoeiros e outros *Citrus*. O levantamento de 2026 do
  Fundecitrus achou a doença em 48,08% das laranjeiras do cinturão citrícola de São Paulo e Triângulo/Sudoeste Mineiro (margem de 1,08
  ponto; 47,63% em 2025); o número é só de laranjeiras. Em limão-siciliano 'Femminello', em São Paulo, os sintomas em árvores doentes
  foram de 11% da copa em 2017 a 64% em 2021 (Cifuentes-Arenas et al. 2022). O limão-cravo é hospedeiro da bactéria e
  suscetível (Darolt et al. 2026, como porta-enxerto); em mudas enxertadas com a bactéria, foi classificado como suscetível, menos que a
  laranjeira 'Valência' (Kapourchali et al. 2026, pré-publicação). Entre 30 tipos de *Citrus* a bactéria se multiplicou em todos,
  com sintomas de intensidade variável (Folimonova et al. 2009, resumo). O aspecto exato da folha doente de limão-cravo não foi visto.
- **Corte da folha com greening.** Em *Citrus* sensíveis, o amido enche o paliçádico e o lacunoso, e na nervura central o
  parênquima e o floema, que colapsa, com paredes grossas e calose (Deng et al. 2019). Cores, quantidades e a posição
  exata dos grãos (na medula, por exemplo) são ilustrativas: num corte sem corante a calose não seria azul.
- **O que é ilustrativo na folha com greening.** O desenho exato das manchas e das nervuras amarelas, as cores (calose
  azulada, bactérias magenta), o número de bactérias, a fração de companheiras mortas (75%), o ritmo do açúcar (12% do
  normal) e quanto o amido ainda cai à noite. Os vãos das placas se estreitam para ~45%, na proporção medida na
  laranjeira. No cloroplasto em 3D os grãos crescem menos que 3 vezes, porque atravessariam os tilacoides. Não estão
  desenhados o floema de substituição, o parênquima inchado, a desorganização dos tilacoides nem o pecíolo amarelado.
- **Movimento dos cloroplastos.** Com luz fraca os cloroplastos se juntam nas paredes voltadas para a luz; com luz forte,
  fogem para as paredes paralelas a ela. A fuga depende da fototropina 2 e de filamentos curtos de actina que se refazem
  na borda da frente do cloroplasto (Kong et al. 2013). A velocidade é de ~0,3–1 µm/min no acúmulo e de até ~1–1,5
  µm/min na fuga (Wada 2016). Medidas em arabidopsis e samambaias, não em *Citrus*. No modelo, os três cloroplastos do fundo
  de cada célula vizinha à célula em foco vão para o pé das paredes laterais com o sol forte (entre ~8 h e ~9 h) e
  voltam ao fundo à tarde (entre ~15 h e ~16 h 30), com luz fraca e no escuro; em arabidopsis, no escuro, os
  cloroplastos do paliçádico ficam na parede de baixo (Wada 2016). O limiar de luz e as horas são escolhas do modelo.
  Os cloroplastos das paredes laterais, já paralelos à luz, e os da célula em foco não se movem.
- **Tilacoides.** Dimensões medidas por tomografia crioeletrônica em espinafre: membrana de 5,1 nm, lúmen de
  10,8 nm, vão de 3,2 nm entre tilacoides empilhados, 4–27 tilacoides por granum (média 10), PSII a
  ~1.400/µm² e citocromo b₆f a ~450/µm², os dois só nas membranas empilhadas.
- **Excesso de luz ao meio-dia.** Folhas de sol de laranjeira e toranjeira saturam com ~600–700 µmol de fótons m⁻² s⁻¹,
  cerca de um terço do sol pleno; a limitação pelos estômatos ficou abaixo de 25%, a dos outros fatores
  (calor e excesso de luz) passou de 40% nas folhas ao sol, e a fotoinibição reversível do
  fotossistema II foi maior nas folhas ao sol (Jifon e Syvertsen 2003, visto em resumo). O papel da zeaxantina na
  dissipação do excesso como calor vem da revisão de Demmig-Adams e Adams (1996), também vista só em resumo. O texto do
  meio-dia conta isso; não foi medido em limão-cravo.
- **Prótons e ATP.** Na luz, o lúmen fica entre pH ~5,8 e 6,5, e não abaixo de ~5,8 em condições normais (Kramer et al.
  1999). Com o estroma em pH ~8, a diferença é de ~2 unidades, ou seja, ~100 vezes mais H⁺, e não 1.000 vezes. Parte da
  força próton-motriz é elétrica (diferença de carga através da membrana). O anel c₁₄ da ATP sintase foi visto em
  cloroplasto de espinafre (Seelert et al. 2000): 14 H⁺ para cada 3 ATP. O fluxo linear leva 12 H⁺ ao lúmen por O₂
  liberado (4 da água e 8 do ciclo Q, com 2 H⁺ por elétron no citocromo b₆f), o que dá ~2,6 ATP para 2 NADPH. O ciclo de
  Calvin pede 3 para 2, e o fluxo cíclico em volta do PSI cobre a diferença (Yamori, Makino e Shikanai 2016). Essa conta é
  feita a partir da estequiometria, e não foi medida em *Citrus*.
- **Ciclo de Calvin.** A conta de carbonos, ATP e NADPH é a de livro-texto, sem a fotorrespiração, que tem um esquema próprio. O círculo é um
  esquema: no estroma as enzimas ficam espalhadas. As etapas da regeneração (várias enzimas) aparecem como uma só.
- **Fotorrespiração.** A conta (10 carbonos entram, 9 voltam, 1 sai como CO₂) é a de livro-texto, com o glicerato inteiro
  de volta ao cloroplasto. Quanto dela ocorre não é mostrado. Em *Citrus* o ponto de compensação de CO₂, usado como
  estimativa, foi de 4,8 Pa em laranja 'Valência', 5,8 Pa em tangor 'Murcote' e 5,4 Pa em lima ácida 'Tahiti'.
- **Complexos moleculares.** PSII, LHCII, citocromo b₆f, PSI, ATP sintase (anel c₁₄ em
  cloroplastos) e RuBisCO têm tamanhos e posições aproximadamente corretos (PSII e LHCII nos
  grana empilhados, PSI e ATP sintase nas membranas voltadas para o estroma), mas as formas são
  simplificadas (grupos de esferas e cilindros), não estruturas atômicas.

## Estrutura

```
index.html, style.css, favicon.svg
og-image.png       imagem da pré-visualização do link (1200 × 630), feita por tools/og-card.html
src/main.js        vista única, zoom, voos, painéis, busca, link da vista, simulação de teste
src/leafmodel.js   forma da folha, nervuras, glândulas (geometria em mm, também usada no corte)
src/leaf.js        cena da folha: lâmina, pecíolo alado, ramo, shader de nervuras e epiderme
src/section.js     face dos cortes do painel: camadas e células de um corte fresco, num shader
src/tissue.js      bloco de tecido em 3D (µm), cortado em degraus, e a célula do paliçádico em foco
src/vein.js        nervura secundária aberta: xilema, floema e o que corre neles
src/cytosol.js     o que há em volta do cloroplasto: citoplasma, mitocôndrias e os cloroplastos vizinhos
src/gland.js       glândula de óleo aberta: epitélio, bainha e óleo
src/under.js       face de baixo: estômatos e os gases que passam por eles
src/scheme.js      o que os dois esquemas de química têm em comum (moléculas, janela, passos)
src/calvin.js      esquema animado do ciclo de Calvin, com a conta dos carbonos
src/photoresp.js   esquema animado da fotorrespiração nas três organelas
src/backdrop.js    folhagem desfocada atrás da folha
src/day.js         hora do dia: luz, estômatos, amido, textos de cada fase
src/cellgeo.js     geometria das células: contornos, paredes, placas dos cloroplastos, organelas
src/cellshaders.js pintura das células e das faces cortadas (parede, citoplasma, cloroplasto, núcleo)
src/plastid.js     forma do cloroplasto, a mesma na célula e no modelo em nanômetros
src/chloro.js      cloroplasto e membrana do tilacoide (nm), animação da fotossíntese
src/info.js        textos da espécie, das partes e das camadas
src/i18n.js        idioma da página; troca cada texto pela tradução
src/en.js          os textos em inglês, pela frase em português
sources.en.html    janela "Data and sources", gerada a partir do README.en.md
src/rng.js         números pseudoaleatórios com sementes fixas (a mesma folha toda vez)
tools/build-sources.ps1   gera a janela "Dados e fontes" a partir dos dois README
tools/og-card.html cartão de pré-visualização do link (fotografado num navegador sem janela)
tests/             testes de navegador (Playwright)
```

## Origem dos dados

| Dado | Origem | Onde é usado |
|---|---|---|
| Espécie, origem híbrida (*C. reticulata* × *C. medica*), nomes populares e uso como porta-enxerto | Páginas citadas na Bibliografia (Wikipedia, Citrus ID) | Painel inicial |
| Tamanho e proporção da lâmina | Régua em duas folhas de um limão-cravo identificado pelo fruto (95 × 45 e 82 × 40 mm); conferidas em foto pela contagem de pixels | `src/leafmodel.js`, `src/leaf.js` |
| Forma da lâmina e pecíolo alado | Descrições botânicas de *Citrus* (Citrus ID); o desenho é um **modelo procedural** | `src/leafmodel.js`, `src/leaf.js` |
| Nervação broquidódroma e margem inteira a levemente crenulada | Anatomia descrita para *Citrus* e Rutaceae; **modelo procedural** com sementes fixas | `src/leafmodel.js` |
| Células do lacunoso: ~35 × 19 µm (518 µm² de área no corte; 9 camadas) | Área medida em limão-cravo diploide, 518 ± 32 µm² contra 263 ± 10 µm² no paliçádico (Allario et al. 2011); número de camadas, 8–10, em *Citrus × limon* (Coutinho et al. 2026) | `src/tissue.js` |
| Células da epiderme de baixo: grade de 16,5 µm (índice estomático de 11,6 %) | Índice estomático de 11,2–23,7 % e células de 13,8–44,9 × 6,9–13,8 µm, em folha fresca de *C. limon* (Ogundare e Saheed 2012) | `src/tissue.js` |
| Limite de velocidade da roda: 2,4 décadas/s | Medido: roda comum 0,788 (pico 1,435), roda forçada 3,54 (pico 8,05 → 2,40) décadas/s | `src/main.js` |
| Alvo do zoom separado do permitido (`Lwant` / derivado) | O pedido deixa de ser recortado contra um piso que se move enquanto a cena carrega | `src/main.js` |
| Teto de velocidade do zoom nos voos: 0,42 décadas/s | Medido na própria viagem guiada: 14 trechos, de 0,074 a 0,808 décadas/s antes do ajuste | `src/main.js` |
| Oclusão de contato na parede, por vértice (atributo `aA`) | Assada em espaço de objeto: 5,3 ms na construção, nenhuma chamada de desenho nova | `src/cellgeo.js`, `src/tissue.js`, `src/cellshaders.js` |
| Lâmina opaca em luz natural (translucidez não desenhada) | Transmitância de apenas 2 % no verde (550 nm) em folha madura de laranjeira (Gausman et al. 1972) | `src/leaf.js` |
| Cor das duas faces da lâmina (conferida, não ajustada) | Códigos RHS de duas descrições de cultivar de limoeiro: PP31769 (137A / 146C) e PP36742 (N137B / 143C) | `src/leaf.js` |
| Glândulas de óleo: 2 por mm² e 114–165 µm | Contagem e medida em folhas clarificadas de limoeiro 'Glueck' (patente PP31769, texto lido) | `src/leafmodel.js`, `src/leaf.js`, `src/info.js` |
| Grade hexagonal: estômatos a 50,9 µm (401/mm²) e epiderme abaxial a 17,7 µm (271 µm²/célula) | Conversão com `0,866 × sp²`; antes lida como grade quadrada, desenhava 462/mm² | `src/tissue.js` |
| Densidade e tamanho dos estômatos, largura da nervura central e do pecíolo, espessura da lâmina | Medidas em limão-cravo diploide (Allario et al. 2011) | `src/under.js`, `src/leaf.js`, `src/leafmodel.js`, `src/section.js`, `src/tissue.js` |
| Folha hipoestomática e células da epiderme | Estudos em espécies de *Citrus* (Sofiyanti et al. 2022) e medidas em *C. limon* (Ogundare e Saheed 2012) | `src/under.js` |
| Cavidade de óleo: camadas de epitélio e de bainha | Descrição de *Citrus* (Turner e Lange 2015); aspecto das células, micrografias de *Metrodorea nigra* (Machado et al. 2017) | `src/gland.js` |
| Temperatura ótima da fotossíntese e ponto de compensação de CO₂ | Medidas em três *Citrus* (Machado et al. 2005) | `src/day.js`, `README.md` |
| Carbonos da fotorrespiração | Valores de livro-texto | `src/photoresp.js` |
| Camadas do corte e espessuras | Valores típicos de anatomia de folhas de *Citrus*, escritos a partir de conhecimento geral; não são medidas desta espécie. Cutícula: Jetter e Riederer 2016; Bernardi et al. 2026 | `src/section.js`, `src/tissue.js` |
| Forma e arranjo das células e organelas | Micrografias de laranja-doce 'Valencia' (Bernardi et al.), reconstruções 3D de arroz (Oi et al.) e cortes paradérmicos de videira (UC Davis); tamanhos estimados a partir das figuras; **modelo procedural** | `src/tissue.js`, `src/cellgeo.js`, `src/cellshaders.js`, `src/plastid.js` |
| Tilacoides: espessuras, tamanho dos grana, hélices, densidade e lugar dos complexos | Tomografia crioeletrônica de espinafre (Wietrzynski et al. 2025) | `src/chloro.js` |
| Etapas, estequiometria e forma dos complexos da fotossíntese | Valores de livro-texto; formas simplificadas, não estruturas atômicas | `src/chloro.js` |
| pH do lúmen, anel c₁₄, ATP por O₂ e fluxo cíclico | Kramer et al. 1999, Seelert et al. 2000 e Yamori et al. 2016 (resumos); ATP por O₂ calculado pela estequiometria | `src/chloro.js`, `src/main.js` |
| Saturação pela luz, fotoinibição e zeaxantina ao meio-dia | Jifon e Syvertsen 2003; Demmig-Adams e Adams 1996 (resumos) | `src/day.js` |
| Condutância do mesofilo baixa em *Citrus*; parede, citoplasma e cloroplasto medidos em tangerina | Tomás et al. 2013 (lido, com as tabelas suplementares); Loreto et al. 1992 e Jifon e Syvertsen 2003 (resumos) | `src/main.js`, `src/tissue.js` |
| Idioblastos com cristais e distribuição do cálcio na folha | Storey e Leigh 2004 (limão-rugoso) | `src/tissue.js`, `src/info.js` |
| Fotossíntese e estratégia na seca do limão-cravo | Santana-Vieira et al. 2016 | `src/day.js`, `src/info.js` |
| Tristeza, morte súbita dos citros e domínio do limão-cravo como porta-enxerto | Maccheroni et al. 2005 (lido em parte); Abrafrutas 2022 | `src/info.js` |
| Número de cloroplastos da folha | Conta do próprio modelo (células do bloco × área da lâmina) | `src/main.js`, `src/tissue.js` |
| Ciclo do dia: estômatos, depressão do meio-dia, amido | Ribeiro e Machado 2007; Ribeiro et al. 2012 (resumo); resumos de busca sobre trocas gasosas em *Citrus* e amido em *Arabidopsis*; curvas qualitativas | `src/day.js` |
| Fechamento dos estômatos ao meio-dia: hidráulica, não ABA; sensibilidade ao ar seco | Romero-Trigueros et al. 2021 (toranjeira e tangerina); Hernandez-Santana et al. 2023 (limoeiro entre cinco fruteiras) | `src/day.js` |
| Tamanho das aréolas (0,25 mm = 16 por mm²) | Número de aréolas contado em folha de *Citrus limon* (Gupta e Singh 2019); conferido contra laranjeira e toranjeira (Sohi e Shri 2018) | `src/leafmodel.js`, `src/info.js`, `src/main.js` |
| Densidade de nervuras e distância à nervura mais próxima | **Medidas no próprio modelo**, e resultantes do tamanho das aréolas; a regra dos > 80% vindos das nervuras miúdas é de Sack e Scoffoni 2013; nenhum valor publicado em *Citrus* foi encontrado | `src/leafmodel.js`, `src/info.js` |
| Nervura aberta: arranjo dos tecidos, larguras, velocidades | Conhecimento geral de anatomia vegetal; vasos interpolados a partir do pecíolo do limão-cravo (Allario et al. 2011); tubos crivados estimados; velocidade do floema em laranjeira: Etxeberria et al. 2016; do xilema, de resumos de busca | `src/vein.js` |
| Greening (HLB): calose nas placas crivadas, amido, morte e regeneração do floema | Achor et al. 2020; Ma et al. 2022; Deng et al. 2019 (lidos em parte) | `src/main.js`, `src/vein.js` |
| Corte da nervura central: camadas, anel de fibras, floema; amido no corte da folha doente | Deng et al. 2019; Ammar et al. 2014 (lidos em parte) | `src/section.js`, `src/info.js` |
| Feixe da nervura central em anel; estômatos anomocíticos; cavidades de óleo no paliçádico e no lacunoso | Descrição anatômica de folha fresca de *Citrus limon* (Cheryatova e Makhova 2021, resumo) | `src/section.js`, `src/gland.js`, `src/info.js` |
| Feixes cortados ao comprido: perfurações, comprimento de vasos e fibras | Hassanpoor Tichi et al. 2020 (lenho de laranjeira) e Liesche et al. 2017 (lidos em parte); o resto, estimado | `src/section.js` |
| Greening: quanto é comum, limoeiros e limão-cravo | Fundecitrus 2026, Cifuentes-Arenas et al. 2022 e Darolt et al. 2026 (lidos em parte); Kapourchali et al. 2026 e Folimonova et al. 2009 (resumos) | `src/main.js` |
| Folha com greening: amido (3,1×) e manchas da lâmina | Fan et al. 2010 (resumo); Jackson, ficha 230 (lida inteira) | `src/day.js`, `src/leaf.js` |
| Movimento dos cloroplastos com a luz | Wada 2016; Kong et al. 2013 (lidos em parte) | `src/tissue.js` |
| Textos em português e em inglês | Escritos para este projeto | `src/info.js`, `src/main.js`, `src/en.js` |

**Software:** Three.js r160 (MIT), incluído em `vendor/three/`.

## Bibliografia

### Sobre a espécie e a folha

Páginas encontradas em buscas na web durante a criação. O que veio delas é descritivo (pecíolo estreitamente
ou levemente alado, margem, nervação), tirado dos resumos dessas buscas; os textos completos não foram lidos.
A lâmina de 89,6 × 53,3 mm que aqui se atribuía ao limão-cravo foi retirada: é de lima ácida (veja "Forma e
tamanho da folha", em "Precisão"). Serve de aviso sobre usar resumo de busca como fonte. O tamanho da lâmina
hoje vem de régua, não daqui.

- Kumari, S. et al. Morphological studies of acid lime (*Citrus aurantifolia* Swingle) genotypes of North Western
  regions of India. *Biological Forum — An International Journal*, 13(4), 2021 (lido em parte: é a origem real dos
  valores de 89,60 e 53,26 mm, que antes este projeto atribuía ao limão-cravo).
  <https://www.researchtrend.net/bfij/pdf/169%20Morphological%20Studies%20of%20Acid%20Lime%20_Citrus%20aurantifolia%20Swingle_%20Genotypes%20of%20North%20Western%20Regions%20of%20India%20Shilpy%20Kumari.pdf>
- Rangpur lime. *Wikipedia*. <https://en.wikipedia.org/wiki/Rangpur_lime>
- Limes (Common). *Citrus ID*, USDA APHIS / ITP. <https://idtools.org/citrus_id/index.cfm?packageID=1179&entityID=8645>
- Qualitative tree and leaf characters of Rangpur lime strains (tabela). ResearchGate.
  <https://www.researchgate.net/figure/Qualitative-tree-and-leaf-characters-of-Rangpur-lime-strains_tbl1_320676089>
- Traband, R. C. et al. Exploring the phylogenetic relationship among *Citrus* through leaf shape traits: a
  morphological study on *Citrus* leaves. *Horticulturae*, 9(7), 793, 2023.
  <https://doi.org/10.3390/horticulturae9070793>
- Hirano, E. Relative abundance of stomata in *Citrus* and some related genera. *Botanical Gazette*, 92(3), 296–310,
  1931. <https://doi.org/10.1086/334198>

Lidos por completo:

- Sofiyanti, N.; Wahyuni, P. I.; Iriani, D. Stomatal characteristics of 5 *Citrus* L. species (Rutaceae) from
  Pekanbaru, Riau Province. *Jurnal Biologi Tropis*, 22(1), 173–178, 2022. <https://doi.org/10.29303/jbt.v22i1.3100>
- Ogundare, C. S.; Saheed, S. A. Foliar epidermal characters and petiole anatomy of four species of *Citrus* L.
  (Rutaceae) in South-western Nigeria. *Bangladesh Journal of Plant Taxonomy*, 19(1), 25–31, 2012.
  <https://doi.org/10.3329/bjpt.v19i1.10938>
- Machado, E. C. et al. Respostas da fotossíntese de três espécies de citros a fatores ambientais. *Pesquisa
  Agropecuária Brasileira*, 40(12), 1161–1170, 2005. <https://doi.org/10.1590/S0100-204X2005001200002>
- Machado, S. R.; Canaveze, Y.; Rodrigues, T. M. Structure and functioning of oil cavities in the shoot apex of
  *Metrodorea nigra* A. St.-Hil. (Rutaceae). *Protoplasma*, 254(4), 1661–1674, 2017.
  <https://doi.org/10.1007/s00709-016-1056-x>
- Storey, R.; Leigh, R. A. Processes modulating calcium distribution in citrus leaves. An investigation using X-ray
  microanalysis with strontium as a tracer. *Plant Physiology*, 136(3), 3838–3848, 2004 (limão-rugoso; texto lido por
  inteiro; as figuras, não). <https://doi.org/10.1104/pp.104.045674>

Lidos em parte:

- Allario, T. et al. Large changes in anatomy and physiology between diploid Rangpur lime (*Citrus limonia*) and its
  autotetraploid are not associated with large changes in leaf gene expression. *Journal of Experimental Botany*,
  62(8), 2507–2519, 2011 (resumo, métodos, resultados e tabelas). Nas tabelas, os títulos das colunas 2x e 4x estão
  trocados em relação ao texto do próprio artigo; aqui vale o texto. **Conferido de novo na rodada 31:** a troca explica
  de uma vez cinco reversões independentes (espessura da lâmina, tamanho e densidade dos estômatos, diâmetro da nervura
  central e verdor em SPAD), concorda com a legenda da Figura 1 ("Mature leaves of 4x ... are greener than 2x") e com o
  resumo, e segue o padrão conhecido da poliploidia: tetraploides têm células e estômatos maiores e menos estômatos por
  área. Lido assim, a coluna impressa como "4x" é a do diploide — e é dela que saem os números usados aqui. O artigo
  não traz errata nem nota sobre isso. <https://doi.org/10.1093/jxb/erq467>
- Coutinho, Í. A. C. et al. A safer and more sustainable methodology for herbarium specimen rehydration in
  morphoanatomical studies. *Scientific Electronic Archives*, 19(5), 1–9, 2026 (resumo, métodos e a descrição
  anatômica de *Citrus × limon*, lidos no PDF aberto). Artigo de técnica de preparo; usa o limoeiro como uma das
  espécies-modelo e descreve o corte da folha. Material **herborizado e reidratado**: daqui só se tiram contagens
  e feições qualitativas, não medidas de tamanho. <https://doi.org/10.36560/19520262249>
- Turner, G. W.; Lange, B. M. Ultrastructure of grapefruit secretory cavities and immunocytochemical localization of
  (+)-limonene synthase. *International Journal of Plant Sciences*, 176(7), 643–661, 2015.
  <https://doi.org/10.1086/682054>
- Catalano, C. et al. Xylem morphology influences lemon susceptibility to mal secco disease. *Plant Biology*, 27(7),
  1414–1419, 2025 (diâmetro dos vasos em ramos). <https://doi.org/10.1111/plb.70096>
- Curk, F. et al. Phylogenetic origin of limes and lemons revealed by cytoplasmic and nuclear markers. *Annals of
  Botany*, 117(4), 565–583, 2016 (só o resumo). <https://doi.org/10.1093/aob/mcw005>
- Santana-Vieira, D. D. S. et al. Survival strategies of citrus rootstocks subjected to drought. *Scientific Reports*,
  6, 38775, 2016 (resumo, introdução, parte dos resultados e as tabelas). <https://doi.org/10.1038/srep38775>
- Deng, H. et al. Phloem regeneration is a mechanism for Huanglongbing-tolerance of 'Bearss' lemon and 'LB8-9' Sugar Belle
  mandarin. *Frontiers in Plant Science*, 10, 277, 2019 (primeira metade). <https://doi.org/10.3389/fpls.2019.00277>
- Hassanpoor Tichi, A.; Khademieslam, H.; Rezanezhad Divkolae, M. Evaluation of physical, anatomical, and biometric
  characteristics of *Citrus sinensis* trees in longitudinal and transverse axes of stem. *BioResources*, 15(3), 5696–5709,
  2020 (lido em parte; cita Eromosele 2016 para o comprimento dos vasos). <https://doi.org/10.15376/biores.15.3.5696-5709>
- Liesche, J. et al. Height-related scaling of phloem anatomy and the evolution of sieve element end wall types in woody
  plants. *New Phytologist*, 214(1), 245–256, 2017 (lido em parte). <https://doi.org/10.1111/nph.14360>
- Etxeberria, E. et al. The use of laser light to enhance the uptake of foliar-applied substances into citrus (*Citrus
  sinensis*) leaves. *Applications in Plant Sciences*, 4(1), apps.1500106, 2016 (resultados e parte da discussão).
  <https://doi.org/10.3732/apps.1500106>
- Gausman, H. W.; Cardenas, R.; Hart, W. G. Aerial photography for sensing plant anomalies. Agricultural
  Research Service, USDA, Weslaco, Texas; seção 24 de anais da NASA, 1972 (lido inteiro, 15 páginas, PDF aberto
  no NTRS). Traz o espectro de reflectância, transmitância e absortância de folha madura de laranjeira, e a
  comparação entre folha jovem compacta e folha madura lacunosa. <https://ntrs.nasa.gov/citations/19720004624>
- Jetter, R.; Riederer, M. Localization of the transpiration barrier in the epi- and intracuticular waxes of eight plant
  species: water transport resistances are associated with fatty acyl rather than alicyclic components. *Plant Physiology*,
  170(2), 921–934, 2016 (laranja-azeda; quase todo o texto). <https://doi.org/10.1104/pp.15.01699>
- Ribeiro, R. V. et al. Seasonal effects on the relationship between photosynthesis and leaf carbohydrates in orange
  trees. *Functional Plant Biology*, 39(6), 471–480, 2012 (só o resumo). <https://doi.org/10.1071/FP11277>
- Ribeiro, R. V.; Machado, E. C. Some aspects of citrus ecophysiology in subtropical climates: re-visiting photosynthesis
  under natural conditions. *Brazilian Journal of Plant Physiology*, 19(4), 393–411, 2007 (primeira metade).
  <https://doi.org/10.1590/S1677-04202007000400009>
- Welker, S. et al. Phloem transport limitation in Huanglongbing-affected sweet orange is dependent on phloem-limited
  bacteria and callose. *Tree Physiology*, 42(2), 379–390, 2022 (só o resumo). <https://doi.org/10.1093/treephys/tpab134>
- Cheryatova, Yu. S.; Makhova, A. A. Anatomo-diagnostic traits of lemon leaves (*Citrus limon* (L.) Burm. f.).
  *Izvestiya Timiryazevskoy Selskokhozyaystvennoy Akademii*, (6), 14–21, 2021. Feito em **folhas frescas de
  *Citrus limon*** do jardim botânico S. I. Rostovtsev. **Só o resumo em inglês pôde ser lido:** o artigo é em russo e
  o PDF do número inteiro (9 MB) não devolve o texto cirílico ao extrator, e não há OCR nesta máquina. Do resumo vêm:
  folha dorsiventral e hipoestomática, estômatos anomocíticos, receptáculos de óleo lisígenos e redondos no paliçádico
  e no lacunoso, feixe colateral de secção em anel na nervura central e no pecíolo, e cristais rombóides isolados mais
  drusas de oxalato de cálcio. Não traz nenhuma medida numérica no resumo.
  <https://doi.org/10.26897/0021-342X-2021-6-14-21>
- Ogundare, C. S.; Saheed, S. A. Foliar epidermal characters and petiole anatomy of four species of *Citrus* L.
  (Rutaceae) in South-western Nigeria. *Bangladesh Journal of Plant Taxonomy*, 19(1), 25–31, 2012.
  DOI 10.3329/bjpt.v19i1.10938. Lido por inteiro (PDF aberto no BanglaJOL). Folhas **frescas**; dá, para
  *C. limon*: células epidérmicas de 17,3–31,1 × 6,9–13,8 µm na face de cima e 13,8–44,9 × 6,9–13,8 µm na de baixo,
  estômatos de 47,6–285,7 µm², **índice estomático de 11,2 % a 23,7 %**, estômatos "largely paracytic", ausência de
  tricomas, cristais prismáticos nas duas faces e cavidades secretoras visíveis na face de cima e ausentes na de baixo.
  <https://www.banglajol.info/index.php/BJPT/article/view/10938>
- Patente de planta dos EUA PP36742, limoeiro: cor da folha em códigos RHS, "Upper surface (adaxial): RHS N 137B
  (Green Group). Lower surface (abaxial): RHS 143C (Green Group)"; pecíolo alado RHS 137B, espinho RHS N199A.
  Texto lido no Google Patents (US PP36742 P3); o PDF da USPTO é digitalização sem texto.
  <https://patents.google.com/patent/USPP36742P3/en>
- Tutushkina, N. V.; Urazbaeva, K.; Chatchenko, A. Structural features of the leaf in some cultivated species of the
  genus *Citrus*. *Fundamental and Experimental Biology*, 30(2), 117–126, 2025 (PDF lido; os valores das tabelas são imagem
  e não puderam ser lidos). As espécies estudadas são **pomelo, laranjeira 'Uzbekistan' e tangerina 'Medovka'**: não há
  limoeiro. O texto traz **duas** contagens de camadas, em trechos separados: a da laranjeira 'Uzbekistan' (2 fileiras
  de paliçádico e 8 a 10 de lacunoso, que é a usada pelo modelo) e a do pomelo (2 de paliçádico, 14 a 18 de lacunoso).
  <https://doi.org/10.31489/2025FEB2/117-126>
- Ammar, E.-D. et al. Differences in stylet sheath occurrence and the fibrous ring (sclerenchyma) between x*Citroncirus*
  plants relatively resistant or susceptible to adults of the Asian citrus psyllid *Diaphorina citri* (Hemiptera:
  Liviidae). *PLoS ONE*, 9(10), e110919, 2014 (resumo, parte dos resultados e legendas). <https://doi.org/10.1371/journal.pone.0110919>
- Achor, D. et al. Dynamics of *Candidatus* Liberibacter asiaticus movement and sieve-pore plugging in citrus sink cells.
  *Plant Physiology*, 182(2), 882–891, 2020 (resumo, introdução e resultados). <https://doi.org/10.1104/pp.19.01391>
- Ma, W. et al. Citrus Huanglongbing is a pathogen-triggered immune disease that can be mitigated with antioxidants and
  gibberellin. *Nature Communications*, 13, 529, 2022 (resumo e resultados). <https://doi.org/10.1038/s41467-022-28189-9>
- Fan, J. et al. Changes in carbohydrate metabolism in *Citrus sinensis* infected with '*Candidatus* Liberibacter
  asiaticus'. *Plant Pathology*, 59(6), 1037–1043, 2010 (só o resumo). <https://doi.org/10.1111/j.1365-3059.2010.02328.x>
- Fundecitrus. *Levantamento de doenças 2026: resumo do greening*. Araraquara, agosto de 2026 (lido em parte).
  <https://www.fundecitrus.com.br/wp-content/uploads/2026/08/Levantamento-de-doencas-2026_Resumo-greening.pdf>
- Cifuentes-Arenas, J. C. et al. Impacts of huanglongbing on fruit yield and quality and on flushing dynamics of Sicilian lemon
  trees. *Frontiers in Plant Science*, 13, 1005557, 2022 (lido em parte). <https://doi.org/10.3389/fpls.2022.1005557>
- Darolt, J. C. et al. Can an HLB-resistant interstock block the long-distance movement of '*Candidatus* Liberibacter
  asiaticus' within citrus trees? *Frontiers in Plant Science*, 17, 1733981, 2026 (lido em parte). <https://doi.org/10.3389/fpls.2026.1733981>
- Kapourchali, S. S. et al. Reaction of some commercial citrus genotypes to *Candidatus* Liberibacter asiaticus in Iran. *Research
  Square*, 2026 (pré-publicação, sem revisão por pares; só o resumo). <https://doi.org/10.21203/rs.3.rs-8463450/v1>
- Folimonova, S. Y. et al. Examination of the responses of different genotypes of citrus to huanglongbing (citrus greening) under
  different conditions. *Phytopathology*, 99(12), 1346–1354, 2009 (só o resumo). <https://doi.org/10.1094/PHYTO-99-12-1346>
- Jackson, G. *Citrus Huanglongbing (greening) (230)*. Pacific Pests, Pathogens & Weeds, 2020 (ficha técnica, lida inteira).
  <https://apps.lucidcentral.org/ppp_v9/pdf/web_full/citrus_huanglongbing_greening_230.pdf>
- Maccheroni, W. et al. Identification and genomic characterization of a new virus (Tymoviridae family) associated
  with citrus sudden death disease. *Journal of Virology*, 79(5), 3028–3037, 2005 (resumo, introdução, métodos e início dos resultados).
  <https://doi.org/10.1128/JVI.79.5.3028-3037.2005>
- Novas variedades de citros ganham espaço nos pomares paulistas. Abrafrutas, fev. 2022 (o citrumelo 'Swingle' como
  principal porta-enxerto paulista).
  <https://abrafrutas.org/2022/02/novas-variedades-de-citros-ganham-espaco-nos-pomares-paulistas/>
- Hernandez-Santana, V. et al. Role of hydraulic traits in stomatal regulation of transpiration under different
  vapour pressure deficits across five Mediterranean tree crops. *Journal of Experimental Botany*, 74(15),
  4597–4612, 2023 (métodos, resultados e legendas; os valores de densidade de nervuras por espécie estão só num
  gráfico de caixas e não puderam ser lidos). <https://doi.org/10.1093/jxb/erad157>
- Romero-Trigueros, C. et al. Isohydricity of two different *Citrus* species under deficit irrigation and reclaimed
  water conditions. *Plants*, 10(10), 2121, 2021 (resumo, resultados e legendas; as curvas diurnas estão só nas
  figuras). <https://doi.org/10.3390/plants10102121>
- Sack, L.; Scoffoni, C. Leaf venation: structure, function, development, evolution, ecology and applications in the
  past, present and future (Tansley review). *New Phytologist*, 198(4), 983–1000, 2013 (lidos os trechos sobre
  densidade de nervuras e aréolas). <https://doi.org/10.1111/nph.12253>
- Gupta, V.; Singh, V. Pharmacognostic studies of the leaves of *Citrus limon* Linn. *Journal of Pharmacognosy and
  Phytochemistry*, 8(4), 1758–1763, 2019 (PDF lido: microscopia da folha e a tabela de constantes foliares). Dele veio o
  número de aréolas do limoeiro. **A tabela de estômatos do mesmo artigo não se sustenta** (mais estômatos na face de
  cima que na de baixo, contra o próprio texto dele e contra a folha de *Citrus* ser hipoestomática); nada de estômatos
  foi tirado dele. <https://phytojournal.com/archives/2019/vol8issue4/PartAD/8-4-146-198.pdf>
- Sohi, S.; Shri, R. Comparative pharmacognostic evaluation of leaves of *Citrus sinensis* var. Jaffa and *Citrus
  paradisi* var. Redblush. *Pharmacognosy Communications*, 8(1), 43–48, 2018 (PDF lido: a tabela 5, de constantes
  foliares, com o número de aréolas e de terminações). <https://doi.org/10.5530/pc.2018.1.8>

### Sobre as células, as organelas e os tilacoides

Lidos (no todo ou em parte) ou com as figuras examinadas durante a criação. Nenhuma imagem foi
copiada para o projeto:

- Bernardi, L. G. P. et al. High environmental irradiance induces anatomical and ultrastructural damage in *Citrus*
  leaves. *Physiologia Plantarum*, 178(2), e70901, 2026 (laranja-doce 'Valencia'). <https://doi.org/10.1111/ppl.70901>
- Oi, T. et al. Three-dimensional ultrastructural change of chloroplasts in rice mesophyll cells responding to salt
  stress. *Annals of Botany*, 125(5), 833–840, 2020. <https://doi.org/10.1093/aob/mcz192>
- Wietrzynski, W. et al. Molecular architecture of thylakoid membranes within intact spinach chloroplasts. *eLife*,
  14, RP105496, 2025 (lido o primeiro terço). <https://doi.org/10.7554/eLife.105496>
- Lehmeier, C. et al. Cell density and airspace patterning in the leaf can be manipulated to increase leaf
  photosynthetic capacity. *The Plant Journal*, 92(6), 981–994, 2017 (*Arabidopsis*; só a figura 2).
  <https://doi.org/10.1111/tpj.13727>
- Cortes paradérmicos de folha de videira. UC Davis. **Link morto:** em dezembro de 2026 o host
  `labs.plb.ucdavis.edu` deixou de existir (falha de DNS, não é página fora do ar), e não foi encontrada cópia
  arquivada desta URL no Internet Archive. Fica registrado porque chegou a ser consultado para o desenho do
  corte paradérmico, mas hoje não é verificável.
  <https://labs.plb.ucdavis.edu/rost/virtual%20grape%20dreamweaver/Leaves%20Tissues-More%20Pictures.htm>
- Wada, M. Chloroplast and nuclear photorelocation movements. *Proceedings of the Japan Academy, Series B*, 92(9),
  387–411, 2016 (primeira metade). <https://doi.org/10.2183/pjab.92.387>
- Kong, S.-G. et al. Rapid severing and motility of chloroplast-actin filaments are required for the chloroplast avoidance
  response in *Arabidopsis*. *The Plant Cell*, 25(2), 572–590, 2013 (resumo, introdução e parte dos resultados).
  <https://doi.org/10.1105/tpc.113.109694>

Vistos só em resumos de busca, sem ler o texto completo:

- Turner, G. W.; Berry, A. M.; Gifford, E. M. Schizogenous secretory cavities of *Citrus limon* (L.) Burm. f.
  and a reevaluation of the lysigenous gland concept. *International Journal of Plant Sciences*, 159(1), 75–88,
  1998. **Não foi possível ler nada além do título e da ficha bibliográfica.** O texto é pago (a University of
  Chicago Press recusa acesso automático) e **nem o resumo está disponível**: o Scilit registra "No abstract
  available" e a API do Semantic Scholar devolve o registro sem resumo. A citação foi conferida de forma
  independente no Crossref e no Semantic Scholar. Fica aqui porque é a fonte **da própria espécie** sobre a
  disputa esquizógeno × lisígeno das cavidades de óleo, e porque o título já declara a conclusão dos autores —
  mas **o projeto não usa nada do conteúdo dela**, e o painel da glândula não foi alterado por causa dela.
  <https://doi.org/10.1086/297523>

- Patente de planta dos EUA PP31769, limoeiro 'Glueck' (*Citrus limon*): glândulas de óleo da folha com 1–2 por mm² e
  139,40 ± 25,72 µm de diâmetro, medidas em folhas diafanizadas e clarificadas, coradas com violeta de cresila; nos
  recortes da margem são maiores (275,22 ± 45,69 µm). Texto lido na íntegra (o PDF da USPTO é digitalização sem texto;
  o texto está no Google Patents, US PP31769 P2). Daí vêm a densidade e o diâmetro das glândulas do modelo. Dá também a cor da folha em códigos
  RHS: "Dark green blades (RHS 137A) ... upper surface ... light green blades (RHS 146C) ... underside". <https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/PP31769>
- Winter, H.; Robinson, D. G.; Heldt, H. W. Subcellular volumes and metabolite concentrations in barley leaves.
  *Planta*, 191(2), 1993. <https://doi.org/10.1007/BF00199748>
- Winter, H.; Robinson, D. G.; Heldt, H. W. Subcellular volumes and metabolite concentrations in spinach leaves.
  *Planta*, 193(4), 530–535, 1994. <https://doi.org/10.1007/BF02411558>
- Evans, J. R. et al. The relationship between CO₂ transfer conductance and leaf anatomy in transgenic tobacco with a
  reduced content of Rubisco. *Australian Journal of Plant Physiology*, 21, 475–495, 1994 (cloroplastos junto às
  paredes expostas ao ar). <https://doi.org/10.1071/PP9940475>
- Jifon, J. L.; Syvertsen, J. P. Moderate shade can increase net gas exchange and reduce photoinhibition in citrus
  leaves. *Tree Physiology*, 23(2), 119–127, 2003. Cita Syvertsen et al. (1995): em folhas de *Citrus*, a difusão
  pelos espaços de ar é muito mais fácil que pela parede; e Sinclair e Allen (1982) e Syvertsen (1984): folhas de sol
  saturam com ~600–700 µmol m⁻² s⁻¹. <https://doi.org/10.1093/treephys/23.2.119>
- Demmig-Adams, B.; Adams, W. W. The role of xanthophyll cycle carotenoids in the protection of photosynthesis.
  *Trends in Plant Science*, 1, 21–26, 1996. <https://doi.org/10.1016/S1360-1385(96)80019-7>
- Ehrler, W. L. Periodic nocturnal stomatal opening of citrus in a steady environment. *Physiologia Plantarum*, 25(3),
  488–492, 1971. <https://doi.org/10.1111/j.1399-3054.1971.tb01478.x>
- Fernandez, O. et al. Leaf starch turnover occurs in long days and in falling light at the end of the day. *Plant
  Physiology*, 174(4), 2199–2212, 2017 (*Arabidopsis*). <https://doi.org/10.1104/pp.17.00601>
- Martins, M. C. M. et al. Feedback inhibition of starch degradation in *Arabidopsis* leaves mediated by trehalose
  6-phosphate. *Plant Physiology*, 163(3), 1142–1163, 2013. <https://doi.org/10.1104/pp.113.226787>
- Caird, M. A.; Richards, J. H.; Donovan, L. A. Nighttime stomatal conductance and transpiration in C₃ and C₄ plants.
  *Plant Physiology*, 143(1), 4–10, 2007. <https://doi.org/10.1104/pp.106.092940>
- Lechthaler, S. et al. Axial anatomy of the leaf midrib provides new insights into the hydraulic architecture and
  cavitation patterns of *Acer pseudoplatanus* leaves. *Journal of Experimental Botany*, 70(21), 6195–6201, 2019.
  <https://doi.org/10.1093/jxb/erz347>
- Velocidade da seiva no xilema. Taiz et al., *Plant Physiology and Development*, tópico 4.3 (site do livro).
- Borsuk, A. M. et al. Structural organization of the spongy mesophyll. *New Phytologist*, 234(3), 946–960, 2022.
  <https://doi.org/10.1111/nph.17971>
- Wang, H. et al. Molecular regulation of oil gland development and biosynthesis of essential oils in *Citrus* spp.
  *Science*, 383, 659–666, 2024. <https://doi.org/10.1126/science.adl2953>
- Kramer, D. M.; Sacksteder, C. A.; Cruz, J. A. How acidic is the lumen? *Photosynthesis Research*, 60, 151–163, 1999.
  <https://doi.org/10.1023/A:1006212014787>
- Seelert, H. et al. Proton-powered turbine of a plant motor (anel c₁₄ da ATP sintase de espinafre). *Nature*, 405, 418–419,
  2000. <https://doi.org/10.1038/35013148>
- Yamori, W.; Makino, A.; Shikanai, T. A physiological role of cyclic electron transport around photosystem I in
  sustaining photosynthesis under fluctuating light in rice. *Scientific Reports*, 6, 20147, 2016.
  <https://doi.org/10.1038/srep20147>
- Tomás, M. et al. Importance of leaf anatomy in determining mesophyll diffusion conductance to CO₂ across species:
  quantitative limitations and scaling up by models. *Journal of Experimental Botany*, 64(8), 2269–2281, 2013 (lido em
  parte, com as tabelas suplementares S4 e S5, que trazem os valores de *Citrus reticulata*).
  <https://doi.org/10.1093/jxb/ert086>
- Loreto, F. et al. Estimation of mesophyll conductance to CO₂ flux by three different methods. *Plant Physiology*, 98,
  1437–1443, 1992 (cita *Citrus aurantium* entre as de condutância muito baixa). <https://doi.org/10.1104/pp.98.4.1437>
- Syvertsen, J. P.; Lloyd, J. CO₂ assimilation of citrus leaves: from mesophyll conductance to gross primary
  productivity of trees in different climates. *Acta Horticulturae*, 416, 147–154, 1996.
  <https://doi.org/10.17660/ActaHortic.1996.416.17>

### Para conferir os modelos procedurais

Estas obras não foram consultadas valor a valor durante a criação. São referências clássicas onde os
valores dos modelos de tecido, célula e fotossíntese podem ser conferidos:

- Esau, K. *Anatomy of Seed Plants*. 2. ed. Wiley, 1977.
- Evert, R. F. *Esau's Plant Anatomy*. 3. ed. Wiley, 2006.
- Taiz, L.; Zeiger, E.; Møller, I. M.; Murphy, A. *Plant Physiology and Development*. 6. ed.
  Sinauer, 2015.
- Blankenship, R. E. *Molecular Mechanisms of Photosynthesis*. 2. ed. Wiley-Blackwell, 2014.
- Nelson, N.; Ben-Shem, A. The complex architecture of oxygenic photosynthesis. *Nature Reviews
  Molecular Cell Biology*, 5, 971–982, 2004.
- Kirchhoff, H. Structural changes of the thylakoid membrane network induced by high light stress
  in plant chloroplasts. *Philosophical Transactions of the Royal Society B*, 369, 2014.
- Ellis, R. J. The most abundant protein in the world. *Trends in Biochemical Sciences*, 4(11),
  241–244, 1979.

## Licença

Desenvolvido por Daniel Hardt Lima • Coautoria: Claude Opus 5.5  
<https://github.com/userhardt>

O código e os textos originais deste projeto estão sob a **licença MIT** (`LICENSE.txt`). O
Three.js está em `vendor/three/LICENSE` (MIT). Todos os modelos (folha, tecidos, cloroplasto e
moléculas) são gerados pelo próprio código; nenhum dado de terceiros é redistribuído.
