from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from .models import Campaign
from Subscribers.models import Subscriber, SubscriberList, Segment
from django.views.decorators.http import require_POST
from django.http import JsonResponse
import json
from dashboard.utils.tracker import track_event

@login_required
def campaigns(request):
    user_campaigns = Campaign.objects.filter(user=request.user)
    return render(request, 'campaigns/campaigns.html', {
        'active_page': 'campaigns',
        'campaigns': user_campaigns,
    })


def campaign_type(request):
    return render(request, 'campaigns/campaign_type.html', {
        'active_page': 'campaigns',
    })

@login_required
@login_required
def select_campaign_type(request):

    campaign_type = request.GET.get('type')

    valid_types = dict(Campaign.CAMPAIGN_TYPES)

    if campaign_type not in valid_types:
        messages.error(request, "Invalid campaign type.")
        return redirect('campaigns:campaign_type')

    campaign = Campaign.objects.create(
        user=request.user,
        campaign_type=campaign_type,
        campaign_name=f"Untitled {valid_types[campaign_type]}",
        status='draft'
    )

    track_event(
        request.user,
        "campaign_create",
        campaign_id=campaign.id,
        campaign_type=campaign_type
    )

    return redirect(
        'campaigns:campaign_details',
        campaign_id=campaign.id
    )




@login_required
def campaign_details(request, campaign_id):

    campaign = get_object_or_404(
        Campaign,
        id=campaign_id,
        user=request.user
    )

    lists = SubscriberList.objects.filter(
        user=request.user
    )

    if request.method == "POST":

        campaign_name = request.POST.get(
            "campaign_name"
        )

        subject_line = request.POST.get(
            "subject_line"
        )

        sender_name = request.POST.get(
            "sender_name"
        )

        sender_email = request.POST.get(
            "sender_email"
        )

        preview_text = request.POST.get(
            "preview_text"
        )

        list_id = request.POST.get(
            "recipient_list"
        )

        campaign.campaign_name = campaign_name
        campaign.subject_line = subject_line
        campaign.sender_name = sender_name
        campaign.sender_email = sender_email
        campaign.preview_text = preview_text

        if list_id:
            campaign.recipient_list = (
                SubscriberList.objects.get(
                    id=list_id,
                    user=request.user
                )
            )

        campaign.track_opens = (
            "track_opens" in request.POST
        )

        campaign.utm_tags = (
            "utm_tags" in request.POST
        )

        campaign.current_step = 2

        campaign.save()

        track_event(
            request.user,
            "campaign_updated",
            campaign_id=campaign.id
        )

        return redirect(
            "campaigns:campaign_content",
            campaign_id=campaign.id
        )

    return render(
        request,
        "campaigns/campaign_details.html",
        {
            "campaign": campaign,
            "lists": lists,
            "active_page": "campaigns",
            "current_step": 1,
        }
    )




def campaign_content(request, campaign_id):
    campaign = get_object_or_404(
        Campaign,
        id=campaign_id,
        user=request.user
    )

    if request.method == "POST":

        campaign.email_content = request.POST.get(
            "email_content",
            ""
        )

        campaign.current_step = 2

        campaign.save(
            update_fields=[
                "email_content",
                "current_step",
            ]
        )

        track_event(
            request.user,
            "campaign_content_updated",
            campaign_id=campaign.id
        )

        messages.success(
            request,
            "Campaign content saved."
        )

        return redirect(
            "campaigns:campaign_review",
            campaign_id=campaign.id
        )

    return render(
        request,
        "campaigns/campaign_content.html",
        {
            "campaign": campaign,
            "active_page": "campaigns",
            "current_step": 2,
            "active_tab": "scratch",
        }
    )



def campaign_templates(request, campaign_id):

    campaign = get_object_or_404(
        Campaign,
        id=campaign_id,
        user=request.user
    )

    if request.method == "POST":

        template_id = request.POST.get(
            "template_id",
            ""
        )

        if not template_id:

            messages.error(
                request,
                "Please select a template."
            )

            return redirect(
                "campaigns:campaign_templates",
                campaign_id=campaign.id
            )

        campaign.selected_template = template_id
        campaign.current_step = 2

        campaign.save(
            update_fields=[
                "selected_template",
                "current_step"
            ]
        )

        track_event(
            request.user,
            "campaign_template_selected",
            campaign_id=campaign.id,
            template_id=template_id
        )

        messages.success(
            request,
            "Template selected successfully."
        )

        return redirect(
            "campaigns:campaign_review",
            campaign_id=campaign.id
        )

    return render(
        request,
        "campaigns/campaign_templates.html",
        {
            "campaign": campaign,
            "active_page": "campaigns",
            "current_step": 2,
            "active_tab": "templates",
        }
    )

