from django import forms
from .models import Subscriber, SubscriberList, Segment

class SubscriberForm(forms.ModelForm):
    class Meta:
        model = Subscriber
        fields = [
            "subscriber_type",
            "first_name", 
            "last_name", 
            "email", 
            "sms", 
            "whatsapp", 
            "timezone", 
            "list_name"
            ]

class SubscriberListForm(forms.ModelForm):
    class Meta:
        model = SubscriberList
        fields = ["name"]

class SegmentForm(forms.ModelForm):
    class Meta:
        model = Segment
        fields = ["name", "criteria"]