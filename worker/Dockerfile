FROM node:20-bookworm-slim

WORKDIR /app

ENV NODE_ENV=production
ENV WORKER_PORT=4000

COPY package*.json ./
RUN npm install --omit=dev

COPY courseraScraper.js scraper.js worker.js telegramDigest.js slug.js ./
COPY data ./data

EXPOSE 4000

CMD ["npm", "start"]
