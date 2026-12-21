from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from .models import Subscriber, SubscriberList, Segment
from .forms import SubscriberForm, SubscriberListForm, SegmentForm
from django.contrib import messages
import csv
from io import TextIOWrapper
from django.http import JsonResponse
from django.db.models import Q
from django.core.paginator import Paginator
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from io import StringIO
""" from .models import CustomColumn
from .models import CustomColumn, CustomColumnValue """





@login_required
def subscribers_view(request):

    subscriber_queryset = Subscriber.objects.filter(
        user=request.user
    ).order_by("-created_at")

    paginator = Paginator(subscriber_queryset, 50)

    page_number = request.GET.get("page")

    subscribers = paginator.get_page(page_number)

    lists = SubscriberList.objects.filter(user=request.user)
    segments = Segment.objects.filter(user=request.user)

    uploaded_file = request.session.pop("uploaded_file_name", None)
    import_type = request.session.pop("import_type", None)
    error = request.session.pop("import_error", None)
    #columns = CustomColumn.objects.filter(user=request.user)

    context = {
        "subscribers": subscribers,
        "lists": lists,
        "segments": segments,
        "uploaded_file": uploaded_file,
        "import_type": import_type,
        "error": error,
        "active_page": "subscribers",
        "subscriber_count": subscriber_queryset.count(),
        #"columns": columns,
    }

    return render(
        request,
        "subscribers/subscribers.html",
        context
    )



@login_required
def create_subscriber(request):
    if request.method == "POST":
        form = SubscriberForm(request.POST)

        if form.is_valid():
            subscriber = form.save(commit=False)
            subscriber.user = request.user
            subscriber.save()
            print("✅ SAVED:", subscriber)
        else:
            print("❌ FORM ERRORS:", form.errors)

    return redirect("subscribers:subscribers")



@login_required
def create_list(request):
    if request.method == "POST":
        form = SubscriberListForm(request.POST)

        if form.is_valid():
            lst = form.save(commit=False)
            lst.user = request.user
            lst.save()

            print("List saved:", lst.name)
            messages.success(request, "List created successfully ✅")
        else:
            print(form.errors)  # 👈 THIS WILL EXPOSE YOUR PROBLEM

    return redirect("subscribers:subscribers")

@login_required
def create_segment(request):
    if request.method == "POST":
        form = SegmentForm(request.POST)

        if form.is_valid():
            seg = form.save(commit=False)
            seg.user = request.user
            seg.save()
        else:
            print(form.errors)

    return redirect("subscribers:subscribers")


""" Bulk Actions - Delete Subscribers """
@login_required
def bulk_action(request):

    if request.method == "POST":

        action = request.POST.get("action")
        select_all = request.POST.get("select_all")

        if action == "delete":

            if select_all == "true":

                # DELETE ALL SUBSCRIBERS
                Subscriber.objects.filter(
                    user=request.user
                ).delete()

            else:

                subscriber_ids = request.POST.getlist("subscriber_ids")

                Subscriber.objects.filter(
                    id__in=subscriber_ids,
                    user=request.user
                ).delete()

    return redirect("subscribers:subscribers")

def your_view(request):
    timezones = pytz.common_timezones

    return render(request, "your_template.html", {
        "timezones": timezones
    })





""" def subscribers_page(request):

    subscriber_list = Subscriber.objects.filter(
        user=request.user
    ).order_by("-created_at")

    paginator = Paginator(subscriber_list, 50)

    page_number = request.GET.get("page")

    subscribers = paginator.get_page(page_number)

    return render(
        request,
        "subscribers/subscribers.html",
        {
            "subscribers": subscribers
        }
    ) """


