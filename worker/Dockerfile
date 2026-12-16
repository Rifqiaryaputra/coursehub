FROM node:20-bookworm-slim

WORKDIR /app

ENV NODE_ENV=production
ENV WORKER_PORT=4000

COPY package*.json ./
RUN npm install --omit=dev

COPY scraper.js worker.js telegramDigest.js ./

EXPOSE 4000

CMD ["npm", "start"]
