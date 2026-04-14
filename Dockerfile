# Use Python 3.11 slim image
FROM python:3.11-slim

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1
ENV PORT 8080

# Set work directory
WORKDIR /app

# Install dependencies
COPY requirements.txt /app/
RUN pip install --no-cache-dir -r requirements.txt

# Copy project
COPY . /app/

# Run collectstatic (will use Whitenoise)
RUN python manage.py collectstatic --noinput

# Run gunicorn
CMD exec gunicorn nutriguide_project.wsgi:application --bind 0.0.0.0:$PORT --workers 1 --threads 8 --timeout 0
