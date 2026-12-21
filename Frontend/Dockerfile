FROM node:22-alpine AS builder

WORKDIR /frontend

COPY package*.json ./
RUN npm i

COPY . .

ARG VITE_API_BASE_URL

ENV VITE_API_BASE_URL=$VITE_API_URL

RUN npm run build

FROM node:22-alpine AS production

WORKDIR /frontend

COPY --from=builder /frontend/package*.json ./
RUN npm i 

COPY --from=builder /frontend/dist ./dist/

CMD ["sh", "-c", "mkdir -p /dist && rm -rf /dist/* && cp -a /frontend/dist/. /dist/"]
