// --- 1. CORE CLIENT TARGET INTERFACES ---
const overlay = document.getElementById('client-overlay');
const closeBtn = document.getElementById('close-overlay-btn');
const mobileBtn = document.getElementById('mobile-toggle-btn');
const viewport = document.querySelector('.game-viewport');
const modules = document.querySelectorAll('.hud-module');
const searchInput = document.getElementById('mod-search');
const navTabs = document.querySelectorAll('.nav-tab');

// Configuration Drawer Hooks
const drawer = document.getElementById('mod-settings-drawer');
const drawerTitle = document.getElementById('drawer-mod-title');
const closeDrawerBtn = document.getElementById('close-drawer-btn');
const settingScale = document.getElementById('setting-scale');
const settingOpacity = document.getElementById('setting-opacity');
const scaleVal = document.getElementById('scale-val');
const opacityVal = document.getElementById('opacity-val');
const colorDots = document.querySelectorAll('.color-dot');

let activeEditingModId = null;

// --- 2. MOD CARD TO HUD MOUNT INDEX MATRIX ---
const elementMapping = {
  'toggle-autohide': 'sprint-mod',
  'toggle-camera': 'fps-mod',
  'toggle-uhc': 'potion-mod',
  'toggle-animations': 'keystrokes-mod',
  'toggle-armorbar': 'armor-bar-mod',
  'toggle-armorstatus': 'armor-status-mod',
  'toggle-bossbar': 'boss-bar-mod'
};

// --- 3. PERSISTENT STORAGE CACHE MANAGER ---
let clientConfig = { bounds: {}, toggles: {}, styleOverrides: {} };

function saveConfigState() {
  modules.forEach(mod => {
    clientConfig.bounds[mod.id] = { left: mod.style.left, top: mod.style.top };
  });
  Object.keys(elementMapping).forEach(id => {
    const cb = document.getElementById(id);
    if (cb) clientConfig.toggles[id] = cb.checked;
  });
  localStorage.setItem('prism_clean_feather_save', JSON.stringify(clientConfig));
}

function loadConfigState() {
  const cache = localStorage.getItem('prism_clean_feather_save');
  if (!cache) {
    Object.keys(elementMapping).forEach(id => {
      const cb = document.getElementById(id);
      if (cb && cb.checked) {
        const mod = document.getElementById(elementMapping[id]);
        if (mod) mod.style.display = 'block';
      }
    });
    return;
  }
  
  clientConfig = JSON.parse(cache);

  // Apply Placements
  Object.keys(clientConfig.bounds).forEach(id => {
    const mod = document.getElementById(id);
    if (mod && clientConfig.bounds[id].left) {
      mod.style.left = clientConfig.bounds[id].left;
      mod.style.top = clientConfig.bounds[id].top;
      mod.style.right = 'auto'; mod.style.bottom = 'auto';
    }
  });

  // Apply Visibility States
  Object.keys(elementMapping).forEach(id => {
    const cb = document.getElementById(id);
    if (cb && clientConfig.toggles[id] !== undefined) {
      cb.checked = clientConfig.toggles[id];
      const lbl = cb.nextElementSibling;
      if (lbl) lbl.innerText = cb.checked ? "Enabled" : "Disabled";
      
      const mod = document.getElementById(elementMapping[id]);
      if (mod) mod.style.display = cb.checked ? 'block' : 'none';
    }
  });

  // Apply Custom Layout Styles
  Object.keys(clientConfig.styleOverrides).forEach(id => {
    applyStylesToMod(id, clientConfig.styleOverrides[id]);
  });
}

// --- 4. NAVIGATION VIEWPORT INTERRUPT ROUTINES ---
function toggleOverlayMenu() {
  const isNowActive = overlay.classList.toggle('active');
  if (isNowActive) {
    viewport.classList.add('edit-mode');
  } else {
    viewport.classList.remove('edit-mode');
    drawer.classList.remove('open');
    saveConfigState();
  }
}

window.addEventListener('keydown', (e) => { if (e.code === 'ShiftRight') toggleOverlayMenu(); });
mobileBtn.addEventListener('click', toggleOverlayMenu);
closeBtn.addEventListener('click', toggleOverlayMenu);

// Search Inputs Filtering Matrix
searchInput.addEventListener('input', () => {
  const val = searchInput.value.toLowerCase();
  document.querySelectorAll('.feather-mod-card').forEach(card => {
    const txt = card.querySelector('h4').innerText.toLowerCase();
    card.style.display = txt.includes(val) ? 'flex' : 'none';
  });
});

