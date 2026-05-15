#!/bin/sh

docker stop backend-app nginx-proxy
docker rm backend-app nginx-proxy
docker rmi checkout-api-nginx checkout-api-backend-app postgres certbot/certbot
docker volume rm checkout-api_web-root checkout-api_certbot-etc checkout-api_certbot-var
rm -rf ~/node_checkout

echo y | docker system prune

mkdir ~/checkout-api/nginx/certs
mkdir ~/node_checkout
mkdir ~/node_checkout/views

## SSL manual cert ##
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout ~/checkout-api/nginx/certs/nginx-selfsigned.key \
    -out ~/checkout-api/nginx/certs/nginx-selfsigned.crt \
    -subj "/C=BR/ST=Minas Gerais/L=Belo Horizonte/O=My Company/OU=IT Department/CN=localhost"

if ! docker ps -a | grep -q "checkout-database"; then
    docker compose -f ./db/docker-compose.yml up -d
fi

docker compose -f ./docker-compose.yml up -d

unset DOMAIN_NAME

#docker exec -it <container_name> /bin/bash
#docker logs <container_name>
#docker network inspect <network_name>

# SSL certificate on the machine you're using curl from:
# RUN cp /etc/ssl/certs/nginx-selfsigned.crt /usr/share/ca-certificates/
# RUN update-ca-certificates
