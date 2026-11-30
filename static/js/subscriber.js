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



document.addEventListener("DOMContentLoaded", function() {
    // --- Core UI Element Selectors ---
    const importForm = document.getElementById("csvImportMasterForm"); // Ensure your primary upload <form> has this ID
    const fieldMapPayloadInput = document.getElementById("hiddenCSVFieldMapPayload");
    
    const modal = document.getElementById("mpmapModal");
    const overlay = document.getElementById("mpmapOverlay");
    const gridContainer = document.getElementById("mpmapGrid");
    const progressBar = document.getElementById("mpmapProgressBar");
    const loadingPortal = document.getElementById("mpLoadingPortal");
    const loadingDesc = document.getElementById("mpLoadingDesc");
    
    // --- Footer Action Buttons ---
    const confirmBtn = document.getElementById("mpmapConfirm");
    const resetBtn = document.getElementById("mpmapReset");
    const skipAllBtn = document.getElementById("mpmapSkipAll");
    const closeBtn = document.getElementById("mpmapClose");
    const backBtn = document.getElementById("mpmapBack");
    
    // --- Counter Elements ---
    const countMapped = document.getElementById("mpmapSumMapped");
    const countSkipped = document.getElementById("mpmapSumSkipped");
    const countTotal = document.getElementById("mpmapSumTotal");
    const countRequired = document.getElementById("mpmapSumRequired");

    // Track state of dynamic CSV headers internally
    let csvHeadersList = [];

    // --- 1. Live Calculations & UI Synchronizer ---
    function updateMappingCounters() {
        const selectElements = gridContainer.querySelectorAll(".mpmap-select-target");
        let mapped = 0;
        let skipped = 0;
        let hasEmail = false;

        selectElements.forEach(select => {
            if (select.value === "email") {
                hasEmail = true;
                mapped++;
            } else if (select.value === "skip") {
                skipped++;
            } else if (select.value !== "") {
                mapped++;
            }
        });

        // Update indicators
        countMapped.textContent = mapped;
        countSkipped.textContent = skipped;
        countTotal.textContent = selectElements.length;

        // Manage email requirements block safely
        if (hasEmail) {
            countRequired.textContent = "✓ Validated";
            countRequired.style.color = "#16a34a";
            confirmBtn.disabled = false;
        } else {
            countRequired.textContent = "1 missing";
            countRequired.style.color = "#ef4444";
            confirmBtn.disabled = true; // Block submission without a target email key mapping
        }

        // Handle dynamic progress bar metric animation tracking
        if (selectElements.length > 0) {
            const progressPercent = Math.round(((mapped + skipped) / selectElements.length) * 100);
            progressBar.style.width = `${progressPercent}%`;
        }
    }

    // --- 2. Grid Card Event Listeners ---
    if (gridContainer) {
        gridContainer.addEventListener("change", function(e) {
            if (e.target.classList.contains("mpmap-select-target")) {
                const currentSelect = e.target;
                
                // Enforce unique field mappings: If a non-skip option is selected elsewhere, clear it here
                if (currentSelect.value !== "skip" && currentSelect.value !== "") {
                    gridContainer.querySelectorAll(".mpmap-select-target").forEach(otherSelect => {
                        if (otherSelect !== currentSelect && otherSelect.value === currentSelect.value) {
                            otherSelect.value = ""; // Revert conflicting option profile mapping entries
                        }
                    });
                }
                updateMappingCounters();
            }
        });
    }

    // --- 3. Global Control System Footers Action Handlers ---
    if (resetBtn) {
        resetBtn.addEventListener("click", function() {
            gridContainer.querySelectorAll(".mpmap-select-target").forEach(select => {
                select.value = "";
            });
            updateMappingCounters();
        });
    }

    if (skipAllBtn) {
        skipAllBtn.addEventListener("click", function() {
            gridContainer.querySelectorAll(".mpmap-select-target").forEach(select => {
                if (select.value === "") {
                    select.value = "skip";
                }
            });
            updateMappingCounters();
        });
    }

    // --- 4. AJAX Lifecycle & Glass Loading Portal Activations ---
    if (confirmBtn) {
        confirmBtn.addEventListener("click", function(e) {
            e.preventDefault(); // Intercept full page refresh navigations

            const assembledMappingBlueprint = {};
            const selectElements = gridContainer.querySelectorAll(".mpmap-select-target");

            selectElements.forEach(select => {
                const csvColumnHeader = select.getAttribute("data-csv-column");
                const mappedDestinationField = select.value;

                if (mappedDestinationField && mappedDestinationField !== "skip") {
                    assembledMappingBlueprint[csvColumnHeader] = mappedDestinationField;
                }
            });

            // Package blueprint configurations safely as string token arrays
            if (fieldMapPayloadInput) {
                fieldMapPayloadInput.value = JSON.stringify(assembledMappingBlueprint);
            }

            // Fire tactile loading overlay sequence configurations
            if (modal) modal.style.display = "none";
            if (overlay) overlay.style.display = "none";
            
            // Turn display grid block on for our glass layer workspace
            loadingPortal.style.display = "flex";

            // Fun background status message rotation system 
            setTimeout(() => { loadingDesc.textContent = "Verifying email validation protocols & parsing data fields..."; }, 1500);
            setTimeout(() => { loadingDesc.textContent = "Committing new subscriber records to your secure core database table..."; }, 3500);

            // Construct multipart stream envelope context payloads
            const formDataPayload = new FormData(importForm);

            // Background transmission call handling channels
            fetch(importForm.action, {
                method: "POST",
                body: formDataPayload,
                headers: {
                    "X-Requested-With": "XMLHttpRequest"
                }
            })
            .then(response => {
                if (!response.ok) throw new Error("Network data stream channel failure alert executed.");
                return response.json();
            })
            .then(data => {
                // Drop out loader overlay execution frames
                loadingPortal.style.display = "none";

                if (data.status === "success") {
                    alert(`🎉 Success! ${data.count} new subscribers successfully mapped and loaded.`);
                    window.location.reload(); // Instantly stays on route but clears out view components flawlessly
                } else {
                    alert(`⚠️ Error processing import: ${data.message}`);
                }
            })
            .catch(error => {
                loadingPortal.style.display = "none";
                console.error("Pipeline processing failure:", error);
                alert("An unhandled system exception occurred during the row mapping pipeline process.");
            });
        });
    }

    // --- 5. Clean Modal Window Dismissal Interface Closures ---
    function closeMappingModalWorkspace() {
        if (modal) modal.style.display = "none";
        if (overlay) overlay.style.display = "none";
    }

    if (closeBtn) closeBtn.addEventListener("click", closeMappingModalWorkspace);
    if (backBtn) backBtn.addEventListener("click", closeMappingModalWorkspace);
});
