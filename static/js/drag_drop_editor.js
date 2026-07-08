/* ═══════════════════════════════════════════════════════
   DRAG & DROP EMAIL EDITOR — drag_drop_editor.js
   ═══════════════════════════════════════════════════════ */

/* ── STATE ── */
let blockCount    = 0;
let selectedBlock = null;
let dragSrcType   = null;
let dragSrcBlock  = null;
let undoStack     = [];
let redoStack     = [];

const COLORS = ['#18b876','#1a56db','#f59e0b','#ef4444','#8b5cf6','#ec4899','#0ea5e9','#0f172a','#ffffff'];

const BLOCK_ICONS = {
  nav:'bars', hero:'image', header:'heading',
  text:'align-left', button:'hand-pointer', image:'photo-video',
  'image-text':'th-large', columns:'columns',
  'three-col':'table-columns', stats:'chart-bar',
  social:'share-alt', divider:'grip-lines',
  spacer:'arrows-alt-v', footer:'shoe-prints'
};

const LABELS = {
  nav:'Navigation', hero:'Hero Banner', header:'Header',
  text:'Text', button:'Button', image:'Image',
  'image-text':'Image + Text', columns:'2 Columns',
  'three-col':'3 Columns', stats:'Stats', social:'Social Icons',
  divider:'Divider', spacer:'Spacer', footer:'Footer'
};

/* ══════════════════════════════════════════════════════
   BLOCK HTML TEMPLATES
══════════════════════════════════════════════════════ */
const T = {
  nav: () => `<div class="eb-nav">
    <div class="nav-logo" contenteditable="true"><i class="fas fa-gem"></i> Company</div>
    <div class="nav-links">
      <a href="#" contenteditable="true">About</a>
      <a href="#" contenteditable="true">New!</a>
      <a href="#" contenteditable="true">Shop</a>
    </div>
  </div>`,

  hero: () => `<div class="eb-hero">
    <h1 contenteditable="true">Your Campaign Headline Goes Here</h1>
    <p contenteditable="true">A compelling subheadline that draws readers in and makes them want to keep reading.</p>
    <a href="#" contenteditable="true">Shop now</a>
  </div>`,

  header: () => `<div class="eb-header">
    <div class="hd-logo" contenteditable="true">YOUR BRAND</div>
    <h1 contenteditable="true">Welcome to Our Newsletter</h1>
    <p contenteditable="true">The latest updates, stories and insights delivered straight to your inbox.</p>
  </div>`,

  text: () => `<div class="eb-text">
    <p contenteditable="true">Click here to start writing. This is your email body — use it to tell your story, share updates, or describe your product.</p>
  </div>`,

  button: () => `<div class="eb-button"><a href="#" contenteditable="true">Get Started Now</a></div>`,

  image: () => {
    const id = 'img-' + Date.now();
    return `<div class="eb-image">
      <div class="img-upload-zone" onclick="document.getElementById('${id}').click()">
        <i class="fas fa-image"></i>
      </div>
      <img id="${id}-preview" src="" alt="Email image" style="width:100%;display:none"/>
      <input type="file" id="${id}" accept="image/*" style="display:none"
        onchange="handleImageUpload('${id}')">
    </div>`;
  },

  'image-text': () => `<div class="eb-image-text">
    <div class="it-img"><img src="https://placehold.co/276x200/e8f9f2/18b876?text=Image" alt=""/></div>
    <div class="it-body">
      <h3 contenteditable="true">Feature Headline</h3>
      <p contenteditable="true">Describe your product, update, or story here. Keep it short, punchy, and focused on one idea.</p>
    </div>
  </div>`,

  columns: () => `<div class="eb-columns">
    <div class="eb-col">
      <div class="col-icon"><i class="fas fa-star"></i></div>
      <h4 contenteditable="true">First Column</h4>
      <p contenteditable="true">Add your content for this column. Great for features or benefits.</p>
    </div>
    <div class="eb-col">
      <div class="col-icon"><i class="fas fa-bolt"></i></div>
      <h4 contenteditable="true">Second Column</h4>
      <p contenteditable="true">Add content here. Keep it short and scannable for your readers.</p>
    </div>
  </div>`,

  'three-col': () => `<div class="eb-three-col eb-columns">
    <div class="eb-col">
      <div class="col-icon"><i class="fas fa-star"></i></div>
      <h4 contenteditable="true">Column One</h4>
      <p contenteditable="true">Short description here.</p>
    </div>
    <div class="eb-col">
      <div class="col-icon"><i class="fas fa-heart"></i></div>
      <h4 contenteditable="true">Column Two</h4>
      <p contenteditable="true">Short description here.</p>
    </div>
    <div class="eb-col">
      <div class="col-icon"><i class="fas fa-bolt"></i></div>
      <h4 contenteditable="true">Column Three</h4>
      <p contenteditable="true">Short description here.</p>
    </div>
  </div>`,

  stats: () => `<div class="eb-stats">
    <div class="eb-stat">
      <span class="stat-num" contenteditable="true">10K+</span>
      <span class="stat-lbl" contenteditable="true">Subscribers</span>
    </div>
    <div class="eb-stat">
      <span class="stat-num" contenteditable="true">98%</span>
      <span class="stat-lbl" contenteditable="true">Open Rate</span>
    </div>
    <div class="eb-stat">
      <span class="stat-num" contenteditable="true">5★</span>
      <span class="stat-lbl" contenteditable="true">Rating</span>
    </div>
  </div>`,

  social: () => `<div class="eb-social">
    <p contenteditable="true">Follow us on social media</p>
    <div class="social-links">
      <a href="#" class="soc-btn soc-fb"><i class="fab fa-facebook-f"></i></a>
      <a href="#" class="soc-btn soc-tw"><i class="fab fa-x-twitter"></i></a>
      <a href="#" class="soc-btn soc-ig"><i class="fab fa-instagram"></i></a>
    </div>
  </div>`,

  divider: () => `<div class="eb-divider"><hr></div>`,

  spacer: () => `<div class="eb-spacer" style="height:40px"></div>`,

  footer: () => `<div class="eb-footer">
    <div class="footer-brand" contenteditable="true">Your Brand Name</div>
    <div class="footer-addr" contenteditable="true">17 Aluu Street, Port Harcourt, Nigeria</div>
    <div class="footer-social">
      <a href="#"><i class="fab fa-facebook-f"></i></a>
      <a href="#"><i class="fab fa-x-twitter"></i></a>
      <a href="#"><i class="fab fa-instagram"></i></a>
    </div>
    <div class="footer-links">
      <a href="#">Unsubscribe</a>
      <a href="#">Privacy Policy</a>
      <a href="#">Contact Us</a>
    </div>
  </div>`,
};

