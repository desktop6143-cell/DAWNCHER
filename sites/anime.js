// Lógica comum a todas as páginas de anime.
// Cada página define antes: window.ANIME = { nome, pasta, thumb, player, urlPlanilha }
// Colunas da planilha: Temporada, Episodio, ID_Google_Drive  (opcional: URL, link direto https .mp4/.webm)
(function () {
  const A = window.ANIME;
  const container = document.getElementById('lista-episodios');
  if (!A || !container) return;

  const criar = (tag, cls, txt) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined) e.textContent = txt;
    return e;
  };

  // CSV com aspas e vírgulas dentro dos campos
  function parseCSV(texto) {
    const linhas = [];
    let campo = '', linha = [], aspas = false;
    for (let i = 0; i < texto.length; i++) {
      const c = texto[i];
      if (aspas) {
        if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
        else if (c === '"') aspas = false;
        else campo += c;
      } else if (c === '"') aspas = true;
      else if (c === ',') { linha.push(campo); campo = ''; }
      else if (c === '\n') { linha.push(campo); linhas.push(linha); linha = []; campo = ''; }
      else if (c !== '\r') campo += c;
    }
    if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
    const cab = (linhas.shift() || []).map(h => h.trim());
    return linhas.filter(l => l.some(v => v.trim())).map(l => {
      const o = {};
      cab.forEach((h, i) => { o[h] = (l[i] || '').trim(); });
      return o;
    });
  }

  function cardEpisodio(ep) {
    const direto = /^https:\/\//i.test(ep.URL || '');
    const driveOk = (ep.ID_Google_Drive || '').length >= 10;
    const ok = direto || driveOk;

    const card = criar(ok ? 'a' : 'div', 'ep-card' + (ok ? '' : ' indisponivel'));
    if (ok) {
      const urlVideo = direto ? ep.URL : 'https://drive.google.com/file/d/' + ep.ID_Google_Drive + '/preview';
      const idUnico = A.pasta + '_EP' + ep.Episodio;
      const titulo = A.nome + ' - EP ' + ep.Episodio;
      card.href = A.player + '?id=' + idUnico + '&url=' + encodeURIComponent(urlVideo) + '&titulo=' + encodeURIComponent(titulo);
    }

    const thumb = criar('div', 'ep-thumb');
    thumb.appendChild(criar('span', 'ph', 'EP ' + ep.Episodio));
    const img = document.createElement('img');
    img.alt = '';
    img.loading = 'lazy';
    img.src = '../pngs/minicap/' + A.thumb + '/ep' + ep.Episodio + '.jpg';
    img.onerror = () => img.remove(); // sem imagem: fica o texto "EP n"
    thumb.appendChild(img);

    card.appendChild(thumb);
    card.appendChild(criar('p', '', 'Episódio ' + ep.Episodio));
    if (!ok) card.appendChild(criar('span', 'ep-tag', 'Em breve'));
    return card;
  }

  fetch(A.urlPlanilha)
    .then(r => r.text())
    .then(csv => {
      const grupos = {};
      parseCSV(csv).forEach(ep => {
        const t = ep.Temporada || 'Temporada 1';
        (grupos[t] = grupos[t] || []).push(ep);
      });

      container.textContent = '';
      Object.keys(grupos).forEach(temp => {
        const linha = criar('div', 'temporada-linha');
        linha.appendChild(criar('div', 'temporada-btn', temp));
        container.appendChild(linha);
        grupos[temp].forEach(ep => container.appendChild(cardEpisodio(ep)));
      });
    })
    .catch(err => {
      console.error(err);
      container.textContent = 'Erro ao carregar a planilha.';
    });
})();
