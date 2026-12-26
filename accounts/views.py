from django.shortcuts import render, redirect
from django.contrib.auth import login, logout, authenticate
from django.contrib.auth.forms import AuthenticationForm
from .forms import SignupForm, RESERVED_USERNAMES
from django.views.decorators.http import require_GET, require_POST
from django.http import JsonResponse
from django.contrib.auth import get_user_model
import re


from django.contrib.auth import login
    
User = get_user_model()

def signup_view(request):
    if request.method == "POST":
        form = SignupForm(request.POST)

        if form.is_valid():

            print("FORM IS VALID")

            user = form.save()

            login(request, user, backend="allauth.account.auth_backends.AuthenticationBackend")

            return redirect("dashboard:dashboard")

        else:

            print(form.errors)

    else:
        form = SignupForm()

    return render(request, "accounts/signup.html", {"form": form})


def login_view(request):

    if request.method == "POST":
        form = AuthenticationForm(request, data=request.POST)

        if form.is_valid():
            user = form.get_user()
            login(request, user)

            # Remember me logic
            if not request.POST.get("remember_me"):
                request.session.set_expiry(0)  # session ends on browser close
            else:
                request.session.set_expiry(1209600)  # 14 days

            return redirect("dashboard:dashboard")

    else:
        form = AuthenticationForm()

    return render(request, "accounts/login.html", {"form": form})



def logout_view(request):
    logout(request)

    response = redirect("login")
    response["Clear-Site-Data"] = '"storage"'

    return response


User = get_user_model()


@require_GET
def check_username(request):
    username = request.GET.get("username", "").strip()

    if not username:
        return JsonResponse({
            "status": "empty",
            "message": "Enter a username."
        })

    if not re.fullmatch(r"[A-Za-z][A-Za-z0-9_]{2,19}", username):
        return JsonResponse({
            "status": "invalid",
            "message": "Use 3–20 characters. Start with a letter and use only letters, numbers or underscores."
        })

    if username.lower() in RESERVED_USERNAMES:
        return JsonResponse({
            "status": "reserved",
            "message": "This username is reserved. Please choose another."
        })

    exists = User.objects.filter(username__iexact=username).exists()

    if exists:
        return JsonResponse({
            "status": "taken",
            "message": "This username is already taken."
        })

    return JsonResponse({
        "status": "available",
        "message": "Username available."
    })