/* ══════════════════════════════════════════════════════
   CREATE BLOCK
══════════════════════════════════════════════════════ */
function createBlock(type) {
  const id = 'blk' + (++blockCount);
  const w = document.createElement('div');
  w.className = 'email-block';
  w.dataset.blockId = id;
  w.dataset.blockType = type;
  w.draggable = true;

  w.innerHTML = `
    <div class="block-hover-bar">
      <span class="drag-handle" title="Drag to reorder">
        <i class="fas fa-grip-vertical"></i>
      </span>
      <span class="bar-sep"></span>
      <button class="bar-btn" title="Move up" onclick="moveBlock('${id}',-1)">
        <i class="fas fa-chevron-up"></i>
      </button>
      <button class="bar-btn" title="Move down" onclick="moveBlock('${id}',1)">
        <i class="fas fa-chevron-down"></i>
      </button>
      <span class="bar-sep"></span>
      <button class="bar-btn" title="Edit properties" onclick="editBlock('${id}')">
        <i class="fas fa-pen"></i>
      </button>
      <button class="bar-btn" title="Duplicate" onclick="dupeBlock('${id}')">
        <i class="fas fa-copy"></i>
      </button>
      <span class="bar-sep"></span>
      <button class="bar-btn danger" title="Delete block" onclick="deleteBlock('${id}')">
        <i class="fas fa-trash"></i>
      </button>
    </div>
    ${T[type]()}`;

  /* click to select */
  w.addEventListener('click', e => {
    if (e.target.closest('.block-hover-bar')) return;
    selectBlock(w);
  });

  /* drag start */
  w.addEventListener('dragstart', e => {
    dragSrcBlock = w;
    dragSrcType  = null;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
    setTimeout(() => w.classList.add('dragging'), 0);
    e.stopPropagation();
  });

  /* drag end */
  w.addEventListener('dragend', () => {
    w.classList.remove('dragging');
    dragSrcBlock = null;
    clearAllDropIndicators();
  });

  /* drag over */
  w.addEventListener('dragover', e => {
    if (!dragSrcBlock || dragSrcBlock === w) return;
    e.preventDefault();
    const rect = w.getBoundingClientRect();
    clearAllDropIndicators();
    w.classList.add(e.clientY < rect.top + rect.height / 2 ? 'drop-above' : 'drop-below');
  });

  /* drag leave */
  w.addEventListener('dragleave', () => {
    w.classList.remove('drop-above', 'drop-below');
  });

  /* drop reorder */
  w.addEventListener('drop', e => {
    if (!dragSrcBlock || dragSrcBlock === w) return;
    e.preventDefault();
    e.stopPropagation();
    pushUndo();
    const rect = w.getBoundingClientRect();
    w.parentNode.insertBefore(
      dragSrcBlock,
      e.clientY < rect.top + rect.height / 2 ? w : w.nextSibling
    );
    clearAllDropIndicators();
    rebuildDropZones();
    showToast('Block moved', 'fa-arrows-alt-v');
  });

  return w;
}

/* ══════════════════════════════════════════════════════
   CANVAS HELPERS
══════════════════════════════════════════════════════ */
function cv() {
  return document.getElementById('canvas-email');
}

function hideEmpty() {
  const e = document.getElementById('canvas-empty');
  if (e) e.style.display = 'none';
}

function showEmptyIfNeeded() {
  const e = document.getElementById('canvas-empty');
  if (e) e.style.display = cv().querySelectorAll('.email-block').length ? 'none' : 'flex';
}

