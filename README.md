# Lemon Leaf — da folha à fotossíntese

[English version](README.en.md)

Visualizador 3D com zoom contínuo de uma folha de limão-cravo (*Citrus × limonia* Osbeck), da folha
inteira (~9 cm) até os complexos de proteína da membrana do tilacoide (~10 nm): cerca de 7 ordens de
grandeza. A visita começa na folha presa ao ramo, com o pecíolo alado, as nervuras e as glândulas de
óleo (os pontos translúcidos que se veem contra a luz). Sempre olhando a folha de cima, o zoom
desce pela epiderme, abre uma janela redonda na lâmina, mostra os tecidos cortados em degraus (corte
paradérmico), entra na célula que estiver sob o cursor, com suas organelas (uma coluna do paliçádico ou
uma célula do lacunoso), mergulha num cloroplasto e termina na membrana de um tilacoide, onde a fase luminosa da fotossíntese é animada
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
| Mesofilo — tecidos | 0,1–1 mm | Uma janela redonda se abre na lâmina sobre um bloco de 0,42 × 0,42 mm de tecido em 3D, cortado paralelamente à superfície em quatro degraus cada vez mais fundos: epiderme adaxial (e, através dela, os cristais de oxalato de cálcio dos idioblastos logo abaixo), paliçádico, lacunoso com os espaços de ar e epiderme abaxial vista por dentro, com os estômatos e os idioblastos menores. Nervuras e glândulas aparecem onde a folha as tem |
| Célula do paliçádico (ou do lacunoso, ou as células-guarda) | 20–180 µm | Células abertas pelo corte, vistas por dentro: parede com lamela média, camada fina de citoplasma, cloroplastos em placa curva colados à parede (no corte: grana, amido, plastoglóbulos), núcleo com nucléolo, vacúolo com gotas de fenólicos. Na célula em foco, também mitocôndrias, peroxissomos, pilhas de Golgi e retículo endoplasmático, em movimento, e o CO₂ e o O₂ trocados com o espaço de ar. Num estômato, as duas células-guarda abertas a meia altura, com os cloroplastos pequenos, o núcleo e a parede mais grossa do lado do poro |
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
cutina e o poro, que abre e fecha com a hora do dia. Por esse lado o zoom termina na superfície. **Ver por dentro
da folha** leva, no mesmo ponto da lâmina, a um estômato visto do mesofilo, e **Abrir as células-guarda** entra nele.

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

- **Roda do mouse / pinça**: zoom em direção ao cursor, da folha até a célula. No bloco de tecido ele entra na célula que
  estiver sob o cursor: uma coluna do paliçádico, uma célula do lacunoso ou as duas células-guarda de um estômato. Sobre a
  epiderme, que não tem cloroplastos, ou fora da janela, entra na célula aberta mais próxima, ou na do meio do bloco. Do
  paliçádico e do lacunoso o mergulho segue até um cloroplasto; nas células-guarda ele termina. **Arrastar**: girar. **Botão direito ou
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
  Ligado de perto, o corte leva a vista até ele. Os botões de nível continuam indo ao tecido em 3D, e o botão do painel abre
  em 3D uma célula do tecido que está no centro da vista, no mesmo ponto da folha.
- **Busca**: partes da folha, tecidos e moléculas, sem precisar de acento.
- **Viagem guiada**, **⌂** (voltar à folha) e **Copiar link** (link que reabre a mesma vista, até o
  mesmo cloroplasto).

- **English / Português**: troca o idioma da página sem perder a vista. `?lang=en` no endereço abre direto em inglês;
  a escolha fica guardada no navegador.
- **Privacidade**: a página publicada conta as visitas com o Cloudflare Web Analytics, sem cookies.

## Testes

A pasta `tests/` tem testes que abrem o aplicativo num Chromium sem janela (Playwright), com WebGL
por software. Eles conferem o carregamento da folha, a viagem guiada até o tilacoide, o zoom
contínuo pela roda (também com a roda girada rápido: a vista tem de chegar à membrana olhando de
cima, sem ficar parada no estroma vazio), os botões de nível, a busca sem acento, o link da vista (volta ao mesmo
cloroplasto), a preferência "reduzir movimento", a versão em inglês (nenhum texto sem tradução), o foco da janela "Dados e fontes", o ciclo do dia (com os cloroplastos que mudam de lugar), a
nervura aberta, a folha com greening (também no corte), o zoom até as células nas faces dos cortes transversal e longitudinal, a vista parada que não escorrega no corte, o contorno redondo da nervura central, a face de baixo, a glândula aberta, a conta dos carbonos dos dois esquemas, os nomes das nervuras, as medidas que têm de ser iguais no corte e no bloco 3D, a conta de prótons da animação, as etapas do tilacoide dentro da tela, o ponto que fica sob o cursor durante o zoom, a célula em que ele entra (paliçádico, lacunoso, estômato), a passagem do corte e da face de baixo para o bloco em 3D, o toque duplo, a pinça e o layout de celular, em pé e deitado. Qualquer erro de script ou mensagem de erro no console reprova o teste. A viagem e os voos
usam o modo de simulação do aplicativo (`?debug&sim=tour`, `?debug&sim=level&to=6`,
`?debug&sim=zoom`): a lógica real de cada quadro roda a 60 passos por segundo sem desenhar.

O GitHub Actions roda os testes a cada envio, em três partes ao mesmo tempo (`.github/workflows/testes.yml`), e confere se a janela
"Dados e fontes" do `index.html` está em dia com este README. Localmente, basta o Node.js 20+ (o servidor dos testes, `tests/servidor.mjs`, é em Node):

```
cd tests
npm install
npx playwright install chromium
npx playwright test
```

Para rodar em outro motor, instale-o (`npx playwright install firefox webkit`) e defina a variável `NAVEGADOR` como
`firefox` ou `webkit` (o motor do Safari). Os três motores foram testados no Windows; num Safari ou celular de
verdade, ainda não. Rode um motor de cada vez: com o computador sobrecarregado, o Firefox e o WebKit já caíram ao abrir a
célula.

