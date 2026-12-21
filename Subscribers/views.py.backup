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
    if request.method == "POST":
        csv_file = request.FILES.get("csv_file")
        list_id = request.POST.get("list_name")
        subscriber_type = request.POST.get("import_type")

        # 1. Prevent NoneType crashes if file data gets dropped by the browser
        if not csv_file:
            if request.headers.get('x-requested-with') == 'XMLHttpRequest':
                return JsonResponse({"status": "error", "message": "No file uploaded. Please re-select your CSV file."})
            messages.error(request, "Please upload a valid CSV file.")
            return redirect("subscribers:subscribers")

        try:
            selected_list = SubscriberList.objects.get(id=list_id, user=request.user)
        except SubscriberList.DoesNotExist:
            if request.headers.get('x-requested-with') == 'XMLHttpRequest':
                return JsonResponse({"status": "error", "message": "Selected subscriber list location not found."})
            messages.error(request, "Selected list not found.")
            return redirect("subscribers:subscribers")

        # Grab matching column criteria values passing from your mapping modal form inputs
        mapped_email_column = request.POST.get("map_email")
        mapped_first_name_column = request.POST.get("map_first_name")
        mapped_last_name_column = request.POST.get("map_last_name")

        # ✦ THE RESILIENCE FIX: Read as UTF-8 first, fallback to Latin-1 if special characters break parsing
        try:
            file = TextIOWrapper(csv_file.file, encoding="utf-8")
            reader = csv.DictReader(file)
            rows = list(reader) # Evaluate the list immediately to find hidden byte decoding bugs
        except UnicodeDecodeError:
            # Rewind the file stream data pointer completely back to line 0 header properties
            csv_file.file.seek(0)
            
            # Latin-1 accepts all binary byte sequences seamlessly, allowing it to process international names
            file = TextIOWrapper(csv_file.file, encoding="latin-1")
            reader = csv.DictReader(file)
            rows = list(reader)

        count = 0

        for row in rows:
            # Safely fetch entries from dynamic column selections or look for default title strings
            email = row.get(mapped_email_column) if mapped_email_column else row.get("EMAIL") or row.get("Email")
            
            if not email:
                continue

            first_name = row.get(mapped_first_name_column, "") if mapped_first_name_column else row.get("FIRSTNAME") or row.get("First Name", "")
            last_name = row.get(mapped_last_name_column, "") if mapped_last_name_column else row.get("LASTNAME") or row.get("Last Name", "")

            # Look up or generate standard user accounts
            subscriber, created = Subscriber.objects.get_or_create(
                user=request.user,
                email=email.strip(),
                defaults={
                    "subscriber_type": subscriber_type,
                    "first_name": first_name.strip(),
                    "last_name": last_name.strip(),
                    "list_name": selected_list
                }
            )

            if created:
                count += 1

        # 2. Return an async JSON response packet to prevent page-reload visual blinking
        if request.headers.get('x-requested-with') == 'XMLHttpRequest':
            return JsonResponse({
                "status": "success",
                "count": count,
                "message": f"{count} subscribers imported successfully."
            })

        messages.success(request, f"{count} subscribers imported successfully.")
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