/* ══════════════════════════════════════════════════════
   DROP ZONES
══════════════════════════════════════════════════════ */
function rebuildDropZones() {
  cv().querySelectorAll('.drop-zone').forEach(z => z.remove());
  const blocks = cv().querySelectorAll('.email-block');
  if (!blocks.length) return;

  function mkDZ() {
    const dz = document.createElement('div');
    dz.className = 'drop-zone';

    dz.addEventListener('dragover', e => {
      if (!dragSrcType && !dragSrcBlock) return;
      e.preventDefault();
      e.stopPropagation();
      dz.classList.add('drag-over');
    });

    dz.addEventListener('dragleave', () => dz.classList.remove('drag-over'));

    dz.addEventListener('drop', e => {
      e.preventDefault();
      e.stopPropagation();
      dz.classList.remove('drag-over');
      pushUndo();
      if (dragSrcType) {
        const b = createBlock(dragSrcType);
        dz.replaceWith(b);
        dragSrcType = null;
        rebuildDropZones();
        selectBlock(b);
        hideEmpty();
        showToast('Block added', 'fa-plus-circle');
      } else if (dragSrcBlock) {
        dz.replaceWith(dragSrcBlock);
        dragSrcBlock = null;
        rebuildDropZones();
        showToast('Block moved', 'fa-arrows-alt-v');
      }
    });

    return dz;
  }

  cv().insertBefore(mkDZ(), blocks[0]);
  blocks.forEach(b => b.after(mkDZ()));
}

/* ══════════════════════════════════════════════════════
   DROP INDICATORS
══════════════════════════════════════════════════════ */
function clearAllDropIndicators() {
  document.querySelectorAll('.email-block').forEach(b => {
    b.classList.remove('drop-above', 'drop-below', 'dragging');
  });
  document.querySelectorAll('.drop-zone').forEach(z => z.classList.remove('drag-over'));
}

/* ══════════════════════════════════════════════════════
   DOM READY — wire everything up
══════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  const canvasArea  = document.getElementById('canvas-area');
  const canvasEmail = document.getElementById('canvas-email');

  canvasArea.addEventListener('dragover', e => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  });

  canvasEmail.addEventListener('dragover', e => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  });

  canvasArea.addEventListener('drop', e => {
    e.preventDefault();
    if (!dragSrcType) return;
    pushUndo();
    const b = createBlock(dragSrcType);
    canvasEmail.appendChild(b);
    dragSrcType = null;
    rebuildDropZones();
    selectBlock(b);
    hideEmpty();
    showToast('Block added', 'fa-plus-circle');
  });

  canvasEmail.addEventListener('drop', e => {
    e.preventDefault();
    if (!dragSrcType) return;
    pushUndo();
    const b = createBlock(dragSrcType);
    canvasEmail.appendChild(b);
    dragSrcType = null;
    rebuildDropZones();
    selectBlock(b);
    hideEmpty();
    showToast('Block added', 'fa-plus-circle');
  });

  /* left panel chips */
  document.querySelectorAll('.block-chip').forEach(chip => {
    chip.addEventListener('dragstart', e => {
      dragSrcType  = chip.dataset.type;
      dragSrcBlock = null;
      e.dataTransfer.effectAllowed = 'copy';
      e.dataTransfer.setData('text/plain', chip.dataset.type);
    });
    chip.addEventListener('dragend', () => {
      dragSrcType = null;
      clearAllDropIndicators();
    });
  });

  /* load default template */
  loadDefaultTemplate();
});

/* ══════════════════════════════════════════════════════
   DEFAULT TEMPLATE
══════════════════════════════════════════════════════ */
function loadDefaultTemplate() {
  const defaults = ['nav','hero','image','text','columns','button','divider','social','footer'];
  defaults.forEach(type => cv().appendChild(createBlock(type)));
  rebuildDropZones();
  hideEmpty();
  showToast('Customize the template to your taste', 'fa-magic');
}

/* ══════════════════════════════════════════════════════
   BLOCK ACTIONS
══════════════════════════════════════════════════════ */
function moveBlock(id, dir) {
  const b = cv().querySelector(`[data-block-id="${id}"]`);
  if (!b) return;
  pushUndo();
  const all = [...cv().querySelectorAll('.email-block')];
  const i = all.indexOf(b);
  if (dir === -1 && i > 0) all[i - 1].before(b);
  else if (dir === 1 && i < all.length - 1) all[i + 1].after(b);
  rebuildDropZones();
  b.style.outline = '2px solid var(--green)';
  setTimeout(() => b.style.outline = '', 600);
  showToast(dir === -1 ? 'Moved up' : 'Moved down', 'fa-arrows-alt-v');
}

function editBlock(id) {
  const b = cv().querySelector(`[data-block-id="${id}"]`);
  if (!b) return;
  selectBlock(b);
  showToast('Editing ' + LABELS[b.dataset.blockType], 'fa-pen');
}

function dupeBlock(id) {
  const b = cv().querySelector(`[data-block-id="${id}"]`);
  if (!b) return;
  pushUndo();
  const clone = createBlock(b.dataset.blockType);
  b.querySelectorAll('[style]').forEach(el => {
    try {
      const path = getSelector(el, b);
      const target = clone.querySelector(path);
      if (target) target.setAttribute('style', el.getAttribute('style'));
    } catch(e) {}
  });
  b.querySelectorAll('[contenteditable]').forEach(el => {
    try {
      const path = getSelector(el, b);
      const target = clone.querySelector(path);
      if (target) target.innerHTML = el.innerHTML;
    } catch(e) {}
  });
  b.after(clone);
  rebuildDropZones();
  selectBlock(clone);
  clone.style.outline = '2px solid var(--green)';
  setTimeout(() => clone.style.outline = '', 600);
  showToast('Block duplicated', 'fa-copy');
}

