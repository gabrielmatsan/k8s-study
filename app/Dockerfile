FROM oven/bun:1.2.8 AS builder
WORKDIR /app

# Copiar arquivos de dependências
COPY package.json bun.lock tsconfig.json ./

# Instalar todas as dependências
RUN bun install --frozen-lockfile --production

# Copiar código fonte
COPY src ./src

RUN bun build --compile --minify ./src/index.ts --outfile server --env=disable


FROM gcr.io/distroless/base-debian12 AS runtime

WORKDIR /app

# Copiar apenas o executável compilado
COPY --from=builder /app/server ./server

EXPOSE 3000

CMD ["./server"]