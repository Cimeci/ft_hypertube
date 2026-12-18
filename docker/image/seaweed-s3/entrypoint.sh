#!/bin/sh

envsubst '$S3_ACCESS_KEY_ID $S3_SECRET_ACCESS_KEY' \
  < /etc/s3/s3-config.template \
  > /etc/s3/s3-config.conf

exec weed s3 \
  -filer=seaweed-filer:8888 \
  -port=8333 \
  -ip.bind=0.0.0.0 \
  -config=/etc/s3/s3-config.conf