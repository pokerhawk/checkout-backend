FROM node:lts-alpine

WORKDIR /api

COPY . .

#RUN yarn
RUN yarn --silent

RUN apk add --no-cache bash
RUN apk add --no-cache libressl

RUN apk add --no-cache openssl

RUN yarn build

#RUN chmod +x entrypoint.sh

EXPOSE 8080

#ENTRYPOINT ["./entrypoint.sh"]

CMD ["node", "dist/main.js"]