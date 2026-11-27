FROM golang:1.23-alpine AS builder
WORKDIR /app
COPY . .
RUN if [ ! -f go.mod ]; then go mod init media-security; fi && \
    go mod tidy && \
    CGO_ENABLED=0 GOOS=linux go build -o server .

FROM alpine:3.20
RUN apk --no-cache add ca-certificates tzdata
WORKDIR /app
COPY --from=builder /app/server .
EXPOSE 8080
CMD ["./server"]