function deleteBlock(id) {
  const b = cv().querySelector(`[data-block-id="${id}"]`);
  if (!b) return;
  b.style.outline = '2px solid #ef4444';
  b.style.opacity = '0.6';
  setTimeout(() => {
    const confirmed = confirm('Delete this block? Press Ctrl+Z to undo.');
    if (!confirmed) { b.style.outline = ''; b.style.opacity = '1'; return; }
    pushUndo();
    if (selectedBlock === b) { selectedBlock = null; showNoSel(); }
    b.remove();
    rebuildDropZones();
    showEmptyIfNeeded();
    showToast('Block deleted — Ctrl+Z to undo', 'fa-trash');
  }, 150);
}

/* ══════════════════════════════════════════════════════
   IMAGE UPLOAD
══════════════════════════════════════════════════════ */
function handleImageUpload(id) {
  const input = document.getElementById(id);
  const file  = input.files[0];
  if (!file) return;
  const img  = document.getElementById(id + '-preview');
  const zone = input.closest('.eb-image').querySelector('.img-upload-zone');
  const reader = new FileReader();
  reader.onload = function(e) {
    img.setAttribute('src', e.target.result);
    img.style.cssText = 'width:100%;display:block;';
    zone.style.display = 'none';
    showToast('Image uploaded', 'fa-image');
  };
  reader.readAsDataURL(file);
}

/* ══════════════════════════════════════════════════════
   SELECT + PROPERTIES PANEL
══════════════════════════════════════════════════════ */
function selectBlock(b) {
  cv().querySelectorAll('.email-block').forEach(x => x.classList.remove('selected'));
  b.classList.add('selected');
  selectedBlock = b;
  document.querySelectorAll('.rp-tab').forEach((t, i) => t.classList.toggle('active', i === 0));
  document.getElementById('rp-template-tab').style.display = 'block';
  document.getElementById('rp-style-tab').style.display    = 'none';
  renderProps(b);
}

function showNoSel() {
  document.getElementById('no-sel-msg').style.display = 'flex';
  document.getElementById('rp-props').style.display   = 'none';
}

