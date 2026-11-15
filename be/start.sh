#!/bin/sh
set -e
if [ "$RUN_MIGRATIONS" = "true" ]; then
  php spark migrate --all
fi
if [ "$RUN_SEED" = "true" ]; then
  php spark booking:seed
fi
chown -R www-data:www-data writable
exec apache2-foreground
