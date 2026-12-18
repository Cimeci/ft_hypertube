FROM node:22-alpine AS build

WORKDIR /app

RUN apk add --no-cache bash git

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

RUN git init -q

ENV POSTGRES_USER=build
ENV POSTGRES_PASSWORD=build
ENV POSTGRES_DB=build

RUN npm run db:generate
RUN npm run gql:generate
RUN npm run build

FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

COPY --from=build /app ./

EXPOSE 3000
CMD ["npm", "start"]
