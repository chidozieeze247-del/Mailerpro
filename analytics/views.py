from django.shortcuts import render

# Create your views here.
def analytics(request):
    return render(request, 'analytics/analytics.html', {
        "active_page": "analytics"
        })



def detailed_analytics(request):
    return render(request, 'analytics/detailed-analytics.html')