function renderProps(b) {
  document.getElementById('no-sel-msg').style.display = 'none';
  const pf   = document.getElementById('rp-props');
  pf.style.display = 'block';
  pf.innerHTML = '';
  const type = b.dataset.blockType;

  const title = document.createElement('div');
  title.style.cssText = 'font-size:13px;font-weight:600;color:var(--dark);padding:14px 0 12px;border-bottom:1px solid var(--border);margin-bottom:14px;display:flex;align-items:center;gap:8px';
  title.innerHTML = `<i class="fas fa-${BLOCK_ICONS[type]}" style="color:var(--green)"></i> ${LABELS[type]}`;
  pf.appendChild(title);

  switch (type) {
    case 'nav':
      addColorPicker(pf,'Background', b.querySelector('.eb-nav'),      'background','#ffffff');
      addColorPicker(pf,'Link color', b.querySelector('.nav-links a'), 'color',     '#555555');
      addTextInput(pf,  'Brand name', b.querySelector('.nav-logo'));
      break;
    case 'hero':
      addColorPicker(pf,'Background',   b.querySelector('.eb-hero'),   'background','#0f2027');
      addColorPicker(pf,'Heading color',b.querySelector('.eb-hero h1'),'color',     '#ffffff');
      addColorPicker(pf,'Text color',   b.querySelector('.eb-hero p'), 'color',     '#ffffff');
      addColorPicker(pf,'Button color', b.querySelector('.eb-hero a'), 'background','#18b876');
      addTextInput(pf,  'Button label', b.querySelector('.eb-hero a'));
      addTextInput(pf,  'Button URL',   b.querySelector('.eb-hero a'),'href');
      addAlignRow(pf, b.querySelector('.eb-hero'));
      break;
    case 'header':
      addColorPicker(pf,'Background',   b.querySelector('.eb-header'),   'background','#18b876');
      addColorPicker(pf,'Heading color',b.querySelector('.eb-header h1'),'color',     '#ffffff');
      addColorPicker(pf,'Text color',   b.querySelector('.eb-header p'), 'color',     '#ffffff');
      addAlignRow(pf, b.querySelector('.eb-header'));
      break;
    case 'text':
      addFontSize(pf, b.querySelector('.eb-text p'));
      addColorPicker(pf,'Text color', b.querySelector('.eb-text p'),'color',     '#374151');
      addColorPicker(pf,'Background', b.querySelector('.eb-text'),  'background','#ffffff');
      addAlignRow(pf, b.querySelector('.eb-text'));
      addNote(pf,'Click the text on the canvas to edit it inline.');
      break;
    case 'button':
      addTextInput(pf,  'Button label', b.querySelector('.eb-button a'));
      addTextInput(pf,  'Button URL',   b.querySelector('.eb-button a'),'href');
      addColorPicker(pf,'Button color', b.querySelector('.eb-button a'),'background','#18b876');
      addColorPicker(pf,'Text color',   b.querySelector('.eb-button a'),'color',     '#ffffff');
      addAlignRow(pf, b.querySelector('.eb-button'));
      addRange(pf,'Border radius',     b.querySelector('.eb-button a'),'borderRadius',0,40,2,'px');
      addRange(pf,'Padding top/bottom',b.querySelector('.eb-button a'),'paddingTop',  6,30,2,'px');
      break;
    case 'image':
      addNote(pf,'Click the image on the canvas to upload from your computer.');
      addUrlInput(pf,'Or paste image URL',b.querySelector('.eb-image img'),'src');
      addTextInput(pf,'Alt text',         b.querySelector('.eb-image img'),'alt');
      addRange(pf,'Max height',b.querySelector('.eb-image img'),'maxHeight',80,500,10,'px');
      break;
    case 'image-text':
      addUrlInput(pf,   'Image URL',     b.querySelector('.it-img img'),    'src');
      addColorPicker(pf,'Background',    b.querySelector('.eb-image-text'), 'background','#ffffff');
      addColorPicker(pf,'Heading color', b.querySelector('.it-body h3'),    'color',     '#111111');
      addColorPicker(pf,'Text color',    b.querySelector('.it-body p'),     'color',     '#555555');
      addFontSize(pf, b.querySelector('.it-body p'));
      break;
    case 'columns':
      addColorPicker(pf,'Background',   b.querySelector('.eb-columns'),'background','#ffffff');
      addColorPicker(pf,'Icon color',   b.querySelector('.col-icon'),  'color',     '#18b876');
      addColorPicker(pf,'Heading color',b.querySelector('.eb-col h4'), 'color',     '#111111');
      addColorPicker(pf,'Text color',   b.querySelector('.eb-col p'),  'color',     '#666666');
      addNote(pf,'Click headings and text on the canvas to edit them inline.');
      break;
    case 'three-col':
      addColorPicker(pf,'Background',   b.querySelector('.eb-three-col'),'background','#ffffff');
      addColorPicker(pf,'Icon color',   b.querySelector('.col-icon'),    'color',     '#18b876');
      addColorPicker(pf,'Heading color',b.querySelector('.eb-col h4'),   'color',     '#111111');
      addColorPicker(pf,'Text color',   b.querySelector('.eb-col p'),    'color',     '#666666');
      addNote(pf,'Click headings and text on the canvas to edit them inline.');
      break;
    case 'stats':
      addColorPicker(pf,'Background',      b.querySelector('.eb-stats'), 'background',   '#f9fafb');
      addColorPicker(pf,'Number color',    b.querySelector('.stat-num'), 'color',         '#18b876');
      addColorPicker(pf,'Label color',     b.querySelector('.stat-lbl'), 'color',         '#888888');
      addColorPicker(pf,'Top border color',b.querySelector('.eb-stats'), 'borderTopColor','#18b876');
      addNote(pf,'Click numbers and labels on the canvas to edit them inline.');
      break;
    case 'social':
      addColorPicker(pf,'Background',b.querySelector('.eb-social'),  'background','#f9fafb');
      addColorPicker(pf,'Text color',b.querySelector('.eb-social p'),'color',     '#888888');
      addAlignRow(pf, b.querySelector('.eb-social'));
      addNote(pf,'Click the text above the icons to edit it inline.');
      break;
    case 'divider':
      addColorPicker(pf,'Line color',b.querySelector('.eb-divider hr'),'borderTopColor','#e5e7eb');
      addRange(pf,'Thickness',b.querySelector('.eb-divider hr'),'borderTopWidth',1,8, 1,'px');
      addRange(pf,'Spacing',  b.querySelector('.eb-divider'),   'paddingTop',    4,40,2,'px');
      break;
    case 'spacer':
      addRange(pf,'Height',b.querySelector('.eb-spacer'),'height',8,160,4,'px');
      addColorPicker(pf,'Background',b.querySelector('.eb-spacer'),'background','transparent');
      break;
    case 'footer':
      addColorPicker(pf,'Background',      b.querySelector('.eb-footer'),      'background','#1e293b');
      addColorPicker(pf,'Brand name color',b.querySelector('.footer-brand'),   'color',     '#ffffff');
      addColorPicker(pf,'Address color',   b.querySelector('.footer-addr'),    'color',     '#888888');
      addColorPicker(pf,'Links color',     b.querySelector('.footer-links a'), 'color',     '#aaaaaa');
      addAlignRow(pf, b.querySelector('.eb-footer'));
      break;
  }

  const del = document.createElement('button');
  del.className = 'delete-block-btn';
  del.style.marginTop = '20px';
  del.innerHTML = '<i class="fas fa-trash-alt"></i> Delete block';
  del.onclick = () => deleteBlock(b.dataset.blockId);
  pf.appendChild(del);
}

/* ══════════════════════════════════════════════════════
   PROP HELPERS
══════════════════════════════════════════════════════ */
function mkG(container, label) {
  const g = document.createElement('div'); g.className = 'prop-group';
  if (label) {
    const l = document.createElement('label'); l.className = 'prop-label'; l.textContent = label;
    g.appendChild(l);
  }
  container.appendChild(g);
  return g;
}

function addAlignRow(container, target) {
  const g = mkG(container, 'Alignment');
  const row = document.createElement('div'); row.className = 'align-group';
  ['left','center','right'].forEach(a => {
    const btn = document.createElement('button'); btn.className = 'align-btn'; btn.title = a;
    btn.innerHTML = `<i class="fas fa-align-${a}"></i>`;
    if (target && target.style.textAlign === a) btn.classList.add('active');
    btn.onclick = () => {
      if (target) target.style.textAlign = a;
      row.querySelectorAll('.align-btn').forEach(x => x.classList.remove('active'));
      btn.classList.add('active');
    };
    row.appendChild(btn);
  });
  g.appendChild(row);
}

