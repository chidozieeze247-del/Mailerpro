from django.shortcuts import render

# Create your views here.
def file_manager(request):
    return render(request, "filemanager/file_manager.html", {
        "active_page": "file_manager"
        })
