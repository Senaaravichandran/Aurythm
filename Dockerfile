# Stage 1: Build the React frontend
FROM node:18-alpine AS frontend-builder
WORKDIR /app/frontend

# Install dependencies first for better caching
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

# Copy the rest of the frontend code and build
COPY frontend/ ./
RUN npm run build

# Stage 2: Setup Python backend and serve
FROM python:3.9-slim
WORKDIR /app

# Install system dependencies needed for audio processing (librosa, soundfile)
RUN apt-get update && apt-get install -y \
    libsndfile1 \
    ffmpeg \
    && rm -rf /var/lib/apt/lists/*

# Install python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend code
COPY backend/ ./backend/

# Copy the built React app from the frontend-builder stage into backend/static
COPY --from=frontend-builder /app/frontend/build ./backend/static

# Expose the port (Koyeb usually defaults to 8000, we match uvicorn config)
EXPOSE 8000

# Set environment variables for the application
ENV HOST=0.0.0.0
ENV PORT=8000
ENV PYTHONPATH=/app/backend

# Start the uvicorn server
WORKDIR /app/backend
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
