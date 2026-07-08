from django.urls import path
from . import views
from .views import import_subscribers

app_name = "subscribers"


urlpatterns = [
    path('', views.subscribers_view, name='subscribers'),
    path('import/', views.import_subscribers, name='import_subscribers'),
    path('create/', views.create_subscriber, name='create_subscriber'),
    path('list/create/', views.create_list, name='create_list'),
    path('segment/create/', views.create_segment, name='create_segment'),
      # Bulk actions (delete subscribers)
    path("bulk-action/", views.bulk_action, name="bulk_action"),
    #path("create-column/", views.create_column, name="create_column"),
]












""" from django.urls import path
from . import views

app_name = "subscribers"

urlpatterns = [
    path('', views.subscribers_view, name='subscribers'),
    path('create/', views.create_subscriber, name='create_subscriber'),
] """