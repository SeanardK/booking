FROM composer:2 AS vendor
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --no-progress --no-scripts --ignore-platform-reqs --no-autoloader
COPY app ./app
RUN composer dump-autoload --no-dev --optimize

FROM php:8.4-apache
RUN apt-get update && apt-get install -y --no-install-recommends libicu-dev \
  && docker-php-ext-install intl mysqli opcache \
  && apt-get purge -y --auto-remove \
  && rm -rf /var/lib/apt/lists/*
RUN cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
  && printf 'expose_php=Off\n' > "$PHP_INI_DIR/conf.d/app.ini" \
  && printf 'ServerTokens Prod\nServerName localhost\n' > /etc/apache2/conf-available/zz-app.conf \
  && a2enconf zz-app
COPY docker/apache.conf /etc/apache2/sites-available/000-default.conf
WORKDIR /var/www/html
COPY --from=vendor /app/vendor ./vendor
COPY app ./app
COPY public ./public
COPY writable ./writable
COPY spark start.sh composer.json ./
RUN chmod +x start.sh && chown -R www-data:www-data writable
EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s --start-period=30s CMD curl -fsS http://127.0.0.1/api/health || exit 1
CMD ["./start.sh"]
