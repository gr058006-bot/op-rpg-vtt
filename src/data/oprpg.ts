// Dados do OP RPG 2.1 extraídos dos livros enviados pelo Yunno.
// Descrições em paráfrase própria, com página de referência.

export interface Species { id:string; name:string; hpBase:number; speed:number; swim:number; prejudice:string; size:string; benefit:string; difficulty:string; cultural:string; variants:string[]; page:string }
export interface StyleFeature { level:number; name:string; desc:string }
export interface CombatStyle { id:string; name:string; hitDie:number; saves:string[]; primary:string; exclusive:boolean; features:StyleFeature[]; page:string }
export interface CompendiumCard { category:string; name:string; desc:string; page:string }
export const SPECIES: Species[] = [
 {
  "id": "anoes",
  "name": "Anões",
  "hpBase": 8,
  "speed": 9,
  "swim": 4.5,
  "prejudice": "Débil",
  "size": "Miúdo (10–15 cm)",
  "benefit": "Corpo Pequeno: consome metade de consumíveis de tamanho Médio ou maior; Piscar move até 9 m para espaço visível livre sem gastar ação, até 3 vezes por descanso longo; vantagem em Furtividade fora de batalha e pode se esconder com ação bônus onde couber com cobertura total; pode compartilhar o espaço de criatura voluntária Média ou maior sem ser alvo direto, sofrendo metade do dano dirigido ao hospedeiro.",
  "difficulty": "Ingenuidade Anormal: −10 em testes de Vontade (Intuição).",
  "cultural": "Pontos de Treinamento iguais ao modificador de Sabedoria (se positivo), convertidos em treinamentos na criação; aumentos permanentes de Sabedoria concedem novos pontos.",
  "variants": [
   "Tontatta"
  ],
  "page": "Livro do Jogador, Cap. 2, p. 16"
 },
 {
  "id": "celestiais",
  "name": "Celestiais",
  "hpBase": 10,
  "speed": 12,
  "swim": 3,
  "prejudice": "Débil",
  "size": "Médio (1,5–2,5 m)",
  "benefit": "Herança Cultural: proficiência com todos os tipos de dials e suas funções, tecnologia típica das ilhas do céu.",
  "difficulty": "Anjos Caídos: o corpo acostumado à atmosfera rarefeita das ilhas do céu sofre em altitudes baixas, conforme a regra do livro.",
  "cultural": "Pontos de Treinamento iguais ao modificador de Sabedoria (se positivo), convertidos na criação.",
  "variants": [
   "Birkans",
   "Shandians",
   "Skypeans"
  ],
  "page": "Livro do Jogador, Cap. 2, p. 18"
 },
 {
  "id": "gigantes",
  "name": "Gigantes",
  "hpBase": 20,
  "speed": 9,
  "swim": 3,
  "prejudice": "Inexistente",
  "size": "Enorme (13–20 m)",
  "benefit": "Força Colossal: proficiência e bônus de proficiência dobrado em salvaguardas e testes ligados à força bruta do corpo colossal, conforme o livro.",
  "difficulty": "Necessidades Gigantescas: comida, equipamento, roupas e armas precisam de escala gigante e custam muito mais (armas sob medida custam 10×).",
  "cultural": "Pontos de Treinamento iguais ao modificador de Sabedoria (se positivo), convertidos na criação.",
  "variants": [],
  "page": "Livro do Jogador, Cap. 2, p. 20"
 },
 {
  "id": "humanos",
  "name": "Humanos",
  "hpBase": 10,
  "speed": 9,
  "swim": 4.5,
  "prejudice": "Inexistente",
  "size": "Médio (1,5–4 m)",
  "benefit": "Adaptação: escolha 3 perícias para ter proficiência (exceto Haki), representando a versatilidade humana.",
  "difficulty": "Aspectos Humanos: a pluralidade humana cobra seu preço social e de preconceito conforme a situação e a variante, como detalha o livro.",
  "cultural": "Pontos de Treinamento iguais ao modificador de Sabedoria (se positivo), convertidos na criação.",
  "variants": [
   "Humanos Comuns",
   "Humanozarrões",
   "Tribo Braços Longos",
   "Tribo Kujas",
   "Tribo Pernas Longas",
   "Tribo Pescoço de Cobra",
   "Tribo dos 3 Olhos"
  ],
  "page": "Livro do Jogador, Cap. 2, p. 22"
 },
 {
  "id": "lunarianos",
  "name": "Lunarianos",
  "hpBase": 16,
  "speed": 9,
  "swim": 3,
  "prejudice": "Medíocre",
  "size": "Médio (1,8–5 m)",
  "benefit": "Heat: uma vez por rodada, com ação bônus, o lunariano acende ou apaga a chama das costas, alternando entre defesa reforçada e velocidade, conforme a regra do livro.",
  "difficulty": "Cabeça a Prêmio: o Governo Mundial caça lunarianos e paga recompensa por pistas; revelar a origem atrai perigo.",
  "cultural": "Pontos de Treinamento iguais ao modificador de Sabedoria (se positivo), convertidos na criação.",
  "variants": [],
  "page": "Livro do Jogador, Cap. 2, p. 25"
 },
 {
  "id": "mesticos",
  "name": "Mestiços",
  "hpBase": 12,
  "speed": 9,
  "swim": 4.5,
  "prejudice": "Maior nível entre as duas espécies",
  "size": "Média das duas espécies",
  "benefit": "Dois Mundos: escolha o Benefício de uma das duas espécies de origem (ou os benefícios das variantes, se for mestiço de variantes da mesma espécie). PV base é a média das duas espécies, arredondada para baixo — ajuste o PV base na ficha se a média não for 12.",
  "difficulty": "Escolha 1 Dificuldade entre as duas espécies de origem.",
  "cultural": "Pontos de Treinamento conforme a espécie de origem escolhida com o Narrador.",
  "variants": [],
  "page": "Livro do Jogador, Cap. 2, p. 27"
 },
 {
  "id": "minks",
  "name": "Minks",
  "hpBase": 12,
  "speed": 9,
  "swim": 4.5,
  "prejudice": "Medíocre",
  "size": "Pequeno, Médio ou Grande (1,3–6 m)",
  "benefit": "Electro: uma vez por rodada, com ação bônus, adiciona 1d10 de dano elétrico a uma jogada de ataque. Sob a lua cheia, a Forma Sulong desperta poder e velocidade extremos, cobrando exaustão a cada turno após o primeiro minuto.",
  "difficulty": "Instintos Animalescos: cada mink tem um objeto ou estímulo que pode fazê-lo perder o controle, definido na criação.",
  "cultural": "Pontos de Treinamento iguais ao modificador de Sabedoria (se positivo), convertidos na criação.",
  "variants": [
   "Ágeis (deslocamento 12 m)",
   "Meãos",
   "Robustos"
  ],
  "page": "Livro do Jogador, Cap. 2, p. 28"
 },
 {
  "id": "povo-do-mar",
  "name": "Povo do Mar",
  "hpBase": 14,
  "speed": 9,
  "swim": 15,
  "prejudice": "Severo",
  "size": "Médio ou Grande (1,9–6 m)",
  "benefit": "Força Superior: proficiência e metade do bônus de proficiência a mais em testes e ataques de força, conforme o livro; respira na água e nada 15 m.",
  "difficulty": "Criatura do Mar: fora da água por muito tempo o corpo sofre; a desidratação impõe penalidades conforme a regra do livro.",
  "cultural": "Pontos de Treinamento iguais ao modificador de Sabedoria (se positivo), convertidos na criação.",
  "variants": [
   "Homem-Peixe",
   "Sireno"
  ],
  "page": "Livro do Jogador, Cap. 2, p. 31"
 },
 {
  "id": "oni",
  "name": "Oni (Ogros)",
  "hpBase": 18,
  "speed": 9,
  "swim": 4.5,
  "prejudice": "Débil",
  "size": "Grande (3–6 m)",
  "benefit": "Superioridade do Ogro: recebe o treinamento de espécie dos gigantes, Guerreiro Nato. Sangue de Guerreiro: ao cair a 0 PV por criatura hostil e sobreviver, ganha +1 de PV máximo após descanso longo, uma vez por descanso.",
  "difficulty": "Fúria Sanguinária: começando o turno com 1/3 dos PV ou menos, role 1d6; no 6 entra em fúria e ataca a criatura visível mais próxima (ou um objeto) até recuperar metade dos PV ou se acalmar com ação bônus.",
  "cultural": "Pontos de Treinamento iguais ao modificador de Sabedoria (mínimo 1), convertidos na criação; aumentos de Sabedoria concedem mais.",
  "variants": [],
  "page": "Espécie - Oni 2.0, p. 1"
 }
];
export const STYLES: CombatStyle[] = [
 {
  "id": "atirador",
  "name": "Atirador",
  "hitDie": 8,
  "saves": [
   "Destreza",
   "Sabedoria"
  ],
  "primary": "Destreza",
  "exclusive": false,
  "features": [
   {
    "level": 1,
    "name": "Técnicas",
    "desc": "Aprende 1 Técnica de Combate e 1 Técnica Auxiliar do estilo; aprende novas nos níveis indicados no livro (em geral 3, 6, 9, 12, 16 e 20)."
   },
   {
    "level": 1,
    "name": "Caminho do Atirador",
    "desc": "Escolha Duelista (duas pistolas, mobilidade e cadência) ou Sniper (mosquete, precisão e alcance); a escolha define características e técnicas."
   },
   {
    "level": 2,
    "name": "Guarda Astuta",
    "desc": "Postura defensiva que reduz riscos do combate e melhora com o nível (queda, perigo, esquiva)."
   },
   {
    "level": 3,
    "name": "Atirador de Elite",
    "desc": "Disparos impossíveis: ignora coberturas, dobra proficiência no acerto à distância e pode trocar −5 no acerto por +10 de dano."
   },
   {
    "level": 4,
    "name": "Aumento no Valor de Atributo (AVA)",
    "desc": "Nos níveis 4, 8, 12, 16 e 20: +2 em um atributo ou +1 em dois (teto 20; a partir do 12 pode ir a 22 e do 16 a 24)."
   },
   {
    "level": 5,
    "name": "Franco Atirador",
    "desc": "Reflexos e foco excepcionais: bônus de CR temporário, alvo travado e munição aprimorada."
   },
   {
    "level": 6,
    "name": "Emissário da Morte",
    "desc": "Explora brechas de alvos surpresos ou inconscientes da sua presença, reduzindo-os a metade dos PV antes do dano, uma vez por encontro."
   },
   {
    "level": 7,
    "name": "Ataque Extra",
    "desc": "Dois ataques ao usar a ação Atacar."
   },
   {
    "level": 10,
    "name": "Contagem de Balas",
    "desc": "10 disparos de precisão máxima por dia, acertos automáticos com dados de dano dobrados, um por rodada."
   },
   {
    "level": 11,
    "name": "Rei Atirador",
    "desc": "Recebe os dois caminhos e pode aprimorar uma arma à distância com manutenção cara e demorada."
   },
   {
    "level": 14,
    "name": "Tempestade de Balas",
    "desc": "Ao reduzir uma criatura a 0 PV, ganha 2 ataques à distância extras no turno."
   },
   {
    "level": 15,
    "name": "Mira Absoluta",
    "desc": "Precisão extrema com armas à distância, conforme o livro."
   },
   {
    "level": 18,
    "name": "Mestre Atirador",
    "desc": "Maestria do estilo, conforme o livro."
   },
   {
    "level": 19,
    "name": "Deus Atirador",
    "desc": "Ápice do estilo, conforme o livro."
   }
  ],
  "page": "Livro do Jogador, Cap. 3, p. 41"
 },
 {
  "id": "aventureiro",
  "name": "Aventureiro",
  "hitDie": 10,
  "saves": [
   "Destreza",
   "Constituição"
  ],
  "primary": "Destreza",
  "exclusive": false,
  "features": [
   {
    "level": 1,
    "name": "Técnicas",
    "desc": "Aprende 1 Técnica de Combate e 1 Técnica Auxiliar do estilo; aprende novas nos níveis indicados no livro (em geral 3, 6, 9, 12, 16 e 20)."
   },
   {
    "level": 1,
    "name": "Whip and Gun",
    "desc": "Combina chicote e pistola como armas assinatura do estilo."
   },
   {
    "level": 2,
    "name": "Pronto para a Aventura",
    "desc": "Preparação para perigo e exploração, com benefícios que crescem com o nível."
   },
   {
    "level": 3,
    "name": "Estilo Arriscado",
    "desc": "Recompensa assumir riscos em combate e exploração."
   },
   {
    "level": 4,
    "name": "Aumento no Valor de Atributo (AVA)",
    "desc": "Nos níveis 4, 8, 12, 16 e 20: +2 em um atributo ou +1 em dois (teto 20; a partir do 12 pode ir a 22 e do 16 a 24)."
   },
   {
    "level": 5,
    "name": "Caminho da Aventura",
    "desc": "Especialização do aventureiro conforme a escolha feita no livro."
   },
   {
    "level": 6,
    "name": "Companheiro Inseparável",
    "desc": "Um companheiro animal ou aliado fiel acompanha o aventureiro."
   },
   {
    "level": 7,
    "name": "Ataque Extra",
    "desc": "Dois ataques ao usar a ação Atacar."
   },
   {
    "level": 10,
    "name": "Reação Imediata",
    "desc": "Reage mais rápido a perigos e oportunidades."
   },
   {
    "level": 11,
    "name": "Controle do Ambiente",
    "desc": "Usa o terreno e o cenário a seu favor."
   },
   {
    "level": 14,
    "name": "Domador",
    "desc": "Domina e comanda criaturas com maestria."
   },
   {
    "level": 15,
    "name": "Aventura Frenética",
    "desc": "Ritmo frenético de ações e movimento."
   },
   {
    "level": 18,
    "name": "Mestre Aventureiro",
    "desc": "Maestria do estilo."
   },
   {
    "level": 19,
    "name": "Explorador Destemido",
    "desc": "Ápice do estilo."
   }
  ],
  "page": "Livro do Jogador, Cap. 3"
 },
 {
  "id": "brutamontes",
  "name": "Brutamontes",
  "hitDie": 12,
  "saves": [
   "Força",
   "Constituição"
  ],
  "primary": "Força",
  "exclusive": false,
  "features": [
   {
    "level": 1,
    "name": "Técnicas",
    "desc": "Aprende 1 Técnica de Combate e 1 Técnica Auxiliar do estilo; aprende novas nos níveis indicados no livro (em geral 3, 6, 9, 12, 16 e 20)."
   },
   {
    "level": 1,
    "name": "Demônio Incarnado",
    "desc": "Presença e força de ogro em combate corpo a corpo."
   },
   {
    "level": 2,
    "name": "Sede de Sangue",
    "desc": "Ferir inimigos alimenta bônus ofensivos durante o encontro."
   },
   {
    "level": 3,
    "name": "8 Trigramas",
    "desc": "Movimentos caóticos e devastadores com arma pesada."
   },
   {
    "level": 4,
    "name": "Aumento no Valor de Atributo (AVA)",
    "desc": "Nos níveis 4, 8, 12, 16 e 20: +2 em um atributo ou +1 em dois (teto 20; a partir do 12 pode ir a 22 e do 16 a 24)."
   },
   {
    "level": 5,
    "name": "Guerreiro Bruto",
    "desc": "Força bruta aplicada a dano e resistência."
   },
   {
    "level": 6,
    "name": "Corpo de Criatura",
    "desc": "Corpo cada vez mais monstruoso e resistente."
   },
   {
    "level": 7,
    "name": "Ataque Extra",
    "desc": "Dois ataques ao usar a ação Atacar."
   },
   {
    "level": 10,
    "name": "3 Caminhos da Besta",
    "desc": "Escolha um caminho bestial: Besta Imparável, Rugido Furioso ou Aspecto Bestial."
   },
   {
    "level": 11,
    "name": "Sede de Sangue Revigorante",
    "desc": "A sede de sangue passa a recuperar recursos ao derrotar inimigos."
   },
   {
    "level": 14,
    "name": "6 Caminhos da Destruição",
    "desc": "Evolução dos caminhos da besta."
   },
   {
    "level": 15,
    "name": "Aposta Certa",
    "desc": "Golpe decisivo de alto risco e recompensa."
   },
   {
    "level": 18,
    "name": "Mestre Ogro",
    "desc": "Maestria do estilo."
   },
   {
    "level": 19,
    "name": "Invencibilidade",
    "desc": "Ápice do estilo."
   }
  ],
  "page": "Livro do Jogador, Cap. 3"
 },
 {
  "id": "carateca",
  "name": "Carateca Homem-Peixe",
  "hitDie": 12,
  "saves": [
   "Constituição",
   "Força"
  ],
  "primary": "Força",
  "exclusive": false,
  "features": [
   {
    "level": 1,
    "name": "Técnicas",
    "desc": "Aprende 1 Técnica de Combate e 1 Técnica Auxiliar do estilo; aprende novas nos níveis indicados no livro (em geral 3, 6, 9, 12, 16 e 20)."
   },
   {
    "level": 1,
    "name": "Seiken",
    "desc": "Punho reto do caratê homem-peixe, base dos golpes do estilo."
   },
   {
    "level": 2,
    "name": "Samehada Shotei",
    "desc": "Palma que manipula a água do corpo do alvo."
   },
   {
    "level": 3,
    "name": "Jujutsu Homem-Peixe",
    "desc": "Arremessos e controle usando a água e o corpo do oponente."
   },
   {
    "level": 4,
    "name": "Aumento no Valor de Atributo (AVA)",
    "desc": "Nos níveis 4, 8, 12, 16 e 20: +2 em um atributo ou +1 em dois (teto 20; a partir do 12 pode ir a 22 e do 16 a 24)."
   },
   {
    "level": 5,
    "name": "Manipulação da Água",
    "desc": "Controla água ao redor para atacar, defender e se mover."
   },
   {
    "level": 6,
    "name": "Filho do Mar",
    "desc": "Traços do mar reforçados, mesmo fora da água."
   },
   {
    "level": 7,
    "name": "Ataque Extra",
    "desc": "Dois ataques ao usar a ação Atacar."
   },
   {
    "level": 10,
    "name": "Umidaiiko",
    "desc": "Tambor do mar: onda de choque aquática."
   },
   {
    "level": 11,
    "name": "Ataque Atordoante",
    "desc": "Golpes podem atordoar o alvo."
   },
   {
    "level": 15,
    "name": "Gentileza do Mar",
    "desc": "Domínio sereno e completo do estilo."
   },
   {
    "level": 18,
    "name": "Mestre Carateca",
    "desc": "Maestria do estilo."
   },
   {
    "level": 19,
    "name": "Kaikyo",
    "desc": "Ápice do estilo."
   }
  ],
  "page": "Livro do Jogador, Cap. 3"
 },
 {
  "id": "ciborgue",
  "name": "Ciborgue",
  "hitDie": 12,
  "saves": [
   "Força",
   "Sabedoria"
  ],
  "primary": "Força",
  "exclusive": false,
  "features": [
   {
    "level": 1,
    "name": "Técnicas",
    "desc": "Aprende 1 Técnica de Combate e 1 Técnica Auxiliar do estilo; aprende novas nos níveis indicados no livro (em geral 3, 6, 9, 12, 16 e 20)."
   },
   {
    "level": 1,
    "name": "Corpo Robótico",
    "desc": "Modificações simples e avançadas no corpo: armas, blindagem e sistemas internos."
   },
   {
    "level": 2,
    "name": "Mira Robótica",
    "desc": "Sensores e mira assistida por tecnologia."
   },
   {
    "level": 3,
    "name": "Guerreiro da Ciência",
    "desc": "Escolha a linha de modificação: Giga-Arm, Mega-Head ou Proto-Body."
   },
   {
    "level": 4,
    "name": "Aumento no Valor de Atributo (AVA)",
    "desc": "Nos níveis 4, 8, 12, 16 e 20: +2 em um atributo ou +1 em dois (teto 20; a partir do 12 pode ir a 22 e do 16 a 24)."
   },
   {
    "level": 5,
    "name": "Reparos de Emergência",
    "desc": "Repara o próprio corpo em campo."
   },
   {
    "level": 6,
    "name": "Arma Assimilada",
    "desc": "Integra uma arma ao corpo."
   },
   {
    "level": 7,
    "name": "Tecnologia Avançada",
    "desc": "Sistemas mais poderosos e eficientes."
   },
   {
    "level": 10,
    "name": "Guerreiro da Ciência Avançada",
    "desc": "Evolução da linha de modificação escolhida."
   },
   {
    "level": 11,
    "name": "Overclock",
    "desc": "Força os sistemas além do limite por tempo curto."
   },
   {
    "level": 14,
    "name": "Pontos de Vida Virtuais",
    "desc": "Reserva virtual que absorve dano no lugar dos PV."
   },
   {
    "level": 15,
    "name": "Protocolo de Combate Avançado",
    "desc": "Automação de combate de alto nível."
   },
   {
    "level": 18,
    "name": "Mestre Ciborgue",
    "desc": "Maestria do estilo."
   },
   {
    "level": 19,
    "name": "Piloto Automático",
    "desc": "Ápice do estilo."
   }
  ],
  "page": "Livro do Jogador, Cap. 3"
 },
 {
  "id": "espadachim",
  "name": "Espadachim",
  "hitDie": 10,
  "saves": [
   "Destreza",
   "Vontade"
  ],
  "primary": "Destreza",
  "exclusive": false,
  "features": [
   {
    "level": 1,
    "name": "Técnicas",
    "desc": "Aprende 1 Técnica de Combate e 1 Técnica Auxiliar do estilo; aprende novas nos níveis indicados no livro (em geral 3, 6, 9, 12, 16 e 20)."
   },
   {
    "level": 1,
    "name": "Postura de Espadachim",
    "desc": "Posturas de combate com a espada, cada uma com benefício próprio."
   },
   {
    "level": 2,
    "name": "Consciência Expandida",
    "desc": "Percepção ampliada do campo de batalha; evolui para Cortar Mundos."
   },
   {
    "level": 3,
    "name": "Empunhadura",
    "desc": "Escolha Lâmina Forte ou Lâmina Gentil, definindo o jeito de empunhar."
   },
   {
    "level": 4,
    "name": "Aumento no Valor de Atributo (AVA)",
    "desc": "Nos níveis 4, 8, 12, 16 e 20: +2 em um atributo ou +1 em dois (teto 20; a partir do 12 pode ir a 22 e do 16 a 24)."
   },
   {
    "level": 5,
    "name": "Honra de um Espadachim",
    "desc": "Código e presença do espadachim em duelo."
   },
   {
    "level": 6,
    "name": "Aura Bestial",
    "desc": "Aura de um animal que impõe medo e reforça golpes."
   },
   {
    "level": 7,
    "name": "Análise de Batalha",
    "desc": "Lê o oponente e explora fraquezas."
   },
   {
    "level": 10,
    "name": "Roubar Técnicas",
    "desc": "Aprende técnicas ao vê-las em combate."
   },
   {
    "level": 11,
    "name": "Postura Aperfeiçoada",
    "desc": "Posturas em nível superior."
   },
   {
    "level": 14,
    "name": "Aura Demoníaca",
    "desc": "Aura aterrorizante de nível demoníaco."
   },
   {
    "level": 15,
    "name": "Apogeu",
    "desc": "Pico de técnica com a espada."
   },
   {
    "level": 18,
    "name": "Mestre Espadachim",
    "desc": "Maestria do estilo."
   },
   {
    "level": 19,
    "name": "Espada Lendária",
    "desc": "Ápice do estilo."
   }
  ],
  "page": "Livro do Jogador, Cap. 3"
 },
 {
  "id": "guerrilheiro",
  "name": "Guerrilheiro",
  "hitDie": 10,
  "saves": [
   "Destreza",
   "Força"
  ],
  "primary": "Destreza ou Força",
  "exclusive": false,
  "features": [
   {
    "level": 1,
    "name": "Técnicas",
    "desc": "Aprende 1 Técnica de Combate e 1 Técnica Auxiliar do estilo; aprende novas nos níveis indicados no livro (em geral 3, 6, 9, 12, 16 e 20)."
   },
   {
    "level": 1,
    "name": "Mestre das Armas",
    "desc": "Escolha uma maestria de arma (açoite, arco, espada, lança etc.) com benefícios próprios."
   },
   {
    "level": 2,
    "name": "Músculos e Cérebro",
    "desc": "Combina força física e estratégia."
   },
   {
    "level": 3,
    "name": "Especialista em Combate",
    "desc": "Manobras de especialista que crescem com o nível."
   },
   {
    "level": 4,
    "name": "Aumento no Valor de Atributo (AVA)",
    "desc": "Nos níveis 4, 8, 12, 16 e 20: +2 em um atributo ou +1 em dois (teto 20; a partir do 12 pode ir a 22 e do 16 a 24)."
   },
   {
    "level": 5,
    "name": "Doutrinamento",
    "desc": "Treina e coordena aliados."
   },
   {
    "level": 6,
    "name": "Ordens Táticas",
    "desc": "Ordens que concedem ações e bônus aos aliados."
   },
   {
    "level": 7,
    "name": "Potencializador",
    "desc": "Amplifica o potencial próprio e do grupo."
   },
   {
    "level": 10,
    "name": "Especialista em Estratégias",
    "desc": "Estratégias avançadas de batalha."
   },
   {
    "level": 11,
    "name": "Galaxy Revolution",
    "desc": "Técnica suprema de comando e impacto."
   },
   {
    "level": 14,
    "name": "Ação Tática",
    "desc": "Ações táticas adicionais em combate."
   },
   {
    "level": 15,
    "name": "Erudito",
    "desc": "Conhecimento amplo aplicado à guerra."
   },
   {
    "level": 18,
    "name": "Mestre Guerrilheiro",
    "desc": "Maestria do estilo."
   },
   {
    "level": 19,
    "name": "Super Soldado",
    "desc": "Ápice do estilo."
   }
  ],
  "page": "Livro do Jogador, Cap. 3"
 },
 {
  "id": "lutador",
  "name": "Lutador",
  "hitDie": 12,
  "saves": [
   "Constituição",
   "Força"
  ],
  "primary": "Força",
  "exclusive": false,
  "features": [
   {
    "level": 1,
    "name": "Técnicas",
    "desc": "Aprende 1 Técnica de Combate e 1 Técnica Auxiliar do estilo; aprende novas nos níveis indicados no livro (em geral 3, 6, 9, 12, 16 e 20)."
   },
   {
    "level": 1,
    "name": "Combatente Selvagem",
    "desc": "Briga instintiva e resistente desde o primeiro nível."
   },
   {
    "level": 2,
    "name": "Bom de Briga",
    "desc": "Vantagens em briga desarmada e agarrões."
   },
   {
    "level": 3,
    "name": "Posições de Luta",
    "desc": "Posições que trocam ataque, defesa e mobilidade."
   },
   {
    "level": 4,
    "name": "Aumento no Valor de Atributo (AVA)",
    "desc": "Nos níveis 4, 8, 12, 16 e 20: +2 em um atributo ou +1 em dois (teto 20; a partir do 12 pode ir a 22 e do 16 a 24)."
   },
   {
    "level": 5,
    "name": "Sedento",
    "desc": "Fome de luta que vira bônus ofensivo."
   },
   {
    "level": 6,
    "name": "Golpe Brutal",
    "desc": "Golpe pesado de alto dano."
   },
   {
    "level": 7,
    "name": "Ataque Extra",
    "desc": "Dois ataques ao usar a ação Atacar."
   },
   {
    "level": 10,
    "name": "Resistência Sobrenatural",
    "desc": "Corpo que aguenta o que derrubaria outros."
   },
   {
    "level": 11,
    "name": "Metralhadora de Golpes",
    "desc": "Sequência rápida de muitos golpes."
   },
   {
    "level": 14,
    "name": "Espírito de Luta",
    "desc": "Vontade de lutar que mantém o lutador de pé."
   },
   {
    "level": 15,
    "name": "Corpo Forjado",
    "desc": "Corpo endurecido como arma."
   },
   {
    "level": 18,
    "name": "Mestre Lutador",
    "desc": "Maestria do estilo."
   },
   {
    "level": 19,
    "name": "Movimentos Lendários",
    "desc": "Ápice do estilo."
   }
  ],
  "page": "Livro do Jogador, Cap. 3"
 },
 {
  "id": "ninja",
  "name": "Ninja",
  "hitDie": 8,
  "saves": [
   "Destreza",
   "Sabedoria"
  ],
  "primary": "Destreza",
  "exclusive": false,
  "features": [
   {
    "level": 1,
    "name": "Técnicas",
    "desc": "Aprende 1 Técnica de Combate e 1 Técnica Auxiliar do estilo; aprende novas nos níveis indicados no livro (em geral 3, 6, 9, 12, 16 e 20)."
   },
   {
    "level": 1,
    "name": "Yami no Kijin",
    "desc": "Presença sombria e furtiva do ninja."
   },
   {
    "level": 2,
    "name": "Ninjutsu",
    "desc": "Escolha Ninjutsu Místico ou Tradicional, com jutsus próprios."
   },
   {
    "level": 3,
    "name": "Assassinar",
    "desc": "Dano extra contra alvos desprevenidos."
   },
   {
    "level": 4,
    "name": "Aumento no Valor de Atributo (AVA)",
    "desc": "Nos níveis 4, 8, 12, 16 e 20: +2 em um atributo ou +1 em dois (teto 20; a partir do 12 pode ir a 22 e do 16 a 24)."
   },
   {
    "level": 5,
    "name": "Nindo",
    "desc": "Escolha o caminho: Assassino, Desastre da Natureza ou Honrado."
   },
   {
    "level": 6,
    "name": "Equipamento Ninja",
    "desc": "Ferramentas e armas ninja aprimoradas."
   },
   {
    "level": 7,
    "name": "Arte Ninja",
    "desc": "Técnicas ninja avançadas."
   },
   {
    "level": 10,
    "name": "Agilidade Shinobi",
    "desc": "Velocidade e reflexos sobre-humanos."
   },
   {
    "level": 11,
    "name": "Corpo das Sombras",
    "desc": "Funde-se às sombras."
   },
   {
    "level": 14,
    "name": "Owari",
    "desc": "Golpe final do ninja."
   },
   {
    "level": 15,
    "name": "Golpe de Sorte",
    "desc": "A sorte favorece o golpe decisivo."
   },
   {
    "level": 18,
    "name": "Mestre Ninja",
    "desc": "Maestria do estilo."
   },
   {
    "level": 19,
    "name": "Dádiva dos Ninjas",
    "desc": "Ápice do estilo."
   }
  ],
  "page": "Livro do Jogador, Cap. 3"
 },
 {
  "id": "okama",
  "name": "Okama Kenpo",
  "hitDie": 10,
  "saves": [
   "Destreza",
   "Presença"
  ],
  "primary": "Destreza ou Presença",
  "exclusive": false,
  "features": [
   {
    "level": 1,
    "name": "Técnicas",
    "desc": "Aprende 1 Técnica de Combate e 1 Técnica Auxiliar do estilo; aprende novas nos níveis indicados no livro (em geral 3, 6, 9, 12, 16 e 20)."
   },
   {
    "level": 1,
    "name": "Protegendo um Amigo",
    "desc": "Defende aliados próximos com o próprio corpo."
   },
   {
    "level": 2,
    "name": "Ambiguidade",
    "desc": "Movimentos imprevisíveis que confundem o oponente."
   },
   {
    "level": 3,
    "name": "Okama Way",
    "desc": "O caminho okama reforça chutes e graça em combate."
   },
   {
    "level": 4,
    "name": "Aumento no Valor de Atributo (AVA)",
    "desc": "Nos níveis 4, 8, 12, 16 e 20: +2 em um atributo ou +1 em dois (teto 20; a partir do 12 pode ir a 22 e do 16 a 24)."
   },
   {
    "level": 5,
    "name": "Surto Okama",
    "desc": "Explosão de energia e carisma em batalha."
   },
   {
    "level": 6,
    "name": "Stalker",
    "desc": "Persegue o alvo sem dar respiro."
   },
   {
    "level": 7,
    "name": "Ataque Extra",
    "desc": "Dois ataques ao usar a ação Atacar."
   },
   {
    "level": 10,
    "name": "Acerto Destruidor",
    "desc": "Chutes em pontos sensíveis com dano devastador."
   },
   {
    "level": 11,
    "name": "Tasukeru",
    "desc": "Salva aliados em perigo com movimento e defesa."
   },
   {
    "level": 14,
    "name": "Ballet Kenpo",
    "desc": "Balé mortal em nível máximo."
   },
   {
    "level": 15,
    "name": "Makeup Armor",
    "desc": "Maquiagem e postura como armadura."
   },
   {
    "level": 18,
    "name": "Mestre Okama",
    "desc": "Maestria do estilo."
   },
   {
    "level": 19,
    "name": "Friends for Life",
    "desc": "Ápice do estilo."
   }
  ],
  "page": "Livro do Jogador, Cap. 3"
 },
 {
  "id": "rokushiki",
  "name": "Rokushiki",
  "hitDie": 10,
  "saves": [
   "Destreza",
   "Força"
  ],
  "primary": "Destreza ou Força",
  "exclusive": false,
  "features": [
   {
    "level": 1,
    "name": "Técnicas",
    "desc": "Aprende 1 Técnica de Combate e 1 Técnica Auxiliar do estilo; aprende novas nos níveis indicados no livro (em geral 3, 6, 9, 12, 16 e 20)."
   },
   {
    "level": 1,
    "name": "6 Habilidades",
    "desc": "Soru, Shigan, Tekkai, Rankyaku, Kamie e Geppo: as seis técnicas que transformam o corpo em arma."
   },
   {
    "level": 2,
    "name": "Táticas",
    "desc": "Escolha Aprendizado Rápido, Ataques Incapacitantes ou Caminho das Sombras."
   },
   {
    "level": 3,
    "name": "Arma Viva",
    "desc": "O corpo inteiro funciona como arma."
   },
   {
    "level": 4,
    "name": "Aumento no Valor de Atributo (AVA)",
    "desc": "Nos níveis 4, 8, 12, 16 e 20: +2 em um atributo ou +1 em dois (teto 20; a partir do 12 pode ir a 22 e do 16 a 24)."
   },
   {
    "level": 5,
    "name": "Resposta Perfeita",
    "desc": "Reação perfeita a ataques e perigos."
   },
   {
    "level": 6,
    "name": "Atributos Aperfeiçoados",
    "desc": "Corpo treinado além do limite humano."
   },
   {
    "level": 7,
    "name": "Ataque Extra",
    "desc": "Dois ataques ao usar a ação Atacar."
   },
   {
    "level": 10,
    "name": "Rokushiki Aperfeiçoado",
    "desc": "Versões superiores das seis habilidades."
   },
   {
    "level": 11,
    "name": "Estratégia de Batalha",
    "desc": "Combina as habilidades com estratégia."
   },
   {
    "level": 14,
    "name": "Análise Aprofundada",
    "desc": "Lê e antecipa o oponente."
   },
   {
    "level": 15,
    "name": "Pontos de Rokushiki",
    "desc": "Recurso próprio para turbinar as habilidades."
   },
   {
    "level": 18,
    "name": "Mestre Rokushiki",
    "desc": "Maestria do estilo."
   },
   {
    "level": 19,
    "name": "Arma de Massacre",
    "desc": "Ápice do estilo."
   }
  ],
  "page": "Livro do Jogador, Cap. 3"
 },
 {
  "id": "samurai",
  "name": "Samurai",
  "hitDie": 10,
  "saves": [
   "Constituição",
   "Vontade"
  ],
  "primary": "Força ou Destreza",
  "exclusive": false,
  "features": [
   {
    "level": 1,
    "name": "Técnicas",
    "desc": "Aprende 1 Técnica de Combate e 1 Técnica Auxiliar do estilo; aprende novas nos níveis indicados no livro (em geral 3, 6, 9, 12, 16 e 20)."
   },
   {
    "level": 1,
    "name": "Armamento Samurai",
    "desc": "Armas e armadura tradicionais do samurai."
   },
   {
    "level": 2,
    "name": "Juramento",
    "desc": "Escolha Juramento da Proteção ou da Vingança."
   },
   {
    "level": 3,
    "name": "Bushido",
    "desc": "Código do guerreiro aplicado ao combate."
   },
   {
    "level": 5,
    "name": "Caminho do Samurai",
    "desc": "Escolha Vassalo, Ronin ou Shogun."
   },
   {
    "level": 4,
    "name": "Aumento no Valor de Atributo (AVA)",
    "desc": "Nos níveis 4, 8, 12, 16 e 20: +2 em um atributo ou +1 em dois (teto 20; a partir do 12 pode ir a 22 e do 16 a 24)."
   },
   {
    "level": 5,
    "name": "Concentração Total",
    "desc": "Foco absoluto antes do golpe decisivo."
   },
   {
    "level": 6,
    "name": "Armadura Samurai",
    "desc": "Armadura reforçada que cresce com o nível."
   },
   {
    "level": 7,
    "name": "Ataque Extra",
    "desc": "Dois ataques ao usar a ação Atacar."
   },
   {
    "level": 10,
    "name": "Combate Elegante",
    "desc": "Elegância e precisão com a katana."
   },
   {
    "level": 11,
    "name": "Desafiar a Honra",
    "desc": "Desafia o oponente a um duelo de honra."
   },
   {
    "level": 14,
    "name": "Fúria Indomável",
    "desc": "Fúria controlada de samurai."
   },
   {
    "level": 15,
    "name": "Orgulho Inquebrável",
    "desc": "Orgulho que sustenta corpo e espírito."
   },
   {
    "level": 18,
    "name": "Mestre Samurai",
    "desc": "Maestria do estilo."
   },
   {
    "level": 19,
    "name": "Sunacchi",
    "desc": "Ápice do estilo."
   }
  ],
  "page": "Livro do Jogador, Cap. 3"
 },
 {
  "id": "black-leg",
  "name": "Black Leg",
  "hitDie": 12,
  "saves": [
   "Força",
   "Destreza"
  ],
  "primary": "Força ou Destreza",
  "exclusive": true,
  "features": [
   {
    "level": 1,
    "name": "Técnicas",
    "desc": "Aprende 1 Técnica de Combate e 1 Técnica Auxiliar do estilo; aprende novas nos níveis indicados no livro (em geral 3, 6, 9, 12, 16 e 20)."
   },
   {
    "level": 1,
    "name": "Pernas Fortes e Mãos Gentis",
    "desc": "Luta só com as pernas, preservando as mãos; pacto e estilo de chutes do cozinheiro lutador."
   },
   {
    "level": 2,
    "name": "Godspeed",
    "desc": "Velocidade extrema de pernas e deslocamento."
   },
   {
    "level": 3,
    "name": "Diable Jambe",
    "desc": "Perna em chamas: chutes causam dano de fogo adicional."
   },
   {
    "level": 4,
    "name": "Aumento no Valor de Atributo (AVA)",
    "desc": "Nos níveis 4, 8, 12, 16 e 20: +2 em um atributo ou +1 em dois (teto 20; a partir do 12 pode ir a 22 e do 16 a 24)."
   },
   {
    "level": 5,
    "name": "Way of the Kick",
    "desc": "Chutes encadeados e versáteis."
   },
   {
    "level": 6,
    "name": "Shoot",
    "desc": "Chutes que lançam o alvo e o próprio usuário."
   },
   {
    "level": 7,
    "name": "Ataque Extra",
    "desc": "Dois ataques ao usar a ação Atacar."
   },
   {
    "level": 10,
    "name": "Enfer de Flammes",
    "desc": "Chamas infernais nos chutes."
   },
   {
    "level": 11,
    "name": "Overdrive",
    "desc": "Força as pernas além do limite."
   },
   {
    "level": 14,
    "name": "Spectre",
    "desc": "Movimento fantasma de alta velocidade."
   },
   {
    "level": 15,
    "name": "Ifrit Jambe",
    "desc": "Chama azul de calor extremo nos chutes."
   },
   {
    "level": 18,
    "name": "Mestre Black Leg",
    "desc": "Maestria do estilo."
   },
   {
    "level": 19,
    "name": "Hell Memories",
    "desc": "Ápice do estilo."
   }
  ],
  "page": "Estilos de Combate Exclusivos 2.1"
 },
 {
  "id": "esgrimista",
  "name": "Esgrimista",
  "hitDie": 10,
  "saves": [
   "Destreza",
   "Presença"
  ],
  "primary": "Presença",
  "exclusive": true,
  "features": [
   {
    "level": 1,
    "name": "Técnicas",
    "desc": "Aprende 1 Técnica de Combate e 1 Técnica Auxiliar do estilo; aprende novas nos níveis indicados no livro (em geral 3, 6, 9, 12, 16 e 20)."
   },
   {
    "level": 1,
    "name": "Mestre do Duelo",
    "desc": "Duelo elegante com lâmina cortante, leitura do oponente e respostas precisas."
   },
   {
    "level": 2,
    "name": "Erro Planejado",
    "desc": "Transforma erros aparentes em vantagem."
   },
   {
    "level": 3,
    "name": "Resposta para Tudo",
    "desc": "Uma resposta de esgrima para cada situação."
   },
   {
    "level": 4,
    "name": "Aumento no Valor de Atributo (AVA)",
    "desc": "Nos níveis 4, 8, 12, 16 e 20: +2 em um atributo ou +1 em dois (teto 20; a partir do 12 pode ir a 22 e do 16 a 24)."
   },
   {
    "level": 5,
    "name": "Versatilidade de Combate",
    "desc": "Adapta o estilo ao oponente."
   },
   {
    "level": 6,
    "name": "Continue a Atacar!",
    "desc": "Pressão ofensiva contínua."
   },
   {
    "level": 7,
    "name": "Ataque Extra",
    "desc": "Dois ataques ao usar a ação Atacar."
   },
   {
    "level": 10,
    "name": "Esgrima Aperfeiçoada",
    "desc": "Técnica refinada ao máximo."
   },
   {
    "level": 11,
    "name": "Pode Ser o Céu ou o Inferno",
    "desc": "Golpe de destino incerto e devastador."
   },
   {
    "level": 14,
    "name": "Lucky!",
    "desc": "A sorte intervém a seu favor."
   },
   {
    "level": 15,
    "name": "Dança do Combate",
    "desc": "Dança mortal com a lâmina."
   },
   {
    "level": 18,
    "name": "Mestre Esgrimista",
    "desc": "Maestria do estilo."
   },
   {
    "level": 19,
    "name": "Prepare to Die",
    "desc": "Ápice do estilo."
   }
  ],
  "page": "Estilos de Combate Exclusivos 2.1"
 },
 {
  "id": "heroi",
  "name": "Herói",
  "hitDie": 8,
  "saves": [
   "Constituição",
   "Vontade"
  ],
  "primary": "Força ou Vontade",
  "exclusive": true,
  "features": [
   {
    "level": 1,
    "name": "Jornada do Herói",
    "desc": "A jornada heroica define marcos e recompensas do personagem."
   },
   {
    "level": 1,
    "name": "Tipo de Herói",
    "desc": "Escolha o tipo: Guerreiro do Poder Oculto, Mestre do Harém (companheiros) ou Deus da Arma."
   },
   {
    "level": 1,
    "name": "Dados Heroicos",
    "desc": "Dados especiais de sorte e destino do herói."
   },
   {
    "level": 2,
    "name": "Protagonismo",
    "desc": "O protagonismo protege e destaca o herói nas cenas."
   },
   {
    "level": 3,
    "name": "Último a Chegar",
    "desc": "Chega por último, mas chega decisivo."
   },
   {
    "level": 4,
    "name": "Aumento no Valor de Atributo (AVA)",
    "desc": "Nos níveis 4, 8, 12, 16 e 20: +2 em um atributo ou +1 em dois (teto 20; a partir do 12 pode ir a 22 e do 16 a 24)."
   },
   {
    "level": 6,
    "name": "Trunfo",
    "desc": "Carta na manga heroica para virar a cena."
   },
   {
    "level": 7,
    "name": "Super Hero",
    "desc": "Forma ou momento de super-herói."
   },
   {
    "level": 11,
    "name": "Plot Armor",
    "desc": "A narrativa protege o herói da morte certa."
   },
   {
    "level": 14,
    "name": "Recuperação Heroica",
    "desc": "Levanta-se quando tudo parecia perdido."
   },
   {
    "level": 15,
    "name": "Herói Lendário",
    "desc": "Lenda viva em combate."
   },
   {
    "level": 18,
    "name": "Mestre Herói",
    "desc": "Maestria do estilo."
   },
   {
    "level": 19,
    "name": "Versus",
    "desc": "Ápice do estilo: o confronto final."
   }
  ],
  "page": "Estilos de Combate Exclusivos 2.1"
 },
 {
  "id": "solfista",
  "name": "Solfista",
  "hitDie": 8,
  "saves": [
   "Destreza",
   "Presença"
  ],
  "primary": "Destreza ou Presença",
  "exclusive": true,
  "features": [
   {
    "level": 1,
    "name": "Técnicas",
    "desc": "Aprende 1 Técnica de Combate e 1 Técnica Auxiliar do estilo; aprende novas nos níveis indicados no livro (em geral 3, 6, 9, 12, 16 e 20)."
   },
   {
    "level": 1,
    "name": "A Música de Todas as Coisas",
    "desc": "Ouve e usa a música do mundo em combate e exploração."
   },
   {
    "level": 2,
    "name": "Inspiração",
    "desc": "Inspira aliados com música."
   },
   {
    "level": 3,
    "name": "Repertório",
    "desc": "Músicas conhecidas com efeitos próprios (ataque, defesa, movimento, controle)."
   },
   {
    "level": 4,
    "name": "Aumento no Valor de Atributo (AVA)",
    "desc": "Nos níveis 4, 8, 12, 16 e 20: +2 em um atributo ou +1 em dois (teto 20; a partir do 12 pode ir a 22 e do 16 a 24)."
   },
   {
    "level": 5,
    "name": "Dança de Lâminas",
    "desc": "Lâminas dançam no ritmo da música."
   },
   {
    "level": 6,
    "name": "Atrapalhar",
    "desc": "Atrapalha inimigos com som e ritmo."
   },
   {
    "level": 7,
    "name": "Ataque Extra",
    "desc": "Dois ataques ao usar a ação Atacar."
   },
   {
    "level": 10,
    "name": "Corte Trovejante",
    "desc": "Corte que soa como trovão."
   },
   {
    "level": 11,
    "name": "Mestre do Som",
    "desc": "Domínio completo do som."
   },
   {
    "level": 14,
    "name": "Mente Imprevisível",
    "desc": "Mente impossível de ler."
   },
   {
    "level": 15,
    "name": "Manto da Inspiração",
    "desc": "Aura inspiradora permanente."
   },
   {
    "level": 18,
    "name": "Mestre Solfista",
    "desc": "Maestria do estilo."
   },
   {
    "level": 19,
    "name": "Majestade Inquebrável",
    "desc": "Ápice do estilo."
   }
  ],
  "page": "Estilos de Combate Exclusivos 2.1"
 },
 {
  "id": "usuario-insito",
  "name": "Usuário Ínsito",
  "hitDie": 10,
  "saves": [
   "Constituição",
   "Vontade"
  ],
  "primary": "Força ou Vontade",
  "exclusive": true,
  "features": [
   {
    "level": 1,
    "name": "Crescimento Imprevisível",
    "desc": "O poder da fruta cresce de forma imprevisível com o nível."
   },
   {
    "level": 1,
    "name": "Akuma no Chikara",
    "desc": "O poder da Akuma no Mi é o centro do estilo: categoria e tipo do fruto definem técnicas e traços."
   },
   {
    "level": 2,
    "name": "Escolha Diabólica",
    "desc": "Escolha como o poder se infunde: objeto, defesa ou selvageria."
   },
   {
    "level": 3,
    "name": "Técnica Principal",
    "desc": "Uma técnica assinatura da fruta, mais forte que as demais."
   },
   {
    "level": 4,
    "name": "Aumento no Valor de Atributo (AVA)",
    "desc": "Nos níveis 4, 8, 12, 16 e 20: +2 em um atributo ou +1 em dois (teto 20; a partir do 12 pode ir a 22 e do 16 a 24)."
   },
   {
    "level": 5,
    "name": "Rompante Diabólico",
    "desc": "Explosão do poder da fruta."
   },
   {
    "level": 6,
    "name": "Sobrecarga Explosiva",
    "desc": "Sobrecarrega a fruta com risco e recompensa."
   },
   {
    "level": 7,
    "name": "Ataque Extra",
    "desc": "Dois ataques ao usar a ação Atacar."
   },
   {
    "level": 10,
    "name": "Uso Controlado",
    "desc": "Controle fino do poder, inclusive de Logia e Zoan Mítica."
   },
   {
    "level": 11,
    "name": "Escolha Aprimorada",
    "desc": "Evolução da Escolha Diabólica."
   },
   {
    "level": 14,
    "name": "Transformação Diabólica",
    "desc": "Forma transformada pelo poder da fruta."
   },
   {
    "level": 15,
    "name": "Singularidade Exaltada",
    "desc": "O poder atinge singularidade própria."
   },
   {
    "level": 18,
    "name": "Mestre Usuário",
    "desc": "Maestria do estilo."
   },
   {
    "level": 19,
    "name": "Poder sem Limites",
    "desc": "Ápice do estilo."
   }
  ],
  "page": "Estilos de Combate Exclusivos 2.1"
 }
];
export const EXTRA_CARDS: CompendiumCard[] = [
 {
  "category": "Profissões",
  "name": "Adestrador",
  "desc": "Profissão do OP RPG: concede proficiências, ferramentas, equipamentos e características próprias por nível (Capítulo 4). Escolha na ficha e registre as características do seu nível combinando com o Narrador.",
  "page": "Livro do Jogador, Cap. 4"
 },
 {
  "category": "Profissões",
  "name": "Arqueólogo",
  "desc": "Profissão do OP RPG: concede proficiências, ferramentas, equipamentos e características próprias por nível (Capítulo 4). Escolha na ficha e registre as características do seu nível combinando com o Narrador.",
  "page": "Livro do Jogador, Cap. 4"
 },
 {
  "category": "Profissões",
  "name": "Botânico",
  "desc": "Profissão do OP RPG: concede proficiências, ferramentas, equipamentos e características próprias por nível (Capítulo 4). Escolha na ficha e registre as características do seu nível combinando com o Narrador.",
  "page": "Livro do Jogador, Cap. 4"
 },
 {
  "category": "Profissões",
  "name": "Caçador de Recompensas",
  "desc": "Profissão do OP RPG: concede proficiências, ferramentas, equipamentos e características próprias por nível (Capítulo 4). Escolha na ficha e registre as características do seu nível combinando com o Narrador.",
  "page": "Livro do Jogador, Cap. 4"
 },
 {
  "category": "Profissões",
  "name": "Carpinteiro",
  "desc": "Profissão do OP RPG: concede proficiências, ferramentas, equipamentos e características próprias por nível (Capítulo 4). Escolha na ficha e registre as características do seu nível combinando com o Narrador.",
  "page": "Livro do Jogador, Cap. 4"
 },
 {
  "category": "Profissões",
  "name": "Cientista",
  "desc": "Profissão do OP RPG: concede proficiências, ferramentas, equipamentos e características próprias por nível (Capítulo 4). Escolha na ficha e registre as características do seu nível combinando com o Narrador.",
  "page": "Livro do Jogador, Cap. 4"
 },
 {
  "category": "Profissões",
  "name": "Contrabandista",
  "desc": "Profissão do OP RPG: concede proficiências, ferramentas, equipamentos e características próprias por nível (Capítulo 4). Escolha na ficha e registre as características do seu nível combinando com o Narrador.",
  "page": "Livro do Jogador, Cap. 4"
 },
 {
  "category": "Profissões",
  "name": "Cozinheiro",
  "desc": "Profissão do OP RPG: concede proficiências, ferramentas, equipamentos e características próprias por nível (Capítulo 4). Escolha na ficha e registre as características do seu nível combinando com o Narrador.",
  "page": "Livro do Jogador, Cap. 4"
 },
 {
  "category": "Profissões",
  "name": "Engenheiro",
  "desc": "Profissão do OP RPG: concede proficiências, ferramentas, equipamentos e características próprias por nível (Capítulo 4). Escolha na ficha e registre as características do seu nível combinando com o Narrador.",
  "page": "Livro do Jogador, Cap. 4"
 },
 {
  "category": "Profissões",
  "name": "Espião",
  "desc": "Profissão do OP RPG: concede proficiências, ferramentas, equipamentos e características próprias por nível (Capítulo 4). Escolha na ficha e registre as características do seu nível combinando com o Narrador.",
  "page": "Livro do Jogador, Cap. 4"
 },
 {
  "category": "Profissões",
  "name": "Farmacêutico",
  "desc": "Profissão do OP RPG: concede proficiências, ferramentas, equipamentos e características próprias por nível (Capítulo 4). Escolha na ficha e registre as características do seu nível combinando com o Narrador.",
  "page": "Livro do Jogador, Cap. 4"
 },
 {
  "category": "Profissões",
  "name": "Ferreiro",
  "desc": "Profissão do OP RPG: concede proficiências, ferramentas, equipamentos e características próprias por nível (Capítulo 4). Escolha na ficha e registre as características do seu nível combinando com o Narrador.",
  "page": "Livro do Jogador, Cap. 4"
 },
 {
  "category": "Profissões",
  "name": "Informante",
  "desc": "Profissão do OP RPG: concede proficiências, ferramentas, equipamentos e características próprias por nível (Capítulo 4). Escolha na ficha e registre as características do seu nível combinando com o Narrador.",
  "page": "Livro do Jogador, Cap. 4"
 },
 {
  "category": "Profissões",
  "name": "Inventor",
  "desc": "Profissão do OP RPG: concede proficiências, ferramentas, equipamentos e características próprias por nível (Capítulo 4). Escolha na ficha e registre as características do seu nível combinando com o Narrador.",
  "page": "Livro do Jogador, Cap. 4"
 },
 {
  "category": "Profissões",
  "name": "Jornalista",
  "desc": "Profissão do OP RPG: concede proficiências, ferramentas, equipamentos e características próprias por nível (Capítulo 4). Escolha na ficha e registre as características do seu nível combinando com o Narrador.",
  "page": "Livro do Jogador, Cap. 4"
 },
 {
  "category": "Profissões",
  "name": "Médico",
  "desc": "Profissão do OP RPG: concede proficiências, ferramentas, equipamentos e características próprias por nível (Capítulo 4). Escolha na ficha e registre as características do seu nível combinando com o Narrador.",
  "page": "Livro do Jogador, Cap. 4"
 },
 {
  "category": "Profissões",
  "name": "Músico",
  "desc": "Profissão do OP RPG: concede proficiências, ferramentas, equipamentos e características próprias por nível (Capítulo 4). Escolha na ficha e registre as características do seu nível combinando com o Narrador.",
  "page": "Livro do Jogador, Cap. 4"
 },
 {
  "category": "Profissões",
  "name": "Navegador",
  "desc": "Profissão do OP RPG: concede proficiências, ferramentas, equipamentos e características próprias por nível (Capítulo 4). Escolha na ficha e registre as características do seu nível combinando com o Narrador.",
  "page": "Livro do Jogador, Cap. 4"
 },
 {
  "category": "Profissões",
  "name": "Psiquiatra",
  "desc": "Profissão do OP RPG: concede proficiências, ferramentas, equipamentos e características próprias por nível (Capítulo 4). Escolha na ficha e registre as características do seu nível combinando com o Narrador.",
  "page": "Livro do Jogador, Cap. 4"
 },
 {
  "category": "Profissões",
  "name": "Timoneiro",
  "desc": "Profissão do OP RPG: concede proficiências, ferramentas, equipamentos e características próprias por nível (Capítulo 4). Escolha na ficha e registre as características do seu nível combinando com o Narrador.",
  "page": "Livro do Jogador, Cap. 4"
 },
 {
  "category": "Akuma no Mi",
  "name": "Akuma no Mi — visão geral",
  "desc": "Frutas que concedem poderes ao custo de não poder nadar: o usuário enfraquece no mar e em contato com kairoseki. Técnicas são criadas com efeitos, graus e custo em PP (Capítulo 6).",
  "page": "Livro do Jogador, Cap. 6"
 },
 {
  "category": "Akuma no Mi",
  "name": "Logia",
  "desc": "Frutas elementais: o corpo vira o elemento, com intangibilidade e controle amplo, respeitando fraquezas e Haki do Armamento.",
  "page": "Livro do Jogador, Cap. 6"
 },
 {
  "category": "Akuma no Mi",
  "name": "Paramecia",
  "desc": "Poderes variados sobre corpo, objetos ou ambiente; a maior família de frutas, com despertar que afeta o entorno.",
  "page": "Livro do Jogador, Cap. 6"
 },
 {
  "category": "Akuma no Mi",
  "name": "Zoan",
  "desc": "Frutas animais: formas híbrida e completa, Points que ajustam atributos e traços; Ancestral e Mítica são mais raras e fortes.",
  "page": "Livro do Jogador, Cap. 6"
 },
 {
  "category": "Haki",
  "name": "Haki do Armamento",
  "desc": "Endurece corpo e armas, aumenta dano e defesa e acerta usuários de Logia; talentos no Capítulo 7, pagos com Pontos de Ambição.",
  "page": "Livro do Jogador, Cap. 7"
 },
 {
  "category": "Haki",
  "name": "Haki da Observação",
  "desc": "Percepção ampliada: presenças, emoções e, no auge, vislumbre do futuro próximo; talentos no Capítulo 7.",
  "page": "Livro do Jogador, Cap. 7"
 },
 {
  "category": "Haki",
  "name": "Haki do Rei",
  "desc": "Presença dominante que derruba os fracos de vontade; raro e ligado à ambição do usuário.",
  "page": "Livro do Jogador, Cap. 7"
 },
 {
  "category": "Haki",
  "name": "Pontos de Ambição",
  "desc": "Recurso que paga uso e talentos de Haki, recuperado com descanso (Capítulo 7).",
  "page": "Livro do Jogador, Cap. 7"
 },
 {
  "category": "Equipamentos",
  "name": "Armas e equipamentos",
  "desc": "Armas, armaduras, itens de aventura, montarias e veículos com preço em Bellys, peso e propriedades (Capítulo 8).",
  "page": "Livro do Jogador, Cap. 8"
 },
 {
  "category": "Equipamentos",
  "name": "Bellys e recompensa",
  "desc": "Moeda do mundo: Belly (฿). A recompensa WANTED mede fama e perigo e sobe com feitos contra o Governo Mundial.",
  "page": "Livro do Jogador, Cap. 8 e 13"
 },
 {
  "category": "Condições",
  "name": "Agarrado",
  "desc": "Deslocamento 0; termina escapando do agarrão ou incapacitando quem agarra.",
  "page": "Livro do Jogador, Cap. 10"
 },
 {
  "category": "Condições",
  "name": "Amedrontado",
  "desc": "Desvantagem em testes e ataques enquanto vê a fonte do medo; não se aproxima dela voluntariamente.",
  "page": "Livro do Jogador, Cap. 10"
 },
 {
  "category": "Condições",
  "name": "Atordoado",
  "desc": "Incapacitado, não se move e fala com dificuldade; falha automática em salvaguardas de Força e Destreza.",
  "page": "Livro do Jogador, Cap. 10"
 },
 {
  "category": "Condições",
  "name": "Cego",
  "desc": "Não enxerga; falha em testes que dependem de visão; ataques contra têm vantagem e os seus têm desvantagem.",
  "page": "Livro do Jogador, Cap. 10"
 },
 {
  "category": "Condições",
  "name": "Enfeitiçado",
  "desc": "Não ataca quem o enfeitiçou; quem enfeitiçou tem vantagem em testes sociais contra ele.",
  "page": "Livro do Jogador, Cap. 10"
 },
 {
  "category": "Condições",
  "name": "Enfraquecido",
  "desc": "Penalidades físicas conforme a fonte; some com descanso ou tratamento, como define o livro.",
  "page": "Livro do Jogador, Cap. 10"
 },
 {
  "category": "Condições",
  "name": "Envenenado",
  "desc": "Desvantagem em jogadas de ataque e testes de atributo enquanto durar o veneno.",
  "page": "Livro do Jogador, Cap. 10"
 },
 {
  "category": "Condições",
  "name": "Exaustão",
  "desc": "Níveis acumulativos de penalidade; descanso longo reduz um nível.",
  "page": "Livro do Jogador, Cap. 10"
 },
 {
  "category": "Condições",
  "name": "Impedido",
  "desc": "Não pode se mover nem usar ações que exijam movimento livre, conforme a fonte.",
  "page": "Livro do Jogador, Cap. 10"
 },
 {
  "category": "Condições",
  "name": "Incapacitado",
  "desc": "Não pode realizar ações nem reações.",
  "page": "Livro do Jogador, Cap. 10"
 },
 {
  "category": "Condições",
  "name": "Inconsciente",
  "desc": "Incapacitado, caído, sem perceber o ambiente; ataques próximos são críticos.",
  "page": "Livro do Jogador, Cap. 10"
 },
 {
  "category": "Condições",
  "name": "Paralisado",
  "desc": "Incapacitado, não se move nem fala; falha em salvaguardas de Força e Destreza; ataques próximos são críticos.",
  "page": "Livro do Jogador, Cap. 10"
 },
 {
  "category": "Condições",
  "name": "Queimado",
  "desc": "Dano de fogo contínuo até apagar as chamas, conforme a fonte.",
  "page": "Livro do Jogador, Cap. 10"
 },
 {
  "category": "Condições",
  "name": "Sangramento",
  "desc": "Perde PV a cada turno até estancar o ferimento, conforme a fonte.",
  "page": "Livro do Jogador, Cap. 10"
 },
 {
  "category": "Condições",
  "name": "Surdo",
  "desc": "Não ouve; falha em testes que dependem de audição.",
  "page": "Livro do Jogador, Cap. 10"
 },
 {
  "category": "Condições",
  "name": "Surpreso",
  "desc": "Não age no primeiro turno do combate e não reage até ele passar.",
  "page": "Livro do Jogador, Cap. 10"
 }
];

export const ATTRIBUTES = [
  { id: 'for', name: 'Força', skills: ['Atletismo'] },
  { id: 'des', name: 'Destreza', skills: ['Acrobacia', 'Furtividade', 'Prestidigitação'] },
  { id: 'con', name: 'Constituição', skills: [] as string[] },
  { id: 'sab', name: 'Sabedoria', skills: ['História', 'Investigação', 'Medicina', 'Natureza', 'Sobrevivência'] },
  { id: 'pre', name: 'Presença', skills: ['Atuação', 'Enganação', 'Intimidação', 'Persuasão', 'Provocação'] },
  { id: 'von', name: 'Vontade', skills: ['Haki', 'Intuição', 'Percepção', 'Sobrenatural', 'Sorte'] },
] as const
export type AttrId = (typeof ATTRIBUTES)[number]['id']
export const SCENES = [
  { id: 'conves', name: 'Convés do navio' },
  { id: 'ilha', name: 'Ilha / praia' },
  { id: 'vila', name: 'Vila portuária' },
  { id: 'fortaleza', name: 'Fortaleza / masmorra' },
] as const
export const CONDITION_NAMES = EXTRA_CARDS.filter(c => c.category === 'Condições').map(c => c.name)
