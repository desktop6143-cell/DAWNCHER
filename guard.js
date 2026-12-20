// Use em cada página protegida (ex.: base/p1.html), no <head>, antes de tudo:
//   <script src="../guard.js"></script>
// Botão de sair em qualquer página:  <button onclick="DAWN.sair()">Sair</button>
(function () {
  const API_URL = 'https://script.google.com/macros/s/AKfycbyYaGf2kVZ6W5bovdl0KLFm8MKvEhND-5_LSVJled78RlljK04YUPXkEcsWjxSB9dc1/exec';
  const loginUrl = new URL('../index.html', location.href).href;
  const raiz = document.documentElement;
  const token = sessionStorage.getItem('token');

  const chamar = (corpo) => fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(corpo)
  }).then(r => r.json());

  const limpar = () => { sessionStorage.clear(); location.replace(loginUrl); };

  // As páginas usam DAWN.chamar({action:..., token: DAWN.token}) para falar com o servidor.
  window.DAWN = {
    API_URL, token, chamar,
    sair: () => { chamar({ action: 'sair', token }).catch(() => {}).finally(limpar); }
  };

  raiz.style.visibility = 'hidden'; // esconde a página até o servidor confirmar
  if (!token) return limpar();
  chamar({ action: 'validar', token })
    .then(r => (r.status === 'success' ? (raiz.style.visibility = 'visible') : limpar()))
    .catch(limpar);
})();