A janela "Dados e fontes" é gerada a partir das seções "Origem dos dados" e "Bibliografia" deste
README por `powershell -ExecutionPolicy Bypass -File tools/build-sources.ps1`, que também gera a versão em inglês
(`sources.en.html`) a partir do `README.en.md`.

Os textos da página são escritos em português no código; a tradução de cada um está em `src/en.js`, pela frase em
português. Ao mudar um texto, mude também a chave e a tradução lá. Os textos de `src/tissue.js` e `src/info.js` não aceitam HTML: uma
tag ali aparece escrita na tela.

## Precisão

O que segue dados publicados para *Citrus × limonia* ou para o gênero, e o que é aproximação.

- **Forma e tamanho da folha.** Lâmina elíptica-lanceolada de 8,85 × 4,25 cm, com a maior largura um pouco abaixo do
  meio, base cuneada, ápice atenuado, margem inteira a levemente crenulada e um pouco enrolada para baixo, lâmina
  dobrada em V raso ao longo da nervura central e pecíolo de 13 mm estreitamente alado. O tamanho vem de **medida
  com régua, em limão-cravo**: duas folhas do pé que o projeto acompanha — um pé **identificado como limão-cravo
  pelo fruto** — deram lâminas de **95 × 45 mm e 82 × 40 mm** (razões 2,11 e 2,05). O modelo usa a média das duas,
  88,5 × 42,5 mm (razão 2,08). São só duas folhas de um pé, medidas pelo dono do projeto; folhas de citros variam
  muito. Uma foto das mesmas duas folhas, medida contando os pixels verdes, concorda: razões de 2,00 e 2,05 cortando
  a lâmina a 20% da largura máxima, e 2,08 e 2,16 cortando a 10%. A foto também mostra que os 95 e 82 mm são só da
  lâmina: pela escala das larguras medidas, a lâmina dá 93,7 e 86,5 mm na foto, e com o pecíolo daria 112 e 99 mm. O
  ponto mais largo ficou a 0,53 e 0,47 do comprimento a partir da base; o modelo usa 0,476. Para comparação, em
  genótipos de lima ácida (*Citrus aurantifolia*) a razão comprimento/largura vai de 1,33 a 2,83 (Kumari et al.
  2021). Folhas reais variam muito com a idade, a posição no ramo e o clone.
- **Nervação.** Padrão broquidódromo, típico de *Citrus*: secundárias que se ligam em alças perto da
  margem, intersecundárias, terciárias e aréolas de ~0,25 mm com terminações livres: ~16,5 por mm², cerca de
  uma por aréola (em folha de limoeiro foram contadas 16 a 19; Gupta e Singh 2019). O comprimento delas, ~0,11 mm em
  média, é estimativa. O número de pares (~11) e o desenho de cada nervura são gerados por regras, não copiados de uma folha.
- **Tamanho das aréolas.** Sai do **número de aréolas** (*vein-islet number*), medida clássica de farmacognosia:
  quantas malhas fechadas de nervura cabem em 1 mm² de lâmina, contadas entre a nervura central e a margem. Em
  *Citrus limon* foram contadas 16,0 no ápice, 17,3 no meio e 17,0 na base (Gupta e Singh 2019); em laranjeira
  'Jaffa', 10,0–13,5–16,5, e em toranjeira 'Redblush', 8,0–9,5–14,0 (Sohi e Shri 2018, tabela lida no PDF). O modelo
  usa aréolas de 0,25 mm, ou 16 por mm². A tabela de estômatos de Gupta e Singh não se sustenta (mais estômatos na
  face de cima que na de baixo, contra o próprio texto deles), e nada de estômatos foi tirado dela.
- **Tipo de estômato: em aberto.** Em folhas frescas de *Citrus limon*, Ogundare e Saheed (2012) descrevem os
  estômatos da face de baixo como *"abundant, largely paracytic, circular or elliptic in shape"*, e Gupta e Singh
  (2019) também os dizem paracíticos; Cheryatova e Makhova (2021, só o resumo) os dizem anomocíticos. O desenho não
  mostra células anexas distintas, e o painel do estômato conta que as fontes não concordam.
- **Densidade de nervuras.** Medida no próprio modelo (somando as poligonais das nervuras e a rede de veinlets,
  sobre os 2.482 mm² de lâmina): **9,8 mm de nervura por mm² de folha**, sem contar a nervura central — ao todo uns
  24,5 m de nervura numa folha (sem as terminações livres seriam 8,0 mm/mm² e uns 20 m). Desse total, **93% vem das
  nervuras miúdas que fecham as aréolas ou terminam dentro delas**, o que bate com a regra geral de que as nervuras
  menores respondem por mais de 80% do comprimento total em angiospermas (Sack e Scoffoni 2013). A distância média
  de um ponto da lâmina à nervura mais próxima é de 0,04 mm, e 98,4% da lâmina fica a menos de 0,2 mm de alguma
  nervura. As exceções são duas faixas finas onde o modelo não desenha veinlets: sobre a nervura central e os 0,12
  mm mais externos da margem; na base estreita da folha, essa faixa da margem chega a ficar a 4 mm de qualquer
  nervura. Numa folha real haveria nervuras ali. O número não foi escolhido: resulta do tamanho das aréolas e das
  terminações livres. A angiosperma típica fica entre 7 e 10 mm/mm² (Sack et al. 2014). Nenhum valor medido em
  *Citrus* foi encontrado com o número publicado: Hernandez-Santana et al. (2023) mediram limoeiro, laranjeira e
  toranjeira, mas mostram os valores por espécie só num gráfico de caixas.
- **Nervura central e pecíolo.** A nervura central tem ~1 mm de largura no meio da lâmina e o pecíolo ~1,45 mm, como
  medido em limão-cravo diploide (1,02 e 1,47 mm; Allario et al. 2011). O afinamento da base à ponta é estimado.
