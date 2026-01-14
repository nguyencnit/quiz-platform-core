# Build Stage
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# Production Stage
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --only=production

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/src/scripts ./src/scripts
COPY --from=builder /app/tsconfig.json ./

# Copy data folder for seeding if needed
COPY --from=builder /app/data ./data 

EXPOSE 3000

CMD ["node", "dist/main"]