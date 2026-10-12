// ESPN Fantasy: show the hidden "Upload from your device" logo option.
// Run on your ESPN Fantasy Team Settings page (as a bookmarklet, or pasted into the browser console).
(async () => {
  const LABEL = 'Select from Fantasy Logo Packs';
  const findOption = () => [...document.querySelectorAll('*')]
    .find(n => n.childElementCount === 0 && n.textContent.trim() === LABEL);

  if (!/fantasy\.espn\.com\/.*team\/settings/.test(location.href)) {
    alert('Open your ESPN Fantasy Team Settings page first, then run this again.');
    return;
  }

  // Open the Change Team Logo window if it isn't already open.
  let option = findOption();
  if (!option) {
    const btn = [...document.querySelectorAll('button')]
      .find(b => b.textContent.trim().toUpperCase() === 'CHANGE TEAM LOGO');
    if (btn) btn.click();
    for (let i = 0; i < 20 && !option; i++) {
      await new Promise(r => setTimeout(r, 250));
      option = findOption();
    }
  }
  if (!option) { alert('Could not find the Change Team Logo window.'); return; }

  // Walk up React's component tree to the logo window and add the upload option back.
  const key = Object.keys(option).find(k => k.startsWith('__reactInternalInstance') || k.startsWith('__reactFiber'));
  let fiber = option[key], modal = null;
  for (let d = 0; fiber && d < 60; d++, fiber = fiber.return) {
    const s = fiber.stateNode;
    if (s && s.store && s.store.optionsList && s.handleChooseFile) { modal = s; break; }
  }
  if (!modal) { alert('ESPN may have changed their page; this script no longer works.'); return; }

  const list = modal.store.optionsList;
  if (!list.some(o => o.id === 1)) {
    modal.store.optionsList = [list[0], { id: 1, name: 'Upload from your device' }, ...list.slice(1)];
  }
})();
