console.log("JS LOADED");

document.addEventListener("DOMContentLoaded", function(){

    console.log("JS READY");

    // ===== SEGMENT MODAL =====
    const openSegment = document.getElementById("openCreateSegment");
    const segmentModal = document.getElementById("spSegmentModal");
    const segmentOverlay = document.getElementById("spSegmentOverlay");
    const closeSegment = document.getElementById("spCloseSegment");
    const cancelSegment = document.getElementById("spCancelSegment");

    if(openSegment && segmentModal && segmentOverlay){

        openSegment.addEventListener("click", function(){
            segmentModal.classList.add("active");
            segmentOverlay.classList.add("active");
        });

        function closeModal(){
            segmentModal.classList.remove("active");
            segmentOverlay.classList.remove("active");
        }

        if(closeSegment){
            closeSegment.addEventListener("click", closeModal);
        }

        if(cancelSegment){
            cancelSegment.addEventListener("click", closeModal);
        }

        segmentOverlay.addEventListener("click", closeModal);
    }

    // ===== PREVENT OTHER ERRORS =====
    // Wrap ANY other code like this:
    const subscriberBtn = document.getElementById("openCreateSubscriber");

    if(subscriberBtn){
        subscriberBtn.addEventListener("click", function(){
            console.log("Subscriber clicked");
        });
    }

});





function toggleProfileDropdown() {
  const dropdown = document.querySelector('.profile .dropdown');
  dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
}
document.addEventListener('click', function(e){
  const dropdown = document.querySelector('.profile .dropdown');

  if(dropdown && !e.target.closest('.profile')) {
    dropdown.style.display = 'none';
  }
});
function selectCampaign(type){
  alert('You selected ' + type + ' campaign! Proceed to next step.');
}


// SEARCH
  const searchInput = document.querySelector('.search-box input');
  const rows = document.querySelectorAll('.subscriber-table tbody tr');

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const value = searchInput.value.toLowerCase();
      rows.forEach(row => {
        row.style.display = row.innerText.toLowerCase().includes(value)
          ? ''
          : 'none';
      });
    });
  }

  // DRAWER
document.addEventListener('DOMContentLoaded', () => {
  const openBtn = document.getElementById('openCreateSubscriber');
  const drawer = document.getElementById('createSubscriberDrawer');
  const overlay = document.getElementById('drawerOverlay');
  const closeBtn = document.getElementById('closeDrawer');
  const cancelBtn = document.getElementById('cancelDrawerBtn');


  if (openBtn && drawer && overlay && closeBtn) {

    openBtn.addEventListener('click', (e) => {
      e.stopPropagation();

      drawer.classList.add('open');
      overlay.classList.add('show');
    });

    function closeDrawer() {
      drawer.classList.remove('open');
      overlay.classList.remove('show');
    }
    function cancelDrawerBtn() {
      drawer.classList.remove('open');
      overlay.classList.remove('show');
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', closeDrawer);
    }

    if(closeBtn){
      closeBtn.addEventListener('click', closeDrawer);
    }

    if(overlay){
    overlay.addEventListener('click', closeDrawer);
    }

    // Close when clicking anywhere outside the drawer
    document.addEventListener('click', (e) => {
      if (
        drawer.classList.contains('open') &&
        !drawer.contains(e.target) &&
        !openBtn.contains(e.target)
      ) {
        closeDrawer();
      }
    });

  } else {
    console.error('Drawer elements missing');
  }
});

/* The Import Modal */

document.addEventListener('DOMContentLoaded', () => {
  const openImportBtn = document.getElementById('openImportSubscribers');
  const modal = document.getElementById('importModal');
  const overlay = document.getElementById('importOverlay');
  const closeBtn = document.getElementById('closeImportModal');


  if (!openImportBtn || !modal || !overlay || !closeBtn) {
    console.error('Import modal elements missing');
    return;
  }

  openImportBtn.addEventListener('click', () => {
    modal.classList.add('show');
    overlay.classList.add('show');
  });

  function closeModal() {
    modal.classList.remove('show');
    overlay.classList.remove('show');
  }

  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', closeModal);
});








/* Bulk Actions */

const subSelectAll = document.getElementById("subSelectAll");
const selectAllSubscribers = document.getElementById("selectAllSubscribers");
const totalSubscribers = document.getElementById("totalSubscribers");
const selectedCount = document.getElementById("selectedCount");
const bulkBar = document.getElementById("bulkBar");

const checkboxes = document.querySelectorAll(".sub-check");

