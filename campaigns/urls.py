from django.urls import path
from . import views

app_name = 'campaigns'

urlpatterns = [
    path('', views.campaigns, name='campaigns'),

    path('new/', views.campaign_type, name='campaign_type'),

    path('new/select/', views.select_campaign_type, name='select_campaign_type'),

    path('<int:campaign_id>/details/', views.campaign_details, name='campaign_details'),


    path('<int:campaign_id>/content/', views.campaign_content, name='campaign_content'),

    path("<int:campaign_id>/content/templates/", views.campaign_templates, name="campaign_templates"),

    path('<int:campaign_id>/use_template/', views.use_template, name='use_template'),

    # Editors
    path("<int:campaign_id>/editor/drag-drop/",
         views.drag_drop_editor,
         name="drag_drop_editor"),
 
    path("<int:campaign_id>/editor/rich-text/",
         views.rich_text_editor,
         name="rich_text_editor"),
 
    path("<int:campaign_id>/editor/html/",
         views.html_editor,
         name="html_editor"),
 
    # AJAX / form endpoints
    path("<int:campaign_id>/save-editor-choice/",
         views.save_editor_choice,
         name="save_editor_choice"),
 
    path("<int:campaign_id>/save-content/",
         views.save_email_content,
         name="save_email_content"),

    path('<int:campaign_id>/review/', views.campaign_review, name='campaign_review'),


    path("history/", views.campaign_history, name="campaign_history"),


    path("<int:campaign_id>/save-draft/", views.save_campaign_draft, name="save_campaign_draft"),


    


]