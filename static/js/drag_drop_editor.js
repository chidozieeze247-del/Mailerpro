/* ═══════════════════════════════════════════════════════
   PERSISTENT EMAIL EDITOR STORAGE
   Automatically saves the current design and restores it
   after page refresh/browser restart.
   ═══════════════════════════════════════════════════════ */

const MAILERPRO_CAMPAIGN_ID =
    String(window.MAILERPRO_CAMPAIGN_ID || '');

if (!MAILERPRO_CAMPAIGN_ID) {
    console.error(
        'MailerPro: campaign ID is missing. Canvas persistence is disabled.'
    );
}

const EMAIL_EDITOR_STORAGE_KEY =
    `mailerpro_campaign_${MAILERPRO_CAMPAIGN_ID}_design_v1`;

let isRestoringDesign = false;
let autoSaveTimer = null;

/**
 * Get a clean version of the canvas HTML.
 * Drop zones and editor-only controls are never saved.
 */
function getCleanCanvasHTML() {
    const canvas = cv();

    if (!canvas) return '';

    const clone = canvas.cloneNode(true);

    // Remove editor-only elements
    clone.querySelectorAll('.drop-zone').forEach(el => el.remove());
    clone.querySelectorAll('.block-hover-bar').forEach(el => el.remove());

    // Remove temporary editor state
    clone.querySelectorAll('.email-block').forEach(block => {

    block.removeAttribute('data-editor-wired');

    block.classList.remove(
        'selected',
        'dragging',
        'drop-above',
        'drop-below'
    );

    block.style.outline = '';
    block.style.cursor = '';
    block.style.opacity = '';
  });

    return clone.innerHTML;
}


/**
 * Save the entire editor state.
 */
function persistDesign(showMessage = false) {

    if (isRestoringDesign) {
        return;
    }

    const canvas = cv();

    if (!canvas) {
        return;
    }

    const design = {

        version: 2,

        campaignId:
            MAILERPRO_CAMPAIGN_ID,

        html:
            getCleanCanvasHTML(),

        canvasStyle: {

            background:
                canvas.style.background || '',

            backgroundColor:
                canvas.style.backgroundColor || '',

            fontFamily:
                canvas.style.fontFamily || ''
        },

        brandColor:
            getComputedStyle(
                document.documentElement
            )
            .getPropertyValue('--green')
            .trim() || '',

        blockCount:
            blockCount,

        savedAt:
            Date.now()
    };

    try {

        /*
         * Fast local backup
         */
        localStorage.setItem(
            EMAIL_EDITOR_STORAGE_KEY,
            JSON.stringify(design)
        );

        /*
         * Permanent campaign save
         */
        saveCampaignToServer();

        if (
            showMessage &&
            typeof showToast === 'function'
        ) {

            showToast(
                'Design saved',
                'fa-save'
            );
        }

    } catch (error) {

        console.error(
            'Could not save email design:',
            error
        );

        if (
            typeof showToast === 'function'
        ) {

            showToast(
                'Unable to save design',
                'fa-exclamation-circle'
            );
        }
    }
}

/**
 * Debounced autosave.
 *
 * This prevents localStorage from being written hundreds
 * of times while the user is typing or dragging.
 */
function scheduleAutoSave() {

    if (isRestoringDesign) return;

    clearTimeout(autoSaveTimer);

    autoSaveTimer = setTimeout(() => {
        persistDesign(false);
    }, 300);
}


/**
 * Restore the previous design from localStorage.
 */
function restoreDesign() {

    const canvas = cv();

    if (!canvas) return false;

    const raw = localStorage.getItem(
        EMAIL_EDITOR_STORAGE_KEY
    );

    if (!raw) {
        return false;
    }

    try {

        const design = JSON.parse(raw);

        if (!design || !design.html) {
            return false;
        }

        // Security / ownership sanity check
        if (
            design.campaignId &&
            String(design.campaignId) !==
            String(MAILERPRO_CAMPAIGN_ID)
        ) {
            console.warn(
                'MailerPro: saved design belongs to another campaign.'
            );

            return false;
        }

        isRestoringDesign = true;

        canvas.innerHTML = '';

        canvas.innerHTML = design.html;

        if (design.canvasStyle) {

            canvas.style.background =
                design.canvasStyle.background || '';

            canvas.style.backgroundColor =
                design.canvasStyle.backgroundColor || '';

            canvas.style.fontFamily =
                design.canvasStyle.fontFamily || '';
        }

        if (design.brandColor) {

            document.documentElement.style.setProperty(
                '--green',
                design.brandColor
            );
        }

        blockCount =
            Number(design.blockCount) || 0;

        canvas.querySelectorAll('.email-block')
            .forEach(block => {

                const id =
                    block.dataset.blockId || '';

                const match =
                    id.match(/^blk(\d+)$/);

                if (match) {

                    blockCount = Math.max(
                        blockCount,
                        Number(match[1])
                    );
                }
            });

        isRestoringDesign = false;

        rewireBlocks();

        rebuildDropZones();

        showEmptyIfNeeded();

        return true;

    } catch (error) {

        console.error(
            'Failed to restore campaign design:',
            error
        );

        isRestoringDesign = false;

        return false;
    }
}





const MAILERPRO_STARTER_LAYOUTS = [

    [
        'nav',
        'hero',
        'text',
        'image',
        'button',
        'footer'
    ],

    [
        'header',
        'image',
        'text',
        'columns',
        'button',
        'footer'
    ],

    [
        'nav',
        'hero',
        'columns',
        'text',
        'button',
        'footer'
    ],

    [
        'header',
        'text',
        'image-text',
        'button',
        'social',
        'footer'
    ],

    [
        'nav',
        'image',
        'text',
        'three-col',
        'button',
        'footer'
    ],

    [
        'hero',
        'text',
        'stats',
        'image',
        'button',
        'footer'
    ],

    [
        'header',
        'hero',
        'text',
        'columns',
        'social',
        'footer'
    ],

    [
        'nav',
        'hero',
        'image-text',
        'divider',
        'button',
        'footer'
    ]

];



function getRandomStarterLayout() {

    const layouts =
        MAILERPRO_STARTER_LAYOUTS;

    const randomIndex =
        Math.floor(
            Math.random() * layouts.length
        );

    return [...layouts[randomIndex]];
}





function createStarterCanvas() {

    const canvas = cv();

    if (!canvas) return false;

    canvas.innerHTML = '';

    blockCount = 0;

    const layout =
        getRandomStarterLayout();

    layout.forEach(type => {

        if (!T[type]) {
            console.warn(
                `MailerPro: unknown starter block "${type}"`
            );
            return;
        }

        const block =
            createBlock(type);

        canvas.appendChild(block);
    });

    rebuildDropZones();

    hideEmpty();

    return true;
}





function initializeCampaignEditor() {

    const canvas = cv();

    if (!canvas) {
        console.error(
            'MailerPro: campaign canvas not found.'
        );
        return;
    }

    /*
     * First try to restore this specific campaign.
     */
    const restored = restoreDesign();

    if (restored) {

        console.log(
            `MailerPro: restored campaign ${MAILERPRO_CAMPAIGN_ID}`
        );

        return;
    }

    /*
     * No saved design exists.
     * Create a random starter layout.
     */
    const created =
        createStarterCanvas();

    if (!created) {
        return;
    }

    /*
     * Save the generated starter immediately.
     * This makes the random selection permanent
     * for this campaign.
     */
    persistDesign(false);

    console.log(
        `MailerPro: created starter canvas for campaign ${MAILERPRO_CAMPAIGN_ID}`
    );
}


/**
 * Completely remove the saved draft.
 */
function clearSavedDesign() {

    localStorage.removeItem(EMAIL_EDITOR_STORAGE_KEY);

    if (typeof showToast === 'function') {
        showToast('Saved design cleared', 'fa-trash');
    }
}


/**
 * Watch the canvas for ANY design change.
 *
 * This catches:
 * - typing
 * - deleting
 * - adding blocks
 * - moving blocks
 * - duplicating blocks
 * - color changes
 * - inline styles
 * - image uploads
 * - personalization variables
 * - property changes
 */
