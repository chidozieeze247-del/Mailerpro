from django.apps import AppConfig


class SettingsConfig(AppConfig):
    name = 'settings'

# apps.py
def ready(self):
    import yourapp.signals