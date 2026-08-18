#!/bin/bash
set -e

PG_VERSION=$(ls /etc/postgresql/ | head -n 1)
echo "Detected PostgreSQL version: $PG_VERSION"

CONF_DIR="/etc/postgresql/$PG_VERSION/main"
sed -i "s/#listen_addresses = 'localhost'/listen_addresses = '*'/g" $CONF_DIR/postgresql.conf
echo "host all all 0.0.0.0/0 trust" >> $CONF_DIR/pg_hba.conf
echo "host all all 127.0.0.1/32 trust" >> $CONF_DIR/pg_hba.conf
echo "host all all ::1/128 trust" >> $CONF_DIR/pg_hba.conf
echo "local all all trust" >> $CONF_DIR/pg_hba.conf

service postgresql restart

sleep 2

su - postgres -c "psql -c \"DO \\\$\\\$ BEGIN IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'aetherscribe') THEN CREATE ROLE aetherscribe WITH LOGIN PASSWORD 'aetherscribe_pass' SUPERUSER; ELSE ALTER ROLE aetherscribe WITH PASSWORD 'aetherscribe_pass' SUPERUSER; END IF; END \\\$\\\$;\""

su - postgres -c "createdb -O aetherscribe aetherscribe_db" || true

su - postgres -c "psql -c \"GRANT ALL PRIVILEGES ON DATABASE aetherscribe_db TO aetherscribe;\""

echo "PostgreSQL setup complete and active on port 5432!"
