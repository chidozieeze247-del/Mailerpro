from django.urls import path
from .import views

app_name = 'filemanager'
urlpatterns = [
    path('file-manager/', views.file_manager, name='file_manager'),
]
