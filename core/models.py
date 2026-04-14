from django.db import models
from django.contrib.auth.models import User

class UserProfile(models.Model):
    GENDER_CHOICES = [('M', 'Male'), ('F', 'Female'), ('O', 'Other')]
    ACTIVITY_CHOICES = [
        (1.2, 'Sedentary'),
        (1.375, 'Lightly Active'),
        (1.55, 'Moderately Active'),
        (1.725, 'Very Active'),
        (1.9, 'Extra Active')
    ]
    GOAL_CHOICES = [('lose', 'Weight Loss'), ('maintain', 'Maintain'), ('gain', 'Gain Muscle')]

    user = models.OneToOneField(User, on_delete=models.CASCADE, null=True, blank=True)
    age = models.IntegerField(default=25)
    weight = models.FloatField(default=70.0) # kg
    height = models.FloatField(default=175.0) # cm
    gender = models.CharField(max_length=1, choices=GENDER_CHOICES, default='M')
    activity_level = models.FloatField(choices=ACTIVITY_CHOICES, default=1.2)
    goal = models.CharField(max_length=10, choices=GOAL_CHOICES, default='maintain')
    streak = models.IntegerField(default=0)
    
    def __str__(self):
        return f"Profile - {self.user.username if self.user else 'Guest'}"

class Meal(models.Model):
    name = models.CharField(max_length=100)
    calories = models.IntegerField()
    protein = models.FloatField()
    carbs = models.FloatField()
    fat = models.FloatField()
    
    def __str__(self):
        return self.name

class DailyLog(models.Model):
    profile = models.ForeignKey(UserProfile, on_delete=models.CASCADE)
    date = models.DateField(auto_now_add=True)
    total_calories = models.IntegerField(default=0)
    water_intake = models.IntegerField(default=0) # ml
    
    class Meta:
        unique_together = ('profile', 'date')
