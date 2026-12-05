FROM node:24-bookworm-slim AS dependencias
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM dependencias AS fontes
COPY . .

FROM fontes AS frontend
RUN npm run build
EXPOSE 5173
CMD ["./node_modules/.bin/vite", "preview", "--host", "0.0.0.0", "--port", "5173", "--strictPort"]

FROM fontes AS api
RUN mkdir -p data && if [ -f db.json ]; then cp db.json data/db.json; fi
ENV BANCATCC_DB=data/db.json BANCATCC_HOST=0.0.0.0
EXPOSE 3001
CMD ["node", "servidor/iniciarApi.cjs"]