function addColorPicker(container, label, target, prop, def) {
  const g = mkG(container, label);
  const inp = document.createElement('input'); inp.type = 'color'; inp.className = 'prop-color-inp';
  inp.value = rgbToHex(target ? getComputedStyle(target)[prop] : def) || def || '#18b876';
  inp.addEventListener('change', () => { pushUndo(); if (target) target.style[prop] = inp.value; });
  inp.addEventListener('input',  () => { if (target) target.style[prop] = inp.value; });
  g.appendChild(inp);
  const row = document.createElement('div'); row.className = 'color-row';
  COLORS.forEach(c => {
    const s = document.createElement('div'); s.className = 'cswatch'; s.style.background = c; s.title = c;
    s.onclick = () => { pushUndo(); if (target) target.style[prop] = c; inp.value = c; };
    row.appendChild(s);
  });
  g.appendChild(row);
}

function addTextInput(container, label, el, attr) {
  const g = mkG(container, label);
  const inp = document.createElement('input'); inp.type = 'text'; inp.className = 'prop-input';
  inp.value = attr ? (el ? el.getAttribute(attr) || '' : '') : (el ? el.textContent.trim() : '');
  inp.addEventListener('input', () => {
    if (el) attr ? el.setAttribute(attr, inp.value) : (el.textContent = inp.value);
  });
  g.appendChild(inp);
}

function addUrlInput(container, label, el, attr) {
  const g = mkG(container, label);
  const inp = document.createElement('input'); inp.type = 'url'; inp.className = 'prop-input';
  inp.placeholder = 'https://…';
  inp.value = el ? el.getAttribute(attr) || '' : '';
  inp.addEventListener('input', () => { if (el) el.setAttribute(attr, inp.value); });
  g.appendChild(inp);
}

function addFontSize(container, el) {
  const g = mkG(container, 'Font Size');
  const row = document.createElement('div'); row.className = 'range-row';
  const inp = document.createElement('input'); inp.type = 'range'; inp.min = 10; inp.max = 36; inp.step = 1;
  inp.value = parseInt(el ? getComputedStyle(el).fontSize : 15) || 15;
  const val = document.createElement('span'); val.className = 'range-val'; val.textContent = inp.value + 'px';
  inp.addEventListener('mousedown', () => pushUndo());
  inp.addEventListener('input', () => { if (el) el.style.fontSize = inp.value + 'px'; val.textContent = inp.value + 'px'; });
  row.appendChild(inp); row.appendChild(val); g.appendChild(row);
}

function addRange(container, label, el, prop, min, max, step, unit) {
  const g = mkG(container, label);
  const row = document.createElement('div'); row.className = 'range-row';
  const inp = document.createElement('input'); inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step;
  inp.value = parseInt(el ? el.style[prop] || getComputedStyle(el)[prop] : min) || min;
  const val = document.createElement('span'); val.className = 'range-val'; val.textContent = inp.value + unit;
  inp.addEventListener('mousedown', () => pushUndo());
  inp.addEventListener('input', () => { if (el) el.style[prop] = inp.value + unit; val.textContent = inp.value + unit; });
  row.appendChild(inp); row.appendChild(val); g.appendChild(row);
}

function addNote(container, msg) {
  const d = document.createElement('div');
  d.style.cssText = 'font-size:11.5px;color:var(--muted);background:var(--bg);padding:8px 10px;border-radius:var(--radius);line-height:1.5;margin-top:4px';
  d.innerHTML = `<i class="fas fa-info-circle" style="margin-right:5px"></i>${msg}`;
  container.appendChild(d);
}

function getSelector(el, root) {
  const parts = [];
  let node = el;
  while (node && node !== root) {
    let seg = node.tagName.toLowerCase();
    if (node.className) seg += '.' + [...node.classList].join('.');
    parts.unshift(seg);
    node = node.parentElement;
  }
  return parts.join(' > ');
}

function rgbToHex(c) {
  if (!c || c.startsWith('#')) return c || '';
  const m = c.match(/\d+/g);
  if (!m || m.length < 3) return '';
  return '#' + m.slice(0, 3).map(x => (+x).toString(16).padStart(2, '0')).join('');
}

/* ══════════════════════════════════════════════════════
   RIGHT PANEL
══════════════════════════════════════════════════════ */
function switchRpTab(tab, el) {
  document.querySelectorAll('.rp-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('rp-template-tab').style.display = tab === 'template' ? 'block' : 'none';
  document.getElementById('rp-style-tab').style.display    = tab === 'style'    ? 'block' : 'none';
}

function toggleCat(header) { header.parentElement.classList.toggle('open'); }

function toggleSection(header) {
  header.classList.toggle('collapsed');
  header.nextElementSibling.classList.toggle('hidden');
}

function filterBlocks(q) {
  const ql = q.toLowerCase();
  document.querySelectorAll('.block-chip').forEach(c => {
    c.style.display = (!q || c.dataset.label.toLowerCase().includes(ql)) ? 'flex' : 'none';
  });
}

/* ══════════════════════════════════════════════════════
   INLINE TEXT TOOLBAR
══════════════════════════════════════════════════════ */
let tbTimeout;
document.addEventListener('selectionchange', () => {
  clearTimeout(tbTimeout);
  tbTimeout = setTimeout(() => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.toString().trim()) { hideTextBar(); return; }
    const range = sel.getRangeAt(0);
    const rect  = range.getBoundingClientRect();
    const tb    = document.getElementById('text-toolbar');
    tb.style.left = Math.max(8, rect.left + rect.width / 2 - 120) + 'px';
    tb.style.top  = (rect.top + window.scrollY - 48) + 'px';
    tb.classList.add('visible');
  }, 80);
});
document.addEventListener('mousedown', e => {
  if (!e.target.closest('#text-toolbar')) hideTextBar();
});
function hideTextBar() { document.getElementById('text-toolbar').classList.remove('visible'); }
function fmt(cmd, val) { document.execCommand(cmd, false, val || null); }
function insertLink() {
  const url = prompt('Enter URL:', 'https://');
  if (url) document.execCommand('createLink', false, url);
}

