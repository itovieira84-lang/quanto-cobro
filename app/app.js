'use strict';
{
const C = window.Calc, F = window.Fichas, QC = window.QC, { brl, num, n } = C;
const $ = s => document.querySelector(s), tela = $('#tela'), dlg = $('#dlg');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const hoje = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const dia = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dataBR = s => s ? s.split('-').reverse().join('/') : 'sem data';
const CHAVE = 'quantocobro1', LIVRES = 3, PASCOA = '2027-03-28';
const copia = o => JSON.parse(JSON.stringify(o));
const P = v => { const t = brl(v); return `<span class="preco" style="--c:${t.length}">${t}</span>`; };
const deFicha = f => { const { massa, ...r } = copia(f); return { ...r, venda: '' }; };

// ---------- dados ----------
function novo() {
  const s = { v: 1, ings: copia(F.ingredientes), recs: {}, encs: {}, cfg: { ...C.CFG }, feitas: {}, lic: null };
  for (const f of F.fichas) if (F.gratis.includes(f.id)) s.recs[f.id] = deFicha(f);
  return s;
}
let guarda = true;
function ler() { try { const s = JSON.parse(localStorage.getItem(CHAVE)); return s && s.v === 1 ? { ...novo(), ...s, cfg: { ...C.CFG, ...s.cfg } } : null; } catch { return null; } }
let S = window.claude?.hot?.data?.S || ler() || novo();
function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch { guarda = false; } }
window.claude?.hot?.snapshot?.(() => ({ S }));
const pago = () => !!S.lic?.ok;

