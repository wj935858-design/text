FROM node:20-alpine

WORKDIR /app

COPY package.json ./
COPY index.html ./
COPY app.js ./
COPY server.js ./
COPY prompts ./prompts

ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0

EXPOSE 3000

CMD ["node", "server.js"]