- **Células da epiderme.** Em folhas frescas de *Citrus limon*, o índice estomático (a proporção de estômatos no
  total de estômatos e células da epiderme) vai de 11,2 % a 23,7 %, e as células da face de baixo medem 13,8–44,9 ×
  6,9–13,8 µm (Ogundare e Saheed 2012). O modelo usa células de ~271 µm² nessa face (grade hexagonal de 17,7 µm), o
  que dá um índice de ~11,5 %. Na face de cima as células medidas têm 17,3–31,1 × 6,9–13,8 µm; a grade é de 17 µm
  (~250 µm² por célula), a mesma no bloco 3D e no corte. No bloco, as células em volta de um estômato se encostam
  nas células-guarda.
- **A cor das duas faces, comparada com descrições de cultivares de limoeiro.** Duas patentes registram a cor da
  folha em códigos da carta RHS: a 'Glueck' (*Citrus limon*), 137A em cima e 146C embaixo; a PP36742, N137B em cima
  e 143C embaixo. O modelo não foi ajustado a esses códigos. Na página, com a vista de abertura e a cor natural, a
  mediana dos pixels da lâmina é, da base para a ponta, RGB 52,82,46, 57,88,48 e 75,101,65 na face de cima (a ponta
  recebe um brilho), e 89,119,54, 87,117,52 e 88,116,53 na de baixo. Não foi achada uma conversão oficial da RHS
  para RGB, e as duas tabelas públicas encontradas discordam muito entre si: a do azaleas.org dá 37,54,29 para 137A, 84,116,36 para 143C
  e 91,99,39 para 146C; a do mikawanoyasou.org dá 82,98,68, 136,152,69 e 138,135,74. A face de baixo do modelo fica
  junto da 143C da primeira tabela, e a de cima, entre os dois valores da 137A. A comparação vale como ordem de
  grandeza: uma ficha é cor de superfície sob luz padrão, e um pixel depende da iluminação da cena.
- **Glândulas de óleo: densidade e tamanho vêm de folha de limoeiro.** Cavidades secretoras típicas de Rutaceae,
  distribuídas na lâmina a ~0,67 mm umas das outras, com **114–165 µm de diâmetro (média 139,6 µm)** — ao todo
  **~5.000 na folha**, ou **2,0 por mm²** dos ~2.500 mm² de lâmina. Os dois números saem da descrição de uma
  cultivar de limoeiro, 'Glueck' (*Citrus limon*), feita em **folhas diafanizadas e clarificadas** e coradas com
  violeta de cresila: *"density 1-2/mm², diameter 139.40±25.72 μm, with larger dimensions in the recesses of the
  margin of the blade (diameter 275.22±45.69 μm)"*. O modelo usa 2,0 por mm², **o topo da faixa**: como a fonte é a
  descrição de uma única cultivar e o "1–2" vem sem desvio (ao contrário do diâmetro), foi escolhida a menor
  correção que põe o modelo dentro da medida. Nenhuma contagem por mm² em folha de *Citrus* foi encontrada em artigo
  revisado por pares — nem em limão-cravo. A formação das glândulas de *Citrus* depende do gene LMI1, que também
  regula o recorte da margem da folha (Wang et al. 2024, visto em resumo); o painel da glândula menciona isso.
- **Estômatos.** A folha de *Citrus* é hipoestomática (estômatos só na face inferior). A densidade
  usada (400/mm²) e o tamanho do estômato (comprimento × largura de ~290 µm²) foram medidos em limão-cravo diploide
  (400 ± 27/mm² e 290 ± 25 µm², plantas de 6 meses; Allario et al. 2011). Em outras espécies de *Citrus* a densidade vai de
  420 a 686/mm². As células
  comuns da face de baixo (~21 × 12 µm) estão na faixa medida em *C. limon* (13,8–44,9 × 6,9–13,8 µm). A abertura do poro
  (até ~4,4 µm de largura) e a disposição regular dos estômatos são aproximações.
- **Quantos estômatos a folha tem: ~615 mil.** Não há estômatos sobre as nervuras: o modelo não põe nenhum a menos
  de 21 µm da borda de um veinlet, nem sobre a nervura central, nem na faixa da margem. Sobram 1.537 mm² livres de
  nervura (62% dos 2.482 mm² de lâmina), com ~615 mil estômatos: uma média de ~250 por mm² de folha inteira, embora
  *entre* as nervuras a densidade seja a medida, 400 por mm². É assim que se lê o valor medido, porque as contagens
  são feitas em campos de epiderme entre nervuras. No bloco 3D os estômatos ficam numa grade hexagonal de 50,9 µm,
  que dá 401 por mm² (cada um ocupa 0,866 × o quadrado do espaçamento). **Incerteza:** quanto a nervura ocupa
  depende da largura dos veinlets, 25 µm no modelo, tirada de descrição e não de medida em folha de limoeiro.
- **Glândula aberta.** Em *Citrus* a cavidade tem 3 a 5 camadas de células epiteliais e mais 3 a 5 de bainha, de parede
  grossa (Turner e Lange 2015, sobre toranja, que descreve assim as glândulas de toda a parte aérea); o desenho usa
  três e três, iguais na cavidade aberta e no corte. O número exato em folhas de limão-cravo não foi medido. Como a cavidade se forma é discutido: só por
  afastamento das células (esquizogenia) ou também por ruptura das de dentro (lisigenia). Estudos com fixação melhor
  acharam o epitélio inteiro e atribuem a ruptura ao preparo. Em folha de limão, um estudo farmacognóstico descreve
  as cavidades como **lisígenas**, redondas, formadas tanto no paliçádico quanto no lacunoso (e no pecíolo), com as
  células secretoras sofrendo autólise (Cheryatova e Makhova 2021, resumo). É um estudo em limoeiro, mas não
  encerra a discussão: é justamente o tipo de preparo de rotina que o outro lado aponta como causa do artefato. No desenho só ficou parte do óleo, para que se vejam as células.
