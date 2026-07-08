from django.shortcuts import render, redirect
from django.contrib.auth import login, logout, authenticate
from django.contrib.auth.forms import AuthenticationForm
from .forms import SignupForm
from django.views.decorators.http import require_POST


def signup_view(request):
    if request.method == "POST":
        form = SignupForm(request.POST)

        if form.is_valid():
            form.save()

            # redirect user to login page instead
            return redirect("dashboard")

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
    return redirect("login")

