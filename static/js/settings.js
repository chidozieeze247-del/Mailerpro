/* document.addEventListener('DOMContentLoaded', function () {
  // SIDENAV
  const navBtns  = document.querySelectorAll('.stg-nav-btn');
  const sections = document.querySelectorAll('.stg-section');
  navBtns.forEach(function(btn){
    btn.addEventListener('click', function(){
      navBtns.forEach(n=>n.classList.remove('active'));
      sections.forEach(s=>s.classList.remove('active'));
      this.classList.add('active');
      var sec = document.getElementById('sec-'+this.dataset.section);
      if(sec) sec.classList.add('active');
    });
  });

  // TABS
  document.querySelectorAll('.stg-tab').forEach(function(tab){
    tab.addEventListener('click', function(){
      var parent = this.closest('.stg-section');
      parent.querySelectorAll('.stg-tab').forEach(t=>t.classList.remove('active'));
      parent.querySelectorAll('.stg-panel').forEach(p=>p.classList.remove('active'));
      this.classList.add('active');
      var panel = parent.querySelector('#tab-'+this.dataset.tab);
      if(panel) panel.classList.add('active');
    });
  });

  // CLOCK
  function tick(){ var el=document.getElementById('stgClock'); if(el) el.textContent=new Date().toLocaleString(); }
  tick(); setInterval(tick,1000);

  // COLOR SYNC
  document.querySelectorAll('.stg-color-swatch').forEach(function(sw){
    var wrap=sw.closest('.stg-color-wrap'), hex=wrap.querySelector('.stg-color-hex');
    sw.addEventListener('input',function(){ if(hex) hex.value=this.value.toUpperCase(); });
    if(hex) hex.addEventListener('input',function(){ if(/^#[0-9A-Fa-f]{6}$/.test(this.value)) sw.value=this.value; });
  });

  // PROFILE DROPDOWN
  var profile=document.getElementById('tbProfile'), dropdown=document.getElementById('tbDropdown'), chevron=document.getElementById('tbChevron');
  profile.addEventListener('click',function(e){ e.stopPropagation(); dropdown.classList.toggle('open'); chevron.classList.toggle('open'); });
  document.addEventListener('click',function(){ dropdown.classList.remove('open'); chevron.classList.remove('open'); });

  // TOAST
  function showToast(msg){
    var toast=document.getElementById('stgToast');
    document.getElementById('stgToastMsg').textContent=msg;
    toast.classList.add('show');
    setTimeout(function(){ toast.classList.remove('show'); },3500);
  }

  // FORMS
  document.querySelectorAll('.stg-form').forEach(function(form){
    form.addEventListener('submit',function(e){
      e.preventDefault(); // remove in production
      showToast('Settings saved successfully ✓');
    });
  });

  {% if messages %}{% for message in messages %}showToast('{{ message }}');{% endfor %}{% endif %}
}); */