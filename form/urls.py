from django.urls import path
from . import views

app_name = "forms"

urlpatterns = [
    path("", views.forms, name="forms"),
    path("popups/", views.popups, name="popups"),
    path("embedded/", views.embedded, name="embedded"),
    path("promotions/", views.promotions, name="promotions"),
]