def use_template(request, campaign_id):

    campaign = get_object_or_404(Campaign, id=campaign_id)

    if request.method == "POST":

        template_name = request.POST.get("template_name")
        template_html = request.POST.get("template_html")

        # Save into campaign
        campaign.template_name = template_name
        campaign.email_body = template_html
        campaign.save()

        return redirect(
            "campaigns:campaign_review",
            campaign_id=campaign.id
        )

    return redirect(
        "campaigns:campaign_templates",
        campaign_id=campaign.id
    )


@login_required
def drag_drop_editor(request, campaign_id):
    """Full drag-and-drop email editor."""
    campaign = get_object_or_404(Campaign, id=campaign_id, user=request.user)
    return render(request, "campaigns/drag_drop_editor.html", {
        "campaign":    campaign,
        "current_step": 2,
    })
 
 
@login_required
def rich_text_editor(request, campaign_id):
    campaign = get_object_or_404(Campaign, id=campaign_id, user=request.user)
    return render(request, "campaigns/rich_text_editor.html", {
        "campaign": campaign,
        "current_step": 2,
    })
 
 
@login_required
def html_editor(request, campaign_id):
    campaign = get_object_or_404(Campaign, id=campaign_id, user=request.user)
    return render(request, "campaigns/html_editor.html", {
        "campaign": campaign,
        "current_step": 2,
    })
 
 
@login_required
@require_POST
def save_editor_choice(request, campaign_id):
    """Save the editor choice to session (called via fetch before redirect)."""
    try:
        data = json.loads(request.body)
        request.session[f"campaign_{campaign_id}_editor"] = data.get("editor", "")
        return JsonResponse({"ok": True})
    except Exception:
        return JsonResponse({"ok": False}, status=400)
 
 
@login_required
@require_POST
def save_email_content(request, campaign_id):
    """Save the composed email HTML + subject to the Campaign model."""
    campaign = get_object_or_404(Campaign, id=campaign_id, user=request.user)
    email_html    = request.POST.get("email_html", "")
    email_subject = request.POST.get("email_subject", "")
 
    campaign.email_html    = email_html
    campaign.subject       = email_subject or campaign.subject
    campaign.save()
 
    # Advance to step 3 — review & schedule
    return redirect("campaigns:campaign_review", campaign_id=campaign.id)

    # For GET request, just render the content editor


# ══════════════════════════════════════════
# STEP 0 — Campaigns List Page
# ══════════════════════════════════════════
""" @login_required
def campaigns(request):
    user_campaigns = Campaign.objects.filter(user=request.user)
    return render(request, 'campaigns/campaigns.html', {
        'active_page': 'campaigns',
        'campaigns':   user_campaigns,
    }) """


# ══════════════════════════════════════════
# STEP 1A — Select Campaign Type Page
# ══════════════════════════════════════════
""" @login_required
def campaign_type(request):
    return render(request, 'campaigns/campaign_type.html', {
        'active_page': 'campaigns',
    })
 """

# ══════════════════════════════════════════
# STEP 1B — Save selected type, create Campaign object
# ══════════════════════════════════════════
""" @login_required
def select_campaign_type(request):
    campaign_type = request.GET.get('type')

    if not campaign_type:
        return redirect('campaigns:campaign_type')

    # Create campaign with just the type — details filled in next step
    campaign = Campaign.objects.create(
        user=request.user,
        campaign_type=campaign_type,
    )

    return redirect('campaigns:campaign_details', campaign_id=campaign.id)
 """

