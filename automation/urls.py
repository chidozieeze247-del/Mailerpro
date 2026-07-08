from django.urls import path, include
from . import views

app_name = "automation"
urlpatterns = [
    path('automation/', views.automation, name='automation'),
    path("choose-template/", views.choose_template, name="choose_template"),
]