- **Células do lacunoso.** Em limão-cravo diploide foram medidos 518 ± 32 µm² de área em corte para as células do
  lacunoso e 263 ± 10 µm² para as do paliçádico (Allario et al. 2011): as do lacunoso são as maiores, quase duas
  para um, e essa razão vale qualquer que seja a coluna do diploide (veja a nota da bibliografia). Em *Citrus ×
  limon* o lacunoso tem de oito a dez camadas (Coutinho et al. 2026). As duas medidas só cabem numa folha de 250 µm
  se a célula for achatada, como a literatura também a descreve (Borsuk et al. 2022): no modelo ela tem ~35 × 19 µm,
  em 9 camadas. A área do paliçádico (357 µm² no modelo) fica acima da medida, que é um piso: um corte ao acaso
  raramente passa pelo meio da célula. Os ~83 cloroplastos por célula do lacunoso são uma conta, não uma contagem:
  os que cabem na parede com o espaçamento que têm no paliçádico.
- **O que Coutinho et al. (2026) confirmam em *Citrus × limon*:** duas camadas de paliçádico, raramente três;
  idioblastos com cristais de oxalato de cálcio sob as duas epidermes, os de baixo menores; folha hipoestomática; e,
  na nervura central, um sistema vascular em anel, com medula no centro e delimitado por fibras. Segundo eles, as
  cavidades de óleo ficam sobretudo voltadas para a face de cima, mas também ocorrem na de baixo; Ogundare e Saheed
  (2012) as davam como ausentes embaixo. O material é herborizado e reidratado: dele se usam contagens e feições,
  nunca tamanhos.
- **Lâmina opaca em luz natural.** Em folhas maduras de laranjeira (*Citrus sinensis*), a reflectância em 550 nm é
  de ~10 % e a transmitância, de ~2 % (Gausman, Cardenas e Hart 1972). Com 2 % de luz atravessando, a folha é opaca
  para efeito prático, e por isso a lâmina é desenhada assim. O modo **Contraluz** mostra o que se vê com luz forte
  por trás.
- **Sombra de contato na célula aberta.** A parede escurece em volta de cada cloroplasto e do núcleo, que tapam
  parte da luz que vem de cima. O valor é calculado por vértice quando a célula é montada (`src/focus.js`) e não
  custa nada por quadro.
- **Velocidade do zoom.** Os voos não passam de 0,42 década de escala por segundo, com o limite de esticar um voo no
  máximo 2,5 vezes; a roda não passa de 2,4 décadas por segundo, e o que ela pediu a mais não se perde: a vista
  chega depois. Os dois limites vêm de medidas feitas neste projeto: sem eles, uma roda girada com força chegava a 8 décadas
  por segundo, e os voos iam de 0,07 a 0,81.
- **Anatomia do corte.** Espessura de ~250 µm (em limão-cravo foram medidos 231 e 242 µm), epiderme com idioblastos
  de cristais de oxalato de cálcio logo abaixo e outros menores sobre a de baixo, duas camadas de paliçádico,
  lacunoso com ~29 % de espaços de ar (em limão-cravo foram medidos 28 a 29 %; Allario et al. 2011) e células de
  ~500 µm² em corte, e feixes com bainha. As extensões da bainha até as duas epidermes, nas nervuras maiores do
  corte, são estimativa: nenhuma das fontes lidas as descreve em *Citrus*, e o bloco 3D não as desenha. Junto à
  nervura central, o paliçádico e o lacunoso afinam aos poucos sobre a lateral dela; a forma dessa passagem também é
  estimativa. Fora a espessura e a cutícula, são valores típicos de folhas de *Citrus*, não medidas desta espécie.
  As duas camadas de paliçádico batem com o que se descreve em *Citrus*, inclusive em limoeiro (duas camadas de
  paliçádico; Gupta e Singh 2019) e em pomelo (Tutushkina et al. 2025). As ~8–10 camadas de lacunoso são as
  descritas numa laranjeira, a 'Uzbekistan' (Tutushkina et al. 2025), e em *Citrus × limon* (Coutinho et al. 2026).
  O número varia entre as espécies (no pomelo do mesmo artigo, 14 a 18), e em limão-cravo não foi achada contagem.
- **Feixes cortados ao comprido.** No corte longitudinal os vasos aparecem deitados, com perfurações simples, como descrito no
  lenho de laranjeira (Hassanpoor Tichi et al. 2020). Na nervura central os elementos de vaso têm ~200 µm e as fibras ~700 µm: em
  laranjeira foram medidos ~213 µm (Eromosele 2016, citado no mesmo artigo) e 0,65–0,76 mm, mas no **tronco**; na nervura de
  uma folha podem ser mais curtos. A placa crivada é desenhada como uma parede transversal única. Entre árvores e
  arbustos há placas simples e compostas, e a simples acompanha tubos de elementos mais curtos (Liesche et al. 2017); qual é a
  de *Citrus* não foi conferido. O comprimento dos elementos crivados, das companheiras e do parênquima, a largura das fibras
  e o passo dos anéis são estimativas.
- **Cutícula.** Em laranja-azeda de estufa, a de cima mede ~1 µm, a mais fina de oito espécies; sem as ceras, a água
  atravessa a cutícula isolada ~140 vezes mais depressa (conta feita com a tabela 2 de Jetter e Riederer 2016). Em
  laranjeira 'Valência' a pleno sol ela é 1,7 a 1,9 vez mais grossa que em folhas protegidas (Bernardi et al. 2026).
  O desenho usa 1,5 µm em cima e 1 µm embaixo (estimativa). Outros autores a chamam de espessa, sem dar medida
  (Etxeberria et al. 2016). Para limão-cravo não foi achada medida.
