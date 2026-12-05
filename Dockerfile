FROM node:24-bookworm-slim AS dependencias
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM dependencias AS frontend
COPY . .
RUN npm run build
EXPOSE 5173
CMD ["./node_modules/.bin/vite", "preview", "--host", "0.0.0.0", "--port", "5173", "--strictPort"]

FROM dependencias AS api
COPY servidor/ ./servidor/
COPY db.json ./data/db.json
EXPOSE 3001
CMD ["./node_modules/.bin/json-server", "--watch", "data/db.json", "--host", "0.0.0.0", "--port", "3001", "--middlewares", "servidor/validarBancas.cjs"]
