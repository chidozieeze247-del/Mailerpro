from django.shortcuts import render

# Create your views here.
def automation(request):
    return render(request, "automation/automation.html", {
        "active_page": "automation"
        })


def choose_template(request):
    return render(request, "automation/choose_template.html", {
        "active_page": "automation"
        })