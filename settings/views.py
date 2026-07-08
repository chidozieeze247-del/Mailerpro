from django.shortcuts import render,redirect
from django.contrib.auth.decorators import login_required
from django.http import HttpResponse
from .models import AccountSettings
from .forms import AccountForm

# Create your views here.
@login_required
def settings(request):
    return redirect("settings:account_settings")

@login_required
def save_account(request):
    if request.method == "POST":
        user = request.user

        # ONLY update custom settings model
        settings_obj = user.settings
        settings_obj.company_name = request.POST.get("company_name")
        settings_obj.website = request.POST.get("website")
        settings_obj.address = request.POST.get("address")
        settings_obj.city = request.POST.get("city")
        settings_obj.state = request.POST.get("state")
        settings_obj.country = request.POST.get("country")
        settings_obj.zip = request.POST.get("zip")
        settings_obj.timezone = request.POST.get("timezone")
        settings_obj.time_format = request.POST.get("time_format")

        settings_obj.save()

    return redirect("settings:account_profile")

@login_required
def account_settings(request):
    settings_obj, _ = AccountSettings.objects.get_or_create(user=request.user)

    if request.method == "POST":
        form = AccountForm(request.POST, instance=settings_obj, user=request.user)

        if form.is_valid():
            form.save()
            # stay on same page
            return render(request, "settings/company_profile.html", {
                "form": form,
                "settings": settings_obj,
                "success": "Settings updated successfully"
            })
    else:
        form = AccountForm(instance=settings_obj, user=request.user)

    return render(request, "settings/company_profile.html", {
        "form": form,
        "settings": settings_obj,
        "active_page": "account",
        "active_tab": "company",
    })
@login_required
def brand(request):
    return render(request, "settings/brand.html", {
        "active_page": "brand"
    })

@login_required
def billing(request):
    return render(request, "settings/billing.html", {
        "active_page": "billing"
    })

@login_required
def user(request):
    return render(request, "settings/users.html", {
        "active_page": "user"
    })

@login_required
def domain(request):
    return render(
        request,
        "settings/domains.html",
        {
            "active_page": "domain",   # sidebar highlight
            "active_tab": "domain",    # tab underline
            "page_title": "Account settings",
            "page_subtitle": "Manage your organization info, time zone and branding preferences."
        }
    )

@login_required
def subscribe(request):
    return render(request, "settings/subscribe.html", {
        "active_page": "subscribe"
    })

@login_required
def unsubscribe(request):
    return render(request, "settings/unsubscribe.html", {
        "active_page": "unsubscribe"
    })

@login_required
def preference(request):
    return render(request, "settings/preference.html", {
        "active_page": "preference"
    })

@login_required
def notifications(request):
    return render(request, "settings/notifications.html", {
        "active_page": "notifications"
    })


""" Account view """
@login_required
def account_profile(request):
    return render(
        request,
        "settings/company_profile.html",
        {
            "active_page": "account",
            "active_tab": "company"
        }
    )

@login_required
def default_settings(request):
    return render(request,
                 "settings/default_settings.html",
                 {
                     "active_page": "account",
                     "active_tab": "defaults"
                 })

@login_required
def ecommerce(request):
    return render(request,
                 "settings/ecommerce.html",
                 {
                     "active_page": "account",
                     "active_tab": "ecommerce"
                 })

@login_required
def tracking(request):
    return render(request,
                 "settings/tracking.html",
                 {
                     "active_page": "account",
                     "active_tab": "tracking"
                 })