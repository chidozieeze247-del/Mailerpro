let currentTemplate = null;


// FILTERS
document.querySelectorAll('.filter-btn').forEach(button => {

    button.addEventListener('click', function(){

        document.querySelectorAll('.filter-btn')
        .forEach(btn => btn.classList.remove('active'));

        this.classList.add('active');

        const filter = this.dataset.filter;

        document.querySelectorAll('.tmpl-card').forEach(card => {

            if(filter === 'all' || card.dataset.category === filter){
                card.style.display = 'block';
            }else{
                card.style.display = 'none';
            }

        });

    });

});


// PREVIEW
function previewTemplate(key){

    const template = templates[key];

    if(!template) return;

    currentTemplate = key;

    document.getElementById('previewModalTitle').textContent =
    template.name;

    document.getElementById('desktopScreen').innerHTML =
    template.html;

    document.getElementById('previewBackdrop')
    .classList.add('open');

}


// CLOSE
function closePreview(){

    document.getElementById('previewBackdrop')
    .classList.remove('open');

}


// ESC CLOSE
document.addEventListener('keydown', function(event){

    if(event.key === 'Escape'){
        closePreview();
    }

});


// USE TEMPLATE
function useTemplate(key){

    const template = templates[key];

    if(!template) return;

    const form = document.createElement('form');

    form.method = 'POST';

    form.action = window.campaignData.useTemplateUrl;


    const csrfInput = document.createElement('input');
    csrfInput.type = 'hidden';
    csrfInput.name = 'csrfmiddlewaretoken';
    csrfInput.value = window.campaignData.csrfToken;


    const templateName = document.createElement('input');
    templateName.type = 'hidden';
    templateName.name = 'template_name';
    templateName.value = template.name;


    const templateHtml = document.createElement('input');
    templateHtml.type = 'hidden';
    templateHtml.name = 'template_html';
    templateHtml.value = template.html;


    form.appendChild(csrfInput);
    form.appendChild(templateName);
    form.appendChild(templateHtml);

    document.body.appendChild(form);

    form.submit();

}


// MODAL BUTTON
const useThisBtn = document.getElementById('useThisBtn');

if(useThisBtn){

    useThisBtn.addEventListener('click', function(){

        if(currentTemplate){
            useTemplate(currentTemplate);
        }

    });

}