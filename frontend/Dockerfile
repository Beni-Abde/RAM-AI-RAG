
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install && npm cache clean --force

# Fix permissions on binaries (vite, etc.)
RUN chmod +x node_modules/.bin/*

# Copy source code
COPY . .

EXPOSE 5173

# Run Vite dev server, --host exposes it outside the container
CMD ["npm", "run", "dev"]
