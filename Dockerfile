FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY admin ./admin
COPY src ./src
COPY dist ./dist
COPY server.js campusHub.js ./
RUN npm run build
ENV NODE_ENV=production
USER node
EXPOSE 4190
CMD ["node","server.js"]

