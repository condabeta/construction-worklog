FROM node:20-alpine

WORKDIR /app

ENV NPM_CONFIG_AUDIT=false \
    NPM_CONFIG_FUND=false \
    NPM_CONFIG_UPDATE_NOTIFIER=false \
    NPM_CONFIG_LOGLEVEL=warn

RUN apk add --no-cache openssl

COPY package*.json ./
RUN npm install --no-audit --no-fund --loglevel=warn --fetch-timeout=600000 --fetch-retries=5

COPY prisma ./prisma
RUN npx prisma generate

COPY tsconfig.json ./
COPY src ./src

EXPOSE 4000

CMD ["sh", "-c", "npx prisma db push --accept-data-loss && npx tsx prisma/seed.ts && npx tsx src/index.ts"]
