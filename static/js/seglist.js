// ═══════════════════════════════════════════
// UTILITY — close everything first
// ═══════════════════════════════════════════
function closeAllModals() {
  document.querySelectorAll('.sp-modal').forEach(m => {
    m.classList.remove('active');
  });
  document.querySelectorAll('.sp-overlay').forEach(o => {
    o.classList.remove('active');
  });
  document.body.style.overflow = '';
}

// ═══════════════════════════════════════════
// ON PAGE LOAD — make sure everything is closed
// ═══════════════════════════════════════════
document.addEventListener('DOMContentLoaded', function () {

  // Force close everything on load
  closeAllModals();

  // Also close drawer and import overlay
  const drawerOverlay = document.getElementById('drawerOverlay');
  const importOverlay = document.getElementById('importOverlay');
  const importModal   = document.getElementById('importModal');
  const drawer        = document.getElementById('createSubscriberDrawer');

  if (drawerOverlay) drawerOverlay.style.display = 'none';
  if (importOverlay) importOverlay.style.display = 'none';
  if (importModal)   importModal.classList.remove('show');
  if (drawer)        drawer.classList.remove('open');

  // ─── SEGMENT MODAL ───
  const spOpenSegment    = document.getElementById('spOpenSegment');
  const spSegmentModal   = document.getElementById('spSegmentModal');
  const spSegmentOverlay = document.getElementById('spSegmentOverlay');
  const spCloseSegment   = document.getElementById('spCloseSegment');
  const spCancelSegment  = document.getElementById('spCancelSegment');

  function openSegmentModal() {
    closeAllModals();
    spSegmentModal.classList.add('active');
    spSegmentOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeSegmentModal() {
    spSegmentModal.classList.remove('active');
    spSegmentOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (spOpenSegment)    spOpenSegment.addEventListener('click', openSegmentModal);
  if (spCloseSegment)   spCloseSegment.addEventListener('click', closeSegmentModal);
  if (spCancelSegment)  spCancelSegment.addEventListener('click', closeSegmentModal);
  if (spSegmentOverlay) spSegmentOverlay.addEventListener('click', closeSegmentModal);

  // ─── LIST MODAL ───
  const spOpenList    = document.getElementById('spOpenList');
  const spListModal   = document.getElementById('spListModal');
  const spListOverlay = document.getElementById('spListOverlay');
  const spCloseList   = document.getElementById('spCloseList');
  const spCancelList  = document.getElementById('spCancelList');

  function openListModal() {
    closeAllModals();
    spListModal.classList.add('active');
    spListOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeListModal() {
    spListModal.classList.remove('active');
    spListOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (spOpenList)    spOpenList.addEventListener('click', openListModal);
  if (spCloseList)   spCloseList.addEventListener('click', closeListModal);
  if (spCancelList)  spCancelList.addEventListener('click', closeListModal);
  if (spListOverlay) spListOverlay.addEventListener('click', closeListModal);

  // ─── ESC KEY closes everything ───
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAllModals();
  });

});