/* ══════════════════════════════════════════════════════
   UNDO / REDO
══════════════════════════════════════════════════════ */
function pushUndo() {
  undoStack.push({ html: cv().innerHTML });
  redoStack = [];
  if (undoStack.length > 40) undoStack.shift();
}

function rewireBlocks() {
  cv().querySelectorAll('.email-block').forEach(b => {
    b.addEventListener('click', e => {
      if (e.target.closest('.block-hover-bar')) return;
      selectBlock(b);
    });
    b.addEventListener('dragstart', e => {
      dragSrcBlock = b; dragSrcType = null;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', b.dataset.blockId);
      setTimeout(() => b.classList.add('dragging'), 0);
      e.stopPropagation();
    });
    b.addEventListener('dragend', () => {
      b.classList.remove('dragging');
      dragSrcBlock = null;
      clearAllDropIndicators();
    });
  });
  rebuildDropZones();
  selectedBlock = null;
  showNoSel();
  showEmptyIfNeeded();
}

function undoLast() {
  if (!undoStack.length) { showToast('Nothing to undo', 'fa-info-circle'); return; }
  redoStack.push({ html: cv().innerHTML });
  cv().innerHTML = undoStack.pop().html;
  rewireBlocks();
  showToast('Undone', 'fa-undo');
}

function redoLast() {
  if (!redoStack.length) { showToast('Nothing to redo', 'fa-info-circle'); return; }
  undoStack.push({ html: cv().innerHTML });
  cv().innerHTML = redoStack.pop().html;
  rewireBlocks();
  showToast('Redone', 'fa-redo');
}

/* ══════════════════════════════════════════════════════
   GLOBAL STYLE
══════════════════════════════════════════════════════ */
function applyGlobalFont(f) {
  document.getElementById('canvas-email').style.fontFamily = f;
}
function applyBrandColor(c) {
  document.documentElement.style.setProperty('--green', c);
}

/* ══════════════════════════════════════════════════════
   SAVE
══════════════════════════════════════════════════════ */
function saveDesign() {
  if (!cv().querySelectorAll('.email-block').length) {
    showToast('Add blocks first!', 'fa-exclamation-circle'); return;
  }
  const clone = cv().cloneNode(true);
  clone.querySelectorAll('.block-hover-bar, .drop-zone').forEach(el => el.remove());
  clone.querySelectorAll('.email-block').forEach(el => { el.style.outline = 'none'; });
  document.getElementById('save-html').value    = clone.innerHTML;
  document.getElementById('save-subject').value = cv().querySelector('[contenteditable]')?.textContent?.trim() || '';
  document.getElementById('save-form').submit();
}