# ══════════════════════════════════════════
# STEP 2 — Campaign Details Form
# ══════════════════════════════════════════
""" @login_required
def campaign_details(request, campaign_id):
    campaign = get_object_or_404(Campaign, id=campaign_id, user=request.user)

    # Import here to avoid circular import — adjust path to your subscribers app
    try:
        from subscribers.models import SubscriberList
        lists = SubscriberList.objects.filter(user=request.user)
    except Exception:
        lists = []

    if request.method == 'POST':
        campaign.campaign_name  = request.POST.get('campaign_name', '').strip()
        campaign.subject_line   = request.POST.get('subject_line',  '').strip()
        campaign.sender_name    = request.POST.get('sender_name',   '').strip()
        campaign.sender_email   = request.POST.get('sender_email',  '').strip()
        campaign.preview_text   = request.POST.get('preview_text',  '').strip()
        campaign.recipient_list = request.POST.get('recipient_list', '')
        campaign.track_opens    = bool(request.POST.get('track_opens'))
        campaign.utm_tags       = bool(request.POST.get('utm_tags'))
        campaign.save()

        # Move to Step 3 — Content
        return redirect('campaigns:campaign_content', campaign_id=campaign.id)

    return render(request, 'campaigns/campaign_details.html', {
        'active_page': 'campaigns',
        'campaign':    campaign,
        'lists':       lists,
    })


 """


# ══════════════════════════════════════════
# STEP 3A — Save chosen editor type
# ══════════════════════════════════════════
""" @login_required
def save_content(request, campaign_id):
    campaign = get_object_or_404(Campaign, id=campaign_id, user=request.user)

    if request.method == 'POST':
        editor_type = request.POST.get('editor_type', 'dragdrop')

        # Save editor choice to campaign
        campaign.editor_type = editor_type
        campaign.save()

        # Redirect to the actual editor based on choice
        if editor_type == 'dragdrop':
            return redirect('campaigns:drag_drop_editor', campaign_id=campaign.id)
        elif editor_type == 'richtext':
            return redirect('campaigns:rich_text_editor', campaign_id=campaign.id)
        elif editor_type == 'html':
            return redirect('campaigns:html_editor', campaign_id=campaign.id)

    return redirect('campaigns:campaign_content', campaign_id=campaign.id)

 """
# ══════════════════════════════════════════
# STEP 3B — Use a Template
# ══════════════════════════════════════════
""" @login_required
def use_template(request, campaign_id):
    campaign = get_object_or_404(Campaign, id=campaign_id, user=request.user)

    if request.method == 'POST':
        template_id = request.POST.get('template_id')
        # Save template choice and move to review
        campaign.template_id = template_id
        campaign.save()
        return redirect('campaigns:campaign_review', campaign_id=campaign.id)

    return redirect('campaigns:campaign_content', campaign_id=campaign.id)
 """

# ══════════════════════════════════════════
# STEP 4 — Review & Schedule
# ══════════════════════════════════════════
""" @login_required
def campaign_review(request, campaign_id):
    campaign = get_object_or_404(Campaign, id=campaign_id, user=request.user)

    if request.method == 'POST':
        action = request.POST.get('action')

        if action == 'send_now':
            campaign.status = 'sent'
            campaign.save()
            # TODO: trigger actual email sending task here
            return redirect('campaigns:campaign_sent', campaign_id=campaign.id)

        elif action == 'schedule':
            scheduled_at = request.POST.get('scheduled_at')
            campaign.scheduled_at = scheduled_at
            campaign.status = 'scheduled'
            campaign.save()
            return redirect('campaigns:campaigns')

    return render(request, 'campaigns/campaign_review.html', {
        'active_page': 'campaigns',
        'campaign':    campaign,
    })
 """

# ══════════════════════════════════════════
# STEP 5 — Sent Confirmation
# ══════════════════════════════════════════
""" @login_required
def campaign_sent(request, campaign_id):
    campaign = get_object_or_404(Campaign, id=campaign_id, user=request.user)
    return render(request, 'campaigns/campaign_sent.html', {
        'active_page': 'campaigns',
        'campaign':    campaign,
    })

 """
# ══════════════════════════════════════════
# EDITORS (placeholders — build these next)
# ══════════════════════════════════════════
""" @login_required
def drag_drop_editor(request, campaign_id):
    campaign = get_object_or_404(Campaign, id=campaign_id, user=request.user)
    return render(request, 'campaigns/editors/drag_drop.html', {
        'campaign': campaign,
    })
 """

""" @login_required
def rich_text_editor(request, campaign_id):
    campaign = get_object_or_404(Campaign, id=campaign_id, user=request.user)
    return render(request, 'campaigns/editors/rich_text.html', {
        'campaign': campaign,
    }) """


""" @login_required
def html_editor(request, campaign_id):
    campaign = get_object_or_404(Campaign, id=campaign_id, user=request.user)
    return render(request, 'campaigns/editors/html_editor.html', {
        'campaign': campaign,
    }) """

