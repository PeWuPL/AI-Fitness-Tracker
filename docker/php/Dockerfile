# Środowisko deweloperskie backendu (PHP + Composer + Symfony CLI).
FROM php:8.4-cli

COPY --from=mlocati/php-extension-installer:2 /usr/bin/install-php-extensions /usr/local/bin/
COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer

RUN apt-get update \
    && apt-get install -y --no-install-recommends git unzip sqlite3 \
    && rm -rf /var/lib/apt/lists/* \
    && install-php-extensions intl zip opcache \
    && curl -sS https://get.symfony.com/cli/installer | bash \
    && mv /root/.config/symfony-cli/bin/symfony /usr/local/bin/symfony

# Użytkownik z UID/GID hosta, żeby pliki w zamontowanym katalogu nie należały do roota.
ARG UID=1000
ARG GID=1000
RUN groupadd -g ${GID} dev && useradd -m -u ${UID} -g ${GID} -s /bin/bash dev \
    && mkdir -p /home/dev/.composer/cache && chown -R dev:dev /home/dev/.composer

ENV COMPOSER_HOME=/home/dev/.composer

USER dev
WORKDIR /app
