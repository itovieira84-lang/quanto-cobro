// Calculadora grátis das páginas públicas. Usa a mesma conta do app.
{
const C = window.Calc, F = window.Fichas, raiz = document.getElementById('conta');
if (raiz) {
  const fixa = raiz.dataset.ficha, nomes = F.fichas.filter(f => fixa ? f.id === fixa : ['brigadeiro', 'bolopote', 'brownie', 'minicoxinha', 'empadinha', 'marmfrango', 'cenoura', 'ovocolher350'].includes(f.id));
  const campo = (id, r, v, extra = '') => `<label>${r}<input id="${id}" inputmode="decimal" value="${v}" ${extra}></label>`;
  raiz.innerHTML = (fixa ? '' : `<label>O que você vende?<select id="k-o">${nomes.map(f => `<option value="${f.id}">${f.nome}</option>`).join('')}</select></label>`) +
    `<div class="dois">${campo('k-g', '<span id="k-gl"></span>', '')}${campo('k-r', 'Rende quantas unidades', '')}${campo('k-m', 'Minutos de trabalho', '')}${campo('k-v', 'Você cobra hoje (R$)', '', 'placeholder="0,00"')}</div>
    <div class="veredito" aria-live="polite"><span id="k-t"></span><span class="preco" id="k-p"></span><p id="k-c"></p><p class="fala" id="k-f"></p></div>`;
  const $ = i => document.getElementById(i), v = (x, d = 2) => C.num(x, d);
  let f;
  const troca = () => {
    f = nomes.find(x => x.id === ($('k-o')?.value || fixa)); const c = C.custo(f, F.ingredientes, {});
    $('k-gl').textContent = 'Gasto na receita, com embalagem (R$)'; $('k-g').value = (c.ingredientes + c.embalagem).toFixed(2).replace('.', ','); $('k-r').value = v(f.rende); $('k-m').value = f.min; $('k-v').value = ''; conta();
  };
  const conta = () => {
    const c = C.custo({ rende: $('k-r').value, min: $('k-m').value, forno: f.forno, perda: f.perda, itens: [{ ing: 'x', qtd: 1 }] }, { x: { qtd: 1, preco: C.n($('k-g').value) } }, {});
    const p = C.preco(c.un, f.margem, 0, 0), hoje = C.n($('k-v').value), fala = $('k-f');
    $('k-t').textContent = p ? `Um preço que paga tudo e deixa ${f.margem}%:` : 'Preencha o gasto e quantas unidades rende.';
    $('k-p').textContent = p ? C.brl(p) : ''; $('k-c').innerHTML = p ? `Cada ${f.unNome} custa <b>${C.brl(c.un)}</b>, contando sua hora a R$ 15, gás e contas fixas.` : '';
    const s = C.sobra(hoje, c.un, 0); fala.className = 'fala ' + (!hoje ? 'nota' : s.lucro < 0 ? 'mal' : s.margem < f.margem - 1 ? 'nota' : 'ok');
    fala.textContent = !p ? '' : !hoje ? 'Digite quanto você cobra hoje e compare.' : s.lucro < 0 ? `Cobrando ${C.brl(hoje)}, você perde ${C.brl(-s.lucro)} em cada ${f.unNome}.` : `Cobrando ${C.brl(hoje)}, sobram ${C.brl(s.lucro)} por ${f.unNome}, ou ${v(s.margem, 0)}%.`;
    fala.hidden = !p;
  };
  $('k-o')?.addEventListener('change', troca); raiz.addEventListener('input', e => { if (e.target.id !== 'k-o') conta(); }); troca();
}
const lista = document.getElementById('fichas');
if (lista) lista.innerHTML = ['Doces', 'Bolos', 'Salgados', 'Marmitas', 'Páscoa'].map(g => `<div><h3>${g}</h3><ul>${F.fichas.filter(f => f.grupo === g).map(f => `<li>${f.nome}<b>${C.brl(C.tudo(f, F.ingredientes, {}).direto)}</b></li>`).join('')}</ul></div>`).join('');
}