@login_required
def import_subscribers(request):
    if request.method != "POST":
        return redirect("subscribers:subscribers")

    csv_file = request.FILES.get("csv_file")
    list_id = request.POST.get("list_name")
    subscriber_type = request.POST.get("import_type")

    # Validate uploaded file
    if not csv_file:
        messages.error(request, "Please upload a valid CSV file.")
        return redirect("subscribers:subscribers")

    # Validate subscriber type against the actual model choices
    valid_types = dict(
        Subscriber._meta.get_field("subscriber_type").choices
    )

    if subscriber_type not in valid_types:
        messages.error(request, "Please select a valid import type.")
        return redirect("subscribers:subscribers")

    # Ensure the selected list belongs to the logged-in user
    try:
        selected_list = SubscriberList.objects.get(
            id=list_id,
            user=request.user
        )
    except (SubscriberList.DoesNotExist, ValueError, TypeError):
        messages.error(request, "Selected subscriber list not found.")
        return redirect("subscribers:subscribers")

    # Read the CSV with UTF-8 support and Latin-1 fallback
    try:
        file_content = csv_file.read()

        try:
            decoded_content = file_content.decode("utf-8-sig")
        except UnicodeDecodeError:
            decoded_content = file_content.decode("latin-1")

        reader = csv.DictReader(
            StringIO(decoded_content, newline="")
        )

        if not reader.fieldnames:
            messages.error(request, "Your CSV file is empty or has no header row.")
            return redirect("subscribers:subscribers")

        rows = list(reader)

    except Exception:
        messages.error(request, "Unable to read this CSV file. Please check its format.")
        return redirect("subscribers:subscribers")

    # Get mapped CSV column names
    mapped_columns = {
        "email": request.POST.get("map_email"),
        "first_name": request.POST.get("map_first_name"),
        "last_name": request.POST.get("map_last_name"),
        "sms": request.POST.get("map_sms"),
        "whatsapp": request.POST.get("map_whatsapp"),
        "timezone": request.POST.get("map_timezone"),
    }

    # Read a value using the selected mapping or standard column names
    def get_column_value(row, mapped_column, fallback_columns=()):
        if mapped_column:
            value = row.get(mapped_column)
            if value is not None:
                return str(value).strip()

        for column in fallback_columns:
            value = row.get(column)
            if value is not None:
                return str(value).strip()

        return ""

    fallback_columns = {
        "email": ("EMAIL", "Email", "email", "E-mail"),
        "first_name": ("FIRSTNAME", "First Name", "first_name"),
        "last_name": ("LASTNAME", "Last Name", "last_name"),
        "sms": ("SMS", "SMS Number", "sms"),
        "whatsapp": ("WhatsApp", "WhatsApp Number", "whatsapp"),
        "timezone": ("Timezone", "TIMEZONE", "timezone"),
    }

    created_count = 0
    updated_count = 0
    skipped_count = 0

    # Prevent repeated email addresses in the same CSV from being processed twice
    processed_emails = set()

    for original_row in rows:

        # Clean CSV header names, including possible BOM characters
        row = {
            str(key).lstrip("\ufeff").strip(): value
            for key, value in original_row.items()
            if key is not None
        }

        email = get_column_value(
            row,
            mapped_columns["email"],
            fallback_columns["email"]
        ).lower()

        # Email is required
        if not email:
            skipped_count += 1
            continue

        # Validate email format
        try:
            validate_email(email)
        except ValidationError:
            skipped_count += 1
            continue

        # Skip repeated emails inside this CSV
        if email in processed_emails:
            skipped_count += 1
            continue

        processed_emails.add(email)

        # Extract supported subscriber fields
        subscriber_data = {}

        for field in (
            "first_name",
            "last_name",
            "sms",
            "whatsapp",
            "timezone"
        ):
            subscriber_data[field] = get_column_value(
                row,
                mapped_columns[field],
                fallback_columns[field]
            )

        # Create a new subscriber if the email does not exist
        subscriber, created = Subscriber.objects.get_or_create(
            user=request.user,
            email=email,
            defaults={
                "subscriber_type": subscriber_type,
                "first_name": subscriber_data["first_name"],
                "last_name": subscriber_data["last_name"],
                "sms": subscriber_data["sms"] or None,
                "whatsapp": subscriber_data["whatsapp"] or None,
                "timezone": subscriber_data["timezone"] or None,
                "list_name": selected_list,
            }
        )

        if created:
            created_count += 1
            continue

        # Update existing subscriber without overwriting values with blanks
        changed_fields = []

        if subscriber.subscriber_type != subscriber_type:
            subscriber.subscriber_type = subscriber_type
            changed_fields.append("subscriber_type")

        if subscriber.list_name_id != selected_list.id:
            subscriber.list_name = selected_list
            changed_fields.append("list_name")

        for field, value in subscriber_data.items():
            if value and getattr(subscriber, field) != value:
                setattr(subscriber, field, value)
                changed_fields.append(field)

        # Do not change subscriber.status
        if changed_fields:
            subscriber.save(update_fields=changed_fields)
            updated_count += 1
        else:
            skipped_count += 1

    # Show the import summary
    summary = (
        f"Import completed: {created_count} created, "
        f"{updated_count} updated, {skipped_count} skipped."
    )

    messages.success(request, summary)

    return redirect("subscribers:subscribers")


""" def create_column(request):
    if request.method == "POST":
        name = request.POST.get("name")
        field_type = request.POST.get("field_type")

        column = CustomColumn.objects.create(
            name=name,
            field_type=field_type
        )

        subscribers = Subscriber.objects.all()

        values = []

        for subscriber in subscribers:

            value = ""

            if name.lower() == "country":
                value = subscriber.country or ""

            elif name.lower() == "company":
                value = subscriber.company or ""

            elif name.lower() == "birthday":
                value = subscriber.birthday or ""

            values.append(
                CustomColumnValue(
                    subscriber=subscriber,
                    column=column,
                    value=value
                )
            )

        CustomColumnValue.objects.bulk_create(values)

        return redirect("subscribers:subscribers") """
""" Search Subscribers """

""" def search_subscribers(request):

    query = request.GET.get("q", "").strip()

    subscribers = Subscriber.objects.filter(
        user=request.user
    )

    if query:

        subscribers = subscribers.filter(

            Q(first_name__icontains=query)
            |
            Q(last_name__icontains=query)
            |
            Q(email__icontains=query)

        )

    subscribers = subscribers.order_by("-created_at")[:50]

    data = []

    for sub in subscribers:

        data.append({

            "id": sub.id,
            "name": f"{sub.first_name} {sub.last_name}",
            "email": sub.email,
            "date": sub.created_at.strftime("%Y-%m-%d")

        })

    return JsonResponse(data, safe=False) """








""" OLD CODE - DO NOT USE"""





""" from django.shortcuts import render, redirect
from .models import Subscriber
from django.contrib.auth.decorators import login_required

@login_required
def subscribers_view(request):

    subscribers = Subscriber.objects.filter(user=request.user)

    return render(request, "subscribers/subscribers.html", {
        "subscribers": subscribers,
        "active_page": "subscribers"
    })

@login_required
def create_subscriber(request):

    if request.method == "POST":

        Subscriber.objects.create(
            user=request.user,
            first_name=request.POST.get("first_name"),
            last_name=request.POST.get("last_name"),
            email=request.POST.get("email"),
            sms=request.POST.get("sms"),
            whatsapp=request.POST.get("whatsapp"),
            timezone=request.POST.get("timezone"),
            list_name=request.POST.get("list_name"),
        )


    return redirect("subscribers:subscribers") """