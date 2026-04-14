from django.shortcuts import render
from django.http import JsonResponse

# Basic food dataset for "offline" fallback or initial load
FOOD_DATASET = [
    {"id": 1, "name": "Apple", "calories": 52, "protein": 0.3, "carbs": 14, "fat": 0.2, "unit": "1 medium"},
    {"id": 2, "name": "Rice (Cooked)", "calories": 130, "protein": 2.7, "carbs": 28, "fat": 0.3, "unit": "100g"},
    {"id": 3, "name": "Boiled Egg", "calories": 155, "protein": 13, "carbs": 1.1, "fat": 11, "unit": "100g"},
    {"id": 4, "name": "Chicken Breast", "calories": 165, "protein": 31, "carbs": 0, "fat": 3.6, "unit": "100g"},
    {"id": 5, "name": "Whole Milk", "calories": 61, "protein": 3.2, "carbs": 4.8, "fat": 3.3, "unit": "100ml"},
    {"id": 6, "name": "Banana", "calories": 89, "protein": 1.1, "carbs": 23, "fat": 0.3, "unit": "1 medium"},
    {"id": 7, "name": "Greek Yogurt", "calories": 59, "protein": 10, "carbs": 3.6, "fat": 0.4, "unit": "100g"},
    {"id": 8, "name": "Oatmeal", "calories": 68, "protein": 2.4, "carbs": 12, "fat": 1.4, "unit": "100g"}
]

def index(request):
    return render(request, 'index.html')

def get_foods(request):
    return JsonResponse(FOOD_DATASET, safe=False)
