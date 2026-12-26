/* PO95 · Optional Snake scores. Opening the table only reads. */
(() => {
  'use strict';
  const host = document.getElementById('snake');
  if (!host) return;
  const max = (20 * 16 - 5) * 10;
  const validScore = n => Number.isInteger(n) && n > 0 && n <= max && n % 10 === 0;
  const validNick = /^[A-Za-zÀ-ÖØ-öø-ÿ0-9 _-]{0,16}$/;
  const copy = {
    record: ['Recorde', 'Best', 'Record', 'Récord'],
    title: ['Cobrinha · Classificação', 'Snake · Leaderboard', 'Serpent · Classement', 'Serpiente · Clasificación'],
    close: ['Fechar', 'Close', 'Fermer', 'Cerrar'],
    best: ['Recorde neste dispositivo', 'Best on this device', 'Record sur cet appareil', 'Récord en este dispositivo'],
    ranking: ['Top 10 do servidor', 'Server top 10', 'Top 10 du serveur', 'Top 10 del servidor'],
    goal: ['Próxima meta', 'Next target', 'Prochain objectif', 'Próximo objetivo'],
    maximum: ['Pontuação máxima!', 'Maximum score!', 'Score maximal !', '¡Puntuación máxima!'],
    tie: ['Para igualar o 1.º lugar', 'To match first place', 'Pour égaler la première place', 'Para igualar el primer puesto'],
    guest: ['Anónimo', 'Anonymous', 'Anonyme', 'Anónimo'],
    empty: ['Ainda não há recordes partilhados.', 'No scores shared yet.', 'Aucun record partagé pour le moment.', 'Aún no se han compartido récords.'],
    first: ['Apanha uma maçã para poderes partilhar o teu recorde.', 'Eat an apple to share your first score.', 'Mange une pomme pour pouvoir partager ton record.', 'Come una manzana para poder compartir tu récord.'],
    nick: ['Alcunha (opcional)', 'Nickname (optional)', 'Pseudo (facultatif)', 'Apodo (opcional)'],
    privacy: [
      'Usa uma alcunha sem dados pessoais. Só ao partilhar envias o recorde, a alcunha e um identificador anónimo deste navegador. O recorde e a alcunha podem aparecer na tabela.',
      'Avoid personal details. Only sharing sends your score, nickname and an anonymous browser ID. Your score and nickname may appear on the board.',
      'Évite les données personnelles. Seul le partage envoie ton record, ton pseudo et un identifiant anonyme de ce navigateur. Ton record et ton pseudo peuvent apparaître au classement.',
      'Evita datos personales. Solo al compartir envías el récord, el apodo y un identificador anónimo de este navegador. El récord y el apodo pueden aparecer en la tabla.'
    ],
    share: ['Partilhar recorde', 'Share best score', 'Partager le record', 'Compartir récord'],
    retry: ['Atualizar', 'Refresh', 'Actualiser', 'Actualizar'],
    reading: ['A consultar a tabela…', 'Loading scores…', 'Chargement du classement…', 'Cargando la tabla…'],
    sending: ['A partilhar…', 'Sharing…', 'Partage en cours…', 'Compartiendo…'],
    sent: ['Recorde recebido pelo servidor.', 'Score received by the server.', 'Record reçu par le serveur.', 'Récord recibido por el servidor.'],
    invalid: ['Até 16 letras, números, espaços, _ ou -.', 'Use up to 16 letters, numbers, spaces, _ or -.', '16 lettres, chiffres, espaces, _ ou - au maximum.', 'Hasta 16 letras, números, espacios, _ o -.'],
    storage: ['É preciso permitir o armazenamento local para partilhar.', 'Allow local storage to share a score.', 'Autorise le stockage local pour partager un record.', 'Permite el almacenamiento local para compartir.'],
    unavailable: ['Servidor indisponível. O recorde local mantém-se.', 'Server unavailable. Your local best is unchanged.', 'Serveur indisponible. Ton record local est conservé.', 'Servidor no disponible. Tu récord local se conserva.'],
    400: ['Dados inválidos. Verifica a alcunha e a pontuação.', 'Invalid details. Check the nickname and score.', 'Données invalides. Vérifie le pseudo et le score.', 'Datos no válidos. Revisa el apodo y la puntuación.'],
    403: ['Acesso à classificação recusado.', 'Access to the leaderboard was denied.', 'Accès au classement refusé.', 'Acceso a la clasificación denegado.'],
    429: ['Demasiados pedidos. Tenta mais tarde.', 'Too many requests. Try again later.', 'Trop de demandes. Réessaie plus tard.', 'Demasiadas solicitudes. Inténtalo más tarde.']
  };
  const t = key => copy[key][['pt','en','fr','es'].indexOf(document.documentElement.lang.slice(0,2))] || copy[key][0];

  function localBest() {
    // The meter also works when storage is disabled or full.
    const shown = Number(host.querySelector('.cl-right')?.textContent);
    let saved;
    try { saved = JSON.parse(localStorage.getItem('po95v7:snake.best')); } catch {}
    return Math.max(validScore(saved) ? saved : 0, validScore(shown) ? shown : 0);
  }

  function playerId() {
    const key = 'po95v7:snake.player';
    let id = localStorage.getItem(key);
    if (!/^[0-9a-f]{32}$/.test(id)) {
      id = Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join('');
      localStorage.setItem(key, id);
    }
    return id;
  }

  let opened;
  function show(button) {
    if (opened || !HTMLDialogElement.prototype.showModal) return;
    if (button.closest('.po-classic').dataset.state === 'running') host.querySelector('.cl-toggle').click();
    const box = document.createElement('dialog');
    box.id = 'snake-scores';
    box.className = 'raised';
    box.setAttribute('aria-labelledby', 'scores-heading');
    box.innerHTML =
      '<header><h2 id="scores-heading" data-copy="title"></h2><button type="button" class="raised sc-close" autofocus>×</button></header>'+
      '<div class="sc-content">'+
        '<div class="sc-stats inset"><div><span data-copy="best"></span><b class="sc-best"></b></div><div><span class="sc-goal"></span><b class="sc-target"></b></div></div>'+
        '<div class="sc-head"><h3 id="scores-top" data-copy="ranking"></h3><button type="button" class="raised sc-retry" data-copy="retry"></button></div>'+
        '<ol class="sc-list inset" aria-labelledby="scores-top" tabindex="0" hidden></ol>'+
        '<p class="sc-status" role="status" aria-live="polite"></p>'+
        '<p class="sc-first" data-copy="first"></p>'+
        '<div class="sc-send"><label for="sc-nick" data-copy="nick"></label>'+
        '<div class="sc-row"><input id="sc-nick" type="text" maxlength="16" spellcheck="false" autocapitalize="off" autocomplete="off" aria-describedby="sc-privacy">'+
        '<button type="button" class="raised sc-share" data-copy="share"></button></div>'+
        '<p id="sc-privacy" data-copy="privacy"></p></div>'+
      '</div>';
    const q = sel => box.querySelector(sel);
    const list = q('ol'), input = q('input'), share = q('.sc-share'), refresh = q('.sc-retry');
    const best = localBest();
    let scores = null, status = 'reading', busy = false, request;

    function display() {
      for (const el of box.querySelectorAll('[data-copy]')) el.textContent = t(el.dataset.copy);
      q('.sc-close').setAttribute('aria-label', t('close'));
      q('.sc-best').textContent = best;
      const leader = scores?.[0]?.score || 0;
      q('.sc-goal').textContent = t(best === max ? 'maximum' : leader === max ? 'tie' : 'goal');
      q('.sc-target').textContent = Math.min(max, Math.max(best, leader) + 10);
      list.hidden = !scores?.length;
      list.replaceChildren();
      for (const [i, row] of (scores || []).entries()) {
        const li = document.createElement('li');
        for (const value of [i + 1, row.nick || t('guest'), row.score]) {
          const cell = document.createElement('span');
          cell.textContent = value;
          li.append(cell);
        }
        list.append(li);
      }
      q('.sc-status').textContent = status ? t(status) : '';
      q('.sc-first').hidden = !!best;
      q('.sc-send').hidden = !best;
      input.placeholder = t('guest');
      input.readOnly = busy;
      refresh.disabled = busy;
      share.disabled = busy || !best || status === 'sent';
    }

    async function sync(payload) {
      if (busy) return;
      busy = true;
      status = payload ? 'sending' : 'reading';
      if (!payload) scores = null;
      display();
      request = new AbortController();
      const timeout = setTimeout(() => request.abort(), 9000);
      try {
        const options = {signal:request.signal, cache:'no-store', credentials:'same-origin', mode:'same-origin', redirect:'error'};
        if (payload) Object.assign(options, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload)});
        const res = await fetch('/api/snake', options);
        if (res.status !== 200) {
          status = [400,403,429].includes(res.status) ? res.status : 'unavailable';
          return;
        }
        if (!res.headers.get('Content-Type')?.toLowerCase().includes('application/json')) throw Error();
        const data = await res.json();
        if (!Array.isArray(data?.scores) || data.scores.length > 10 || !data.scores.every(row =>
          validScore(row?.score) && typeof row.nick === 'string' && validNick.test(row.nick))) throw Error();
        scores = data.scores.sort((a,b) => b.score - a.score);
        status = payload ? 'sent' : scores.length ? '' : 'empty';
      } catch {
        status = 'unavailable';
      } finally {
        clearTimeout(timeout);
        busy = false;
        if (box.open) display();
      }
    }

    share.onclick = () => {
      if (busy || !best) return;
      const nick = input.value.normalize('NFC').trim();
      if (!validNick.test(nick)) {
        status = 'invalid';
        display();
        input.focus();
        return;
      }
      let player;
      try { player = playerId(); }
      catch { status = 'storage'; display(); return; }
      sync({player, nick, score:best});
    };
    refresh.onclick = () => sync();
    q('.sc-close').onclick = () => box.close();
    box.addEventListener('keydown', e => e.stopPropagation());
    box.addEventListener('close', () => {
      request?.abort();
      window.removeEventListener('po-language', display);
      box.remove();
      opened = null;
      if (button.isConnected && !host.hidden) button.focus({preventScroll:true});
    });
    document.body.append(box);
    opened = box;
    box.showModal();
    window.addEventListener('po-language', display);
    sync();
  }

  // Retain the game's .cl-right element so its existing score updates keep working.
  function attach() {
    if (host.hidden || !host.querySelector('.po-classic')) {
      if (opened?.open) opened.close();
      return;
    }
    const meter = host.querySelector('.cl-i-trophy')?.closest('.cl-meter');
    if (!meter || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
    let button = meter;
    if (meter.tagName !== 'BUTTON') {
      button = document.createElement('button');
      button.type = 'button';
      button.className = meter.className + ' sc-button';
      button.setAttribute('aria-haspopup','dialog');
      button.append(...meter.childNodes);
      meter.replaceWith(button);
      button.onclick = () => show(button);
    }
    button.title = t('title');
    button.setAttribute('aria-label', t('title') + ' · ' + t('best'));
    button.querySelector('span span').textContent = t('record');
    button.querySelector('.cl-right').id = 'sc-local-best';
    button.setAttribute('aria-describedby', 'sc-local-best');
  }
  new MutationObserver(attach).observe(host, {childList:true, attributes:true, attributeFilter:['hidden']});
  window.addEventListener('po-language', attach);
  attach();
})();
