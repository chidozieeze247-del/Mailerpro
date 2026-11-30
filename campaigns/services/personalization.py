import re


def get_subscriber_value(subscriber, field):
    """
    Safely get a value from the Subscriber model.
    """

    value = getattr(
        subscriber,
        field,
        ""
    )

    if value is None:
        return ""

    return str(value)


def render_personalized_email(
    content,
    subscriber
):
    """
    Replace personalization variables with
    the selected subscriber's information.

    Supported examples:

        {{first_name}}
        {{last_name}}
        {{email}}
        {{company}}

    """

    if not content:
        return ""

    replacements = {

        "first_name": get_subscriber_value(
            subscriber,
            "first_name"
        ),

        "last_name": get_subscriber_value(
            subscriber,
            "last_name"
        ),

        "email": get_subscriber_value(
            subscriber,
            "email"
        ),

        "company": get_subscriber_value(
            subscriber,
            "company"
        ),
    }

    def replace(match):

        field = match.group(1).strip()

        return replacements.get(
            field,
            match.group(0)
        )

    return re.sub(
        r"\{\{\s*([^}]+?)\s*\}\}",
        replace,
        content
    )