function switchTab(name, el) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('panel-' + name).classList.add('active');
}

var toastTimer;
function showToast(msg) {
  clearTimeout(toastTimer);
  var t = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  t.classList.add('show');
  toastTimer = setTimeout(function() { t.classList.remove('show'); }, 3200);
}

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') document.getElementById('toast').classList.remove('show');
});
