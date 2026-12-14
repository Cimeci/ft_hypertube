FROM chrislusf/seaweedfs:latest

RUN apk add --no-cache gettext-envsubst

COPY s3-config.json /etc/s3/s3-config.template
COPY entrypoint.sh /usr/local/bin/s3-entrypoint.sh
RUN chmod +x /usr/local/bin/s3-entrypoint.sh

ENTRYPOINT ["/usr/local/bin/s3-entrypoint.sh"]