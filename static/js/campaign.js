/* Campaign Functions */
function toggleProfileDropdown() {
  const dropdown = document.querySelector('.profile .dropdown');
  dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
}
document.addEventListener('click', function(e){
  if(!e.target.closest('.profile')) {
    document.querySelector('.profile .dropdown').style.display = 'none';
  }
});


/* campaign-1.js */
function toggleProfileDropdown() {
  const dropdown = document.querySelector('.profile .dropdown');
  dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
}
document.addEventListener('click', function(e){
  if(!e.target.closest('.profile')) {
    document.querySelector('.profile .dropdown').style.display = 'none';
  }
});
function selectCampaign(type){
  alert('You selected ' + type + ' campaign! Proceed to next step.');
}











