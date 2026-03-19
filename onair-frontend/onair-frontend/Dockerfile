# Stage 1: Build the Vite app
FROM node:20-alpine AS builder
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy all source and build
COPY . .
RUN npm run build

# Stage 2: Run the built app
FROM node:20-alpine
WORKDIR /app

# Serve static files with a simple Node server (for dev)
RUN npm install -g serve
COPY --from=builder /app/dist ./dist

EXPOSE 3000
CMD ["serve", "-s", "dist", "-l", "3000"]
