# Frontend Dockerfile (Vite build + Nginx serve)
FROM node:20-alpine AS build
WORKDIR /app
# Mantemos NODE_ENV=development para garantir instalação de devDependencies necessárias ao build Vite
ENV NODE_ENV=development
ARG VITE_API_BASE
ENV VITE_API_BASE=${VITE_API_BASE}
COPY package*.json ./
RUN npm ci
COPY . .
# Opcional: mostrar variável de build
RUN echo "VITE_API_BASE=${VITE_API_BASE}" && npm run build

FROM nginx:1.27-alpine AS runner
# Remove default config
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK CMD wget -qO- http://127.0.0.1/ || exit 1
