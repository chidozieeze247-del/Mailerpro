from django.urls import path, include
from . import views


app_name = "dashboard"

urlpatterns = [

    path('', views.dashboard, name='dashboard'),

    path('products/', views.products, name='products'),

    path('templates/', views.templates_page, name='templates'),

    path('integrations/', views.integrations, name='integrations'),

]
