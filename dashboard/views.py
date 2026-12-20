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
import json
from django.db.models import Count
from django.db.models.functions import TruncDate
from django.http import JsonResponse





@login_required
def dashboard(request):

    today = timezone.localdate()

        # ── SMART DASHBOARD WELCOME ──
    user = request.user

    is_first_dashboard_visit = not user.has_seen_dashboard

    if is_first_dashboard_visit:
        user.has_seen_dashboard = True
        user.save(update_fields=["has_seen_dashboard"])

    first_name = user.first_name.strip() or user.username

    current_hour = timezone.localtime().hour

    if current_hour < 12:
        time_greeting = "Good morning"
    elif current_hour < 17:
        time_greeting = "Good afternoon"
    else:
        time_greeting = "Good evening"

    if is_first_dashboard_visit:
        welcome_title = f"Welcome to MailerPro, {first_name}!"
        welcome_subtitle = (
            "Your email marketing journey starts here. "
            "Let's get your account ready."
        )
    else:
        welcome_title = f"Welcome back, {first_name}!"
        welcome_subtitle = (
            "Here's what's happening with your account today."
        )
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

    # ── SUBSCRIBER GROWTH CHART ──
    chart_range = request.GET.get("range", "30")

    if chart_range not in ("7", "30", "90"):
        chart_range = "30"

    chart_days = int(chart_range)
    chart_start_date = today - timedelta(days=chart_days - 1)

    # Generate dates dynamically, including days without activity
    chart_dates = [
        chart_start_date + timedelta(days=i)
        for i in range(chart_days)
    ]

    # New subscribers per day
    daily_new_subscribers = (
        Subscriber.objects.filter(
            user=request.user,
            created_at__date__range=(chart_start_date, today)
        )
        .annotate(day=TruncDate("created_at"))
        .values("day")
        .annotate(total=Count("id"))
    )

    # Unsubscribe events per day
    daily_unsubscribes = (
        ActivityLog.objects.filter(
            user=request.user,
            event_type="subscriber_unsub",
            created_at__date__range=(chart_start_date, today)
        )
        .annotate(day=TruncDate("created_at"))
        .values("day")
        .annotate(total=Count("id"))
    )

    new_subscribers_by_day = {
        item["day"]: item["total"]
        for item in daily_new_subscribers
    }

    unsubscribes_by_day = {
        item["day"]: item["total"]
        for item in daily_unsubscribes
    }

    subscriber_chart_labels = [
        day.strftime("%d %b") for day in chart_dates
    ]

    subscriber_chart_new = [
        new_subscribers_by_day.get(day, 0)
        for day in chart_dates
    ]

    subscriber_chart_unsub = [
        unsubscribes_by_day.get(day, 0)
        for day in chart_dates
    ]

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


        "subscriber_chart_labels": json.dumps(subscriber_chart_labels),
        "subscriber_chart_new": json.dumps(subscriber_chart_new),
        "subscriber_chart_unsub": json.dumps(subscriber_chart_unsub),
        "selected_chart_range": chart_range,




        "is_first_dashboard_visit": is_first_dashboard_visit,
        "time_greeting": time_greeting,
        "welcome_title": welcome_title,
        "welcome_subtitle": welcome_subtitle,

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




@login_required
def subscriber_chart_data(request):
    today = timezone.localdate()

    chart_range = request.GET.get("range", "30")

    if chart_range not in ("7", "30", "90"):
        chart_range = "30"

    chart_days = int(chart_range)
    chart_start_date = today - timedelta(days=chart_days - 1)

    chart_dates = [
        chart_start_date + timedelta(days=i)
        for i in range(chart_days)
    ]

    daily_new = (
        Subscriber.objects.filter(
            user=request.user,
            created_at__date__range=(chart_start_date, today)
        )
        .annotate(day=TruncDate("created_at"))
        .values("day")
        .annotate(total=Count("id"))
    )

    daily_unsub = (
        ActivityLog.objects.filter(
            user=request.user,
            event_type="subscriber_unsub",
            created_at__date__range=(chart_start_date, today)
        )
        .annotate(day=TruncDate("created_at"))
        .values("day")
        .annotate(total=Count("id"))
    )

    new_by_day = {
        item["day"]: item["total"] for item in daily_new
    }

    unsub_by_day = {
        item["day"]: item["total"] for item in daily_unsub
    }

    return JsonResponse({
        "labels": [day.strftime("%d %b") for day in chart_dates],
        "new": [new_by_day.get(day, 0) for day in chart_dates],
        "unsub": [unsub_by_day.get(day, 0) for day in chart_dates],
    })
