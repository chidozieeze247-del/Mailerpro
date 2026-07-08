from django.contrib import admin
from .models import Subscriber, SubscriberList, Segment

@admin.register(Subscriber)
class SubscriberAdmin(admin.ModelAdmin):
    list_display = ("email", "first_name", "last_name", "list_name", "created_at")
    search_fields = ("email", "first_name", "last_name")

@admin.register(SubscriberList)
class SubscriberListAdmin(admin.ModelAdmin):
    list_display = ("name", "user", "created_at")
    search_fields = ("name",)

@admin.register(Segment)
class SegmentAdmin(admin.ModelAdmin):
    list_display = ("name", "user", "created_at")
    search_fields = ("name",)