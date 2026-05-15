SHELL := /bin/sh
COMPOSE := docker compose

.PHONY: build start

build:
	$(COMPOSE) build --pull

start:
	$(COMPOSE) up -d

stop:
	$(COMPOSE) down