- **Células e organelas.** De células da folha de *C. × limonia* só foram encontradas áreas médias em corte
  (paliçádico 263 µm², lacunoso 518 µm²). A forma e a disposição seguem micrografias publicadas de laranja-doce
  'Valencia' (células estreitas e apertadas no paliçádico, células lisas e arredondadas em cadeias no lacunoso,
  idioblastos com cristais sob a epiderme, cavidade de óleo com várias camadas de epitélio, cloroplastos finos e
  curvos colados à parede) e de outras plantas. Os tamanhos lidos nas figuras são estimativas: cloroplasto de ~5 ×
  3,5 × 1,5 µm, mitocôndrias de ~0,7–1 µm. A parede do mesofilo tem 0,5 µm, valor medido. Em tangerina (*C.
  reticulata*, um dos pais do limão-cravo) foram medidos, em microscopia eletrônica, parede de 0,51 ± 0,07 µm,
  citoplasma de 0,173 ± 0,002 µm e cloroplastos de 3,86 ± 0,17 µm de comprimento por 1,41 ± 0,10 µm de espessura
  (Tomás et al. 2013). A espessura do cloroplasto bate com o modelo, e a parede é uma das mais grossas das quinze
  espécies medidas; o comprimento medido é menor que os 5 µm do desenho, mas é medida feita em corte, e um corte ao
  acaso atravessa a placa fora do meio, dando um comprimento menor que o real. A mesma folha tem 200,7 ± 7,9 µm de
  espessura, **duas** camadas de paliçádico (55,7 µm) e lacunoso de 128,7 µm: as duas camadas e a proporção entre
  paliçádico e lacunoso do modelo batem com essa folha, embora a espessura seja a do limão-cravo. A célula em foco
  tem ~11 × 35 µm e dezenas de cloroplastos; o número vem da geometria (quantos cabem junto à parede). O vacúolo é
  ~70–80 % do volume em folhas de cevada e espinafre. Somando as células do bloco de tecido (paliçádico em duas
  camadas, com ~50–60 cloroplastos por célula, e lacunoso com ~83), o modelo tem ~1,5 a 2 milhões de cloroplastos
  por mm² de folha; numa lâmina de ~2.500 mm² são alguns bilhões. É uma conta do modelo, não uma contagem em
  limão-cravo. Não foi encontrada nenhuma contagem de cloroplastos por célula em folha de *Citrus* em artigo
  revisado por pares. As ~50–60 por célula de paliçádico que a geometria do modelo produz caem em cima do valor que
  se cita como típico de paliçádico em geral, mas isso é coincidência confortável, não fonte. No desenho os
  cloroplastos cobrem ~60 % da parede no paliçádico e cerca de metade no lacunoso. Em tangerina os cloroplastos
  cobrem 0,32 da superfície voltada para o ar (Tomás et al. 2013): as duas medidas não são a mesma, mas o desenho
  pode ter cloroplastos demais, e o painel diz isso. Com essa cobertura, o mesmo desenho teria ~30 por célula do
  paliçádico e ~53 por célula do lacunoso.
- **Cloroplastos das células-guarda.** O desenho usa 6 por célula, uma estimativa. Uma revisão fala em 10 a 15 (Santelia
  e Lawson 2016), mas o número muda com a espécie e com a ploidia: em melancia diploide são 5 a 7 (Jaskani et al. 2005).
  Em *Citrus limon* só foi achada uma contagem: ~3,6 por estômato na planta diploide e ~9,8 na tetraploide, lidos no
  gráfico (Bhuvaneswari et al. 2020). Ela é incerta: o mesmo gráfico traz ~22 estômatos por mm², contra os 400 medidos em
  limão-cravo, e na foto da tetraploide contam-se 14 a 18 cloroplastos por estômato.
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
  idioblasto aparece no mesmo lugar, com uma coluna de paliçádico mais curta embaixo. Os menores ficam encostados na
  epiderme abaxial, no último degrau e no corte; têm ~11 µm de largura, uma estimativa, porque a fonte só diz que são
  menores. As células vizinhas ricas em potássio não estão desenhadas.
- **Fotossíntese e seca do limão-cravo.** Em mudas de limão-cravo bem regadas foram medidos ~8,3 µmol de CO₂ m⁻² s⁻¹ e
  condutância estomática de ~0,17 mol m⁻² s⁻¹ (Santana-Vieira et al. 2016, tabela 1; o cabeçalho da tabela traz outra
  unidade para a condutância, a legenda traz esta). Na seca, o limão-cravo evita a desidratação e mantém o crescimento,
  mas chega antes ao ponto de murcha que a tangerina Sunki Maravilha, que tolera a desidratação. O painel da manhã usa o
  valor de fotossíntese; as curvas do dia continuam qualitativas.
- **Porta-enxerto, tristeza e morte súbita.** A tristeza chegou ao Brasil no fim dos anos 1930 e matou milhões de
  laranjeiras enxertadas em laranja-azeda; trocar a laranja-azeda pelo limão-cravo, tolerante, resolveu o problema,
  e em 2005 mais de 85% dos ~200 milhões de árvores do país estavam sobre ele. A morte súbita dos citros, vista em
  1999 em Minas Gerais, matou ~1 milhão de laranjeiras até 2003. Atinge copas sobre limão-cravo e
  limão-volkameriano; as tangerinas Cleópatra e Sunki e o trifoliata parecem tolerantes. No porta-enxerto aparece
  uma mancha amarela forte no floema e o floema degenera na região da enxertia. O vírus CSDaV foi achado em 350 de
  351 árvores doentes e em nenhuma de 161 de áreas sem a doença (Maccheroni et al. 2005); é o agente provável, sem
  prova completa. A proporção de 85% é de 2005; depois da morte súbita o citrumelo Swingle avançou. Nas **mudas
  novas** de São Paulo ele é o principal porta-enxerto desde 2015, e em 2024 respondeu por 57,2% delas, contra 18,7%
  do limão-cravo (Rossi et al. 2026); em 2023 eram 56,9% e 17,9% (Devite et al. 2025). Nos pomares em produção o
  limão-cravo provavelmente ainda é o mais comum (Rossi et al. 2026).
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
  e toranjeira, a calose estreita os poros das placas crivadas: a abertura média na laranjeira cai de
  265 ± 19 nm (planta sadia) para 130 ± 10 nm (infectada sem sintomas) e 105 ± 9 nm (com sintomas), sem diferença entre
  estas duas, segundo os autores; na toranjeira, de 275 ± 30 para 174 ± 20 nm. As formas redondas da bactéria, de até
  ~1 µm, não passam nem pelos poros abertos, mas podem mudar para a forma alongada, que passa (Achor et al. 2020). Em folhas novas de laranjeira 'Valência', a calose aparece só no floema e cresce junto
  com o amido; as células companheiras morrem antes dos tubos crivados (Ma et al. 2022). Em folhas de campo, o floema de
  substituição ocupa ~66% da largura do floema no limoeiro 'Bearss' e ~15% na 'Valência', e o limoeiro acumula pouco
  amido (Deng et al. 2019). No caule de laranjeiras doentes, quanto mais depósitos de calose, mais devagar anda o floema
  (Welker et al. 2022, resumo). Folhas de laranjeira com sintomas têm 3,1 vezes o
  amido das sadias, com menos maltose e a quebra do amido prejudicada (Fan et al. 2010). As manchas amarelas atravessam
  as nervuras e são desiguais nos dois lados da folha (Jackson, ficha 230). Para limão-cravo nada disso foi medido.