/* ══════════════════════════════════════════════════════
   PREVIEW
══════════════════════════════════════════════════════ */
function previewEmail() {
  if (!cv().querySelectorAll('.email-block').length) {
    showToast('Add blocks first!', 'fa-exclamation-circle'); return;
  }

  // clone the canvas
  const clone = cv().cloneNode(true);

  // remove editor-only elements
  clone.querySelectorAll('.block-hover-bar, .drop-zone').forEach(el => el.remove());

  // remove editor-only classes and attributes but KEEP all inline styles
  clone.querySelectorAll('.email-block').forEach(el => {
    el.style.outline = 'none';
    el.style.cursor  = 'default';
    el.removeAttribute('draggable');
    el.removeAttribute('data-block-id');
    el.removeAttribute('data-block-type');
    el.classList.remove('selected', 'dragging', 'drop-above', 'drop-below');
  });

  // remove contenteditable so text is not editable in preview
  clone.querySelectorAll('[contenteditable]').forEach(el => {
    el.removeAttribute('contenteditable');
  });

  // remove file inputs
  clone.querySelectorAll('input[type=file]').forEach(el => el.remove());

  // get the canvas background color
  const canvasBg = document.getElementById('canvas-email').style.background || '#ffffff';
  const areaBg   = document.getElementById('canvas-area').style.background  || '#e8e8e8';

  const win = window.open('', '_blank', 'width=700,height=800,resizable=yes');
  if (win) {
    win.document.write(`<!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Email Preview</title>
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          background: ${areaBg};
          padding: 32px 16px;
          font-family: ${document.getElementById('canvas-email').style.fontFamily || 'Inter, sans-serif'};
        }
        .wrapper {
          max-width: 600px;
          margin: 0 auto;
          background: ${canvasBg};
          box-shadow: 0 2px 20px rgba(0,0,0,.15);
        }

        /* base block styles — these are the DEFAULTS only.
           any inline style the user set will override these automatically */
        .eb-nav{background:#fff;padding:16px 32px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #f0f0f0;}
        .nav-logo{font-size:18px;font-weight:700;color:#111;display:flex;align-items:center;gap:8px;}
        .nav-links{display:flex;gap:20px;}.nav-links a{font-size:13px;color:#555;text-decoration:none;}
        .eb-hero{padding:56px 48px;text-align:center;background:linear-gradient(135deg,#0f2027,#203a43,#2c5364);}
        .eb-hero h1{font-size:32px;font-weight:700;color:#fff;line-height:1.2;margin-bottom:14px;}
        .eb-hero p{font-size:16px;color:rgba(255,255,255,.75);line-height:1.65;margin-bottom:24px;}
        .eb-hero a{display:inline-block;background:#18b876;color:#fff;padding:13px 32px;border-radius:5px;font-size:15px;font-weight:600;text-decoration:none;}
        .eb-header{background:#18b876;padding:36px 48px;text-align:center;}
        .hd-logo{font-size:11px;color:rgba(255,255,255,.65);letter-spacing:.12em;text-transform:uppercase;margin-bottom:16px;}
        .eb-header h1{font-size:26px;font-weight:700;color:#fff;margin-bottom:8px;line-height:1.25;}
        .eb-header p{font-size:14px;color:rgba(255,255,255,.8);line-height:1.6;}
        .eb-text{padding:24px 48px;}.eb-text p{font-size:15px;line-height:1.8;color:#374151;}
        .eb-button{padding:18px 48px;text-align:center;}
        .eb-button a{display:inline-block;background:#18b876;color:#fff;padding:13px 34px;border-radius:5px;font-size:15px;font-weight:600;text-decoration:none;}
        .eb-image{line-height:0;}.eb-image img{width:100%;display:block;}
        .img-upload-zone{display:none;} /* hide upload zone in preview */
        .eb-image-text{display:flex;align-items:stretch;}
        .it-img{width:46%;flex-shrink:0;}.it-img img{width:100%;height:100%;object-fit:cover;display:block;}
        .it-body{padding:28px 32px;flex:1;display:flex;flex-direction:column;justify-content:center;}
        .it-body h3{font-size:18px;font-weight:700;color:#111;margin-bottom:10px;}
        .it-body p{font-size:14px;color:#555;line-height:1.65;}
        .eb-columns,.eb-three-col{display:flex;}
        .eb-col{flex:1;padding:24px;border-right:1px solid #f2f2f2;}.eb-col:last-child{border-right:none;}
        .col-icon{font-size:22px;color:#18b876;margin-bottom:10px;}
        .eb-col h4{font-size:14px;font-weight:700;color:#111;margin-bottom:7px;}
        .eb-col p{font-size:13px;color:#666;line-height:1.6;}
        .eb-stats{display:flex;background:#f9fafb;border-top:3px solid #18b876;}
        .eb-stat{flex:1;padding:24px 12px;text-align:center;border-right:1px solid #efefef;}.eb-stat:last-child{border-right:none;}
        .stat-num{font-size:26px;font-weight:700;color:#18b876;display:block;}
        .stat-lbl{font-size:12px;color:#888;margin-top:4px;}
        .eb-social{padding:20px 48px;text-align:center;background:#f9fafb;}
        .eb-social p{font-size:13px;color:#888;margin-bottom:12px;}
        .social-links{display:flex;justify-content:center;gap:8px;}
        .soc-btn{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;color:#fff;text-decoration:none;}
        .soc-fb{background:#1877f2;}.soc-tw{background:#000;}.soc-ig{background:#e1306c;}
        .eb-divider{padding:4px 48px;}.eb-divider hr{border:none;border-top:1px solid #e5e7eb;}
        .eb-spacer{background:transparent;}
        .eb-footer{background:#1e293b;padding:28px 48px;text-align:center;}
        .footer-brand{font-size:13px;font-weight:600;color:#fff;margin-bottom:6px;}
        .footer-addr{font-size:12px;color:rgba(255,255,255,.45);margin-bottom:14px;line-height:1.6;}
        .footer-social{display:flex;justify-content:center;gap:8px;margin-bottom:14px;}
        .footer-social a{width:28px;height:28px;border-radius:50%;border:1px solid rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.6);font-size:12px;text-decoration:none;}
        .footer-links{display:flex;justify-content:center;gap:16px;font-size:11px;}
        .footer-links a{color:rgba(255,255,255,.4);text-decoration:none;}
      </style>
    </head>
    <body>
      <div class="wrapper">${clone.innerHTML}</div>
    </body>
    </html>`);
    win.document.close();
  } else {
    showToast('Allow popups to preview', 'fa-exclamation-circle');
  }
}

/* ══════════════════════════════════════════════════════
   TOAST
══════════════════════════════════════════════════════ */
let toastTimer;
function showToast(msg, icon = 'fa-check-circle') {
  document.getElementById('toast').querySelector('i').className = `fas ${icon}`;
  document.getElementById('toast-msg').textContent = msg;
  document.getElementById('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => document.getElementById('toast').classList.remove('show'), 2800);
}

/* ══════════════════════════════════════════════════════
   KEYBOARD SHORTCUTS
══════════════════════════════════════════════════════ */
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'Z') {
    e.preventDefault(); redoLast();
  } else if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
    e.preventDefault(); undoLast();
  }
  if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); saveDesign(); }
  if ((e.key === 'Delete' || e.key === 'Backspace') && selectedBlock && !e.target.isContentEditable) {
    e.preventDefault();
    deleteBlock(selectedBlock.dataset.blockId);
  }
});