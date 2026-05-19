FROM node:22-alpine

ENV NODE_ENV=production
WORKDIR /app

COPY faas/package.json ./package.json
COPY faas/src ./src
COPY faas/static ./static

EXPOSE 8080
CMD ["node", "src/server.js"]
