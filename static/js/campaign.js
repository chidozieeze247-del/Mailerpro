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






function toggleDeliveryModeView(chosenMethod) {
    const timeRow = document.getElementById("timeParametersRow");

    if (!timeRow) {
        return;
    }

    if (chosenMethod === "schedule") {
        timeRow.style.display = "flex";
    } else {
        timeRow.style.display = "none";
    }
}






document.addEventListener("DOMContentLoaded", function () {
    const iframe = document.getElementById("campaignEmailPreview");
    const template = document.getElementById("campaignEmailHTML");

    if (!iframe || !template) {
        return;
    }

    iframe.srcdoc = template.innerHTML;
});








