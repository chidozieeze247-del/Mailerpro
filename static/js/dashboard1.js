/* MailerPro Analytics Scripts */


function toggleProfileDropdown() {
  const dropdown = document.querySelector('.profile .dropdown');
  dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
}
document.addEventListener('click', function(e){
  if(!e.target.closest('.profile')) {
    const dropdown = document.querySelector('.profile .dropdown');
    if(dropdown) dropdown.style.display = 'none';
  }
});



/* Floating chat widget */

function toggleChat(){
    const chat = document.getElementById("chatBox");

    if(chat.style.display === "flex"){
        chat.style.display = "none";
    } else {
        chat.style.display = "flex";
    }
}






/* performance analytics */


// Subscriber Growth
const subscriberChart = new Chart(
document.getElementById('subscriberChart'),
{
type:'line',
data:{
labels:['Week 1','Week 2','Week 3','Week 4'],
datasets:[{
label:'Subscribers',
data:[120, 340, 620, 980],
tension:0.4,
fill:true
}]
},
options:{
responsive:true,
plugins:{
legend:{display:false}
}
}
});



// Campaign Performance
const campaignChart = new Chart(
document.getElementById('campaignChart'),
{
type:'bar',
data:{
labels:['Emails Sent','Opened','Clicked','Unsubscribed'],
datasets:[{
label:'Campaign Stats',
data:[58000, 36220, 8230, 120],
}]
},
options:{
responsive:true
}
});



// Growth Sources
const growthChart = new Chart(
document.getElementById('growthChart'),
{
type:'doughnut',
data:{
labels:['Forms','Landing Pages','Automation','Manual Import'],
datasets:[{
data:[45,25,20,10]
}]
},
options:{
responsive:true
}
});



/* Top navigation- main  */
function toggleProfileDropdown() {

    const dropdown = document.getElementById('profileDropdown');

    dropdown.classList.toggle('active');

}

window.addEventListener('click', function(e){

    if(!e.target.closest('.profile-wrapper')){

        document
            .getElementById('profileDropdown')
            .classList.remove('active');

    }

});



/* Mobile Menu */

const moreBtn = document.getElementById("moreBtn");
const menu = document.getElementById("mobileMore");

moreBtn.addEventListener("click", function(e){

    e.preventDefault();
    e.stopPropagation();

    console.log("MORE CLICKED");

    menu.classList.toggle("show");

});

document.addEventListener("click", function(e){

    if(
        !menu.contains(e.target) &&
        !moreBtn.contains(e.target)
    ){
        menu.classList.remove("show");
    }

});