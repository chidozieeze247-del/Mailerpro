from django.core.mail import EmailMultiAlternatives
from django.utils.html import strip_tags

from Subscribers.models import Subscriber

from .personalization import render_personalized_email


def send_campaign_to_subscriber(campaign, subscriber):
    """
    Personalize and send one campaign email to one subscriber.
    """

    # Get the campaign HTML
    html_content = campaign.email_html or campaign.email_content or ""

    # Personalize the email using this subscriber's data
    personalized_html = render_personalized_email(
        html_content,
        subscriber
    )

    # Personalize subject too
    subject = campaign.subject_line or campaign.subject or ""

    personalized_subject = render_personalized_email(
        subject,
        subscriber
    )

    # Plain-text fallback
    text_content = strip_tags(personalized_html)

    email = EmailMultiAlternatives(
        subject=personalized_subject,
        body=text_content,
        from_email=(
            campaign.sender_email
            or campaign.user.email
        ),
        to=[subscriber.email],
    )

    email.attach_alternative(
        personalized_html,
        "text/html"
    )

    email.send()

    return True


def send_campaign(campaign):
    """
    Send the campaign to every subscriber in its recipient list.
    """

    if not campaign.recipient_list:
        raise ValueError(
            "This campaign does not have a recipient list."
        )

    subscribers = Subscriber.objects.filter(
        list=campaign.recipient_list
    ).distinct()

    sent_count = 0

    for subscriber in subscribers:

        if not subscriber.email:
            continue

        send_campaign_to_subscriber(
            campaign,
            subscriber
        )

        sent_count += 1

    return sent_count