// Category Tab Toggles
navTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    navTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const filter = tab.getAttribute('data-filter');
    document.querySelectorAll('.feather-mod-card').forEach(card => {
      card.style.display = (filter === 'all' || card.getAttribute('data-cat') === filter) ? 'flex' : 'none';
    });
  });
});

// --- 5. COMPONENT TOGGLE BINDINGS ---
Object.keys(elementMapping).forEach(id => {
  const cb = document.getElementById(id);
  if (!cb) return;
  cb.addEventListener('change', () => {
    const mod = document.getElementById(elementMapping[id]);
    if (mod) mod.style.display = cb.checked ? 'block' : 'none';
    const lbl = cb.nextElementSibling;
    if (lbl) lbl.innerText = cb.checked ? "Enabled" : "Disabled";
    saveConfigState();
  });
});

// --- 6. ⚙️ LAYOUT CUSTOMIZER MODAL SYSTEM ---
document.querySelectorAll('.card-gear-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    activeEditingModId = btn.getAttribute('data-mod');
    const name = btn.closest('.feather-mod-card').querySelector('h4').innerText;
    drawerTitle.innerText = name + " Display Config";

    const saved = clientConfig.styleOverrides[activeEditingModId] || { scale: 1, opacity: 65, color: '#ffffff' };
    settingScale.value = saved.scale;
    settingOpacity.value = saved.opacity;
    scaleVal.innerText = saved.scale;
    opacityVal.innerText = saved.opacity;

    colorDots.forEach(d => d.classList.toggle('active', d.getAttribute('data-color') === saved.color));
    drawer.classList.add('open');
    e.stopPropagation();
  });
});

closeDrawerBtn.addEventListener('click', () => drawer.classList.remove('open'));

function applyStylesToMod(id, styleObj) {
  const el = document.getElementById(id);
  if (!el || el.classList.contains('text-shadow-raw')) return;
  el.style.transform = `scale(${styleObj.scale})`;
  el.style.background = `rgba(20, 21, 26, ${styleObj.opacity / 100})`;
  el.style.color = styleObj.color;
}

function updateStylesFromDrawer() {
  if (!activeEditingModId) return;
  const styleObj = {
    scale: parseFloat(settingScale.value),
    opacity: parseInt(settingOpacity.value),
    color: document.querySelector('.color-dot.active').getAttribute('data-color')
  };
  scaleVal.innerText = styleObj.scale;
  opacityVal.innerText = styleObj.opacity;

  clientConfig.styleOverrides[activeEditingModId] = styleObj;
  applyStylesToMod(activeEditingModId, styleObj);
  saveConfigState();
}

settingScale.addEventListener('input', updateStylesFromDrawer);
settingOpacity.addEventListener('input', updateStylesFromDrawer);
colorDots.forEach(d => d.addEventListener('click', () => {
  colorDots.forEach(dot => dot.classList.remove('active'));
  d.classList.add('active');
  updateStylesFromDrawer();
}));

// --- 7. HARDWARE DRAGGABLE MULTI-TOUCH POINTER GENERATOR ---
modules.forEach(mod => {
  mod.addEventListener('touchstart', (e) => {
    if (!viewport.classList.contains('edit-mode')) return;
    let touch = e.touches[0];
    let offX = touch.clientX - mod.getBoundingClientRect().left;
    let offY = touch.clientY - mod.getBoundingClientRect().top;

    function move(ev) {
      mod.style.left = (ev.touches[0].clientX - offX) + 'px';
      mod.style.top = (ev.touches[0].clientY - offY) + 'px';
      mod.style.right = 'auto'; mod.style.bottom = 'auto';
    }
    function end() {
      document.removeEventListener('touchmove', move);
      saveConfigState();
    }
    document.addEventListener('touchmove', move, { passive: false });
    mod.addEventListener('touchend', end, { once: true });
  });
});

// Micro-Jitter Simulation Loop for True-to-life Realism
setInterval(() => {
  const fps = document.querySelector('.corner-fps');
  if (fps) fps.innerText = (41 + (Math.floor(Math.random() * 3) - 1)) + " FPS";
}, 450);

// Keyboard input hooks mirroring
window.addEventListener('keydown', (e) => { const k = document.querySelector(`.key[data-key="${e.key.toLowerCase()}"]`); if (k) k.classList.add('pressed'); });
window.addEventListener('keyup', (e) => { const k = document.querySelector(`.key[data-key="${e.key.toLowerCase()}"]`); if (k) k.classList.remove('pressed'); });

// --- 8. SYSTEM BOOTSTRAP INITIALIZATION ---
document.addEventListener('DOMContentLoaded', loadConfigState);
loadConfigState();
