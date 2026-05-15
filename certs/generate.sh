#!/bin/bash
set -e

DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR"

echo "==> Generating CA..."
openssl genrsa -out ca.key 4096
openssl req -new -x509 -days 3650 -key ca.key -out ca.crt \
    -subj "/C=RU/O=A7/CN=A7-CA"

echo "==> Generating server certificate (shared by nginx1 and nginx2)..."
openssl genrsa -out server.key 2048
openssl req -new -key server.key -out server.csr \
    -subj "/C=RU/O=A7/CN=nginx" \
    -addext "subjectAltName=DNS:nginx1,DNS:nginx2,DNS:localhost,IP:127.0.0.1"
openssl x509 -req -days 825 -in server.csr -CA ca.crt -CAkey ca.key -CAcreateserial \
    -out server.crt \
    -extfile <(printf "subjectAltName=DNS:nginx1,DNS:nginx2,DNS:localhost,IP:127.0.0.1")

echo "==> Generating client certificate (shared by all callers)..."
openssl genrsa -out client.key 2048
openssl req -new -key client.key -out client.csr -subj "/C=RU/O=A7/CN=client"
openssl x509 -req -days 825 -in client.csr -CA ca.crt -CAkey ca.key -CAcreateserial \
    -out client.crt \
    -extfile <(printf "extendedKeyUsage=clientAuth")

echo "==> Packaging client certificate as PKCS12 (for IntelliJ HTTP Client)..."
openssl pkcs12 -export \
    -out client.p12 \
    -inkey client.key \
    -in client.crt \
    -certfile ca.crt \
    -passout pass:client123

echo "==> Cleaning up CSR files..."
rm -f *.csr *.srl

echo ""
echo "Done! Generated files:"
ls -la "$DIR"/*.crt "$DIR"/*.key "$DIR"/*.p12 2>/dev/null