from django.urls import path
from . import views

app_name = "settings"

urlpatterns = [
    path("settings", views.settings, name="settings"),

    path("save/", views.save_account, name="save_account"),

    path("account/", views.account_settings, name="account_settings"),

    path("brand/", views.brand, name="brand"),

    path("billing/", views.billing, name="billing"),

    path("user/", views.user, name="user"),

    path("domain/", views.domain, name="domain"),

    path("subscribe/", views.subscribe, name="subscribe"),

    path("unsubscribe/", views.unsubscribe, name="unsubscribe"),

    path("preference/", views.preference, name="preference"),

    path("notifications/", views.notifications, name="notifications"),

    path("account/company/", views.account_profile, name="account_profile"),

    path("account/defaults/", views.default_settings, name="default_settings"),

    path("account/ecommerce/", views.ecommerce, name="ecommerce"),

    path("account/tracking/", views.tracking, name="tracking"),
]