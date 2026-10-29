FROM node:24-bookworm-slim AS development
WORKDIR /app
ENV EXPO_NO_TELEMETRY=1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
EXPOSE 8084
CMD ["npx", "expo", "start", "--tunnel", "--port", "8084", "--clear"]

FROM development AS build
RUN npx expo export --platform web

FROM nginx:stable-alpine AS web
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