- **Corte da nervura central.** Xilema e floema ficam em camadas em volta de uma medula, dentro de um anel incompleto de
  fibras (Deng et al. 2019, vários *Citrus*); o feixe também é concêntrico em tangerina e pomelo (Tutushkina et al. 2025). **Em folha de limão** (*C. limon*), a
  nervura central e o pecíolo trazem um feixe colateral de **secção em anel** (Cheryatova e Makhova 2021, resumo):
  é a forma que o modelo desenha. Em limão-cravo ela não foi vista.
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
  liberado (4 da água e 8 do ciclo Q, com 2 H⁺ por elétron no citocromo b₆f), o que dá ~2,6 ATP para 2 NADPH. A
  animação segue essa conta: quatro fótons em cada fotossistema, 12 H⁺ que entram e 12 que saem. O ciclo de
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
src/tissue.js      bloco de tecido em 3D (µm), cortado em degraus
src/focus.js       a célula em que o zoom entra (paliçádico, lacunoso ou células-guarda), com as organelas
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
| Espécie, origem híbrida (*C. reticulata* × *C. medica*), nomes populares e uso como porta-enxerto | Origem híbrida: Curk et al. 2016; nomes e uso: Citrus ID e Wikipedia | Painel inicial |
| Tamanho e proporção da lâmina | Régua em duas folhas de um limão-cravo identificado pelo fruto (95 × 45 e 82 × 40 mm); conferidas em foto pela contagem de pixels | `src/leafmodel.js`, `src/leaf.js` |
| Forma da lâmina e pecíolo alado | Descrições botânicas de *Citrus* (Citrus ID); o desenho é um **modelo procedural** | `src/leafmodel.js`, `src/leaf.js` |
| Nervação broquidódroma e margem inteira a levemente crenulada | Anatomia descrita para *Citrus* e Rutaceae; **modelo procedural** com sementes fixas | `src/leafmodel.js` |
| Células do lacunoso: ~35 × 19 µm (518 µm² de área no corte; 9 camadas) | Área medida em limão-cravo diploide, 518 ± 32 µm² contra 263 ± 10 µm² no paliçádico (Allario et al. 2011); número de camadas, 8–10, em *Citrus × limon* (Coutinho et al. 2026) | `src/tissue.js` |
| Células da epiderme de baixo: 271 µm² cada uma, grade hexagonal de 17,7 µm (índice estomático de 11,6 %) | Índice estomático de 11,2–23,7 % e células de 13,8–44,9 × 6,9–13,8 µm, em folha fresca de *C. limon* (Ogundare e Saheed 2012) | `src/tissue.js` |
| Limites de velocidade do zoom: 2,4 décadas/s na roda e 0,42 nos voos | Medidas do próprio projeto (seção "Precisão") | `src/main.js` |
| Sombra de contato na parede da célula aberta (atributo `aA`) | Calculada por vértice na montagem da célula | `src/cellgeo.js`, `src/focus.js`, `src/cellshaders.js` |
| Células-guarda: 6 cloroplastos por célula, pequenos e com menos grana | Estimativa, entre a revisão de Santelia e Lawson 2016 (10 a 15) e a única contagem achada em limoeiro (Bhuvaneswari et al. 2020: ~3,6 por estômato, incerta). Forma, parede e lugar das organelas: conhecimento geral | `src/focus.js`, `src/main.js` |
| Lâmina opaca em luz natural (translucidez não desenhada) | Transmitância de apenas 2 % no verde (550 nm) em folha madura de laranjeira (Gausman et al. 1972) | `src/leaf.js` |
| Cor das duas faces da lâmina (comparada, não ajustada) | Códigos RHS de duas descrições de cultivar de limoeiro: PP31769 (137A / 146C) e PP36742 (N137B / 143C) | `src/leaf.js` |
| Glândulas de óleo: 2 por mm² e 114–165 µm | Contagem e medida em folhas clarificadas de limoeiro 'Glueck' (patente PP31769, texto lido) | `src/leafmodel.js`, `src/leaf.js`, `src/info.js` |
| Grade hexagonal dos estômatos: 50,9 µm (401/mm²) | Conversão do valor medido com `0,866 × sp²` | `src/tissue.js` |
| Densidade e tamanho dos estômatos, largura da nervura central e do pecíolo, espessura da lâmina | Medidas em limão-cravo diploide (Allario et al. 2011) | `src/under.js`, `src/leaf.js`, `src/leafmodel.js`, `src/section.js`, `src/tissue.js` |
| Folha hipoestomática e células da epiderme | Estudos em espécies de *Citrus* (Sofiyanti et al. 2022) e medidas em *C. limon* (Ogundare e Saheed 2012) | `src/under.js` |
| Cavidade de óleo: camadas de epitélio e de bainha | Descrição de *Citrus* (Turner e Lange 2015); aspecto das células, micrografias de *Metrodorea nigra* (Machado et al. 2017) | `src/gland.js` |
| Temperatura ótima da fotossíntese e ponto de compensação de CO₂ | Medidas em três *Citrus* (Machado et al. 2005) | `src/day.js`, `README.md` |
| Carbonos da fotorrespiração | Valores de livro-texto | `src/photoresp.js` |
| Camadas do corte e espessuras | Valores típicos de anatomia de folhas de *Citrus*, escritos a partir de conhecimento geral; não são medidas desta espécie. Cutícula: Jetter e Riederer 2016; Bernardi et al. 2026 | `src/section.js`, `src/tissue.js` |
| Forma e arranjo das células e organelas | Micrografias de laranja-doce 'Valencia' (Bernardi et al.), reconstruções 3D de arroz (Oi et al.) e cortes paradérmicos por microtomografia (Borsuk et al. 2022; em videira, Théroux-Rancourt et al. 2023, resumo); tamanhos estimados a partir das figuras; **modelo procedural** | `src/tissue.js`, `src/focus.js`, `src/cellgeo.js`, `src/cellshaders.js`, `src/plastid.js` |
| Tilacoides: espessuras, tamanho dos grana, hélices, densidade e lugar dos complexos | Tomografia crioeletrônica de espinafre (Wietrzynski et al. 2025) | `src/chloro.js` |
| Etapas, estequiometria e forma dos complexos da fotossíntese | Valores de livro-texto; formas simplificadas, não estruturas atômicas | `src/chloro.js` |
| pH do lúmen, anel c₁₄, ATP por O₂ e fluxo cíclico | Kramer et al. 1999, Seelert et al. 2000 e Yamori et al. 2016 (resumos); ATP por O₂ calculado pela estequiometria | `src/chloro.js`, `src/main.js` |
| Saturação pela luz, fotoinibição e zeaxantina ao meio-dia | Jifon e Syvertsen 2003; Demmig-Adams e Adams 1996 (resumos) | `src/day.js` |
| Condutância do mesofilo baixa em *Citrus*; parede, citoplasma e cloroplasto medidos em tangerina | Tomás et al. 2013 (lido, com as tabelas suplementares); Loreto et al. 1992 e Jifon e Syvertsen 2003 (resumos) | `src/main.js`, `src/tissue.js` |
| Idioblastos com cristais e distribuição do cálcio na folha | Storey e Leigh 2004 (limão-rugoso) | `src/tissue.js`, `src/info.js` |
| Fotossíntese e estratégia na seca do limão-cravo | Santana-Vieira et al. 2016 | `src/day.js`, `src/info.js` |
| Tristeza, morte súbita dos citros e domínio do limão-cravo como porta-enxerto | Maccheroni et al. 2005 (lido em parte); mudas novas em São Paulo: Devite et al. 2025 e Rossi et al. 2026 (lidos em parte) | `src/info.js` |
| Número de cloroplastos da folha | Conta do próprio modelo (células do bloco × área da lâmina) | `src/main.js`, `src/tissue.js` |
| Ciclo do dia: estômatos, depressão do meio-dia, amido | Ribeiro e Machado 2007; Ribeiro et al. 2012 (resumo); resumos de busca sobre trocas gasosas em *Citrus* e amido em *Arabidopsis*; curvas qualitativas | `src/day.js` |
| Fechamento dos estômatos ao meio-dia: hidráulica, não ABA; sensibilidade ao ar seco | Romero-Trigueros et al. 2021 (toranjeira e tangerina); Hernandez-Santana et al. 2023 (limoeiro entre cinco fruteiras) | `src/day.js` |
| Tamanho das aréolas (0,25 mm = 16 por mm²) | Número de aréolas contado em folha de *Citrus limon* (Gupta e Singh 2019); conferido contra laranjeira e toranjeira (Sohi e Shri 2018) | `src/leafmodel.js`, `src/info.js`, `src/main.js` |
| Densidade de nervuras e distância à nervura mais próxima | **Medidas no próprio modelo**, e resultantes do tamanho das aréolas e do número de terminações livres (Gupta e Singh 2019); a regra dos > 80% vindos das nervuras miúdas é de Sack e Scoffoni 2013; nenhum valor publicado em *Citrus* foi encontrado | `src/leafmodel.js`, `src/info.js` |
| Nervura aberta: arranjo dos tecidos, larguras, velocidades | Conhecimento geral de anatomia vegetal; vasos interpolados a partir do pecíolo do limão-cravo (Allario et al. 2011); tubos crivados estimados; velocidade do floema em laranjeira: Etxeberria et al. 2016; do xilema, de resumos de busca | `src/vein.js` |
| Greening (HLB): calose nas placas crivadas, amido, morte e regeneração do floema | Achor et al. 2020; Ma et al. 2022; Deng et al. 2019 (lidos em parte) | `src/main.js`, `src/vein.js` |
| Corte da nervura central: camadas, anel de fibras, floema; amido no corte da folha doente | Deng et al. 2019; Ammar et al. 2014 (lidos em parte) | `src/section.js`, `src/info.js` |
| Feixe da nervura central em anel; tipo de estômato (em aberto: esta fonte diz anomocítico, duas dizem paracítico); cavidades de óleo no paliçádico e no lacunoso | Descrição anatômica de folha fresca de *Citrus limon* (Cheryatova e Makhova 2021, resumo) | `src/section.js`, `src/gland.js`, `src/info.js` |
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
  regions of India. *Biological Forum — An International Journal*, 13(4), 2021 (lido em parte).
  <https://www.researchtrend.net/bfij/pdf/169%20Morphological%20Studies%20of%20Acid%20Lime%20_Citrus%20aurantifolia%20Swingle_%20Genotypes%20of%20North%20Western%20Regions%20of%20India%20Shilpy%20Kumari.pdf>
