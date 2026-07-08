from django.urls import path
from . import views

app_name = "analytics"

urlpatterns = [
    path('', views.analytics, name='analytics'),
    path('detailed-analytics/', views.detailed_analytics, name='detailed_analytics'),
]