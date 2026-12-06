/* KOMPO → KAMPEON : publication explicite de la composition active.
   Chargé seulement lorsqu'un match KAMPEON a ouvert KOMPO. */
(() => {\n  // Réparation de secours : une ancienne page publiée a laissé son script de
  // composition dans le DOM comme texte. On conserve les compositions locales
  // et on reconstitue une interface utilisable, sans effacer aucune donnée.
  function recoverBrokenApp() {
    const raw = document.body?.innerText || '';
    if (document.querySelector('.slot') || !raw.includes('const players=')) return;
    const players = [];
    const seen = new Set();
    const matcher = /"name":"([^"]+)","file":"(data:[^"]+)"/g;
    let match;
    while ((match = matcher.exec(raw))) {
      if (!seen.has(match[1])) { seen.add(match[1]); players.push({ name:match[1], file:match[2] }); }
    }
    const positions = [['GB','1'],['DG','2'],['DD','3'],['MG','4'],['MCG','5'],['MCD','6'],['MD','7'],['AC','8'],['R1','9'],['R2','10'],['R3','11'],['R4','12'],['V1','13'],['V2','14'],['V3','15'],['V4','16']];
    let assignments = {};
    try { assignments = JSON.parse(localStorage.getItem('kompo-2-duo') || '{}'); } catch (_) {}
    positions.forEach(([key]) => { assignments['team1-'+key] ??= ''; });
    const persist = () => localStorage.setItem('kompo-2-duo', JSON.stringify(assignments));
    document.title = 'KOMPO — Composition U13';
    document.body.innerHTML = '<main class="kompo-recovery"><header><div><strong>KOMPO</strong><span>ÉLAN BOUCALAIS · COMPOSITION U13</span></div><button id="kompoReset" type="button">Réinitialiser</button></header><section><div class="pitch" id="kompoPitch"></div><aside><h2>Effectif</h2><div id="kompoRoster"></div></aside></section></main>';
    const style = document.createElement('style');
    style.textContent = 'body{margin:0;background:radial-gradient(circle at 50% 0,#173f70,#061126 62%,#02050c);color:#fff;font-family:Arial,sans-serif}.kompo-recovery{max-width:1280px;margin:auto;padding:18px}.kompo-recovery header{display:flex;justify-content:space-between;align-items:center;padding:0 0 16px}.kompo-recovery strong{display:block;font:italic 900 clamp(32px,7vw,60px) Arial Black;color:#ffd86a;text-shadow:0 3px #6a3b00}.kompo-recovery header span{display:block;font-weight:800;letter-spacing:.08em;color:#c9e9ff}.kompo-recovery button,.kompo-recovery select{border:1px solid #9fcbe7;border-radius:9px;background:#0d2948;color:#fff;padding:8px;font-weight:700}.kompo-recovery section{display:grid;grid-template-columns:1fr 290px;gap:18px}.pitch{min-height:720px;position:relative;background:linear-gradient(#19773d,#0c4f2b);border:4px solid #c7e8f6;border-radius:18px;box-shadow:0 0 28px #39bfff55}.pitch:before{content:"";position:absolute;inset:5%;border:2px solid #e9fbff;pointer-events:none}.slot{position:absolute;transform:translate(-50%,-50%);width:125px;text-align:center}.slot img{width:76px;height:92px;object-fit:contain;display:block;margin:auto;filter:drop-shadow(0 3px 4px #0008)}.slot b{display:block;color:#ffe99a;text-shadow:0 2px #5d3500;font-size:13px;min-height:17px}.slot small{display:block;background:#071426;border:1px solid #9fcbe7;border-radius:50%;width:26px;height:26px;line-height:24px;margin:3px auto}.slot select{width:125px;font-size:12px;padding:5px}.kompo-recovery aside{background:#0b2340dd;border:1px solid #9fcbe7;border-radius:16px;padding:14px}.kompo-recovery h2{margin:0 0 12px;color:#ffe99a}.roster{padding:7px 0;border-bottom:1px solid #ffffff22;font-weight:700}@media(max-width:800px){.kompo-recovery{padding:12px}.kompo-recovery section{grid-template-columns:1fr}.pitch{min-height:600px}.slot{width:82px}.slot select{width:88px;font-size:10px}.slot img{width:55px;height:67px}.kompo-recovery aside{display:none}}';
    document.head.append(style);
    const coords = [[50,88],[25,76],[75,76],[20,61],[40,62],[60,62],[80,61],[50,47],[20,32],[40,32],[60,32],[80,32],[18,15],[39,15],[61,15],[82,15]];
    const pitch = document.getElementById('kompoPitch'), roster = document.getElementById('kompoRoster');
    function render() {
      pitch.innerHTML = '';
      roster.innerHTML = players.map(p => '<div class="roster">'+p.name+'</div>').join('');
      positions.forEach(([pos,number], index) => {
        const slot = document.createElement('div'); slot.className = 'slot'; slot.dataset.slot = 'team1-'+pos; slot.style.left = coords[index][0]+'%'; slot.style.top = coords[index][1]+'%';
        const player = players.find(p => p.name === assignments['team1-'+pos]);
        const choices = '<option value="">— Libre —</option>' + players.map(p => '<option value="'+p.name.replace(/"/g,'&quot;')+'" '+(player?.name===p.name?'selected':'')+'>'+p.name+'</option>').join('');
        slot.innerHTML = (player?'<img alt="" src="'+player.file+'">':'')+'<b>'+ (player?.name || '—') +'</b><small>'+number+'</small><select>'+choices+'</select>';
        slot.querySelector('select').onchange = event => { assignments['team1-'+pos] = event.target.value; persist(); render(); };
        pitch.append(slot);
      });
    }
    document.getElementById('kompoReset').onclick = () => { if (confirm('Réinitialiser la composition affichée ?')) { positions.forEach(([pos]) => assignments['team1-'+pos]=''); persist(); render(); } };
    render();
  }
  recoverBrokenApp();

  const query = new URLSearchParams(location.search);
  const matchKey = query.get('kp_match');
  const publishToken = query.get('kp_token');
  const returnTo = query.get('kp_return');
  const label = query.get('kp_label') || 'Match KAMPEON';
  if (!matchKey || !publishToken) return;
  const API = 'https://woisfzwaedtowfgehqqf.supabase.co/functions/v1/kampeon-kompo';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);

  const root = document.createElement('aside');
  root.id = 'kompoKampeonBridge';
  root.innerHTML = '<div><b>Match KAMPEON</b><span>'+esc(label)+'</span></div><button type="button" id="kompoPublish">Valider et transmettre</button><button type="button" id="kompoBack" hidden>Retour à KAMPEON</button><p id="kompoBridgeStatus">La composition Équipe 1 sera transmise avec les portraits officiels.</p>';
  document.body.append(root);
  const style = document.createElement('style');
  style.textContent = '#kompoKampeonBridge{position:fixed;z-index:99;right:16px;bottom:16px;max-width:min(420px,calc(100vw - 32px));display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 14px;border-radius:16px;background:#062c55;color:#fff;box-shadow:0 12px 35px #0008;font:600 13px Inter,Arial,sans-serif}#kompoKampeonBridge>div{display:grid;gap:2px;min-width:150px;flex:1}#kompoKampeonBridge span{font-size:11px;opacity:.78}#kompoKampeonBridge button{border:0;border-radius:9px;background:#33b57b;color:#062c55;padding:9px 11px;font-weight:900;cursor:pointer}#kompoKampeonBridge #kompoBack{background:#fff;color:#062c55}#kompoKampeonBridge p{width:100%;margin:0;font-size:11px;opacity:.8}@media(max-width:650px){#kompoKampeonBridge{left:8px;right:8px;bottom:8px}}';
  document.head.append(style);
  const status = root.querySelector('#kompoBridgeStatus');
  function selectedPlayers() {
    // La composition est la donnée pérenne de KOMPO. Ne pas dépendre des
    // variables JS de l'interface : elles peuvent être encapsulées suivant la
    // version de l'application.
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem('kompo-2-duo') || '{}'); } catch (_) {}
    const shirts = { GB:1, DG:2, DD:3, MG:4, MCG:5, MCD:6, MD:7, AC:8, R1:9, R2:10, R3:11, R4:12, V1:13, V2:14, V3:15, V4:16 };
    const result = [];
    Object.entries(saved).forEach(([slot, name]) => {
      if (!slot.startsWith('team1-') || !name) return;
      const position = slot.replace('team1-', '');
      // Le portrait affiché par KOMPO est le portrait officiel de la
      // composition. Il est conservé dans le snapshot du match KAMPEON.
      const portrait = document.querySelector('[data-slot="'+CSS.escape(slot)+'"] img');
      result.push({ source_name:String(name), photo_off:portrait?.src || '', shirt_number:shirts[position] || null, position_code:position, starting:true });
    });
    return result.sort((a, b) => (a.shirt_number || 99) - (b.shirt_number || 99));
  }
  root.querySelector('#kompoPublish').onclick = async () => {
    const selected = selectedPlayers();
    if (!selected.length) { status.textContent = 'Place au moins un joueur dans Équipe 1 avant de transmettre.'; return; }
    const button = root.querySelector('#kompoPublish'); button.disabled = true; status.textContent = 'Transmission de la composition…';
    try {
      const response = await fetch(API, { method:'POST', headers:{ 'content-type':'application/json', 'x-kompo-publish-token':publishToken }, body:JSON.stringify({ action:'publish', match_key:matchKey, players:selected }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'transmission impossible');
      status.textContent = data.players+' joueur(s) transmis à KAMPEON.';
      button.hidden = true;
      const back = root.querySelector('#kompoBack'); back.hidden = false;
      back.onclick = () => { if (returnTo && /^https:\/\//.test(returnTo)) location.assign(returnTo); };
    } catch (error) {
      status.textContent = error.message || 'transmission impossible'; button.disabled = false;
    }
  };
})();
