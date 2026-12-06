/* KOMPO → KAMPEON : publication explicite de la composition active.
   Chargé seulement lorsqu'un match KAMPEON a ouvert KOMPO. */
(() => {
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