function initializeDesignPersistence() {

    const canvas = cv();

    if (!canvas) return;

    const observer = new MutationObserver(() => {
        scheduleAutoSave();
    });

    observer.observe(canvas, {
        subtree: true,
        childList: true,
        attributes: true,
        characterData: true,
        attributeFilter: [
            'style',
            'class',
            'src',
            'href',
            'alt',
            'data-block-id',
            'data-block-type'
        ]
    });

    // Save when the user leaves the page.
    window.addEventListener('beforeunload', () => {
        persistDesign(false);
    });

    // Also save when browser/tab becomes hidden.
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
            persistDesign(false);
        }
    });
}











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
    const id ='img-' + Date.now() + '-' +
    Math.random()
        .toString(36)
        .slice(2, 8);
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

    columns: () => {
      const leftId = 'col-img-left-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
      const rightId = 'col-img-right-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);

      return `<div class="eb-columns">

        <!-- LEFT COLUMN -->
        <div class="eb-col">

          <div class="col-image-upload">

            <div
              class="col-img-upload-zone"
              id="${leftId}-zone"
              onclick="document.getElementById('${leftId}').click()"
            >
              <div class="col-img-upload-content">
                <i class="fas fa-cloud-upload-alt"></i>
                <span>Upload Image</span>
                <small>Click to choose an image</small>
              </div>
            </div>

            <img
                id="${leftId}-preview"
                class="col-uploaded-image"
                src=""
                alt="Column image"
                style="display:none;"
                onclick="event.stopPropagation();"
            />

            <input
              type="file"
              id="${leftId}"
              accept="image/*"
              style="display:none;"
              onchange="handleColumnImageUpload('${leftId}')"
            />

          </div>

          <h4 contenteditable="true">First Column</h4>

          <p contenteditable="true">
            Add your content for this column. Great for features or benefits.
          </p>

        </div>


        <!-- RIGHT COLUMN -->
        <div class="eb-col">

          <div class="col-image-upload">

            <div
              class="col-img-upload-zone"
              id="${rightId}-zone"
              onclick="document.getElementById('${rightId}').click()"
            >
              <div class="col-img-upload-content">
                <i class="fas fa-cloud-upload-alt"></i>
                <span>Upload Image</span>
                <small>Click to choose an image</small>
              </div>
            </div>

            <img
              id="${rightId}-preview"
              class="col-uploaded-image"
              src=""
              alt="Column image"
              style="display:none;"
            />

            <input
              type="file"
              id="${rightId}"
              accept="image/*"
              style="display:none;"
              onchange="handleColumnImageUpload('${rightId}')"
            />

          </div>

          <h4 contenteditable="true">Second Column</h4>

          <p contenteditable="true">
            Add content here. Keep it short and scannable for your readers.
          </p>

        </div>

      </div>`;
    },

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

  social: () => `
  <div class="eb-social">
      <p contenteditable="true">Follow us on social media</p>

      <div class="social-links">

          <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              class="soc-btn"
              data-social="facebook"
              style="background:#1877f2"
              aria-label="Facebook"
          >
              <i class="fab fa-facebook-f"></i>
          </a>

          <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              class="soc-btn"
              data-social="instagram"
              style="background:#e1306c"
              aria-label="Instagram"
          >
              <i class="fab fa-instagram"></i>
          </a>

          <a
              href="https://x.com"
              target="_blank"
              rel="noopener noreferrer"
              class="soc-btn"
              data-social="twitter"
              style="background:#000000"
              aria-label="X / Twitter"
          >
              <i class="fab fa-x-twitter"></i>
          </a>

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
      <button class="bar-btn" title="Move up" onclick="moveBlock(this, -1)">
        <i class="fas fa-chevron-up"></i>
      </button>
      <button class="bar-btn" title="Move down" onclick="moveBlock(this, 1)">
        <i class="fas fa-chevron-down"></i>
      </button>
      <span class="bar-sep"></span>
      <button class="bar-btn" title="Edit properties" onclick="editBlock(this)">
        <i class="fas fa-pen"></i>
      </button>
      <button class="bar-btn" title="Duplicate" onclick="dupeBlock(this)">
        <i class="fas fa-copy"></i>
      </button>
      <span class="bar-sep"></span>
      <button class="bar-btn danger" title="Delete block" onclick="deleteBlock(this)">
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
        scheduleAutoSave();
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
  /* ═══════════════════════════════════════════════════════
   RESTORE PREVIOUS DESIGN OR LOAD DEFAULT TEMPLATE
   ═══════════════════════════════════════════════════════ */

    const restored = restoreDesign();

    if (!restored) {
        initializeCampaignEditor();
    }

    initializeDesignPersistence();
});

/* ══════════════════════════════════════════════════════
   DEFAULT TEMPLATE
══════════════════════════════════════════════════════ */
function loadDefaultTemplate() {

    const canvas = cv();

    if (!canvas) return;

    const defaults = [
        'nav',
        'hero',
        'image',
        'text',
        'columns',
        'button',
        'divider',
        'social',
        'footer'
    ];

    defaults.forEach(type => {
        canvas.appendChild(createBlock(type));
    });

    rebuildDropZones();

    hideEmpty();

    // Save the initial template immediately
    scheduleAutoSave();

    showToast(
        'Customize the template to your taste',
        'fa-magic'
    );
}




/* ══════════════════════════════════════════════════════
   BULLETPROOF BLOCK ACTIONS — FAILSALFE FOR PREMIUM SaaS
══════════════════════════════════════════════════════ */

// Safe fallback for cv() canvas tracking reference lookup
if (typeof cv !== 'function') {
    window.cv = function() {
        return document.getElementById('canvas-email');
    };
}

// Automated lookup to find the element row targeted by the hovering toolbar actions bar
function getActiveToolbarBlock(elementRef) {
    // The hover button itself was clicked.
    // Find the .email-block that contains that button.
    if (elementRef && typeof elementRef.closest === 'function') {
        const block = elementRef.closest('.email-block');

        if (block) {
            return block;
        }
    }

    // Fallback to the currently selected block.
    if (typeof selectedBlock !== 'undefined' &&
        selectedBlock &&
        cv().contains(selectedBlock)) {
        return selectedBlock;
    }

    return cv().querySelector('.email-block.selected');
}

function moveBlock(elementRef, dir) {
    try {
        const b = getActiveToolbarBlock(elementRef);
        if (!b) return;

        pushUndo();

        const all = [...cv().querySelectorAll('.email-block')];
        const i = all.indexOf(b);

        if (dir === -1 && i > 0) {
            all[i - 1].before(b);
            showToast('Moved section up', 'fa-arrow-up');
        }
        else if (dir === 1 && i < all.length - 1) {
            all[i + 1].after(b);
            showToast('Moved section down', 'fa-arrow-down');
        }

        rebuildDropZones();
        scheduleAutoSave();
        selectBlock(b);

        b.style.outline = '2px solid #005bff';
        setTimeout(() => b.style.outline = '', 400);

    } catch (err) {
        console.error('moveBlock error:', err);
    }
}

function editBlock(elementRef) {
    try {
        const b = getActiveToolbarBlock(elementRef);
        if (!b) return;

        selectBlock(b);

        const styleTab = document.querySelector('.rp-tab:nth-child(2)');

        if (styleTab) {
            switchRpTab('style', styleTab);
        }

    } catch (err) {
        console.error('editBlock error:', err);
    }
}

function dupeBlock(elementRef) {
    try {
        const b = getActiveToolbarBlock(elementRef);
        if (!b) return;

        pushUndo();

        const clone = b.cloneNode(true);

        // Give the duplicated block its own ID
        const freshBlockId = 'blk' + (++blockCount);
        clone.dataset.blockId = freshBlockId;

        // Remove temporary editor states
        clone.classList.remove(
            'selected',
            'dragging',
            'drop-above',
            'drop-below'
        );

        clone.style.outline = '';
        clone.style.opacity = '1';

        // No need to rewrite onclick handlers.
        // They already use `this`.

        b.after(clone);

        rebuildDropZones();
        scheduleAutoSave();

        // Important: don't use rewireBlocks() here.
        // createBlock() already wires new blocks,
        // and cloneNode() preserves the existing DOM handlers only
        // if they were inline onclick handlers.
        
        selectBlock(clone);

        clone.style.outline = '2px solid #16a34a';

        setTimeout(() => {
            clone.style.outline = '';
        }, 400);

        showToast('Section duplicated', 'fa-copy');

    } catch (err) {
        console.error('dupeBlock error:', err);
    }
}

/* =========================================================
   DELETE BLOCK — CUSTOM CONFIRMATION MODAL
========================================================= */

let blockPendingDeletion = null;

function deleteBlock(elementRef) {

    try {

        const b = getActiveToolbarBlock(elementRef);

        if (!b) {
            return;
        }

        /*
         * Store the block temporarily.
         * The actual deletion happens only after
         * the user clicks "Delete Block" in the modal.
         */

        blockPendingDeletion = b;

        const modal = document.getElementById('deleteConfirmModal');

        if (!modal) {
            console.error('Delete confirmation modal not found.');
            return;
        }

        modal.classList.add('show');

    } catch (err) {

        console.error('deleteBlock error:', err);

    }

}







/* =========================================================
   DELETE CONFIRMATION MODAL CONTROLS
========================================================= */

document.addEventListener('DOMContentLoaded', () => {

    const modal = document.getElementById('deleteConfirmModal');

    const cancelBtn = document.getElementById('deleteCancelBtn');

    const confirmBtn = document.getElementById('deleteConfirmBtn');

    if (!modal || !cancelBtn || !confirmBtn) {
        return;
    }


    /* -----------------------------------------------------
       CANCEL
    ----------------------------------------------------- */

    cancelBtn.addEventListener('click', () => {

        closeDeleteConfirmModal();

    });


    /* -----------------------------------------------------
       CONFIRM DELETE
    ----------------------------------------------------- */

    confirmBtn.addEventListener('click', () => {

        if (!blockPendingDeletion) {
            closeDeleteConfirmModal();
            return;
        }

        const b = blockPendingDeletion;


        /*
         * Create undo state BEFORE removing the block.
         */

        pushUndo();


        /*
         * Clear selection if this is the selected block.
         */

        if (selectedBlock === b) {

            selectedBlock = null;

            showNoSel();

        }


        /*
         * Remove the actual block.
         */

        b.remove();


        /*
         * Rebuild editor drop zones.
         */

        rebuildDropZones();


        /*
         * Show empty canvas if this was the
         * last remaining block.
         */

        showEmptyIfNeeded();


        /*
         * Clear pending deletion reference.
         */

        blockPendingDeletion = null;


        /*
         * Close modal.
         */

        closeDeleteConfirmModal();


        /*
         * Notify user.
         */

        showToast(
            'Section removed',
            'fa-trash'
        );

    });


    /* -----------------------------------------------------
       CLICK OUTSIDE MODAL
    ----------------------------------------------------- */

    modal.addEventListener('click', (e) => {

        if (e.target === modal) {

            closeDeleteConfirmModal();

        }

    });


    /* -----------------------------------------------------
       ESCAPE KEY
    ----------------------------------------------------- */

    document.addEventListener('keydown', (e) => {

        if (e.key === 'Escape' && modal.classList.contains('show')) {

            closeDeleteConfirmModal();

        }

    });

});


/* =========================================================
   CLOSE DELETE MODAL
========================================================= */

function closeDeleteConfirmModal() {

    const modal = document.getElementById('deleteConfirmModal');

    if (!modal) {
        return;
    }

    modal.classList.remove('show');

    blockPendingDeletion = null;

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

      scheduleAutoSave();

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

            addColorPicker(
                pf,
                'Background',
                b.querySelector('.eb-nav'),
                'background',
                '#ffffff'
            );

            addColorPicker(
                pf,
                'Link color',
                b.querySelector('.nav-links a'),
                'color',
                '#555555'
            );

            addTextInput(
                pf,
                'Brand name',
                b.querySelector('.nav-logo')
            );

            addLineHeight(
                pf,
                'Line Height',
                b.querySelectorAll('.nav-logo, .nav-links a')
            );

            addAlignRow(
                pf,
                b.querySelector('.eb-nav')
            );

            addNote(
                pf,
                'Adjust the navigation alignment, text, colors and spacing.'
            );

            break;
    case 'hero':
    addColorPicker(
        pf,
        'Background',
        b.querySelector('.eb-hero'),
        'background',
        '#0f2027'
    );

    addFontSize(
        pf,
        b.querySelector('.eb-hero h1')
    );

    addLineHeight(
        pf,
        'Heading Line Height',
        b.querySelector('.eb-hero h1')
    );

    addLineHeight(
        pf,
        'Text Line Height',
        b.querySelector('.eb-hero p')
    );

    addColorPicker(
        pf,
        'Heading color',
        b.querySelector('.eb-hero h1'),
        'color',
        '#ffffff'
    );

    addColorPicker(
        pf,
        'Text color',
        b.querySelector('.eb-hero p'),
        'color',
        '#ffffff'
    );

    addColorPicker(
        pf,
        'Button color',
        b.querySelector('.eb-hero a'),
        'background',
        '#18b876'
    );

    addTextInput(
        pf,
        'Button label',
        b.querySelector('.eb-hero a')
    );

    addTextInput(
        pf,
        'Button URL',
        b.querySelector('.eb-hero a'),
        'href'
    );

    addAlignRow(
        pf,
        b.querySelector('.eb-hero')
    );

    break;
  case 'header':
    addColorPicker(
        pf,
        'Background',
        b.querySelector('.eb-header'),
        'background',
        '#18b876'
    );

    addFontSize(
        pf,
        b.querySelector('.eb-header h1')
    );

    addLineHeight(
        pf,
        'Heading Line Height',
        b.querySelector('.eb-header h1')
    );

    addLineHeight(
        pf,
        'Text Line Height',
        b.querySelector('.eb-header p')
    );

    addColorPicker(
        pf,
        'Heading color',
        b.querySelector('.eb-header h1'),
        'color',
        '#ffffff'
    );

    addColorPicker(
        pf,
        'Text color',
        b.querySelector('.eb-header p'),
        'color',
        '#ffffff'
    );

    addAlignRow(
        pf,
        b.querySelector('.eb-header')
    );

    break;
    case 'text':
    addFontSize(pf, b.querySelector('.eb-text p'));

    addLineHeight(
        pf,
        'Line Height',
        b.querySelector('.eb-text p')
    );

    addColorPicker(
        pf,
        'Text color',
        b.querySelector('.eb-text p'),
        'color',
        '#374151'
    );

    addColorPicker(
        pf,
        'Background',
        b.querySelector('.eb-text'),
        'background',
        '#ffffff'
    );

    addAlignRow(pf, b.querySelector('.eb-text'));

    addNote(
        pf,
        'Click the text on the canvas to edit it inline.'
    );
    break;
    case 'button':

            addTextInput(
                pf,
                'Button label',
                b.querySelector('.eb-button a')
            );

            addTextInput(
                pf,
                'Button URL',
                b.querySelector('.eb-button a'),
                'href'
            );

            addColorPicker(
                pf,
                'Button color',
                b.querySelector('.eb-button a'),
                'background',
                '#18b876'
            );

            addColorPicker(
                pf,
                'Text color',
                b.querySelector('.eb-button a'),
                'color',
                '#ffffff'
            );

            addLineHeight(
                pf,
                'Line Height',
                b.querySelector('.eb-button a')
            );

            addAlignRow(
                pf,
                b.querySelector('.eb-button')
            );

            addRange(
                pf,
                'Border radius',
                b.querySelector('.eb-button a'),
                'borderRadius',
                0,
                40,
                2,
                'px'
            );

            addRange(
                pf,
                'Padding top/bottom',
                b.querySelector('.eb-button a'),
                'paddingTop',
                6,
                30,
                2,
                'px'
            );

            break;
    case 'image':

            addNote(
                pf,
                'Click the image on the canvas to upload from your computer.'
            );

            addUrlInput(
                pf,
                'Or paste image URL',
                b.querySelector('.eb-image img'),
                'src'
            );

            addTextInput(
                pf,
                'Alt text',
                b.querySelector('.eb-image img'),
                'alt'
            );

            addRange(
                pf,
                'Max height',
                b.querySelector('.eb-image img'),
                'maxHeight',
                80,
                500,
                10,
                'px'
            );

            addAlignRow(
                pf,
                b.querySelector('.eb-image')
            );

            break;
    case 'image-text':
        addUrlInput(
            pf,
            'Image URL',
            b.querySelector('.it-img img'),
            'src'
        );

        addColorPicker(
            pf,
            'Background',
            b.querySelector('.eb-image-text'),
            'background',
            '#ffffff'
        );

        addFontSize(
            pf,
            b.querySelector('.it-body h3')
        );

        addLineHeight(
            pf,
            'Heading Line Height',
            b.querySelector('.it-body h3')
        );

        addLineHeight(
            pf,
            'Text Line Height',
            b.querySelector('.it-body p')
        );

        addColorPicker(
            pf,
            'Heading color',
            b.querySelector('.it-body h3'),
            'color',
            '#111111'
        );

        addColorPicker(
            pf,
            'Text color',
            b.querySelector('.it-body p'),
            'color',
            '#555555'
        );

        addFontSize(
            pf,
            b.querySelector('.it-body p')
        );

        break;
    case 'columns':
        addColorPicker(
            pf,
            'Background',
            b.querySelector('.eb-columns'),
            'background',
            '#ffffff'
        );

        addColorPicker(
            pf,
            'Icon color',
            b.querySelector('.col-icon'),
            'color',
            '#18b876'
        );

        addFontSize(
            pf,
            b.querySelector('.eb-col h4')
        );

        addLineHeight(
            pf,
            'Line Height',
            b.querySelectorAll('.eb-col h4, .eb-col p')
        );

        addColorPicker(
            pf,
            'Heading color',
            b.querySelector('.eb-col h4'),
            'color',
            '#111111'
        );

        addColorPicker(
            pf,
            'Text color',
            b.querySelector('.eb-col p'),
            'color',
            '#666666'
        );

        addNote(
            pf,
            'Click headings and text on the canvas to edit them inline.'
        );

        break;
    case 'three-col':
        addColorPicker(
            pf,
            'Background',
            b.querySelector('.eb-three-col'),
            'background',
            '#ffffff'
        );

        addColorPicker(
            pf,
            'Icon color',
            b.querySelector('.col-icon'),
            'color',
            '#18b876'
        );

        addFontSize(
            pf,
            b.querySelector('.eb-col h4')
        );

        addLineHeight(
            pf,
            'Line Height',
            b.querySelectorAll('.eb-col h4, .eb-col p')
        );

        addColorPicker(
            pf,
            'Heading color',
            b.querySelector('.eb-col h4'),
            'color',
            '#111111'
        );

        addColorPicker(
            pf,
            'Text color',
            b.querySelector('.eb-col p'),
            'color',
            '#666666'
        );

        addNote(
            pf,
            'Click headings and text on the canvas to edit them inline.'
        );

        break;
    case 'stats':
        addColorPicker(
            pf,
            'Background',
            b.querySelector('.eb-stats'),
            'background',
            '#f9fafb'
        );

        addLineHeight(
            pf,
            'Line Height',
            b.querySelectorAll('.stat-num, .stat-lbl')
        );

        addColorPicker(
            pf,
            'Number color',
            b.querySelector('.stat-num'),
            'color',
            '#18b876'
        );

        addColorPicker(
            pf,
            'Label color',
            b.querySelector('.stat-lbl'),
            'color',
            '#888888'
        );

        addColorPicker(
            pf,
            'Top border color',
            b.querySelector('.eb-stats'),
            'borderTopColor',
            '#18b876'
        );

        addNote(
            pf,
            'Click numbers and labels on the canvas to edit them inline.'
        );

        break;
    case 'social':

        addColorPicker(
            pf,
            'Background',
            b.querySelector('.eb-social'),
            'background',
            '#f9fafb'
        );

        addColorPicker(
            pf,
            'Text color',
            b.querySelector('.eb-social p'),
            'color',
            '#888888'
        );

        addAlignRow(
            pf,
            b.querySelector('.eb-social')
        );

        renderSocialControls(pf, b);

        addNote(
            pf,
            'Add your social networks and paste the URL customers should visit.'
        );

        break;
    case 'divider':

            addColorPicker(
                pf,
                'Line color',
                b.querySelector('.eb-divider hr'),
                'borderTopColor',
                '#e5e7eb'
            );

            addRange(
                pf,
                'Thickness',
                b.querySelector('.eb-divider hr'),
                'borderTopWidth',
                1,
                8,
                1,
                'px'
            );

            addRange(
                pf,
                'Spacing',
                b.querySelector('.eb-divider'),
                'paddingTop',
                4,
                40,
                2,
                'px'
            );

            addAlignRow(
                pf,
                b.querySelector('.eb-divider')
            );

            break;
  case 'spacer':

            addRange(
                pf,
                'Height',
                b.querySelector('.eb-spacer'),
                'height',
                8,
                160,
                4,
                'px'
            );

            addColorPicker(
                pf,
                'Background',
                b.querySelector('.eb-spacer'),
                'background',
                'transparent'
            );

            break;
  case 'footer':
      addColorPicker(
          pf,
          'Background',
          b.querySelector('.eb-footer'),
          'background',
          '#1e293b'
      );

      addLineHeight(
          pf,
          'Line Height',
          b.querySelectorAll(
              '.footer-brand, .footer-addr, .footer-links a'
          )
      );

      addColorPicker(
          pf,
          'Brand name color',
          b.querySelector('.footer-brand'),
          'color',
          '#ffffff'
      );

      addColorPicker(
          pf,
          'Address color',
          b.querySelector('.footer-addr'),
          'color',
          '#888888'
      );

      addColorPicker(
          pf,
          'Links color',
          b.querySelector('.footer-links a'),
          'color',
          '#aaaaaa'
      );

      addAlignRow(
          pf,
          b.querySelector('.eb-footer')
      );

      break;
  }

  const del = document.createElement('button');
  del.className = 'delete-block-btn';
  del.style.marginTop = '20px';
  del.innerHTML = '<i class="fas fa-trash-alt"></i> Delete block';
  del.onclick = () => deleteBlock(b);
  pf.appendChild(del);
}





function renderSocialControls(container, block) {

    const group = mkG(container, 'Social Networks');

    const list = document.createElement('div');
    list.className = 'social-editor-list';

    group.appendChild(list);

    const socialLinks = block.querySelector('.social-links');

    function refresh() {
        list.innerHTML = '';

        socialLinks.querySelectorAll('.soc-btn').forEach((link, index) => {

            const platform =
                link.dataset.social || 'custom';

            const config =
                SOCIAL_PLATFORMS[platform] || {
                    name: 'Custom',
                    icon: 'fas fa-link',
                    color: '#18b876',
                    placeholder: 'https://example.com'
                };

            const item = document.createElement('div');

            item.className = 'social-editor-item';

            item.innerHTML = `
                <div class="social-editor-header">

                    <div class="social-editor-platform">
                        <span
                            class="social-editor-icon"
                            style="background:${link.style.background || config.color}"
                        >
                            <i class="${config.icon}"></i>
                        </span>

                        <strong>${config.name}</strong>
                    </div>

                    <button
                        type="button"
                        class="social-remove-btn"
                        title="Remove social"
                    >
                        <i class="fas fa-trash"></i>
                    </button>

                </div>

                <select class="prop-input social-platform-select">

                    ${Object.entries(SOCIAL_PLATFORMS)
                        .map(([key, value]) => `
                            <option
                                value="${key}"
                                ${key === platform ? 'selected' : ''}
                            >
                                ${value.name}
                            </option>
                        `)
                        .join('')}

                    <option
                        value="custom"
                        ${platform === 'custom' ? 'selected' : ''}
                    >
                        Custom
                    </option>

                </select>

                <input
                    type="url"
                    class="prop-input social-url-input"
                    placeholder="${config.placeholder || 'https://example.com'}"
                    value="${link.getAttribute('href') || ''}"
                >
            `;

            const select =
                item.querySelector('.social-platform-select');

            const urlInput =
                item.querySelector('.social-url-input');

            const removeBtn =
                item.querySelector('.social-remove-btn');

            select.addEventListener('change', () => {

                pushUndo();

                const selected =
                    select.value;

                const selectedConfig =
                    SOCIAL_PLATFORMS[selected];

                if (selectedConfig) {

                    link.dataset.social = selected;

                    link.setAttribute(
                        'aria-label',
                        selectedConfig.name
                    );

                    link.style.background =
                        selectedConfig.color;

                    const icon =
                        link.querySelector('i');

                    if (icon) {
                        icon.className =
                            selectedConfig.icon;
                    }

                    urlInput.placeholder =
                        selectedConfig.placeholder;

                } else {

                    link.dataset.social = 'custom';

                    link.setAttribute(
                        'aria-label',
                        'Social link'
                    );

                    link.style.background =
                        '#18b876';

                    const icon =
                        link.querySelector('i');

                    if (icon) {
                        icon.className =
                            'fas fa-link';
                    }

                    urlInput.placeholder =
                        'https://example.com';
                }

                refresh();
            });

            urlInput.addEventListener('change', () => {

                pushUndo();

                let url =
                    urlInput.value.trim();

                if (
                    url &&
                    !/^https?:\/\//i.test(url)
                ) {
                    url = 'https://' + url;
                }

                link.setAttribute(
                    'href',
                    url || '#'
                );
            });

            removeBtn.addEventListener('click', () => {

                pushUndo();

                link.remove();

                refresh();

                showToast(
                    'Social link removed',
                    'fa-trash'
                );
            });

            list.appendChild(item);
        });

        const addBtn =
            document.createElement('button');

        addBtn.type = 'button';

        addBtn.className =
            'add-social-btn';

        addBtn.innerHTML = `
            <i class="fas fa-plus"></i>
            Add Social Network
        `;

        addBtn.addEventListener('click', () => {

            pushUndo();

            const link =
                document.createElement('a');

            link.href = 'https://example.com';

            link.target = '_blank';

            link.rel =
                'noopener noreferrer';

            link.className =
                'soc-btn';

            link.dataset.social =
                'facebook';

            link.setAttribute(
                'aria-label',
                'Facebook'
            );

            link.style.background =
                SOCIAL_PLATFORMS.facebook.color;

            link.innerHTML = `
                <i class="${SOCIAL_PLATFORMS.facebook.icon}"></i>
            `;

            socialLinks.appendChild(link);

            refresh();

            showToast(
                'Social network added',
                'fa-plus-circle'
            );
        });

        list.appendChild(addBtn);
    }

    refresh();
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

    const row = document.createElement('div');
    row.className = 'align-group';

    ['left', 'center', 'right'].forEach(a => {
        const btn = document.createElement('button');
        btn.className = 'align-btn';
        btn.title = a;

        btn.innerHTML = `<i class="fas fa-align-${a}"></i>`;

        // Detect current alignment
        const currentAlign =
            target?.dataset.blockAlign ||
            target?.style.textAlign ||
            'left';

        if (currentAlign === a) {
            btn.classList.add('active');
        }

        btn.onclick = () => {
            if (!target) return;

            pushUndo();

            applyBlockAlignment(target, a);

            row.querySelectorAll('.align-btn')
                .forEach(x => x.classList.remove('active'));

            btn.classList.add('active');
        };

        row.appendChild(btn);
    });

    g.appendChild(row);
}


function applyBlockAlignment(block, alignment) {
    if (!block) return;

    // Save alignment state
    block.dataset.blockAlign = alignment;

    // Standard text alignment
    block.style.textAlign = alignment;

    // Convert alignment into flex alignment
    const flexMap = {
        left: 'flex-start',
        center: 'center',
        right: 'flex-end'
    };

    const flexAlignment = flexMap[alignment];

    /*
     * Handle common flex-based elements.
     */
    block.querySelectorAll(
        '.social-links, .footer-social, .nav-links'
    ).forEach(el => {
        el.style.justifyContent = flexAlignment;
    });

    /*
     * Handle icon containers.
     */
    block.querySelectorAll(
        '.col-icon, .social-links, .footer-social, .soc-btn'
    ).forEach(el => {
        el.style.textAlign = alignment;
    });

    /*
     * Handle block-level images.
     */
    block.querySelectorAll('img').forEach(img => {
        if (alignment === 'left') {
            img.style.marginLeft = '0';
            img.style.marginRight = 'auto';
        }

        if (alignment === 'center') {
            img.style.marginLeft = 'auto';
            img.style.marginRight = 'auto';
        }

        if (alignment === 'right') {
            img.style.marginLeft = 'auto';
            img.style.marginRight = '0';
        }
    });

    /*
     * Handle icon elements.
     */
    block.querySelectorAll(
        '.col-icon i, .eb-social i, .footer-social i, .soc-btn i'
    ).forEach(icon => {
        icon.style.textAlign = alignment;
    });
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



function addLineHeight(container, label, elements) {
    const g = mkG(container, label || 'Line Height');

    const row = document.createElement('div');
    row.className = 'range-row';

    const inp = document.createElement('input');
    inp.type = 'range';
    inp.min = 1;
    inp.max = 3;
    inp.step = 0.05;

    const val = document.createElement('span');
    val.className = 'range-val';

    // Use the first text element as the initial reference
    const first = Array.isArray(elements) ? elements[0] : elements;
    let current = 1.5;

    if (first) {
        const computed = getComputedStyle(first).lineHeight;
        const fontSize = parseFloat(getComputedStyle(first).fontSize);

        if (computed === 'normal') {
            current = 1.5;
        } else {
            const px = parseFloat(computed);
            if (px && fontSize) {
                current = px / fontSize;
            }
        }
    }

    current = Math.min(3, Math.max(1, current));

    inp.value = current;
    val.textContent = current.toFixed(2);

    inp.addEventListener('mousedown', () => pushUndo());

    inp.addEventListener('input', () => {
        const lineHeight = parseFloat(inp.value);

        const targets = Array.isArray(elements)
            ? elements
            : [elements];

        targets.forEach(el => {
            if (el) {
                el.style.lineHeight = lineHeight;
            }
        });

        val.textContent = lineHeight.toFixed(2);
    });

    row.appendChild(inp);
    row.appendChild(val);
    g.appendChild(row);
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
function fmt(cmd, val) {

    const selection = window.getSelection();

    if (!selection || selection.rangeCount === 0) {
        return;
    }

    if (cmd === 'bold') {

        const range = selection.getRangeAt(0);

        if (range.collapsed) {
            document.execCommand('bold', false, null);
            return;
        }

        document.execCommand('bold', false, null);

        // Normalize browser-generated <b>/<strong> elements
        const root = range.commonAncestorContainer.nodeType === Node.TEXT_NODE
            ? range.commonAncestorContainer.parentElement
            : range.commonAncestorContainer;

        if (root) {
            root.querySelectorAll('b, strong').forEach(el => {
                el.style.fontWeight = '700';
            });
        }

        return;
    }

    document.execCommand(cmd, false, val || null);
}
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

        /* Prevent duplicate event listeners */
        if (b.dataset.editorWired === 'true') {
            return;
        }

        b.dataset.editorWired = 'true';


        /* CLICK */

        b.addEventListener('click', e => {

            if (e.target.closest('.block-hover-bar')) {
                return;
            }

            selectBlock(b);
        });


        /* DRAG START */

        b.addEventListener('dragstart', e => {

            dragSrcBlock = b;
            dragSrcType = null;

            e.dataTransfer.effectAllowed = 'move';

            e.dataTransfer.setData(
                'text/plain',
                b.dataset.blockId || ''
            );

            setTimeout(() => {
                b.classList.add('dragging');
            }, 0);

            e.stopPropagation();
        });


        /* DRAG END */

        b.addEventListener('dragend', () => {

            b.classList.remove('dragging');

            dragSrcBlock = null;

            clearAllDropIndicators();
        });


        /* DRAG OVER */

        b.addEventListener('dragover', e => {

            if (!dragSrcBlock || dragSrcBlock === b) {
                return;
            }

            e.preventDefault();

            e.stopPropagation();

            const rect = b.getBoundingClientRect();

            clearAllDropIndicators();

            b.classList.add(
                e.clientY < rect.top + rect.height / 2
                    ? 'drop-above'
                    : 'drop-below'
            );
        });


        /* DRAG LEAVE */

        b.addEventListener('dragleave', () => {

            b.classList.remove(
                'drop-above',
                'drop-below'
            );
        });


        /* DROP */

        b.addEventListener('drop', e => {

            if (!dragSrcBlock || dragSrcBlock === b) {
                return;
            }

            e.preventDefault();
            e.stopPropagation();

            pushUndo();

            const rect = b.getBoundingClientRect();

            b.parentNode.insertBefore(
                dragSrcBlock,
                e.clientY < rect.top + rect.height / 2
                    ? b
                    : b.nextSibling
            );

            clearAllDropIndicators();

            rebuildDropZones();

            scheduleAutoSave();

            showToast(
                'Block moved',
                'fa-arrows-alt-v'
            );
        });

    });


    rebuildDropZones();
    scheduleAutoSave();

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
        showToast('Add blocks first!', 'fa-exclamation-circle');
        return;
    }

    const clone = cv().cloneNode(true);

    // Remove editor-only controls
    clone.querySelectorAll(
        '.block-hover-bar, .drop-zone'
    ).forEach(el => el.remove());

    clone.querySelectorAll('.email-block').forEach(el => {
        el.style.outline = 'none';
    });

    // Convert social Font Awesome icons
    // into self-contained inline SVG icons.
    clone.querySelectorAll('.social-links a').forEach(link => {

        const platform =
            link.dataset.social || 'custom';

        const svg =
            SOCIAL_SVG_ICONS[platform] ||
            SOCIAL_SVG_ICONS.custom;

        const icon =
            link.querySelector('i');

        if (icon) {
            icon.outerHTML = svg;
        }

        link.style.display = 'inline-block';
        link.style.textDecoration = 'none';

        link.setAttribute(
            'target',
            '_blank'
        );

        link.setAttribute(
            'rel',
            'noopener noreferrer'
        );

        if (!link.getAttribute('href')) {
            link.setAttribute('href', '#');
        }
    });

    // Remove editor-only file inputs
    clone.querySelectorAll(
        'input[type="file"]'
    ).forEach(el => el.remove());

    document.getElementById('save-html').value =
        clone.innerHTML;

    document.getElementById('save-subject').value =
        cv()
            .querySelector('[contenteditable]')
            ?.textContent
            ?.trim() || '';

    document.getElementById('save-form').submit();
}






/* ══════════════════════════════════════════════════════
   PREVIEW MODULE: SAAS MODAL WORKSPACE LIFE-CYCLE
══════════════════════════════════════════════════════ */
function previewEmail() {
  // Safe helper to target fallback canvas locator elements 
  const getCanvasElement = () => {
    if (typeof cv === 'function') return cv();
    return document.getElementById('canvas-email');
  };

  const canvasMailNode = getCanvasElement();

  // Validate item checklist rows count parameters
  if (!canvasMailNode || !canvasMailNode.querySelectorAll('.email-block').length) {
    if (typeof showToast === 'function') {
      showToast('Add blocks first!', 'fa-exclamation-circle');
    } else {
      alert('Add blocks first before launching previews!');
    }
    return;
  }

  // Target modal portal DOM node targets
  const previewPortal = document.getElementById("mpPreviewPortal");
  const iframeSandbox = document.getElementById("emailPreviewSandboxEngine");
  const btnDesktop = document.getElementById("toggleDesktopView");
  const btnMobile = document.getElementById("toggleMobileView");
  const btnClose = document.getElementById("closePreviewPortal");
  const viewportWrapper = document.getElementById("previewViewportWrapper");

  // 1. Clone dynamic workspace container mapping filters
  const clone = canvasMailNode.cloneNode(true);


  clone.querySelectorAll('.social-links a').forEach(link => {

    const platform =
        link.dataset.social || 'custom';

    const svg =
        SOCIAL_SVG_ICONS[platform] ||
        SOCIAL_SVG_ICONS.custom;

    const icon =
        link.querySelector('i');

    if (icon) {
        icon.outerHTML = svg;
    }

    link.style.display = 'inline-flex';
    link.style.alignItems = 'center';
    link.style.justifyContent = 'center';
    link.style.textDecoration = 'none';

    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');

    if (!link.getAttribute('href')) {
        link.setAttribute('href', '#');
    }
  });

  // Remove structural drag handle grids and active boundaries indicators
  clone.querySelectorAll('.block-hover-bar, .drop-zone').forEach(el => el.remove());

  // Deep-clean editor properties but retain custom element styles
  clone.querySelectorAll('.email-block').forEach(el => {
    el.style.outline = 'none';
    el.style.cursor  = 'default';
    el.removeAttribute('draggable');
    el.removeAttribute('data-block-id');
    el.removeAttribute('data-block-type');
    el.classList.remove('selected', 'dragging', 'drop-above', 'drop-below');
  });

  // Freeze editing strings fields context layouts 
  clone.querySelectorAll('[contenteditable]').forEach(el => {
    el.removeAttribute('contenteditable');
  });


  clone.querySelectorAll('.social-links a').forEach(link => {
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');

    if (!link.getAttribute('href')) {
        link.setAttribute('href', '#');
    }
  });




  document.addEventListener('click', function(e) {

    const socialLink =
        e.target.closest('.social-links a');

    if (!socialLink) return;

    // Allow links to work normally inside Preview,
    // but prevent accidental navigation while editing.
    if (document.getElementById('canvas-email')?.contains(socialLink)) {
        e.preventDefault();

        const block =
            socialLink.closest('.email-block');

        if (block) {
            selectBlock(block);
        }
    }
});

  // Clear file pickers
  clone.querySelectorAll('input[type=file]').forEach(el => el.remove());

  // Parse active workspace frame styling guidelines
  const canvasBg = document.getElementById('canvas-email').style.background || '#ffffff';
  const areaBg   = document.getElementById('canvas-area').style.background  || '#e8e8e8';
  const globalFontFamily = document.getElementById('canvas-email').style.fontFamily || 'Inter, sans-serif';

  // 2. Compile HTML Document String
  const sandboxDocumentCompiledPayload = `<!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="https://cloudflare.com">
    <link href="https://googleapis.com" rel="stylesheet">
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        background: ${canvasBg}; /* Inside the iframe, background matches the email backdrop color */
        padding: 20px;
        font-family: ${globalFontFamily};
        -webkit-font-smoothing: antialiased;
        overflow-x: hidden;
      }
      .wrapper {
        width: 100%;
        max-width: 600px;
        margin: 0 auto;
        background: ${canvasBg};
      }
      /* --- Custom Email Blocks Framework Components Base Layout Tokens --- */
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
      .img-upload-zone{display:none !important;} 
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
      
      /* --- Responsive Mobile Viewport Adaptations Inside Sandbox --- */
      @media (max-width: 480px) {
        body { padding: 10px; }
        .eb-nav { padding: 12px 16px; flex-direction: column; gap: 10px; }
        .eb-hero, .eb-header, .eb-text, .eb-footer { padding: 32px 20px; }
        .eb-hero h1 { font-size: 24px; }
        .eb-image-text, .eb-columns, .eb-three-col, .eb-stats { flex-direction: column !important; }
        .it-img { width: 100% !important; height: 200px !important; }
        .eb-col { border-right: none !important; border-bottom: 1px solid #f2f2f2; padding: 16px; }
        .eb-stat { border-right: none !important; border-bottom: 1px solid #efefef; padding: 16px; }
      }
    </style>
  </head>
  <body>
    <div class="wrapper">${clone.innerHTML}</div>
  </body>
  </html>`;

  // 3. Inject Compiled HTML String Stream Into The Active Iframe Target Box
  previewPortal.classList.add("active");
  const iframeDoc = iframeSandbox.contentWindow.document;
  iframeDoc.open();
  iframeDoc.write(sandboxDocumentCompiledPayload);
  iframeDoc.close();

  // 4. Attach Interactive Device Toggle Event Drivers
  btnDesktop.addEventListener("click", function() {
    btnMobile.classList.remove("active");
    btnDesktop.classList.add("active");
    viewportWrapper.className = "mp-preview-viewport-scroller desktop-mode";
  });

  btnMobile.addEventListener("click", function() {
    btnDesktop.classList.remove("active");
    btnMobile.classList.add("active");
    viewportWrapper.className = "mp-preview-viewport-scroller mobile-mode";
  });

  // Modal Workspace Closure Event Handler
  btnClose.addEventListener("click", function() {
    previewPortal.classList.remove("active");
    iframeSandbox.src = "about:blank"; // Wipe memory profile space allocations safely
  });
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
    deleteBlock(selectedBlock);
    /* deleteBlock(selectedBlock.dataset.blockId); */
  }
});





// Global event router tracking mouse coordinates on your builder canvas
document.addEventListener("DOMContentLoaded", function() {
    const canvasBody = document.getElementById('canvas-email');
    const toolbar = document.getElementById('blockHoverActionsToolbar');
    
    if (canvasBody && toolbar) {
        canvasBody.addEventListener('mouseover', function(e) {
            const targetBlock = e.target.closest('.email-block');
            if (targetBlock) {
                const offsetTop = targetBlock.offsetTop;
                toolbar.style.top = `${offsetTop - 34}px`; 
                toolbar.style.right = `24px`; 
                toolbar.style.display = 'inline-flex';
                toolbar.setAttribute('data-active-block-id', targetBlock.getAttribute('data-block-id'));
            }
        });
    }
});










// ✦ SAFETY FALLBACK BRIDGE: Ensures cv() never crashes the toolbar if it is missing
if (typeof cv !== 'function') {
    window.cv = function() {
        return document.getElementById('canvas-email');
    };
}

// ✦ THE CANVAS TRACKER ENGINE: Automatically attaches the toolbar to your blocks
document.addEventListener("DOMContentLoaded", function() {
    const canvasBody = document.getElementById('canvas-email');
    const toolbar = document.getElementById('blockHoverActionsToolbar');
    
    if (canvasBody && toolbar) {
        // Track mouse movement across the email design area
        canvasBody.addEventListener('mouseover', function(e) {
            // Find if hovered element is a block. Looks for .email-block or fallback structural layers
            const targetBlock = e.target.closest('.email-block') || e.target.closest('[data-block-id]');
            
            if (targetBlock) {
                // Ensure the block safely has the class name we need to prevent future errors
                if (!targetBlock.classList.contains('email-block')) {
                    targetBlock.classList.add('email-block');
                }

                // Snap the floating toolbar badge position directly above the hovered block boundary
                const offsetTop = targetBlock.offsetTop;
                
                toolbar.style.top = `${offsetTop - 34}px`; 
                toolbar.style.right = `24px`; 
                toolbar.style.display = 'inline-flex';
                
                // Temporarily cache the block's identifier directly onto the toolbar container
                toolbar.setAttribute('data-active-block-id', targetBlock.getAttribute('data-block-id'));
            }
        });
        
        // Hide toolbar safely if mouse drifts completely out of the active canvas zone area
        document.getElementById('canvas-area').addEventListener('mouseleave', function() {
            toolbar.style.display = 'none';
        });
    }
});




/**
 * ✦ THE UNFREEZE FIX: Stub function to prevent pickTextColor from crashing the JS engine
 */
function pickTextColor() {
    const colorInput = document.getElementById('text-color-inp');
    if (colorInput) {
        colorInput.click(); // Programmatically open the color picker panel
    }
}










/* =========================================================
   PERSONALIZATION
   ========================================================= */

let personalizationSelection = null;


/**
 * Save the current text selection.
 *
 * This is important because clicking the personalization
 * button can cause the browser to lose the text selection.
 */
function savePersonalizationSelection() {
    const selection = window.getSelection();

    if (!selection || selection.rangeCount === 0) {
        return;
    }

    const range = selection.getRangeAt(0);

    personalizationSelection = range.cloneRange();
}


/**
 * Toggle the personalization dropdown.
 */
function togglePersonalizationMenu(event) {
    if (event) {
        event.stopPropagation();
    }

    /*
     * Save whatever text position the user currently has.
     */
    savePersonalizationSelection();

    const menu = document.getElementById('personalization-menu');

    if (!menu) {
        return;
    }

    menu.classList.toggle('show');
}


/**
 * Insert a personalization variable into the
 * currently selected/editable text area.
 */
function insertPersonalization(field) {

    const variables = {
        first_name: '{{first_name}}',
        last_name: '{{last_name}}',
        nickname: '{{nickname}}',
        email: '{{email}}',
        phone: '{{phone}}',
        company: '{{company}}'
    };

    const variable = variables[field];

    if (!variable) {
        return;
    }

    /*
     * Close the dropdown.
     */
    closePersonalizationMenu();

    /*
     * Restore the selection that existed before
     * the user clicked the personalization button.
     */
    if (personalizationSelection) {

        const selection = window.getSelection();

        selection.removeAllRanges();
        selection.addRange(personalizationSelection);
    }

    /*
     * Insert the variable.
     */
    insertTextAtSelection(variable);

    /*
     * Clear saved selection.
     */
    personalizationSelection = null;

    /*
     * Create an undo state if your editor supports
     * the existing history system.
     */
    if (typeof pushHistory === 'function') {
        pushHistory();
    }

    if (typeof showToast === 'function') {
        showToast('Personalization inserted');
    }
}


/**
 * Insert plain text at the current cursor position.
 *
 * This works inside contenteditable elements.
 */
function insertTextAtSelection(text) {

    const selection = window.getSelection();

    if (!selection) {
        return;
    }

    if (selection.rangeCount === 0) {
        return;
    }

    const range = selection.getRangeAt(0);

    /*
     * Make sure the cursor is actually inside
     * a contenteditable element.
     */
    let container = range.commonAncestorContainer;

    if (container.nodeType === Node.TEXT_NODE) {
        container = container.parentNode;
    }

    const editable = container.closest
        ? container.closest('[contenteditable="true"]')
        : null;

    if (!editable) {

        /*
         * If there is no active text block,
         * don't insert anything.
         */
        if (typeof showToast === 'function') {
            showToast('Select a text block first');
        }

        return;
    }

    /*
     * Delete currently selected text.
     */
    range.deleteContents();

    /*
     * Insert the personalization variable
     * as normal text.
     */
    const textNode = document.createTextNode(text);

    range.insertNode(textNode);

    /*
     * Move cursor to the end of inserted variable.
     */
    range.setStartAfter(textNode);
    range.collapse(true);

    selection.removeAllRanges();
    selection.addRange(range);

    /*
     * Keep focus inside the editable element.
     */
    editable.focus();
}


/**
 * Close personalization dropdown.
 */
function closePersonalizationMenu() {

    const menu = document.getElementById('personalization-menu');

    if (menu) {
        menu.classList.remove('show');
    }
}


/**
 * Close dropdown when clicking somewhere else.
 */
document.addEventListener('click', function(event) {

    const wrapper = event.target.closest('.tt-personalization');

    if (!wrapper) {
        closePersonalizationMenu();
    }

});







const SOCIAL_PLATFORMS = {
    facebook: {
        name: 'Facebook',
        icon: 'fab fa-facebook-f',
        color: '#1877f2',
        placeholder: 'https://facebook.com/yourpage'
    },

    instagram: {
        name: 'Instagram',
        icon: 'fab fa-instagram',
        color: '#e1306c',
        placeholder: 'https://instagram.com/yourusername'
    },

    twitter: {
        name: 'X / Twitter',
        icon: 'fab fa-x-twitter',
        color: '#000000',
        placeholder: 'https://x.com/yourusername'
    },

    tiktok: {
        name: 'TikTok',
        icon: 'fab fa-tiktok',
        color: '#000000',
        placeholder: 'https://tiktok.com/@yourusername'
    },

    youtube: {
        name: 'YouTube',
        icon: 'fab fa-youtube',
        color: '#ff0000',
        placeholder: 'https://youtube.com/@yourchannel'
    },

    linkedin: {
        name: 'LinkedIn',
        icon: 'fab fa-linkedin-in',
        color: '#0a66c2',
        placeholder: 'https://linkedin.com/in/yourusername'
    },

    whatsapp: {
        name: 'WhatsApp',
        icon: 'fab fa-whatsapp',
        color: '#25d366',
        placeholder: 'https://wa.me/1234567890'
    },

    telegram: {
        name: 'Telegram',
        icon: 'fab fa-telegram-plane',
        color: '#229ed9',
        placeholder: 'https://t.me/yourusername'
    },

    pinterest: {
        name: 'Pinterest',
        icon: 'fab fa-pinterest-p',
        color: '#e60023',
        placeholder: 'https://pinterest.com/yourusername'
    },

    snapchat: {
        name: 'Snapchat',
        icon: 'fab fa-snapchat-ghost',
        color: '#fffc00',
        placeholder: 'https://snapchat.com/add/username'
    },

    threads: {
        name: 'Threads',
        icon: 'fab fa-threads',
        color: '#000000',
        placeholder: 'https://threads.net/@username'
    },

    reddit: {
        name: 'Reddit',
        icon: 'fab fa-reddit-alien',
        color: '#ff4500',
        placeholder: 'https://reddit.com/user/username'
    },

    github: {
        name: 'GitHub',
        icon: 'fab fa-github',
        color: '#181717',
        placeholder: 'https://github.com/username'
    },

    discord: {
        name: 'Discord',
        icon: 'fab fa-discord',
        color: '#5865f2',
        placeholder: 'https://discord.com/users/username'
    },

    spotify: {
        name: 'Spotify',
        icon: 'fab fa-spotify',
        color: '#1db954',
        placeholder: 'https://open.spotify.com/user/username'
    },

    twitch: {
        name: 'Twitch',
        icon: 'fab fa-twitch',
        color: '#9146ff',
        placeholder: 'https://twitch.tv/username'
    },

    medium: {
        name: 'Medium',
        icon: 'fab fa-medium-m',
        color: '#000000',
        placeholder: 'https://medium.com/@username'
    }
};




const SOCIAL_SVG_ICONS = {
    facebook: `
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 24 24"
             width="20"
             height="20"
             fill="currentColor">
            <path d="M14 8h3V4h-3c-3.31 0-5 1.69-5 5v3H6v4h3v4h4v-4h3l1-4h-4V9c0-.66.34-1 1-1z"/>
        </svg>
    `,

    instagram: `
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 24 24"
             width="20"
             height="20"
             fill="currentColor">
            <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 2A3.75 3.75 0 0 0 4 7.75v8.5A3.75 3.75 0 0 0 7.75 20h8.5A3.75 3.75 0 0 0 20 16.25v-8.5A3.75 3.75 0 0 0 16.25 4h-8.5z"/>
            <circle cx="12" cy="12" r="4.25"/>
            <circle cx="17.5" cy="6.75" r="1.25"/>
        </svg>
    `,

    twitter: `
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 24 24"
             width="20"
             height="20"
             fill="currentColor">
            <path d="M18.9 2H22l-6.77 7.74L23.2 22h-6.24l-4.89-6.39L6.48 22H3.37l7.24-8.28L2.8 2h6.4l4.42 5.84L18.9 2zm-1.1 17.9h1.73L8.27 3.98H6.41L17.8 19.9z"/>
        </svg>
    `,

    tiktok: `
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 24 24"
             width="20"
             height="20"
             fill="currentColor">
            <path d="M16.5 3c.5 2.4 1.9 3.8 4.5 4v3.1c-1.5.1-2.9-.3-4.4-1.1v6.4c0 4.1-2.3 6.6-6 6.6-3.5 0-6.1-2.5-6.1-5.9 0-3.5 2.7-6 6.5-6.1v3.2c-1.8.1-3 1.1-3 2.8 0 1.6 1.1 2.7 2.7 2.7 1.7 0 2.7-1.1 2.7-3.3V3h3.1z"/>
        </svg>
    `,

    youtube: `
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 24 24"
             width="20"
             height="20"
             fill="currentColor">
            <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.8 31.8 0 0 0 0 12a31.8 31.8 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.8 31.8 0 0 0 24 12a31.8 31.8 0 0 0-.5-5.8zM9.6 15.9V8.1l6.5 3.9-6.5 3.9z"/>
        </svg>
    `,

    linkedin: `
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 24 24"
             width="20"
             height="20"
             fill="currentColor">
            <path d="M5.2 3A2.2 2.2 0 1 1 5.2 7.4 2.2 2.2 0 0 1 5.2 3zM3.4 9h3.6v11H3.4V9zm5.8 0h3.4v1.5h.1c.5-.9 1.7-1.8 3.5-1.8 3.7 0 4.4 2.4 4.4 5.5V20H17v-5.1c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V20H9.2V9z"/>
        </svg>
    `,

    whatsapp: `
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 24 24"
             width="20"
             height="20"
             fill="currentColor">
            <path d="M20.5 3.5A11.9 11.9 0 0 0 12.1 0C5.5 0 .1 5.3.1 11.9c0 2.1.6 4.1 1.6 5.9L0 24l6.4-1.7a12 12 0 0 0 5.7 1.5h.1c6.6 0 11.9-5.3 11.9-11.9 0-3.2-1.3-6.2-3.6-8.4zM12.1 21.7c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.8 1 1-3.7-.2-.4a9.8 9.8 0 0 1-1.5-5.2c0-5.4 4.4-9.8 9.8-9.8 2.6 0 5.1 1 6.9 2.9 1.9 1.8 2.9 4.3 2.9 6.9 0 5.5-4.4 9.9-9.8 9.9zm5.4-7.4c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-1.8-.9-3-1.6-4.2-3.7-.3-.5.3-.5.8-1.6.1-.2.1-.4 0-.6-.1-.2-.7-1.7-.9-2.3-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.7s1.1 3.1 1.3 3.3c.2.2 2.2 3.4 5.3 4.7.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.3-.6-.4z"/>
        </svg>
    `,

    telegram: `
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 24 24"
             width="20"
             height="20"
             fill="currentColor">
            <path d="M21.8 2.7 2.9 10c-1.3.5-1.3 1.2-.2 1.5l4.8 1.5 1.8 5.5c.2.6.1.8.8.8.5 0 .7-.2 1-.5l2.3-2.2 4.8 3.5c.9.5 1.5.3 1.7-.8l3.1-14.7c.3-1.4-.5-2-1.2-1.6zM8.3 12.6l10.7-6.7c.5-.3 1-.1.6.2l-8.8 7.9-.3 3.4-2.2-4.8z"/>
        </svg>
    `,

    pinterest: `
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 24 24"
             width="20"
             height="20"
             fill="currentColor">
            <path d="M12 1.5a10.5 10.5 0 0 0-3.8 20.3c-.1-1.7 0-3.7.4-5.4l1.4-6s-.4-.8-.4-2c0-1.9 1.1-3.3 2.5-3.3 1.2 0 1.8.9 1.8 2 0 1.2-.8 3-1.2 4.6-.3 1.4.7 2.5 2.1 2.5 2.5 0 4.2-2.6 4.2-6.4 0-3.3-2.4-5.7-5.9-5.7-4 0-6.4 3-6.4 6.1 0 1.2.5 2.5 1.1 3.2.1.1.1.2.1.4l-.4 1.6c-.1.5-.5.6-.8.4-1.8-.8-2.9-3.3-2.9-5.3 0-4.3 3.1-8.2 9-8.2 4.7 0 8.4 3.4 8.4 8 0 4.8-3 8.7-7.2 8.7-1.4 0-2.8-.7-3.2-1.6l-.9 3.4c-.3 1.3-1.1 2.9-1.6 3.9A10.5 10.5 0 1 0 12 1.5z"/>
        </svg>
    `,

    github: `
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 24 24"
             width="20"
             height="20"
             fill="currentColor">
            <path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.3c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.7-1.3-1.7-1.1-.8.1-.8.1-.8 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.6.1-3.2 0 0 1-.3 3.3 1.2a11.4 11.4 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.4-2.7 5.4-5.3 5.7.4.3.7 1 .7 2v3c0 .3.2.7.8.6A12 12 0 0 0 12 .5z"/>
        </svg>
    `,

    custom: `
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 24 24"
             width="20"
             height="20"
             fill="currentColor">
            <path d="M10.6 13.4a1 1 0 0 1-1.4-1.4l3.8-3.8a3 3 0 0 1 4.2 4.2l-1.4 1.4a1 1 0 1 0 1.4 1.4l1.4-1.4a5 5 0 0 0-7.1-7.1l-3.8 3.8a1 1 0 0 0 1.4 1.4l1.5-1.5a1 1 0 0 1 1.4 1.4l-1.4 1.6z"/>
            <path d="M13.4 10.6a1 1 0 0 1 1.4 1.4L11 15.8a3 3 0 0 1-4.2-4.2l1.4-1.4a1 1 0 1 0-1.4-1.4L5.4 10.2a5 5 0 0 0 7.1 7.1l3.8-3.8a1 1 0 0 0-1.4-1.4l-1.5 1.5a1 1 0 0 1-1.4-1.4l1.4-1.6z"/>
        </svg>
    `
};





/* =========================================================
   INLINE TEXT LINK EDITOR
   ========================================================= */

let savedLinkRange = null;
let editingInlineLink = null;


/* =========================================================
   OPEN LINK POPOVER
   ========================================================= */

/* function openLinkEditor() {

    const selection = window.getSelection();


    if (
        !selection ||
        selection.rangeCount === 0 ||
        selection.isCollapsed
    ) {

        showEditorMessage(
            'Please highlight the text you want to link.'
        );

        return;
    }


    const selectedText = selection.toString().trim();


    if (!selectedText) {

        showEditorMessage(
            'Please highlight the text you want to link.'
        );

        return;
    }


    const range = selection.getRangeAt(0);



    let node = range.commonAncestorContainer;


    if (node.nodeType === Node.TEXT_NODE) {
        node = node.parentElement;
    }


    const editable =
        node && node.closest
            ? node.closest('[contenteditable="true"]')
            : null;


    if (!editable) {

        showEditorMessage(
            'Please select text inside an editable text block.'
        );

        return;
    }

    savedLinkRange = range.cloneRange();



    editingInlineLink = findSelectedLink(range);


    const popover =
        document.getElementById('inline-link-popover');

    const selectedTextInput =
        document.getElementById('link-selected-text');

    const urlInput =
        document.getElementById('inline-link-url');

    const newTabInput =
        document.getElementById('link-open-new-tab');

    const applyButton =
        document.getElementById('apply-inline-link');

    const removeButton =
        document.getElementById('remove-inline-link');


    if (!popover) {

        console.error(
            'Link popover not found: #inline-link-popover'
        );

        return;
    }


 
    selectedTextInput.value = selectedText;



    if (editingInlineLink) {

        urlInput.value =
            editingInlineLink.getAttribute('href') || '';


        newTabInput.checked =
            editingInlineLink.getAttribute('target') === '_blank';


        applyButton.innerHTML =
            '<i class="fas fa-check"></i> Update Link';


        removeButton.style.display = 'inline-flex';

    }

    else {

        urlInput.value = '';

        newTabInput.checked = true;


        applyButton.innerHTML =
            '<i class="fas fa-check"></i> Add Link';


        removeButton.style.display = 'none';

    }



    hideLinkError();



    popover.classList.add('active');



    setTimeout(() => {

        urlInput.focus();

    }, 50);
} */


/* =========================================================
   FIND EXISTING LINK
   ========================================================= */

function findSelectedLink(range) {

    let node = range.commonAncestorContainer;


    if (node.nodeType === Node.TEXT_NODE) {
        node = node.parentElement;
    }


    if (!node) {
        return null;
    }


    /*
     * If the selected content is inside an <a>.
     */
    const link = node.closest('a');


    if (link) {
        return link;
    }


    /*
     * Also check start container.
     */
    let startNode = range.startContainer;


    if (startNode.nodeType === Node.TEXT_NODE) {
        startNode = startNode.parentElement;
    }


    if (startNode) {

        const startLink =
            startNode.closest('a');

        if (startLink) {
            return startLink;
        }
    }


    return null;
}


/* =========================================================
   APPLY LINK
   ========================================================= */

function applyInlineLink() {

    const urlInput =
        document.getElementById('inline-link-url');

    const newTabInput =
        document.getElementById('link-open-new-tab');


    if (!urlInput) {
        return;
    }


    const rawUrl =
        urlInput.value.trim();


    /*
     * Empty URL
     */
    if (!rawUrl) {

        showLinkError(
            'Please enter a URL.'
        );

        urlInput.focus();

        return;
    }


    /*
     * Validate and normalize URL.
     */
    const url =
        normalizeInlineUrl(rawUrl);


    if (!url) {

        showLinkError(
            'Please enter a valid URL.'
        );

        urlInput.focus();

        return;
    }


    /*
     * We must have the saved selection.
     */
    if (!savedLinkRange) {

        closeInlineLinkPopover();

        showEditorMessage(
            'Please highlight the text again and click the link button.'
        );

        return;
    }


    /*
     * =====================================================
     * EXISTING LINK
     * =====================================================
     */

    if (editingInlineLink) {

        editingInlineLink.setAttribute(
            'href',
            url
        );


        if (newTabInput.checked) {

            editingInlineLink.setAttribute(
                'target',
                '_blank'
            );

            editingInlineLink.setAttribute(
                'rel',
                'noopener noreferrer'
            );

        } else {

            editingInlineLink.removeAttribute(
                'target'
            );

            editingInlineLink.removeAttribute(
                'rel'
            );

        }


        closeInlineLinkPopover();

        triggerEditorUpdate();

        return;
    }


    /*
     * =====================================================
     * NEW LINK
     * =====================================================
     */

    const selection =
        window.getSelection();


    selection.removeAllRanges();

    selection.addRange(
        savedLinkRange
    );


    const link =
        document.createElement('a');


    link.href = url;


    /*
     * Email-safe link styling.
     */
    link.style.color = '#18b876';

    link.style.textDecoration = 'underline';


    /*
     * Open in new tab.
     */
    if (newTabInput.checked) {

        link.target = '_blank';

        link.rel =
            'noopener noreferrer';

    }


    try {

        /*
         * Take the highlighted text and put it
         * inside the new <a>.
         */
        const contents =
            savedLinkRange.extractContents();


        link.appendChild(contents);


        savedLinkRange.insertNode(link);


        /*
         * Place selection around the newly created link.
         */
        selection.removeAllRanges();


        const newRange =
            document.createRange();


        newRange.selectNodeContents(link);


        selection.addRange(newRange);


    } catch (error) {

        console.error(
            'Error creating inline link:',
            error
        );


        showEditorMessage(
            'Unable to create the link. Please try again.'
        );


        return;
    }


    closeInlineLinkPopover();


    triggerEditorUpdate();
}


/* =========================================================
   REMOVE EXISTING LINK
   ========================================================= */

function removeInlineLink() {

    if (!editingInlineLink) {

        closeInlineLinkPopover();

        return;
    }


    const link =
        editingInlineLink;


    /*
     * Replace the <a> with its text/content.
     */
    const parent =
        link.parentNode;


    while (link.firstChild) {

        parent.insertBefore(
            link.firstChild,
            link
        );
    }


    parent.removeChild(link);


    closeInlineLinkPopover();


    triggerEditorUpdate();
}


/* =========================================================
   CLOSE POPOVER
   ========================================================= */

function closeInlineLinkPopover() {

    const popover =
        document.getElementById(
            'inline-link-popover'
        );


    if (!popover) {
        return;
    }


    popover.classList.remove('active');


    savedLinkRange = null;

    editingInlineLink = null;


    hideLinkError();
}


/* =========================================================
   URL NORMALIZATION
   ========================================================= */

function normalizeInlineUrl(url) {

    url = url.trim();


    /*
     * Email
     */
    if (
        url.toLowerCase().startsWith(
            'mailto:'
        )
    ) {

        return url;
    }


    /*
     * Telephone
     */
    if (
        url.toLowerCase().startsWith(
            'tel:'
        )
    ) {

        return url;
    }


    /*
     * HTTP / HTTPS
     */
    if (
        url.toLowerCase().startsWith(
            'http://'
        ) ||
        url.toLowerCase().startsWith(
            'https://'
        )
    ) {

        try {

            new URL(url);

            return url;

        } catch {

            return null;
        }
    }


    /*
     * User entered:
     *
     * example.com/product
     *
     * Convert to:
     *
     * https://example.com/product
     */
    try {

        const normalized =
            'https://' + url;


        new URL(normalized);


        return normalized;

    } catch {

        return null;
    }
}


/* =========================================================
   ERROR MESSAGE
   ========================================================= */

function showLinkError(message) {

    const error =
        document.getElementById(
            'link-url-error'
        );


    if (!error) {
        return;
    }


    error.textContent = message;

    error.classList.add('show');
}


/* =========================================================
   HIDE ERROR
   ========================================================= */

function hideLinkError() {

    const error =
        document.getElementById(
            'link-url-error'
        );


    if (!error) {
        return;
    }


    error.classList.remove('show');
}


/* =========================================================
   SIMPLE EDITOR MESSAGE
   ========================================================= */

function showEditorMessage(message) {

    /*
     * If your application already has a toast function,
     * use it.
     */
    if (
        typeof showToast === 'function'
    ) {

        showToast(message);

        return;
    }


    /*
     * Otherwise create a small temporary toast.
     */
    const toast =
        document.createElement('div');


    toast.textContent =
        message;


    toast.style.cssText = `
        position:fixed;
        left:50%;
        bottom:30px;
        transform:translateX(-50%);
        z-index:100000;
        background:#111827;
        color:#fff;
        padding:11px 17px;
        border-radius:8px;
        font-size:12px;
        font-weight:500;
        box-shadow:0 8px 30px rgba(0,0,0,.20);
    `;


    document.body.appendChild(toast);


    setTimeout(() => {

        toast.remove();

    }, 2800);
}


/* =========================================================
   EDITOR UPDATE
   ========================================================= */

function triggerEditorUpdate() {

    /*
     * Use your existing state-saving function if available.
     */
    if (
        typeof saveState === 'function'
    ) {

        saveState();
    }


    /*
     * Use your existing preview update function if available.
     */
    if (
        typeof updatePreview === 'function'
    ) {

        updatePreview();
    }


    /*
     * Let the rest of the application know that
     * the editor content changed.
     */
    document.dispatchEvent(
        new CustomEvent(
            'editorContentChanged'
        )
    );
}






/* =========================================================
   LINK POPOVER EVENTS
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {

    const closeButton =
        document.getElementById(
            'link-popover-close'
        );


    const cancelButton =
        document.getElementById(
            'cancel-inline-link'
        );


    const applyButton =
        document.getElementById(
            'apply-inline-link'
        );


    const removeButton =
        document.getElementById(
            'remove-inline-link'
        );


    /*
     * Close X
     */
    if (closeButton) {

        closeButton.addEventListener(
            'click',
            closeInlineLinkPopover
        );

    }


    /*
     * Cancel
     */
    if (cancelButton) {

        cancelButton.addEventListener(
            'click',
            closeInlineLinkPopover
        );

    }


    /*
     * Add / Update Link
     */
    if (applyButton) {

        applyButton.addEventListener(
            'click',
            applyInlineLink
        );

    }


    /*
     * Remove Link
     */
    if (removeButton) {

        removeButton.addEventListener(
            'click',
            removeInlineLink
        );

    }


    /*
     * Escape key closes popup.
     */
    document.addEventListener(
        'keydown',
        function (event) {

            if (
                event.key === 'Escape'
            ) {

                closeInlineLinkPopover();

            }

        }
    );


    /*
     * Enter inside URL input applies the link.
     */
    const urlInput =
        document.getElementById(
            'inline-link-url'
        );


    if (urlInput) {

        urlInput.addEventListener(
            'keydown',
            function (event) {

                if (
                    event.key === 'Enter'
                ) {

                    event.preventDefault();

                    applyInlineLink();

                }

            }
        );

    }

});



async function saveCampaignToServer() {

    if (!MAILERPRO_CAMPAIGN_ID) {
        return false;
    }

    const content =
        getCleanCanvasHTML();

    try {

        const response =
            await fetch(
                `/campaigns/${MAILERPRO_CAMPAIGN_ID}/content/save/`,
                {
                    method: 'POST',

                    headers: {
                        'Content-Type':
                            'application/json',

                        'X-CSRFToken':
                            getCookie('csrftoken')
                    },

                    body: JSON.stringify({
                        content: content
                    })
                }
            );

        if (!response.ok) {
            throw new Error(
                `Server returned ${response.status}`
            );
        }

        const result =
            await response.json();

        return result.success === true;

    } catch (error) {

        console.error(
            'MailerPro server autosave failed:',
            error
        );

        return false;
    }
}



function getCookie(name) {

    const cookies =
        document.cookie.split(';');

    for (const cookie of cookies) {

        const [key, value] =
            cookie.trim().split('=');

        if (key === name) {
            return decodeURIComponent(value);
        }
    }

    return '';
}








/* =========================================================
   SMOOTH CANVAS INTERACTION
   ========================================================= */

