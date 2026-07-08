from dashboard.models import ActivityLog  # adjust app name if different


def track_event(user, event_type, **metadata):
    """
    Central function to log all SaaS user activities
    """
    ActivityLog.objects.create(
        user=user,
        event_type=event_type,
        metadata=metadata
    )