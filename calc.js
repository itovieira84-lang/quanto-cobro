// Contas do Quanto Cobro. Usado pelo app, pela página de vendas e pelos testes.
(function (raiz) {
  const n = v => { const x = typeof v === 'string' ? parseFloat(v.includes(',') ? v.replace(/\./g, '').replace(',', '.') : v) : v; return Number.isFinite(x) ? x : 0; };
  const CFG = { hora: 15, gasHora: 2.5, fixoMes: 200, horasMes: 100, taxaCartao: 5, taxaApp: 15.2, arred: 0, negocio: '' };
  const ajusta = c => Object.assign({}, CFG, c || {});

  function custo(rec, ings, cfg) {
    cfg = ajusta(cfg);
    let ingredientes = 0, embalagem = 0; const faltando = [];
    for (const it of rec.itens || []) {
      const g = ings[it.ing];
      if (!g || !(n(g.qtd) > 0)) { faltando.push(it.ing); continue; }
      const v = n(it.qtd) / n(g.qtd) * n(g.preco);
      if (g.emb) embalagem += v; else ingredientes += v;
    }
    const min = n(rec.min), forno = n(rec.forno);
    const trabalho = min / 60 * n(cfg.hora);
    const gas = forno / 60 * n(cfg.gasHora);
    const fixo = n(cfg.horasMes) > 0 ? min / 60 * n(cfg.fixoMes) / n(cfg.horasMes) : 0;
    const lote = ingredientes + embalagem + trabalho + gas + fixo;
    const boas = n(rec.rende) * (1 - Math.min(n(rec.perda), 90) / 100);
    return { ingredientes, embalagem, trabalho, gas, fixo, lote, boas, un: boas > 0 ? lote / boas : 0, faltando };
  }
  // Margem é a parte do preço de venda que sobra, depois de custo e taxa.
  function preco(cun, margem, taxa, arred) {
    const d = 1 - (n(margem) + n(taxa)) / 100;
    if (d <= 0.02 || !(cun > 0)) return null;
    const p = cun / d, a = n(arred) || (p < 5 ? 0.1 : p < 50 ? 0.5 : 1); // 0 = arredonda conforme o valor
    return Math.round(Math.ceil(p / a - 1e-9) * a * 100) / 100;
  }
  const minimo = (cun, taxa) => { const d = 1 - n(taxa) / 100; return d > 0 ? Math.ceil(cun / d * 100 - 1e-9) / 100 : null; };
  function sobra(p, cun, taxa) {
    p = n(p); const taxaR = p * n(taxa) / 100, lucro = p - taxaR - cun;
    return { taxa: taxaR, lucro, margem: p > 0 ? lucro / p * 100 : 0 };
  }
  function tudo(rec, ings, cfg) {
    cfg = ajusta(cfg); const c = custo(rec, ings, cfg), m = n(rec.margem);
    return { c, direto: preco(c.un, m, 0, cfg.arred), cartao: preco(c.un, m, cfg.taxaCartao, cfg.arred), app: preco(c.un, m, cfg.taxaApp, cfg.arred), min: minimo(c.un, 0) };
  }
  // Total de uma encomenda, com desconto em reais e entrega.
  function encomenda(e, recs, ings, cfg) {
    let itens = 0, custoT = 0;
    for (const l of e.linhas || []) {
      itens += n(l.qtd) * n(l.preco);
      const r = recs[l.rec]; if (r) custoT += n(l.qtd) * custo(r, ings, cfg).un;
    }
    const total = Math.max(0, itens - n(e.desconto) + n(e.entrega));
    return { itens, total, custo: custoT, falta: Math.max(0, total - n(e.sinal)), lucro: total - n(e.entrega) - custoT };
  }
  // Soma o que comprar para as encomendas em aberto, em embalagens inteiras.
  function compras(encs, recs, ings) {
    const s = {};
    for (const e of encs) for (const l of e.linhas || []) {
      const r = recs[l.rec]; if (!r || !(n(r.rende) > 0)) continue;
      const boas = n(r.rende) * (1 - Math.min(n(r.perda), 90) / 100), lotes = n(l.qtd) / boas;
      // Embalagem só vai no que foi vendido; ingrediente cobre também a perda.
      for (const it of r.itens) if (ings[it.ing]) s[it.ing] = (s[it.ing] || 0) + n(it.qtd) * (ings[it.ing].emb ? n(l.qtd) / n(r.rende) : lotes);
    }
    return Object.keys(s).filter(k => ings[k]).map(k => {
      const g = ings[k], p = Math.ceil(s[k] / n(g.qtd) - 1e-9);
      return { ing: k, nome: g.nome, qtd: s[k], un: g.un, pacotes: p, valor: p * n(g.preco) };
    }).sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
  }
  const brl = v => (v == null || !Number.isFinite(v)) ? '–' : (v < 0 ? '-' : '') + 'R$ ' + Math.abs(v).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d),)/g, '.');
  const num = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toString().replace('.', ',');
  const api = { n, CFG, custo, preco, minimo, sobra, tudo, encomenda, compras, brl, num };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Calc = api;
})(this);
