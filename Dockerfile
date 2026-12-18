FROM node:24-alpine
WORKDIR /app
COPY server.mjs .
RUN mkdir /data && chown node /data
ENV DB=/data/meet.db
USER node
EXPOSE 8080
CMD ["node","server.mjs"]
