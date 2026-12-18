(() => {
  'use strict';
  const root = document.getElementById('inspector');
  if (!root) return;
  const table = root.querySelector('#hdrs');
  const oldButton = root.querySelector('#refresh');
  if (!table || !oldButton) return;

  const controls = document.createElement('div');
  controls.className = 'inspector-controls';
  controls.innerHTML = '<label for="resource-choice">Risorsa da analizzare</label><select id="resource-choice"><option value="page">Pagina HTML corrente</option><option value="css">Foglio CSS (style.css)</option><option value="surf1">Foto Surf 1</option><option value="surf2">Foto Surf 2</option><option value="climb1">Foto Climb 1</option><option value="climb2">Foto Climb 2</option></select><label class="checkline"><input id="network-only" type="checkbox"> Richiedi dalla rete (evita il riuso della cache HTTP di Chrome)</label><p class="muted" id="cache-caveat">Modalità normale: Chrome potrebbe riutilizzare una risposta locale. Per una prova più controllata, seleziona “Richiedi dalla rete”; può però influenzare le direttive inviate alla CDN.</p><p class="inspector-status" id="inspector-status" role="status" aria-live="polite"></p>';
  table.parentNode.insertBefore(controls, table);
  const selector = controls.querySelector('#resource-choice');
  const networkOnly = controls.querySelector('#network-only');
  const status = controls.querySelector('#inspector-status');
  const base = new URL('./', window.location.href);
  const targets = {
    css: 'style.css', surf1: 'images/surf-1.jpg', surf2: 'images/surf-2.jpg',
    climb1: 'images/climb-1.jpg', climb2: 'images/climb-2.jpg'
  };
  let running = false;
  function addRow(label, value, cls = '') {
    const row = document.createElement('tr');
    const key = document.createElement('td'); key.textContent = label;
    const val = document.createElement('td'); val.textContent = value || 'Non presente';
    if (cls) val.className = cls;
    row.append(key, val); table.appendChild(row);
  }
  async function inspect() {
    if (running) return;
    running = true;
    oldButton.disabled = true;
    table.replaceChildren();
    status.textContent = 'Richiesta in corso…';
    const selected = selector.value;
    const url = selected === 'page' ? new URL(window.location.pathname, window.location.origin) : new URL(targets[selected], base);
    try {
      const response = await fetch(url, { method: 'GET', cache: networkOnly.checked ? 'no-store' : 'default', credentials: 'same-origin' });
      addRow('Risorsa', url.pathname);
      addRow('HTTP status', String(response.status) + ' ' + response.statusText);
      const names = ['x-cache', 'x-cache-hits', 'age', 'x-served-by', 'cache-control', 'surrogate-control', 'content-type', 'date', 'via'];
      for (const name of names) {
        const value = response.headers.get(name);
        addRow(name, value, name === 'x-cache' ? (value && value.includes('HIT') ? 'hit' : 'miss') : '');
      }
      if (!response.ok) status.textContent = 'Risposta HTTP ' + response.status + ': controlla il percorso della risorsa.';
      else if (networkOnly.checked) status.textContent = 'Richiesta effettuata evitando il riuso della cache HTTP locale. Controlla X-Cache; la modalità può influenzare la cache CDN.';
      else status.textContent = 'Header letti. In modalità normale il browser potrebbe aver riutilizzato una risposta locale: X-Cache non prova da solo una nuova richiesta alla CDN.';
      // Consume body to finish transfer; images are not inserted into the DOM.
      await response.arrayBuffer();
    } catch (err) {
      addRow('Errore', err instanceof Error ? err.message : 'Richiesta non riuscita');
      status.textContent = 'Impossibile leggere la risposta. Verifica connessione e percorso.';
    } finally {
      running = false;
      oldButton.disabled = false;
    }
  }
  oldButton.textContent = 'Analizza risorsa';
  oldButton.addEventListener('click', inspect);
  selector.addEventListener('change', inspect);
  inspect();
})();