- Rangpur lime. *Wikipedia*. <https://en.wikipedia.org/wiki/Rangpur_lime>
- Limes (Common). *Citrus ID*, USDA APHIS / ITP. <https://idtools.org/citrus_id/index.cfm?packageID=1179&entityID=8645>
- Traband, R. C. et al. Exploring the phylogenetic relationship among *Citrus* through leaf shape traits: a
  morphological study on *Citrus* leaves. *Horticulturae*, 9(7), 793, 2023.
  <https://doi.org/10.3390/horticulturae9070793>
- Hirano, E. Relative abundance of stomata in *Citrus* and some related genera. *Botanical Gazette*, 92(3), 296–310,
  1931. <https://doi.org/10.1086/334198>

Lidos por completo:

- Sofiyanti, N.; Wahyuni, P. I.; Iriani, D. Stomatal characteristics of 5 *Citrus* L. species (Rutaceae) from
  Pekanbaru, Riau Province. *Jurnal Biologi Tropis*, 22(1), 173–178, 2022. <https://doi.org/10.29303/jbt.v22i1.3100>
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
  trocados em relação ao texto do próprio artigo; aqui vale o texto. A troca explica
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
- Valores RGB aproximados das fichas RHS, em duas tabelas que não são da RHS: <https://azaleas.org/rhs-fan-3/> e
  <https://mikawanoyasou.org/yougo/rhscolor.htm>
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
  *Plant Physiology*, 182(2), 882–891, 2020 (resumo, introdução e resultados; as aberturas dos poros foram
  conferidas no PDF). <https://doi.org/10.1104/pp.19.01391>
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
- Rossi, M. F. de M. et al. Production systems for 'Ponkan' mandarin nursery plants grafted onto different rootstocks.
  *Bragantia*, 85, e20250106, 2026 (lido o trecho sobre os porta-enxertos das mudas novas de São Paulo).
  <https://doi.org/10.1590/1678-4499.20250106>
