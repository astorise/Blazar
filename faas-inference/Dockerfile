FROM node:22-alpine

ENV NODE_ENV=production
WORKDIR /app

COPY faas-inference/package.json ./package.json
COPY faas-inference/src ./src

EXPOSE 8081
CMD ["node", "src/server.js"]