// ---------- avisos e janelas ----------
let tAviso;
function aviso(txt, desfazer) {
  const a = $('#aviso'); a.textContent = ''; a.append(txt); clearTimeout(tAviso);
  if (desfazer) { const b = document.createElement('button'); b.textContent = 'Desfazer'; b.onclick = () => { desfazer(); a.classList.remove('on'); }; a.append(b); }
  a.classList.add('on'); tAviso = setTimeout(() => a.classList.remove('on'), desfazer ? 7000 : 3500);
}
function abrir(html) { $('#aviso').classList.remove('on'); dlg.innerHTML = html; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
const fechar = () => dlg.open && dlg.close();
dlg.addEventListener('click', e => { if (e.target === dlg) fechar(); });
async function copiar(txt, ok) {
  try { await navigator.clipboard.writeText(txt); aviso(ok || 'Copiado'); }
  catch { abrir(`<h2 id="dlgt">Copie o texto</h2><textarea rows="12" readonly>${esc(txt)}</textarea><button class="bt o" data-a="fechar">Fechar</button>`); dlg.querySelector('textarea').select(); }
}

// ---------- compra e acesso ----------
function oferta(motivo) {
  abrir(`<h2 id="dlgt">Libere o app inteiro</h2>${motivo ? `<p>${esc(motivo)}</p>` : ''}
  <ul><li>Receitas sem limite</li><li>As ${F.fichas.length} fichas prontas, com as de Páscoa</li><li>Encomendas, sinal e mensagem pronta para o cliente</li><li>Lista de compras somada das encomendas</li><li>Calendário de Páscoa até 28 de março</li><li>Guia do preço certo em PDF</li></ul>
  <p><span class="preco" style="font-size:46px">${brl(QC.preco)}</span><br>Uma vez só, sem mensalidade. Você tem 7 dias para desistir e receber tudo de volta.</p>
  <button class="bt v" data-a="comprar">Comprar por ${brl(QC.preco)}</button>
  <button class="bt o" data-a="jacomprei">Já comprei</button><button class="bt l" data-a="fechar">Agora não</button>
  <p class="dica" style="margin-top:10px">Pix ou cartão, pelo Asaas. Ao comprar, você concorda com os <a href="../termos.html">termos de uso</a>.</p>`);
}
async function chamar(rota, corpo) {
  const r = await fetch(QC.api + rota, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.erro || 'Não deu certo agora. Tente de novo em um minuto.'); return j;
}
async function comprar(bt) {
  if (!QC.api && !QC.previa) return abrir(`<h2 id="dlgt">A venda ainda não abriu</h2><p>Por enquanto, use a versão grátis com até ${LIVRES} receitas.</p><button class="bt" data-a="fechar">Continuar de graça</button>`);
  if (!QC.api) return abrir(`<h2 id="dlgt">Versão de teste</h2><p>O pagamento ainda não está ligado aqui. Você pode ver o app como quem comprou.</p><button class="bt" data-a="teste">Ver como comprador</button><button class="bt l" data-a="fechar">Voltar</button>`);
  bt.disabled = true; bt.textContent = 'Abrindo o pagamento…';
  try { const { checkout, link } = await chamar('/comprar', {}); localStorage.setItem('qc-compra', checkout); location.href = link; }
  catch (e) { bt.disabled = false; bt.textContent = 'Tentar de novo'; aviso(e.message); }
}
function liberar(lic) { S.lic = { ...lic, ok: true, em: Date.now() }; salvar(); topo(); }
const pendente = () => { try { return localStorage.getItem('qc-compra'); } catch { return null; } };
async function veCompra() { // true só quando o Asaas confirma o pagamento
  const ch = pendente(); if (!ch || !QC.api) return false;
  const r = await chamar('/acesso', { checkout: ch }).catch(() => ({})); if (!r.ok) return false;
  liberar({ checkout: ch, guia: r.guia }); localStorage.removeItem('qc-compra');
  ir(aba); abrir('<h2 id="dlgt">Tudo liberado</h2><p>Obrigado pela compra. Comece trocando os preços dos ingredientes pelos que você paga.</p><button class="bt" data-a="ir" data-v="ingredientes">Ajustar ingredientes</button>'); return true;
}
async function confere(tentativas) {
  if (!QC.api || pago()) return;
  if (pendente()) abrir('<h2 id="dlgt">Conferindo o pagamento</h2><p>O Pix costuma cair em segundos. O cartão pode levar alguns minutos.</p>');
  for (let i = 0; i < tentativas && pendente(); i++) { if (await veCompra()) return; await new Promise(r => setTimeout(r, 4000)); }
  if (pago()) return;
  abrir(`<h2 id="dlgt">Ainda não vimos o pagamento</h2><p>Se você já pagou, espere uns minutos e confira de novo. Nada se perde.</p>${pendente() ? '<button class="bt" data-a="confere">Conferir de novo</button>' : ''}<button class="bt o" data-a="jacomprei">Achar pelo e-mail e CPF</button><button class="bt l" data-a="fechar">Fechar</button>`);
}
async function guia(bt) { // o arquivo do site é fechado; a chave só vem com a compra confirmada
  bt.disabled = true;
  try {
    if (!S.lic.guia) { const r = await chamar('/acesso', { checkout: S.lic.checkout }); if (!r.guia) throw 0; S.lic.guia = r.guia; salvar(); }
    const f = await fetch('guia.bin'); if (!f.ok) throw 0; const b = new Uint8Array(await f.arrayBuffer());
    const k = await crypto.subtle.importKey('raw', Uint8Array.from(atob(S.lic.guia), c => c.charCodeAt(0)), 'AES-GCM', false, ['decrypt']);
    const pdf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' })); a.download = 'guia-do-preco-certo.pdf';
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
  } catch { aviso('O guia não abriu agora. Confira a internet e tente de novo.'); }
  bt.disabled = false;
}
function jacomprei() {
  abrir(`<h2 id="dlgt">Já comprei</h2><p>Use o e-mail e o CPF ou CNPJ que você informou no pagamento.</p><form data-f="recuperar" style="display:grid;gap:12px;margin-top:12px"><label>E-mail<input name="email" type="email" autocomplete="email" required></label><label>CPF ou CNPJ<input name="doc" inputmode="numeric" autocomplete="off" required></label><button class="bt">Liberar neste aparelho</button></form><p class="dica" style="margin-top:10px">Esses dados só servem para achar a compra no Asaas. O app não guarda.</p><button class="bt l" data-a="fechar">Fechar</button>`);
}
async function revalida() { // confere uma vez por mês se a compra não foi devolvida
  if (!S.lic?.ok || !S.lic.checkout || !QC.api || Date.now() - S.lic.em < 30 * 864e5) return;
  try { const r = await chamar('/acesso', { checkout: S.lic.checkout }); if (r.ok) { S.lic.em = Date.now(); S.lic.guia = r.guia || S.lic.guia; } else if (r.devolvida) S.lic = null; salvar(); topo(); } catch {}
}
const exige = m => pago() || (oferta(m), false);

// ---------- telas ----------
const IC = {
  receitas: '<path d="M4 5h16M4 12h16M4 19h10"/>', ingredientes: '<path d="M6 3h12l-1 5H7zM7 8l-2 13h14L17 8"/>',
  encomendas: '<path d="M5 4h14v17H5zM9 2v4M15 2v4M9 12h6M9 16h4"/>', pascoa: '<path d="M12 3c4 0 7 6 7 10a7 7 0 0 1-14 0c0-4 3-10 7-10zM5.5 11l3 2 3.500-2 3.500 2 3-2"/>', mais: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>'
};
const NOMES = { receitas: 'Receitas', ingredientes: 'Preços', encomendas: 'Encomendas', pascoa: 'Páscoa', mais: 'Ajustes' };
let aba = 'receitas', sub = null;
const topo = () => { $('#topo').hidden = pago(); };
function menu() { $('#menu').innerHTML = Object.keys(NOMES).map(k => `<button data-a="ir" data-v="${k}" ${k === aba ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>${NOMES[k]}</button>`).join(''); }
function ir(a, s) { aba = a; sub = s || null; fechar(); desenha(); scrollTo(0, 0); }
function desenha() {
  menu(); topo();
  tela.innerHTML = ({ receitas: () => sub ? T.receita(sub) : T.receitas(), ingredientes: T.ingredientes, encomendas: () => sub ? (sub === 'compras' ? T.compras() : T.encomenda(sub)) : T.encomendas(), pascoa: T.pascoa, mais: T.mais, fichas: T.fichas, tabela: T.tabela })[aba]() + (guarda ? '' : '<p class="av mal">Este navegador não está guardando os dados. Abra o app fora da janela anônima.</p>');
}
const vivo = () => { for (const e of tela.querySelectorAll('[data-vivo]')) { const [f, x] = e.dataset.vivo.split(':'); e.innerHTML = V[f](x); } };
const listaRecs = () => Object.values(S.recs).sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
const precoDe = r => n(r.venda) || C.tudo(r, S.ings, S.cfg).direto || 0;
const CORES = { ingredientes: '#d5140f', embalagem: '#f08a24', trabalho: '#17317f', gas: '#6b8be6', fixo: '#9a9cb3' };
const ROT = { ingredientes: 'Ingredientes', embalagem: 'Embalagem', trabalho: 'Seu trabalho', gas: 'Gás ou energia do forno', fixo: 'Contas fixas' };

const V = {
  // bloco de preços que muda enquanto a pessoa digita
  precos(rid) {
    const r = S.recs[rid], t = C.tudo(r, S.ings, S.cfg), u = esc(r.unNome || 'unidade');
    if (!(t.c.un > 0)) return '<p class="av nota">Coloque pelo menos um ingrediente e quantas unidades a receita rende.</p>';
    if (t.direto == null) return '<p class="av mal">Com essa margem não existe preço possível. Baixe a margem.</p>';
    const s = C.sobra(t.direto, t.c.un, 0);
    return `<div class="precos"><div>Cobre por ${u}, no Pix ou dinheiro${P(t.direto)}</div>
      <div>No cartão${P(t.cartao)}</div><div>No iFood ou app${P(t.app)}</div></div>
      <p class="caixa">Custa <b>${brl(t.c.un)}</b> para fazer. Sobram <b>${brl(s.lucro)}</b> por ${u} e <b>${brl(s.lucro * t.c.boas)}</b> na receita toda, já com o seu trabalho pago.</p>`;
  },
  venda(rid) {
    const r = S.recs[rid], c = C.custo(r, S.ings, S.cfg); if (!n(r.venda) || !(c.un > 0)) return '';
    const s = C.sobra(r.venda, c.un, 0), sc = C.sobra(r.venda, c.un, S.cfg.taxaCartao), sa = C.sobra(r.venda, c.un, S.cfg.taxaApp);
    const f = (x, q) => x.lucro < 0 ? `${q}: perde ${brl(-x.lucro)}` : `${q}: sobra ${brl(x.lucro)} (${num(x.margem, 0)}%)`;
    return `<div class="av ${s.lucro < 0 ? 'mal' : s.margem < n(r.margem) - 1 ? 'nota' : 'ok'}">${[f(s, 'No Pix'), f(sc, 'No cartão'), f(sa, 'No app')].join('<br>')}</div>`;
  },
  quebra(rid) {
    const c = C.custo(S.recs[rid], S.ings, S.cfg); if (!(c.lote > 0)) return '';
    const k = Object.keys(ROT).filter(x => c[x] > 0);
    return `<h2>Para onde vai o dinheiro</h2><div class="caixa"><div class="barra">${k.map(x => `<i style="width:${c[x] / c.lote * 100}%;background:${CORES[x]}"></i>`).join('')}</div>
      <div class="quebra">${k.map(x => `<i style="background:${CORES[x]}"></i><span>${ROT[x]}</span><b>${brl(c[x])}</b>`).join('')}<i></i><b>Receita inteira</b><b>${brl(c.lote)}</b></div></div>`;
  },
  custoIt(x) { const [rid, i] = x.split('|'), it = S.recs[rid].itens[i], g = S.ings[it.ing]; return g ? brl(n(it.qtd) / n(g.qtd) * n(g.preco)) : 'sem preço'; },
  enc(eid) {
    const t = C.encomenda(S.encs[eid], S.recs, S.ings, S.cfg);
    return `<div class="precos"><div>Total da encomenda${P(t.total)}</div><div>Falta receber${P(t.falta)}</div><div>Sobra para você${P(t.lucro)}</div></div>${t.lucro < 0 ? '<p class="av mal">Com esse desconto você paga para trabalhar. Suba o preço ou tire o desconto.</p>' : ''}`;
  }
};

const T = {
  receitas() {
    const l = listaRecs();
    return `<h1>Quanto você vai cobrar?</h1><p class="sub">Toque em uma receita para ver o preço e mudar o que quiser.</p>
    ${l.length ? `<ul class="lista">${l.map(r => { const t = C.tudo(r, S.ings, S.cfg), v = n(r.venda), ruim = v && v < t.c.un; return `<li><button class="item" data-a="receita" data-v="${esc(r.id)}"><span><b>${esc(r.nome)}</b><small>${ruim ? 'Você vende abaixo do custo' : `Custa ${brl(t.c.un)} por ${esc(r.unNome)}`}</small></span><span class="preco tag ${ruim ? 'ruim' : ''}">${brl(v || t.direto)}</span></button></li>`; }).join('')}</ul>` : '<p class="vazio">Nenhuma receita ainda. Comece por uma ficha pronta ou crie a sua.</p>'}
    <div class="linha"><button class="bt" data-a="nova">Criar receita</button><button class="bt o" data-a="ir" data-v="fichas">Fichas prontas</button></div>
    ${l.length ? '<button class="bt l" data-a="ir" data-v="tabela">Fazer minha tabela de preços</button>' : ''}
    <p class="av nota">Os preços dos ingredientes que vêm no app são de exemplo. Troque pelos que você paga em <b>Preços</b>.</p>`;
  },
  receita(rid) {
    const r = S.recs[rid]; if (!r) { sub = null; return T.receitas(); }
    const cam = (k, rot, extra = '') => `<label>${rot}<input id="r-${k}" inputmode="decimal" data-m="recs.${rid}.${k}" value="${esc(String(r[k] ?? '').replace('.', ','))}" ${extra}></label>`;
    return `<button class="bt l" data-a="ir" data-v="receitas">Voltar às receitas</button><h1>${esc(r.nome)}</h1>
    <div data-vivo="precos:${rid}">${V.precos(rid)}</div>
    <div class="caixa">${cam('venda', 'Eu vendo hoje por (R$)', 'placeholder="Digite para comparar"')}<div data-vivo="venda:${rid}">${V.venda(rid)}</div></div>
    <div data-vivo="quebra:${rid}">${V.quebra(rid)}</div>
    <h2>Sua receita</h2><div class="caixa campos"><label class="largo">Nome<input id="r-nome" data-t="recs.${rid}.nome" value="${esc(r.nome)}" maxlength="60"></label>
    ${cam('rende', 'Rende quantas')}<label>Como você vende<input id="r-un" data-t="recs.${rid}.unNome" value="${esc(r.unNome)}" maxlength="20"></label>
    ${cam('min', 'Minutos de trabalho')}${cam('forno', 'Minutos de fogo ou forno')}${cam('perda', 'Perda, em %')}${cam('margem', 'Margem, em %')}
    <p class="dica largo">Margem é a parte do preço que sobra para o negócio depois de pagar tudo, até o seu trabalho. Perda é o que quebra, queima ou não vende.</p></div>
    <h2>Ingredientes e embalagens</h2><ul class="lista">${r.itens.map((it, i) => { const g = S.ings[it.ing] || { nome: 'Item apagado', un: '' }; return `<li class="ing"><span>${esc(g.nome)}<small data-vivo="custoIt:${rid}|${i}">${V.custoIt(rid + '|' + i)}</small></span><input id="i-${i}" aria-label="Quantidade de ${esc(g.nome)}" inputmode="decimal" data-m="recs.${rid}.itens.${i}.qtd" value="${esc(String(it.qtd).replace('.', ','))}"><span>${esc(g.un)}</span><button class="x" data-a="tiraItem" data-v="${i}" aria-label="Tirar ${esc(g.nome)}">×</button></li>`; }).join('') || '<li class="ing"><span>Nenhum item ainda</span></li>'}</ul>
    <div class="linha"><button class="bt o" data-a="addItem">Colocar ingrediente</button><button class="bt o" data-a="duplica">Duplicar receita</button></div>
    ${r.peso ? `<p class="dica" style="margin-top:14px">Ficha-modelo calculada para cerca de ${num(r.peso, 0)} g por ${esc(r.unNome)}. Faça um teste, pese e corrija o rendimento antes de vender.</p>` : ''}
    <button class="bt l" data-a="apagaRec">Apagar receita</button>`;
  },
  fichas() {
    const gs = [...new Set(F.fichas.map(f => f.grupo))];
    return `<button class="bt l" data-a="ir" data-v="receitas">Voltar às receitas</button><h1>Fichas prontas</h1><p class="sub">São pontos de partida para a conta de preço. Teste na sua cozinha, pese e ajuste.</p>` + gs.map(g => `<h2>${g}</h2><ul class="lista">${F.fichas.filter(f => f.grupo === g).map(f => { const livre = pago() || F.gratis.includes(f.id), ja = S.recs[f.id]; return `<li><button class="item" data-a="ficha" data-v="${f.id}"><span><b>${esc(f.nome)}</b><small>Rende ${num(f.rende)} ${esc(f.rende > 1 && f.unNome !== 'kg' ? f.unNome + 's' : f.unNome)}</small></span><b style="color:var(--azul)">${ja ? 'Abrir' : livre ? 'Usar' : 'Liberar'}</b></button></li>`; }).join('')}</ul>`).join('');
  },
  tabela() {
    const l = listaRecs();
    return `<button class="bt l np" data-a="ir" data-v="receitas">Voltar às receitas</button><h1>${esc(S.cfg.negocio || 'Tabela de preços')}</h1><p class="sub np">Usa o preço que você vende hoje. Sem ele, usa o preço sugerido no Pix.</p>
    <table><thead><tr><th>Produto</th><th>Preço</th></tr></thead><tbody>${l.map(r => `<tr><td>${esc(r.nome)}<br><span class="dica">por ${esc(r.unNome)}</span></td><td class="preco" style="font-size:22px">${brl(precoDe(r))}</td></tr>`).join('')}</tbody></table>
    <div class="linha np" style="margin-top:14px"><button class="bt" data-a="copiaTabela">Copiar para o WhatsApp</button><button class="bt o" data-a="imprimir">Imprimir ou salvar em PDF</button></div>`;
  },
  ingredientes() {
    const l = Object.entries(S.ings).sort((a, b) => a[1].nome.localeCompare(b[1].nome, 'pt'));
    const bl = emb => l.filter(([, g]) => !!g.emb === emb).map(([k, g]) => `<li class="ing p"><span>${esc(g.nome)}<small>${g.upd ? 'seu preço, de ' + dataBR(g.upd).slice(0, 5) : 'preço de exemplo'}</small></span><input aria-label="Tamanho da embalagem de ${esc(g.nome)}" inputmode="decimal" data-m="ings.${esc(k)}.qtd" value="${esc(String(g.qtd).replace('.', ','))}"><span>${esc(g.un)}</span><input aria-label="Preço de ${esc(g.nome)}" inputmode="decimal" data-m="ings.${esc(k)}.preco" data-ing="${esc(k)}" value="${esc(n(g.preco).toFixed(2).replace('.', ','))}"></li>`).join('');
    return `<h1>Quanto você paga?</h1><p class="sub">Coloque o tamanho da embalagem e o preço. Ao mudar um preço, o app mostra quais receitas precisam de reajuste.</p>
    <div class="linha"><input id="busca" type="search" placeholder="Procurar ingrediente" aria-label="Procurar ingrediente"><button class="bt" data-a="novoIng">Novo ingrediente</button></div>
    <h2>Ingredientes</h2><ul class="lista bus">${bl(false)}</ul><h2>Embalagens</h2><ul class="lista bus">${bl(true)}</ul>`;
  },
  encomendas() {
    if (!pago()) return `<h1>Encomendas</h1><p class="sub">Anote o pedido, o sinal e o dia da entrega. O app soma o total, diz quanto falta receber e monta a mensagem para o cliente.</p><div class="precos"><div>Exemplo: 100 brigadeiros e 1 bolo de cenoura<span class="preco">R$ 271,00</span></div><div>Falta receber<span class="preco">R$ 135,50</span></div><div>Lista de compras<span class="preco" style="font-size:22px">pronta</span></div></div><button class="bt v" data-a="oferta">Liberar encomendas</button>`;
    const l = Object.values(S.encs).sort((a, b) => (a.pronta - b.pronta) || (a.data || '9').localeCompare(b.data || '9')), ab = l.filter(e => !e.pronta);
    const li = e => { const t = C.encomenda(e, S.recs, S.ings, S.cfg); return `<li><button class="item" data-a="encomenda" data-v="${e.id}"><span><b>${esc(e.cliente || 'Cliente sem nome')}</b><small>${e.pronta ? 'Entregue' : 'Entrega ' + dataBR(e.data) + (e.data && dia(e.data) < hoje() ? ', já passou' : '')}${t.falta > 0 ? `, falta ${brl(t.falta)}` : ', pago'}</small></span><span class="preco tag">${brl(t.total)}</span></button></li>`; };
    return `<h1>Encomendas</h1>${ab.length ? `<p class="sub">${ab.length} em aberto. Falta receber ${brl(ab.reduce((s, e) => s + C.encomenda(e, S.recs, S.ings, S.cfg).falta, 0))}.</p>` : ''}
    <div class="linha"><button class="bt" data-a="novaEnc">Anotar encomenda</button>${ab.length ? '<button class="bt o" data-a="compras">Lista de compras</button>' : ''}</div>
    ${l.length ? `<ul class="lista">${l.map(li).join('')}</ul>` : '<p class="vazio" style="margin-top:14px">Nenhuma encomenda. Anote a primeira para ver total, sinal e o que comprar.</p>'}`;
  },
  encomenda(eid) {
    const e = S.encs[eid]; if (!e) { sub = null; return T.encomendas(); }
    const m = (k, r) => `<label>${r}<input id="e-${k}" inputmode="decimal" data-m="encs.${eid}.${k}" value="${esc(String(e[k] || '').replace('.', ','))}" placeholder="0"></label>`;
    return `<button class="bt l" data-a="ir" data-v="encomendas">Voltar às encomendas</button><h1>${esc(e.cliente || 'Nova encomenda')}</h1>
    <div data-vivo="enc:${eid}">${V.enc(eid)}</div>
    <div class="caixa campos"><label>Cliente<input id="e-cliente" data-t="encs.${eid}.cliente" value="${esc(e.cliente)}" maxlength="60"></label><label>Dia da entrega<input id="e-data" type="date" data-t="encs.${eid}.data" value="${esc(e.data)}"></label></div>
    <h2>O pedido</h2><ul class="lista">${e.linhas.map((l, i) => `<li style="padding:12px 14px"><div style="display:flex;justify-content:space-between;align-items:center"><b>${esc(S.recs[l.rec]?.nome || l.nome)}</b><button class="x" data-a="tiraLinha" data-v="${i}" aria-label="Tirar do pedido">×</button></div><div class="campos"><label>Quantidade<input id="l-q${i}" inputmode="decimal" data-m="encs.${eid}.linhas.${i}.qtd" value="${esc(String(l.qtd).replace('.', ','))}"></label><label>Preço de cada (R$)<input id="l-p${i}" inputmode="decimal" data-m="encs.${eid}.linhas.${i}.preco" value="${esc(n(l.preco).toFixed(2).replace('.', ','))}"></label></div></li>`).join('') || '<li class="ing"><span>Nada no pedido ainda</span></li>'}</ul>
    <button class="bt o" data-a="addLinha">Colocar produto</button>
    <h2>Pagamento</h2><div class="caixa campos">${m('sinal', 'Sinal já pago (R$)')}${m('entrega', 'Taxa de entrega (R$)')}${m('desconto', 'Desconto (R$)')}<label class="largo">Observação<textarea id="e-obs" rows="2" data-t="encs.${eid}.obs" maxlength="300">${esc(e.obs)}</textarea></label></div>
    <div class="linha"><button class="bt" data-a="msg">Copiar mensagem</button><button class="bt o" data-a="pronta">${e.pronta ? 'Reabrir encomenda' : 'Marcar como entregue'}</button></div><button class="bt l" data-a="apagaEnc">Apagar encomenda</button>`;
  },
  compras() {
    const ab = Object.values(S.encs).filter(e => !e.pronta), l = C.compras(ab, S.recs, S.ings), tot = l.reduce((s, x) => s + x.valor, 0);
    return `<button class="bt l np" data-a="ir" data-v="encomendas">Voltar às encomendas</button><h1>Lista de compras</h1><p class="sub">Para ${ab.length} ${ab.length === 1 ? 'encomenda' : 'encomendas'} em aberto. Dá cerca de <b>${brl(tot)}</b>, sem descontar o que você já tem em casa.</p>
    <table><thead><tr><th>Item</th><th>Comprar</th></tr></thead><tbody>${l.map(x => `<tr><td>${esc(x.nome)}<br><span class="dica">usa ${num(x.qtd, 0)} ${esc(x.un)}</span></td><td><b>${x.pacotes}</b> de ${num(S.ings[x.ing].qtd, 0)} ${esc(x.un)}<br><span class="dica">${brl(x.valor)}</span></td></tr>`).join('')}</tbody></table>
    <button class="bt np" style="margin-top:14px" data-a="copiaCompras">Copiar lista</button>`;
  },
  pascoa() {
    const f = Math.round((dia(PASCOA) - hoje()) / 864e5), ps = F.fichas.filter(x => x.grupo === 'Páscoa');
    return `<h1>Páscoa 2027</h1><div class="contagem">${f > 0 ? `<span class="preco">${f} dias</span><p>até domingo, 28 de março de 2027</p>` : f === 0 ? '<span class="preco">É hoje</span><p>Boa Páscoa e boas entregas.</p>' : '<span class="preco">Já passou</span><p>Guarde suas fichas para a próxima.</p>'}</div>
    <h2>O que fazer e quando</h2><ul class="lista">${AGENDA.map(([d, tx], i) => pago() || i < 3 ? `<li><label class="tarefa ${S.feitas[i] ? 'feita' : ''}"><input type="checkbox" data-tarefa="${i}" ${S.feitas[i] ? 'checked' : ''}><span><b>Até ${dataBR(d).slice(0, 5)}</b><br>${tx}</span></label></li>` : '').join('')}</ul>
    ${pago() ? '' : `<button class="bt v" data-a="oferta">Liberar as outras ${AGENDA.length - 3} etapas</button>`}
    <h2>Fichas de Páscoa</h2><ul class="lista">${ps.map(x => `<li><button class="item" data-a="ficha" data-v="${x.id}"><span><b>${esc(x.nome)}</b><small>Rende ${num(x.rende)}</small></span>${pago() ? `<span class="preco tag">${brl(precoDe(S.recs[x.id] || x))}</span>` : '<b style="color:var(--azul)">Liberar</b>'}</button></li>`).join('')}</ul>`;
  },
  mais() {
    const m = (k, r, d = '') => `<label>${r}<input id="c-${k}" inputmode="decimal" data-m="cfg.${k}" value="${esc(String(S.cfg[k]).replace('.', ','))}">${d ? `<span class="dica">${d}</span>` : ''}</label>`;
    return `<h1>Ajustes</h1><p class="sub">Estes números entram em todas as receitas.</p>
    <h2 style="margin-top:0">Seu trabalho e suas contas</h2><div class="caixa campos">${m('hora', 'Sua hora vale (R$)')}${m('gasHora', 'Gás por hora de fogo (R$)')}${m('fixoMes', 'Contas fixas por mês (R$)', 'Luz, água, internet, MEI')}${m('horasMes', 'Horas que você produz por mês')}</div>
    <h2>Taxas</h2><div class="caixa campos">${m('taxaCartao', 'Maquininha, em %')}${m('taxaApp', 'iFood ou app, em %')}<p class="dica largo">O exemplo de 15,2% soma 12% de comissão e 3,2% de pagamento do plano básico do iFood, sem a mensalidade. No plano com entrega dá uns 26,2%. Confira no seu contrato.</p>
    <label class="largo">Arredondar os preços<select id="c-arred" data-s="cfg.arred">${[[0, 'Sozinho, conforme o valor'], [0.05, 'De 5 em 5 centavos'], [0.1, 'De 10 em 10 centavos'], [0.5, 'De 50 em 50 centavos'], [1, 'De real em real']].map(([v, t]) => `<option value="${v}" ${n(S.cfg.arred) === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label class="largo">Nome do seu negócio<input id="c-neg" data-t="cfg.negocio" value="${esc(S.cfg.negocio)}" maxlength="50"></label></div>
    <h2>Seus dados</h2><div class="caixa"><p>Tudo fica só neste aparelho. Faça uma cópia de vez em quando, para não perder se trocar de celular.</p><div class="linha" style="margin-top:12px"><button class="bt o" data-a="backup">Fazer cópia</button><button class="bt o" data-a="volta">Trazer cópia</button></div></div>
    <h2>Sua compra</h2><div class="caixa">${pago() ? `<p>App liberado neste aparelho${S.lic.teste ? ', em modo de teste' : ''}.</p>${QC.previa ? '<p style="margin-top:8px">O Guia do preço certo abre aqui na versão publicada.</p>' : '<p style="margin-top:8px"><button class="bt o" data-a="guia">Baixar o Guia do preço certo</button></p>'}` : '<button class="bt v" data-a="oferta">Liberar tudo por R$ 32</button> <button class="bt l" data-a="jacomprei">Já comprei</button>'}
    <p class="dica" style="margin-top:12px">Dúvida, desistência ou problema: <a href="mailto:${QC.suporte}">${QC.suporte}</a><br><a href="../termos.html">Termos de uso</a> e <a href="../privacidade.html">privacidade</a></p></div>`;
  }
};
const AGENDA = [
  ['2027-01-10', 'Olhe o que outras confeiteiras da sua região venderam no ano passado e a que preço.'], ['2027-01-17', 'Escolha de 3 a 5 produtos. Cardápio curto dá menos sobra e menos erro.'],
  ['2027-01-24', 'Faça um teste de cada um. Pese, marque o tempo e corrija a ficha aqui no app.'], ['2027-01-31', 'Feche os preços no Pix, no cartão e no aplicativo. Defina o sinal, por exemplo metade.'],
  ['2027-02-07', 'Tire fotos dos testes com luz de janela. Use só foto do seu produto.'], ['2027-02-14', 'Cote caixas, fitas e chocolate com dois fornecedores. Embalagem costuma sumir em março.'],
  ['2027-02-21', 'Abra as encomendas para quem já é cliente, com prazo e quantidade máxima.'], ['2027-02-28', 'Divulgue para todo mundo: cardápio, preços, dia da retirada e sinal.'],
  ['2027-03-07', 'Compre os itens que não estragam e confira a validade.'], ['2027-03-14', 'Encerre as encomendas personalizadas. Some tudo na lista de compras.'],
  ['2027-03-21', 'Feche as encomendas. Faça as cascas e guarde em lugar seco e fresco.'], ['2027-03-24', 'Compre os itens frescos e prepare os recheios que aguentam até a entrega.'],
  ['2027-03-26', 'Monte, embale e etiquete com nome, validade e aviso de alergênicos.'], ['2027-03-27', 'Entregue por horário marcado e receba o que falta antes de entregar.']
];

// ---------- ações ----------
const pegar = p => p.split('.').reduce((o, k) => o?.[k], S);
function por(p, v) { const k = p.split('.'), u = k.pop(), o = k.reduce((a, x) => a?.[x], S); if (o) o[u] = v; }
const escolher = (tit, itens, a) => abrir(`<h2 id="dlgt">${tit}</h2><input id="busca2" type="search" placeholder="Procurar" aria-label="Procurar"><ul class="lista bus" style="padding:0">${itens.map(([k, t, d]) => `<li><button class="item" data-a="${a}" data-v="${esc(k)}"><span><b>${esc(t)}</b><small>${esc(d)}</small></span></button></li>`).join('')}</ul>${a === 'poeItem' ? '<button class="bt o" data-a="novoIng">Criar ingrediente novo</button>' : ''}<button class="bt l" data-a="fechar">Cancelar</button>`);
const A = {
  ir: v => ir(v), fechar, oferta: () => oferta(), comprar: (_, b) => comprar(b), jacomprei, guia: (_, b) => guia(b), confere: () => confere(8),
  teste() { if (!QC.previa) return; liberar({ teste: true }); fechar(); desenha(); aviso('Tudo liberado para teste'); },
  receita: v => ir('receitas', v),
  nova() {
    if (!pago() && listaRecs().length >= LIVRES) return oferta(`A versão grátis guarda até ${LIVRES} receitas. Você pode apagar uma ou liberar tudo.`);
    const r = { id: id(), nome: 'Minha receita', rende: 10, unNome: 'unidade', itens: [], min: 60, forno: 0, perda: 0, margem: 40, venda: '' }; S.recs[r.id] = r; salvar(); ir('receitas', r.id); $('#r-nome').select();
  },
  ficha(v) {
    if (S.recs[v]) return ir('receitas', v);
    if (!F.gratis.includes(v) && !exige('Esta ficha faz parte do app completo.')) return;
    if (!pago() && listaRecs().length >= LIVRES) return oferta(`A versão grátis guarda até ${LIVRES} receitas.`);
    const f = F.fichas.find(x => x.id === v); for (const it of f.itens) if (!S.ings[it.ing]) S.ings[it.ing] = copia(F.ingredientes[it.ing]);
    S.recs[v] = deFicha(f); salvar(); ir('receitas', v);
  },
  duplica() { if (!pago() && listaRecs().length >= LIVRES) return oferta(`A versão grátis guarda até ${LIVRES} receitas.`); const r = copia(S.recs[sub]); r.id = id(); r.nome += ' (cópia)'; S.recs[r.id] = r; salvar(); ir('receitas', r.id); aviso('Receita duplicada'); },
  apagaRec() { const r = S.recs[sub]; delete S.recs[sub]; salvar(); ir('receitas'); aviso(`${r.nome} apagada`, () => { S.recs[r.id] = r; salvar(); desenha(); }); },
  addItem() { const tem = S.recs[sub].itens.map(i => i.ing); escolher('Escolha o item', Object.entries(S.ings).filter(([k]) => !tem.includes(k)).sort((a, b) => a[1].nome.localeCompare(b[1].nome, 'pt')).map(([k, g]) => [k, g.nome, `${brl(n(g.preco))} por ${num(g.qtd)} ${g.un}`]), 'poeItem'); },
  poeItem(v) { const r = S.recs[sub]; r.itens.push({ ing: v, qtd: S.ings[v].un === 'un' ? 1 : 100 }); salvar(); fechar(); desenha(); const c = $(`#i-${r.itens.length - 1}`); c.scrollIntoView({ block: 'center' }); c.focus(); c.select(); },
  tiraItem(v) { const r = S.recs[sub], [x] = r.itens.splice(+v, 1); salvar(); desenha(); aviso('Item tirado', () => { r.itens.splice(+v, 0, x); salvar(); desenha(); }); },
  novoIng() { const volta = aba === 'receitas' && sub ? sub : ''; abrir(`<h2 id="dlgt">Novo ingrediente</h2><form data-f="ing" data-volta="${volta}" style="display:grid;gap:12px"><label>Nome<input name="nome" required maxlength="50"></label><div class="campos"><label>Tamanho da embalagem<input name="qtd" inputmode="decimal" required></label><label>Medida<select name="un"><option value="g">gramas</option><option value="ml">ml</option><option value="un">unidades</option></select></label></div><label>Preço que você paga (R$)<input name="preco" inputmode="decimal" required></label><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" name="emb" style="margin:0"> É embalagem</label><button class="bt">Guardar</button></form><button class="bt l" data-a="fechar">Cancelar</button>`); },
  novaEnc() { const e = { id: id(), cliente: '', data: '', linhas: [], sinal: '', entrega: '', desconto: '', obs: '', pronta: false }; S.encs[e.id] = e; salvar(); ir('encomendas', e.id); },
  encomenda: v => ir('encomendas', v), compras: () => ir('encomendas', 'compras'),
  addLinha() { const l = listaRecs(); if (!l.length) return aviso('Crie uma receita primeiro'); escolher('Escolha o produto', l.map(r => [r.id, r.nome, `${brl(precoDe(r))} por ${r.unNome}`]), 'poeLinha'); },
  poeLinha(v) { const e = S.encs[sub], r = S.recs[v]; e.linhas.push({ rec: v, nome: r.nome, qtd: 1, preco: precoDe(r) }); salvar(); fechar(); desenha(); const c = $(`#l-q${e.linhas.length - 1}`); c.scrollIntoView({ block: 'center' }); c.focus(); c.select(); },
  tiraLinha(v) { const e = S.encs[sub], [x] = e.linhas.splice(+v, 1); salvar(); desenha(); aviso('Produto tirado', () => { e.linhas.splice(+v, 0, x); salvar(); desenha(); }); },
  pronta() { const e = S.encs[sub]; e.pronta = !e.pronta; salvar(); ir('encomendas'); aviso(e.pronta ? 'Marcada como entregue' : 'Encomenda reaberta'); },
  apagaEnc() { const e = S.encs[sub]; delete S.encs[sub]; salvar(); ir('encomendas'); aviso('Encomenda apagada', () => { S.encs[e.id] = e; salvar(); desenha(); }); },
  msg() {
    const e = S.encs[sub], t = C.encomenda(e, S.recs, S.ings, S.cfg); if (!e.linhas.length) return aviso('Coloque um produto no pedido primeiro');
    copiar([`Oi${e.cliente ? ', ' + e.cliente : ''}! Segue o seu pedido${S.cfg.negocio ? ' com ' + S.cfg.negocio : ''}:`, '', ...e.linhas.map(l => `${num(n(l.qtd), 2)} x ${S.recs[l.rec]?.nome || l.nome}: ${brl(n(l.qtd) * n(l.preco))}`), n(e.entrega) ? `Entrega: ${brl(n(e.entrega))}` : '', n(e.desconto) ? `Desconto: ${brl(n(e.desconto))}` : '', `Total: ${brl(t.total)}`, n(e.sinal) ? `Sinal recebido: ${brl(n(e.sinal))}` : '', t.falta > 0 ? `Falta pagar: ${brl(t.falta)}` : 'Está tudo pago.', e.data ? `Entrega em ${dataBR(e.data)}.` : '', e.obs || '', '', 'Está tudo certo?'].filter((x, i, a) => x !== '' || (i > 0 && a[i - 1] !== '' && (i === 1 || i === a.length - 2))).join('\n'), 'Mensagem copiada. Cole na conversa.');
  },
  copiaTabela() { copiar([S.cfg.negocio || 'Tabela de preços', '', ...listaRecs().map(r => `${r.nome}: ${brl(precoDe(r))} por ${r.unNome}`)].join('\n'), 'Tabela copiada'); },
  copiaCompras() { copiar(['Lista de compras', '', ...C.compras(Object.values(S.encs).filter(e => !e.pronta), S.recs, S.ings).map(x => `${x.nome}: ${x.pacotes} de ${num(S.ings[x.ing].qtd, 0)} ${x.un}`)].join('\n'), 'Lista copiada'); },
  imprimir: () => window.print(),
  backup() {
    const { lic, ...d } = S, t = JSON.stringify(d);
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'application/json' })); a.download = `quanto-cobro-${iso(hoje())}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); aviso('Cópia salva nos seus arquivos'); } catch { copiar(t, 'Cópia feita. Cole em um lugar seguro.'); }
  },
  volta: () => abrir('<h2 id="dlgt">Trazer cópia</h2><p>Escolha o arquivo que o app salvou. Ele troca o que está neste aparelho.</p><input type="file" id="arq" accept=".json,application/json" style="margin-top:12px"><button class="bt l" data-a="fechar">Cancelar</button>')
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) A[b.dataset.a](b.dataset.v, b); });
document.addEventListener('input', e => {
  const i = e.target;
  if (i.type === 'search') { const q = i.value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); for (const li of (i.closest('dialog') || tela).querySelectorAll('.bus>li')) li.hidden = !li.textContent.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q); return; }
  if (i.dataset.m) { if (i.dataset.ing && antes === null) antes = foto(); por(i.dataset.m, Math.max(0, n(i.value))); salvar(); vivo(); }
  if (i.dataset.t) { por(i.dataset.t, i.value); salvar(); }
});
// Antes de mudar um preço, guarda o preço sugerido de cada receita para mostrar o efeito.
let antes = null;
const foto = () => Object.fromEntries(listaRecs().map(r => [r.id, C.tudo(r, S.ings, S.cfg).direto]));
document.addEventListener('change', e => {
  const i = e.target;
  if (i.dataset.s) { por(i.dataset.s, n(i.value)); salvar(); }
  if (i.dataset.tarefa) { S.feitas[i.dataset.tarefa] = i.checked; i.closest('label').classList.toggle('feita', i.checked); salvar(); }
  if (i.id === 'r-nome' || i.id === 'e-cliente') tela.querySelector('h1').textContent = i.value || 'Sem nome';
  if (i.dataset.m?.startsWith('ings.')) { const g = S.ings[i.dataset.m.split('.')[1]]; g.upd = iso(hoje()); salvar(); }
  if (i.dataset.ing && antes) {
    const dep = foto(), mud = listaRecs().filter(r => antes[r.id] !== dep[r.id] || (n(r.venda) && n(r.venda) < C.custo(r, S.ings, S.cfg).un)); const era = antes; antes = null;
    if (mud.length) abrir(`<h2 id="dlgt">Hora de rever ${mud.length === 1 ? 'um preço' : mud.length + ' preços'}</h2><p>${esc(S.ings[i.dataset.ing].nome)} mudou de preço.</p><table style="margin:12px 0"><thead><tr><th>Receita</th><th>Preço no Pix</th></tr></thead><tbody>${mud.map(r => `<tr><td>${esc(r.nome)}${n(r.venda) && n(r.venda) < C.custo(r, S.ings, S.cfg).un ? '<br><span style="color:var(--vermelho)">Você vende abaixo do custo</span>' : ''}</td><td>${brl(era[r.id])} para <b>${brl(dep[r.id])}</b></td></tr>`).join('')}</tbody></table><button class="bt" data-a="fechar">Entendi</button>`); else aviso('Preço guardado. Suas receitas não mudam.');
  }
  if (i.id === 'arq' && i.files[0]) i.files[0].text().then(t => { const d = JSON.parse(t); if (d.v !== 1 || !d.recs || !d.ings) throw 0; const lic = S.lic, era = S; S = { ...novo(), ...d, lic }; salvar(); ir('receitas'); aviso('Cópia carregada', () => { S = era; salvar(); desenha(); }); }).catch(() => aviso('Este arquivo não é uma cópia do Quanto Cobro'));
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f));
  if (f.dataset.f === 'ing') {
    if (!(n(d.qtd) > 0) || !d.nome.trim()) return aviso('Diga o nome e o tamanho da embalagem');
    const k = id(); S.ings[k] = { nome: d.nome.trim(), qtd: n(d.qtd), un: d.un, preco: n(d.preco), emb: !!d.emb, upd: iso(hoje()) }; salvar(); fechar();
    if (f.dataset.volta) A.poeItem(k); else { desenha(); aviso('Ingrediente guardado'); }
  }
  if (f.dataset.f === 'recuperar') {
    if (!QC.api) return comprar();
    const b = f.querySelector('.bt'); b.disabled = true; b.textContent = 'Procurando…';
    try { const r = await chamar('/recuperar', { email: d.email, doc: d.doc.replace(/\D/g, '') }); if (r.ok) { liberar({ checkout: r.checkout, guia: r.guia }); fechar(); desenha(); aviso('Compra encontrada. Tudo liberado.'); return; } aviso('Não achamos compra com esses dados'); } catch (x) { aviso(x.message); }
    b.disabled = false; b.textContent = 'Tentar de novo';
  }
});
desenha();
if (/[?&]pago=1/.test(location.search)) confere(15);
else { // quem pagou e voltou por outro caminho também é liberado
  const volta = () => { if (!pago() && pendente() && document.visibilityState === 'visible') veCompra(); };
  if (pago()) revalida(); else volta();
  addEventListener('pageshow', e => { if (e.persisted) volta(); }); document.addEventListener('visibilitychange', volta);
}
if (/[?&]comprar=1/.test(location.search) && !pago()) oferta();
if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.claude) navigator.serviceWorker.register('sw.js').catch(() => {});
}