subSelectAll.addEventListener("change", function () {

    if (this.checked) {

        // select visible contacts
        checkboxes.forEach(box => {
            box.checked = true;
        });

        // tell Django to delete ALL subscribers
        selectAllSubscribers.value = "true";

        bulkBar.style.display = "flex";

        selectedCount.textContent =
            totalSubscribers.value + " selected";

    } else {

        checkboxes.forEach(box => {
            box.checked = false;
        });

        selectAllSubscribers.value = "false";

        bulkBar.style.display = "none";

        selectedCount.textContent = "0 selected";

    }

});

checkboxes.forEach(box => {

    box.addEventListener("change", function () {

        let checkedBoxes =
            document.querySelectorAll(".sub-check:checked");

        if (checkedBoxes.length > 0) {

            bulkBar.style.display = "flex";

            selectedCount.textContent =
                checkedBoxes.length + " selected";

        } else {

            bulkBar.style.display = "none";

            selectedCount.textContent = "0 selected";

            selectAllSubscribers.value = "false";

            subSelectAll.checked = false;
        }

    });

});




document.addEventListener("DOMContentLoaded", function () {

    console.log("SP MODAL READY");

    // ===== SEGMENT =====
    const openSegment = document.getElementById("spOpenSegment");
    const segmentModal = document.getElementById("spSegmentModal");
    const segmentOverlay = document.getElementById("spSegmentOverlay");
    const closeSegment = document.getElementById("spCloseSegment");
    const cancelSegment = document.getElementById("spCancelSegment");

    if (openSegment) {
        openSegment.addEventListener("click", () => {
            segmentModal.classList.add("active");
            segmentOverlay.classList.add("active");
        });
    }

    function closeSegmentModal() {
        segmentModal.classList.remove("active");
        segmentOverlay.classList.remove("active");
    }

    if (closeSegment) closeSegment.addEventListener("click", closeSegmentModal);
    if (cancelSegment) cancelSegment.addEventListener("click", closeSegmentModal);
    if (segmentOverlay) segmentOverlay.addEventListener("click", closeSegmentModal);


    // ===== LIST =====
    const openList = document.getElementById("spOpenList");
    const listModal = document.getElementById("spListModal");
    const listOverlay = document.getElementById("spListOverlay");
    const closeList = document.getElementById("spCloseList");
    const cancelList = document.getElementById("spCancelList");

    if (openList) {
        openList.addEventListener("click", () => {
            listModal.classList.add("active");
            listOverlay.classList.add("active");
        });
    }

    function closeListModal() {
        listModal.classList.remove("active");
        listOverlay.classList.remove("active");
    }

    if (closeList) closeList.addEventListener("click", closeListModal);
    if (cancelList) cancelList.addEventListener("click", closeListModal);
    if (listOverlay) listOverlay.addEventListener("click", closeListModal);

});















const openColumnBtn = document.getElementById("openColumnModal");
const columnModal = document.getElementById("columnModal");
const columnOverlay = document.getElementById("columnOverlay");
const closeColumnBtn = document.getElementById("closeColumnModal");
const cancelColumnBtn = document.getElementById("cancelColumnModal");

openColumnBtn.addEventListener("click", function(e){
    e.preventDefault();
    columnModal.classList.add("show");
    columnOverlay.classList.add("show");
});

closeColumnBtn.addEventListener("click", function(){
    columnModal.classList.remove("show");
    columnOverlay.classList.remove("show");
});

cancelColumnBtn.addEventListener("click", function(){
    columnModal.classList.remove("show");
    columnOverlay.classList.remove("show");
});

columnOverlay.addEventListener("click", function(){
    columnModal.classList.remove("show");
    columnOverlay.classList.remove("show");
});


/* 
document.addEventListener("DOMContentLoaded", function () {

  const cards = document.querySelectorAll(".import-card");
  const nextContainer = document.getElementById("nextContainer");
  const nextBtn = document.getElementById("nextBtn");

  let selectedType = null;

  // CLICK CARD
  cards.forEach(card => {
    card.addEventListener("click", function () {

      // remove selection from all
      cards.forEach(c => {
        c.classList.remove("selected");
        c.querySelector("input").checked = false;
      });

      // select clicked one
      this.classList.add("selected");
      this.querySelector("input").checked = true;

      // store selected type
      selectedType = this.getAttribute("data-type");

      // SHOW NEXT BUTTON
      nextContainer.style.display = "block";
    });
  });

  // NEXT BUTTON CLICK
  nextBtn.addEventListener("click", function () {

    if (!selectedType) return;

    // update title
    document.getElementById("importTitle").innerText =
      "Import " + selectedType.charAt(0).toUpperCase() + selectedType.slice(1) + " from file";

    // hide step 1
    document.getElementById("importStep1").style.display = "none";

    // show step 2
    document.getElementById("importStep2").style.display = "block";
  });

}); */