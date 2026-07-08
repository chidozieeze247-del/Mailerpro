from django.shortcuts import render
from django.contrib.auth.decorators import login_required
from dashboard.utils.tracker import track_event

from campaigns.models import Campaign
from Subscribers.models import Subscriber
from django.http import HttpResponse
from django.shortcuts import redirect
from django.core.mail import send_mail
from django.shortcuts import get_object_or_404
from dashboard.models import ActivityLog
from django.utils import timezone
from datetime import timedelta
from automation.models import Automation





@login_required
def dashboard(request):

    today = timezone.now().date()
    last_30_days = today - timedelta(days=30)
    last_60_days = today - timedelta(days=60)

    # ── SUBSCRIBERS ──
    total_subscribers = Subscriber.objects.filter(user=request.user).count()

    subscribers_today = Subscriber.objects.filter(
        user=request.user,
        created_at__date=today
    ).count()

    new_subscribers_30 = Subscriber.objects.filter(
        user=request.user,
        created_at__gte=last_30_days
    ).count()

    campaign_sent = Campaign.objects.filter(user=request.user, status="sent").count()

    previous_30 = Subscriber.objects.filter(
        user=request.user,
        created_at__gte=last_60_days,
        created_at__lt=last_30_days
    ).count()

    subscriber_change = 0
    if previous_30 > 0:
        subscriber_change = round(
            ((new_subscribers_30 - previous_30) / previous_30) * 100
        )

    unsubscribed = Subscriber.objects.filter(
        user=request.user,
        status="unsubscribed"
    ).count()

    # ── ACTIVITY ──
    recent_activities = ActivityLog.objects.filter(
        user=request.user
    )[:20]

    # ── ONBOARDING ──
    campaign_added = Campaign.objects.filter(user=request.user).exists()
    automation_added = Automation.objects.filter(user=request.user).exists()
    brand_style_added = False
    domain_connected = False
    subscriber_added = total_subscribers > 0

    steps = [
        {
            "title": "Create your first email",
            "description": "Build your first campaign and start sending emails.",
            "done": campaign_added,
            "url": "campaigns:campaigns",
            "button": "Start Building"
        },
        {
            "title": "Add subscribers",
            "description": "Import contacts or add subscribers manually.",
            "done": subscriber_added,
            "url": "subscribers:subscribers",
            "button": "Add Subscribers"
        },
        {
            "title": "Set up brand style",
            "description": "Customize your email branding and appearance.",
            "done": brand_style_added,
            "url": "settings:settings",
            "button": "Set Up Brand"
        },
        {
            "title": "Connect your domain",
            "description": "Verify a custom domain to send emails professionally.",
            "done": domain_connected,
            "url": "settings:settings",
            "button": "Connect Domain"
        },
    ]

    completed_steps = sum(step["done"] for step in steps)
    progress_percent = int((completed_steps / len(steps)) * 100)

    context = {
        "active_page": "dashboard",

        # onboarding
        "steps": steps,
        "completed_steps": completed_steps,
        "progress_percent": progress_percent,

        # REAL STATS 👇
        "total_subscribers": total_subscribers,
        "subscribers_today": subscribers_today,
        "new_subscribers_30": new_subscribers_30,
        "subscriber_change": subscriber_change,
        "total_unsubscribed": unsubscribed,

        # activity feed
        "recent_activities": recent_activities,
    }

    return render(request, "dashboard/dashboard.html", context)


@login_required
def send_campaign(request, campaign, recipients):
    sent_count = 0

    for user in recipients:
        send_mail(
            campaign.subject,
            campaign.body,
            campaign.from_email,
            [user.email]
        )
        sent_count += 1

    track_event(
        request.user,
        "campaign_send",
        campaign_id=campaign.id,
        sent_count=sent_count
    )


def products(request):
    return render(request, "dashboard/products.html", {
        "active_page": "products"
        })



def templates_page(request):
    return render(request, "dashboard/template.html", {
        "active_page": "templates"
        })


def integrations(request):
    return render(request, "dashboard/integrations.html", {
        "active_page": "integrations"
        })




def open_pixel(request, campaign_id, subscriber_id):
    campaign = get_object_or_404(Campaign, id=campaign_id)

    track_event(
        campaign.user,
        "email_open",
        campaign_id=campaign_id,
        subscriber_id=subscriber_id
    )

    pixel = b'\x47\x49\x46\x38\x39\x61\x01\x00\x01\x00\x80\x00\x00\x00\x00\x00\xff\xff\xff\x21\xf9\x04\x01\x00\x00\x00\x00\x2c\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02\x4c\x01\x00\x3b'

    return HttpResponse(pixel, content_type="image/gif")




def track_click(request, campaign_id, subscriber_id):
    url = request.GET.get("url")

    campaign = get_object_or_404(Campaign, id=campaign_id)

    track_event(
        campaign.user,
        "email_click",
        campaign_id=campaign_id,
        subscriber_id=subscriber_id,
        url=url
    )

    return redirect(url)

def unsubscribe(request, subscriber_id):
    subscriber = get_object_or_404(Subscriber, id=subscriber_id, user=request.user)

    if subscriber.status != "unsubscribed":
        subscriber.status = "unsubscribed"
        subscriber.save()

        track_event(
            subscriber.user,
            "subscriber_unsub",
            subscriber_id=subscriber_id
        )

    return render(request, "unsubscribed.html")


