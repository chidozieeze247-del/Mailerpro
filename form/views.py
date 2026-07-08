from django.shortcuts import render, redirect


def forms(request):
    # When user clicks "Forms" in sidebar
    return redirect("forms:popups")


def popups(request):
    return render(request, "form/pop-up.html", {
        "active_page": "forms",
        "active_tab": "popups",
        "popups_count": 0,
        "embedded_count": 0,
        "promotions_count": 0,
    })


def embedded(request):
    return render(request, "form/embedded.html", {
        "active_page": "forms",
        "active_tab": "embedded",
        "popups_count": 0,
        "embedded_count": 0,
        "promotions_count": 0,
    })


def promotions(request):
    return render(request, "form/promotions.html", {
        "active_page": "forms",
        "active_tab": "promotions",
        "popups_count": 0,
        "embedded_count": 0,
        "promotions_count": 0,
    })