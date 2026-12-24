FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# This image runs as the nginx user, not root, and listens on 8080.
FROM nginxinc/nginx-unprivileged:stable-alpine
ENV API_URL=""
# Only when the photos are on another server than the API.
ENV MEDIA_URL=""
# Only these are replaced in the template, so that nginx keeps its own $variables.
ENV NGINX_ENVSUBST_FILTER="^(API|MEDIA)_URL$"
COPY deploy/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK CMD wget -qO /dev/null http://127.0.0.1:8080/healthz || exit 1
