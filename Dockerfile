# Multi-stage Dockerfile for Weather Intelligence App

# Stage 1: Build static web assets
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency definitions
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy full application source code
COPY . .

# Build production assets to /app/dist
RUN npm run build

# Stage 2: Serve application with lightweight Nginx web server
FROM nginx:alpine

# Copy custom nginx configuration if needed or use default
# Configure port 3000 mapping
RUN sed -i 's/listen  *80;/listen 3000;/g' /etc/nginx/conf.d/default.conf

# Copy build artifacts from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
