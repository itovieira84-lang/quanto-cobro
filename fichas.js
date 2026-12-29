// Ingredientes com preços de exemplo e fichas-modelo. Tudo pode ser trocado no app.
(function (raiz) {
  // id: [nome, quantidade da embalagem, unidade, preço de exemplo, é embalagem?]
  const I = {
    leitecond: ['Leite condensado', 395, 'g', 7.6], creme: ['Creme de leite', 200, 'g', 4.1], chocpo: ['Chocolate em pó', 200, 'g', 15],
    granulado: ['Granulado', 120, 'g', 5.2], coco: ['Coco ralado', 100, 'g', 7.1], acucar: ['Açúcar', 1000, 'g', 4.1], manteiga: ['Manteiga', 200, 'g', 14],
    leitepo: ['Leite em pó', 400, 'g', 19], ovo: ['Ovo', 12, 'un', 12.5], farinha: ['Farinha de trigo', 1000, 'g', 4.5], leite: ['Leite', 1000, 'ml', 6.1],
    oleo: ['Óleo', 900, 'ml', 8], fermento: ['Fermento em pó', 100, 'g', 4.5], fermbio: ['Fermento biológico seco', 10, 'g', 2],
    choc: ['Chocolate ao leite para derreter', 1000, 'g', 70], chocma: ['Chocolate meio amargo', 1000, 'g', 75], cenoura: ['Cenoura', 1000, 'g', 6],
    chantilly: ['Chantilly líquido', 1000, 'ml', 22], maracuja: ['Suco concentrado de maracujá', 500, 'ml', 12], cone: ['Casquinha para cone', 50, 'un', 30],
    frango: ['Peito de frango', 1000, 'g', 22], requeijao: ['Requeijão cremoso', 400, 'g', 14], rosca: ['Farinha de rosca', 500, 'g', 7],
    queijo: ['Queijo mussarela', 1000, 'g', 42], polvilho: ['Polvilho', 500, 'g', 8], carne: ['Carne moída', 1000, 'g', 36], tomate: ['Tomate', 1000, 'g', 8],
    cebola: ['Cebola', 1000, 'g', 6], arroz: ['Arroz', 5000, 'g', 27], feijao: ['Feijão', 1000, 'g', 8], legumes: ['Legumes variados', 1000, 'g', 9],
    molho: ['Molho de tomate', 300, 'g', 3.5], palha: ['Batata palha', 300, 'g', 13], tempero: ['Temperos e sal (gasto por receita)', 1, 'un', 3],
    pao: ['Pão de forma', 20, 'un', 10], maionese: ['Maionese', 500, 'g', 10],
    forminha: ['Forminha de papel', 100, 'un', 6, 1], caixadoce: ['Caixa para doces (25 un)', 1, 'un', 3, 1], pote: ['Pote 250 ml com tampa', 50, 'un', 45, 1],
    copo: ['Copo 300 ml com tampa', 50, 'un', 50, 1], pote150: ['Pote 150 ml com tampa', 50, 'un', 30, 1], sacogel: ['Saquinho para geladinho', 100, 'un', 8, 1],
    papeltrufa: ['Papel para trufa', 100, 'un', 9, 1], sacocone: ['Saquinho para cone', 50, 'un', 15, 1], saco: ['Saquinho transparente', 100, 'un', 12, 1],
    caixabolo: ['Caixa ou base para bolo', 1, 'un', 6, 1], bandeja: ['Bandeja para salgados', 1, 'un', 2.5, 1], formaalu: ['Forminha de alumínio', 100, 'un', 25, 1],
    marmita: ['Embalagem de marmita', 100, 'un', 80, 1], caixaovo: ['Caixa para ovo de colher', 1, 'un', 6, 1], papelovo: ['Papel e fita para ovo', 1, 'un', 3.5, 1],
    caixamini: ['Caixa para 6 mini ovos', 1, 'un', 4, 1], colher: ['Colherzinha', 50, 'un', 6, 1], etiqueta: ['Etiqueta', 100, 'un', 20, 1]
  };
  // [id, grupo, nome, rende, unidade, peso final em g, itens, min. de trabalho, min. de fogo, margem %, perda %, conta de peso p/ teste]
  const F = [
    ['brigadeiro', 'Doces', 'Brigadeiro', 25, 'unidade', 18, { leitecond: 395, manteiga: 20, chocpo: 30, granulado: 60, forminha: 25, caixadoce: 1 }, 45, 15, 35, 4, 60 + 445 * .88],
    ['beijinho', 'Doces', 'Beijinho', 24, 'unidade', 18, { leitecond: 395, manteiga: 20, coco: 80, forminha: 24, caixadoce: 1 }, 45, 15, 35, 4, 495 * .88],
    ['leiteninho', 'Doces', 'Brigadeiro de leite em pó', 27, 'unidade', 18, { leitecond: 395, creme: 100, leitepo: 80, forminha: 27, caixadoce: 1 }, 50, 18, 35, 4, 575 * .85],
    ['trufa', 'Doces', 'Trufa', 30, 'unidade', 31, { choc: 750, creme: 200, papeltrufa: 30 }, 90, 5, 40, 3, 950],
    ['cone', 'Doces', 'Cone trufado', 10, 'unidade', 90, { cone: 10, choc: 200, leitecond: 395, creme: 200, chocpo: 30, manteiga: 15, sacocone: 10 }, 60, 15, 40, 0, 120 + 200 + 640 * .9],
    ['brownie', 'Doces', 'Brownie', 10, 'unidade', 80, { chocma: 200, manteiga: 150, acucar: 250, ovo: 3, farinha: 100, chocpo: 40, saco: 10, etiqueta: 10 }, 40, 35, 40, 0, 890 * .9],
    ['bolopote', 'Doces', 'Bolo de pote', 10, 'pote', 220, { farinha: 240, acucar: 300, chocpo: 150, ovo: 3, oleo: 180, leite: 240, fermento: 14, leitecond: 790, creme: 400, manteiga: 30, pote: 10, colher: 10, etiqueta: 10 }, 90, 60, 40, 0, 1206 * .88 + 1280 * .92],
    ['copofel', 'Doces', 'Copo da felicidade', 6, 'copo', 270, { leitecond: 790, creme: 400, chocpo: 60, leitepo: 80, chocma: 100, farinha: 50, manteiga: 105, acucar: 125, ovo: 2, copo: 6, colher: 6 }, 90, 55, 40, 0, 1810 * .9],
    ['mousse', 'Doces', 'Mousse de maracujá no pote', 7, 'pote', 143, { leitecond: 395, creme: 400, maracuja: 200, pote150: 7, colher: 7 }, 25, 0, 45, 0, 1000],
    ['geladinho', 'Doces', 'Geladinho gourmet', 12, 'unidade', 97, { leite: 500, leitecond: 395, creme: 200, leitepo: 60, sacogel: 12 }, 35, 0, 45, 2, 1170],
    ['pudim', 'Bolos', 'Pudim grande', 1, 'pudim', 1850, { leitecond: 790, leite: 790, ovo: 5, acucar: 200, caixabolo: 1 }, 35, 90, 45, 0, 2053 * .9],
    ['cenoura', 'Bolos', 'Bolo de cenoura com calda', 1, 'bolo', 1190, { cenoura: 250, ovo: 3, oleo: 180, acucar: 360, farinha: 260, fermento: 14, chocpo: 40, manteiga: 20, leite: 60, caixabolo: 1 }, 40, 45, 45, 0, 1321 * .9],
    ['bolofesta', 'Bolos', 'Bolo recheado de festa', 2.9, 'kg', 1000, { farinha: 360, acucar: 360, ovo: 6, leite: 240, oleo: 120, fermento: 18, leitecond: 790, creme: 400, leitepo: 100, manteiga: 30, chantilly: 500, caixabolo: 1 }, 180, 70, 40, 0, 1395 * .9 + 1320 * .9 + 500],
    ['minicoxinha', 'Salgados', 'Mini coxinha', 90, 'unidade', 25, { farinha: 500, leite: 500, manteiga: 50, frango: 600, requeijao: 150, ovo: 2, rosca: 200, oleo: 300, tempero: 1, bandeja: 1 }, 150, 60, 40, 3, 1565 * .9 + 570 + 250],
    ['coxinha', 'Salgados', 'Coxinha grande', 17, 'unidade', 130, { farinha: 500, leite: 500, manteiga: 50, frango: 600, requeijao: 150, ovo: 2, rosca: 200, oleo: 300, tempero: 1, saco: 17 }, 90, 60, 40, 0, 1565 * .9 + 570 + 250],
    ['bolinha', 'Salgados', 'Bolinha de queijo', 90, 'unidade', 22, { farinha: 500, leite: 500, manteiga: 50, queijo: 500, ovo: 2, rosca: 200, oleo: 300, tempero: 1, bandeja: 1 }, 130, 50, 40, 3, 1365 * .9 + 500 + 250],
    ['empadinha', 'Salgados', 'Empadinha de frango', 30, 'unidade', 45, { farinha: 530, manteiga: 250, ovo: 2, frango: 500, requeijao: 150, leite: 100, tempero: 1, formaalu: 30 }, 110, 60, 40, 3, 1483 * .92],
    ['paoqueijo', 'Salgados', 'Pão de queijo', 40, 'unidade', 27, { polvilho: 500, leite: 250, oleo: 100, ovo: 2, queijo: 300, saco: 4 }, 50, 30, 45, 2, 1249 * .88],
    ['esfiha', 'Salgados', 'Esfiha aberta de carne', 22, 'unidade', 60, { farinha: 500, leite: 250, oleo: 60, fermbio: 10, acucar: 20, carne: 500, tomate: 150, cebola: 100, tempero: 1, bandeja: 1 }, 100, 40, 40, 2, 842 * .9 + 750 * .75],
    ['sanduiche', 'Salgados', 'Sanduíche natural', 10, 'unidade', 120, { pao: 20, frango: 500, maionese: 200, cenoura: 150, tempero: 1, saco: 10, etiqueta: 10 }, 50, 25, 45, 0, 500 + 350 + 200 + 150],
    ['marmfrango', 'Marmitas', 'Marmita de frango grelhado', 10, 'marmita', 450, { arroz: 700, feijao: 400, frango: 1500, legumes: 800, oleo: 60, tempero: 1, marmita: 10 }, 100, 90, 30, 0, 700 * 2.6 + 400 * 2.4 + 1500 * .7 + 800 * .9],
    ['marmcarne', 'Marmitas', 'Marmita de carne moída', 10, 'marmita', 450, { arroz: 700, feijao: 400, carne: 1400, legumes: 800, oleo: 60, tempero: 1, marmita: 10 }, 100, 90, 30, 0, 700 * 2.6 + 400 * 2.4 + 1400 * .72 + 800 * .9],
    ['marmstrog', 'Marmitas', 'Marmita de estrogonofe de frango', 10, 'marmita', 450, { arroz: 900, frango: 1500, creme: 600, molho: 300, palha: 300, oleo: 40, tempero: 1, marmita: 10 }, 90, 70, 30, 0, 900 * 2.6 + 1500 * .7 + 600 + 300 + 300],
    ['ovocolher350', 'Páscoa', 'Ovo de colher 350 g', 5, 'ovo', 354, { choc: 770, leitecond: 790, creme: 300, chocpo: 50, manteiga: 20, caixaovo: 5, colher: 5 }, 120, 25, 45, 3, 750 + 1160 * .88],
    ['ovocolher500', 'Páscoa', 'Ovo de colher 500 g', 4, 'ovo', 494, { choc: 820, leitecond: 790, creme: 400, chocpo: 60, manteiga: 30, caixaovo: 4, colher: 4 }, 110, 25, 45, 3, 800 + 1280 * .92],
    ['ovotrufado', 'Páscoa', 'Ovo trufado 240 g', 4, 'ovo', 240, { choc: 770, creme: 200, papelovo: 4 }, 110, 5, 45, 3, 750 + 200],
    ['ovoliso', 'Páscoa', 'Ovo liso 250 g', 4, 'ovo', 250, { choc: 1030, papelovo: 4 }, 80, 5, 45, 3, 1000],
    ['miniovos', 'Páscoa', 'Caixa com 6 mini ovos recheados', 5, 'caixa', 187, { choc: 465, leitecond: 395, creme: 100, leitepo: 40, manteiga: 15, caixamini: 5 }, 120, 18, 45, 3, 450 + 550 * .88],
    ['barra', 'Páscoa', 'Barra recheada 200 g', 5, 'barra', 212, { choc: 620, leitecond: 395, creme: 100, chocpo: 30, manteiga: 15, saco: 5, etiqueta: 5 }, 80, 18, 45, 3, 600 + 540 * .85]
  ];
  const ingredientes = {}, fichas = [];
  for (const id in I) { const [nome, qtd, un, preco, emb] = I[id]; ingredientes[id] = { nome, qtd, un, preco, emb: !!emb }; }
  for (const [id, grupo, nome, rende, unNome, peso, it, min, forno, margem, perda, massa] of F)
    fichas.push({ id, grupo, nome, rende, unNome, peso, itens: Object.entries(it).map(([ing, qtd]) => ({ ing, qtd })), min, forno, margem, perda, massa });
  const api = { ingredientes, fichas, gratis: ['brigadeiro', 'minicoxinha', 'marmfrango'] };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Fichas = api;
})(this);
