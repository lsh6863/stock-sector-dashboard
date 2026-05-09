FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev

COPY server ./server
COPY docs ./docs

EXPOSE 4000

CMD ["node", "server/index.js"]
