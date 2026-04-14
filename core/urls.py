from django.urls import path
from . import views

urlpatterns = [
    path('', views.index, name='index'),
    path('api/foods', views.get_foods, name='get_foods'),
]
