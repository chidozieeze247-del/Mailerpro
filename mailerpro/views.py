from django.http import HttpResponse
from django.contrib.auth.decorators import login_required
from django.shortcuts import render

def home(request):
    return render(request, "index.html")
@login_required
def dashboard(request):
    return render(request, "dashboard/dashboard.html", {
        "user": request.user,
        "active_page": "dashboard",
    })


""" Dashboard views for campaigns, subscribers, and analytics.
Each view renders a corresponding template."""


def subscribers(request):
    return render(request, "dashboard/subscribers.html", {
        "active_page": "subscribers",
    })


def analytics(request):
    return render(request, "dashboard/analytics.html", {
        "active_page": "analytics",
    })


def automation(request):
    return render(request, "dashboard/automation.html", {
        "active_page": "automation",
    })


def forms(request):
    return render(request, "dashboard/forms.html", {
        "active_page": "forms",
    })


def products(request):
    return render(request, "dashboard/products.html", {
        "active_page": "products",
    })


def settings(request):
    return render(request, "dashboard/settings.html", {
        "active_page": "settings",
    })