- Devite, F. T. et al. Performance of Valencia sweet orange grafted onto dwarfing citrandarins. *Frontiers in Plant
  Science*, 16, 1530396, 2025 (lido o trecho sobre os porta-enxertos das mudas vendidas em São Paulo em 2023, com
  dados da Defesa Agropecuária do estado). <https://doi.org/10.3389/fpls.2025.1530396>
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
- Sack, L. et al. Leaf vein length per unit area is not intrinsically dependent on image magnification: avoiding
  measurement artifacts for accuracy and precision. *Plant Physiology*, 166(2), 829–838, 2014 (lidos os trechos sobre
  densidade; os 7–10 mm/mm² das angiospermas são citados ali a partir de trabalhos anteriores).
  <https://doi.org/10.1104/pp.114.237503>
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
- Théroux-Rancourt, G. et al. Analyzing anatomy over three dimensions unpacks the differences in mesophyll diffusive area
  between sun and shade *Vitis vinifera* leaves. *AoB PLANTS*, 15(2), plad001, 2023 (só o resumo).
  <https://doi.org/10.1093/aobpla/plad001>
- Santelia, D.; Lawson, T. Rethinking guard cell metabolism. *Plant Physiology*, 172(3), 1371–1392, 2016 (só o trecho sobre
  os cloroplastos das células-guarda). <https://doi.org/10.1104/pp.16.00767>
- Bhuvaneswari, G.; Thirugnanasampandan, R.; Gogulramnath, M. Effect of colchicine induced tetraploidy on morphology,
  cytology, essential oil composition, gene expression and antioxidant activity of *Citrus limon* (L.) Osbeck. *Physiology
  and Molecular Biology of Plants*, 26(2), 271–279, 2020 (só os trechos sobre os estômatos e a figura 3).
  <https://doi.org/10.1007/s12298-019-00718-9>
- Jaskani, M. J.; Kwon, S. W.; Kim, D. H. Flow cytometry of DNA contents of colchicine treated watermelon as a ploidy
  screening method at M1 stage. *Pakistan Journal of Botany*, 37(3), 685–696, 2005 (só os trechos sobre os cloroplastos
  das células-guarda). <http://www.pakbs.org/pjbot/PDFs/37(3)/PJB37(3)685.pdf>
- Wada, M. Chloroplast and nuclear photorelocation movements. *Proceedings of the Japan Academy, Series B*, 92(9),
  387–411, 2016 (primeira metade). <https://doi.org/10.2183/pjab.92.387>
- Kong, S.-G. et al. Rapid severing and motility of chloroplast-actin filaments are required for the chloroplast avoidance
  response in *Arabidopsis*. *The Plant Cell*, 25(2), 572–590, 2013 (resumo, introdução e parte dos resultados).
  <https://doi.org/10.1105/tpc.113.109694>

Vistos só em resumos de busca, sem ler o texto completo:

- van Wijk, J. J.; Nuij, W. A. A. Smooth and efficient zooming and panning. *IEEE Symposium on Information
  Visualization 2003*, 15–23, 2003 (não lido, e nada dele foi usado: a velocidade do zoom vem de medida neste projeto).
  <https://doi.org/10.1109/INFVIS.2003.1249004>
- Turner, G. W.; Berry, A. M.; Gifford, E. M. Schizogenous secretory cavities of *Citrus limon* (L.) Burm. f.
  and a reevaluation of the lysigenous gland concept. *International Journal of Plant Sciences*, 159(1), 75–88,
  1998. O texto é pago; o resumo foi visto numa busca em dezembro de 2026. Segundo ele, em limoeiro o aspecto lisígeno das
  cavidades é um artefato: as células do epitélio incham de forma destrutiva nos fixadores comuns, o que dá a falsa impressão de
  autólise, e com fixação por vapor de ósmio incham menos e mantêm as organelas. É a fonte **em limoeiro** sobre
  a disputa esquizógeno × lisígeno, e apoia o que o painel da glândula diz.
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

Desenvolvido por Daniel Hardt Lima • Coautoria: Claude Opus 5.6  
<https://github.com/userhardt>

O código e os textos originais deste projeto estão sob a **licença MIT** (`LICENSE.txt`). O
Three.js está em `vendor/three/LICENSE` (MIT). Todos os modelos (folha, tecidos, cloroplasto e
moléculas) são gerados pelo próprio código; nenhum dado de terceiros é redistribuído.
