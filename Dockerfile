# Use Node 20 LTS
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Install dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Copy all files
COPY . .

# Load environment variables
ENV NODE_ENV=production

# Expose backend port (change if needed)
EXPOSE 5000

# Start server
CMD ["node", "server.js"]
