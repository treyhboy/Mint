FROM node:10.11.0-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --quiet

COPY . .
