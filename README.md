# myusic

log your myusic.

listenbrainz-compatible. pretty if you ask me. customizable. self-hostable. official instance available at [myusic.net](https://myusic.net).

## host your instance

the easiest way to run your myusic instance is Docker:

using [docker compose](compose.yaml) is recommended:

```yaml
services:
  myusic:
    image: ghcr.io/soywig/myusic:main
    restart: unless-stopped
    ports:
      - "8080:8080" # change the first one if 8080 is already used by another app
    environment:
      ORIGIN: "https://example.com" # replace with where your server can be reached
      BETTER_AUTH_SECRET: "2d19efblablabla" # generate one with `openssl rand -hex 32`
      IMAGE_CACHE_DIR: "/data/cache/images"
    volumes:
      - myusic-data:/data # optionally replace myusic-data with your location of preference
      # - myusic-cache:/data/cache # uncomment if you want to store cache separately

volumes:
  myusic-data:
  # myusic-cache: # uncomment if you uncommented the cache volume above
```

but you can of course, use docker run too if you'd rather do that:

```sh
docker run -d \
  --name myusic \
  -p 8080:8080 \
  -v myusic-data:/data \
  # -v myusic-cache:/data/cache \ # uncomment if you want to store cache separately
  -e ORIGIN=https://example.com \
  -e BETTER_AUTH_SECRET="$(openssl rand -hex 32)" \
  -e IMAGE_CACHE_DIR=/data/cache/images \
  ghcr.io/soywig/myusic:main
```

set `ORIGIN` to the public URL where the instance is reachable. a [reverse proxy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Proxy_servers_and_tunneling#reverse_proxies) like [nginx](https://nginx.org/), [apache](https://httpd.apache.org/), [traefik](https://traefik.io/), etc. is recommended.

your instance is mostly managed through the web instance from the start, so if you are kinda allergic to the terminal, best case you won't have to touch it or environment variables after this unless you want to do backups, etc.

## develop locally

requirements:
- node.js 22 or newer
- `npm`

1. create a local `.env` conforming `.env.example`, and set the proper values:

```sh
cp .env.example .env
```

2. install dependencies and start the development server

```sh
npm install
npm run dev
```

myusic will be available at Vite's default development port, `http://localhost:5173`.

## build

> spoiler: just the usual vite and docker commands

to build the production app locally:

```sh
npm run build
```

to preview the build:

```sh
npm run preview
```

or to build the container image:

```sh
docker build -t myusic .
```