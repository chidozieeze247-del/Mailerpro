from django.urls import path, include
from . import views


app_name = "dashboard"

urlpatterns = [

    path('', views.dashboard, name='dashboard'),

    path('subscriber-chart-data/', views.subscriber_chart_data, name='subscriber_chart_data'),

    path('products/', views.products, name='products'),

    path('templates/', views.templates_page, name='templates'),

    path('integrations/', views.integrations, name='integrations'),

]
