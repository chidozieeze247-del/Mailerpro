
/* ==========================================
   MAILERPRO — CAMPAIGN FUNCTIONS
========================================== */


/* ==========================================
   CAMPAIGN TYPE SELECTION
========================================== */

function selectCampaign(type) {
    alert("You selected " + type + " campaign! Proceed to next step.");
}


/* ==========================================
   CAMPAIGN DELIVERY MODE
========================================== */

function toggleDeliveryModeView(chosenMethod) {

    const timeRow = document.getElementById("timeParametersRow");

    if (!timeRow) return;

    if (chosenMethod === "schedule") {
        timeRow.style.display = "flex";
    } else {
        timeRow.style.display = "none";
    }

}


/* ==========================================
   CAMPAIGN EMAIL PREVIEW
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    const iframe = document.getElementById("campaignEmailPreview");
    const template = document.getElementById("campaignEmailHTML");

    if (!iframe || !template) return;

    iframe.srcdoc = template.innerHTML;

});
