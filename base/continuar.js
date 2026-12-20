// Card "Continuar Assistindo". Na página inicial, depois do guard.js:
//   <div id="continuar"></div>
//   <script src="../continuar.js"></script>   (ajuste o caminho)
(function () {
  const alvo = document.getElementById('continuar');
  if (!alvo) return;

  const css = document.createElement('style');
  css.textContent =
    '.cont-card{display:block;background:#222;border:1px solid #333;border-radius:12px;padding:14px 16px;margin:10px 0;color:#fff;text-decoration:none}' +
    '.cont-titulo{font-size:16px;font-weight:600;margin-bottom:4px}' +
    '.cont-ep{color:#9b5cff;font-size:13px;font-weight:600;margin-bottom:8px}' +
    '.cont-barra{height:6px;background:#444;border-radius:3px;overflow:hidden;margin-bottom:8px}' +
    '.cont-barra i{display:block;height:100%;background:#7b2ff7}' +
    '.cont-rodape{display:flex;justify-content:space-between;color:#aaa;font-size:12px}';
  document.head.appendChild(css);

  const fmt = (seg) => {
    const h = Math.floor(seg / 3600), mi = Math.floor((seg % 3600) / 60), s = Math.floor(seg % 60);
    return (h ? h + ':' + String(mi).padStart(2, '0') : mi) + ':' + String(s).padStart(2, '0');
  };
  const el = (tag, cls, txt) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined) e.textContent = txt; // textContent: nunca interpreta HTML do título
    return e;
  };

  async function carregar() {
    if (!window.DAWN || !DAWN.token) return;
    let r;
    try { r = await DAWN.chamar({ action: 'historico', token: DAWN.token }); } catch (e) { return; }
    if (!r || r.status !== 'success') { console.warn('continuar: resposta inesperada', r); return; }

    const itens = r.itens
      .filter(i => !(i.duracao_s && i.posicao_s / i.duracao_s >= 0.95)) // esconde o que já terminou
      .slice(0, 3);

    alvo.textContent = '';
    let mostrados = 0;
    itens.forEach(i => {
      let href = null;
      try { const u = new URL(i.url, location.href); if (u.origin === location.origin) href = u.href; } catch (e) {}
      if (!href) return; // só abre links do próprio site

      const card = el('a', 'cont-card');
      card.href = href;
      card.appendChild(el('div', 'cont-titulo', i.titulo));
      card.appendChild(el('div', 'cont-ep', 'Episódio: ' + i.episodio));

      const temProgresso = i.posicao_s !== null && i.duracao_s;
      if (temProgresso) {
        const barra = el('div', 'cont-barra');
        const preen = document.createElement('i');
        preen.style.width = Math.min(100, Math.round(i.posicao_s / i.duracao_s * 100)) + '%';
        barra.appendChild(preen);
        card.appendChild(barra);
      }

      const d = new Date(i.atualizado);
      const data = d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      const rodape = el('div', 'cont-rodape');
      rodape.appendChild(el('span', '', data));
      rodape.appendChild(el('span', '', temProgresso ? fmt(i.posicao_s) + ' / ' + fmt(i.duracao_s) : 'Último assistido'));
      card.appendChild(rodape);

      alvo.appendChild(card);
      mostrados++;
    });
    if (!mostrados) alvo.style.display = 'none';
  }

  carregar();
})();
