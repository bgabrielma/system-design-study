#!/bin/sh
# Lets the replica connect. Without a password: only for this lab.
echo "host replication postgres all trust" >> "$PGDATA/pg_hba.conf"
