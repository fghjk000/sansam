# Docker Compose 풀스택 구성 Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 프론트엔드(Next.js), 백엔드(Spring Boot), MySQL, Redis, RabbitMQ, Elasticsearch를 `docker-compose up` 한 번으로 기동할 수 있도록 도커화한다.

**Architecture:** 멀티스테이지 Dockerfile로 최소 크기 이미지를 빌드하고, docker-compose에서 healthcheck + depends_on으로 기동 순서를 보장한다. 백엔드는 `docker` 프로파일을 신규 생성해 기존 `local` 설정을 건드리지 않는다.

**Tech Stack:** Docker 27, docker-compose v2, Nginx, Spring Boot 3.5.4 (Java 21), Next.js 14, MySQL 8, Redis 7, RabbitMQ 3-management, Elasticsearch 8.11.2

---

## 파일 구조

| 경로 | 역할 |
|---|---|
| `sansam/docker-compose.yml` | 전체 서비스 오케스트레이션 |
| `sansam/.env` | 환경변수 (포트, 비밀키 등) |
| `Back-End/Dockerfile` | Gradle 빌드 → JRE 21 실행 이미지 |
| `Front-End/Dockerfile` | Node 빌드 → Nginx 서빙 이미지 |
| `Front-End/nginx.conf` | Nginx 설정 (API 프록시 포함) |
| `Back-End/src/main/resources/application-docker.yml` | 도커 전용 Spring 프로파일 |

---

## Chunk 1: 백엔드 Dockerfile + application-docker.yml

### Task 1: Back-End/Dockerfile 생성

**Files:**
- Create: `Back-End/Dockerfile`

- [ ] **Step 1: Dockerfile 작성 (멀티스테이지)**

```dockerfile
# Back-End/Dockerfile

# --- Stage 1: Build ---
FROM gradle:8.10-jdk21 AS builder
WORKDIR /app
COPY . .
RUN gradle bootJar -x test --no-daemon

# --- Stage 2: Run ---
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=builder /app/build/libs/*.jar app.jar
EXPOSE 8083
ENTRYPOINT ["java", "-jar", "-Dspring.profiles.active=docker", "app.jar"]
```

- [ ] **Step 2: 빌드 확인 (docker-compose 전에 단독 테스트)**

```bash
cd /Users/kimhanseop/Desktop/sansam/Back-End
docker build -t sansam-backend:test .
```
Expected: `Successfully built ...` 및 이미지 생성 확인

- [ ] **Step 3: 임시 이미지 정리**

```bash
docker rmi sansam-backend:test
```

---

### Task 2: application-docker.yml 생성

**Files:**
- Create: `Back-End/src/main/resources/application-docker.yml`

- [ ] **Step 1: 도커 전용 Spring 프로파일 작성**

```yaml
# Back-End/src/main/resources/application-docker.yml
spring:
  config:
    activate:
      on-profile: docker

  datasource:
    url: jdbc:mysql://mysql:3306/sansam?useSSL=false&serverTimezone=Asia/Seoul&allowPublicKeyRetrieval=true
    username: ${MYSQL_USER}
    password: ${MYSQL_PASSWORD}
    driver-class-name: com.mysql.cj.jdbc.Driver
    hikari:
      maximum-pool-size: 100
      minimum-idle: 10
      idle-timeout: 600000
      max-lifetime: 3600000
      connection-timeout: 60000
      keepalive-time: 300000

  jpa:
    hibernate:
      ddl-auto: update
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.MySQLDialect
    open-in-view: false

  data:
    redis:
      host: redis
      port: 6379

  rabbitmq:
    host: rabbitmq
    port: 5672
    username: ${RABBITMQ_USER}
    password: ${RABBITMQ_PASSWORD}
    template:
      mandatory: true
    publisher-confirm-type: correlated
    listener:
      simple:
        acknowledge-mode: manual
        prefetch: 200
        concurrency: 3

  elasticsearch:
    uris: http://elasticsearch:9200

  mail:
    host: smtp.gmail.com
    port: 587
    username: ${MAIL_USERNAME}
    password: ${MAIL_PASSWORD}
    properties:
      mail:
        smtp:
          auth: true
          starttls:
            enable: true
    default-encoding: UTF-8

  batch:
    jdbc:
      initialize-schema: always
    job:
      enabled: false

  cache:
    type: caffeine
    caffeine:
      spec: initialCapacity=10,maximumSize=100,expireAfterWrite=24h

server:
  port: 8083
  address: 0.0.0.0
  servlet:
    session:
      timeout: 120m
      cookie:
        name: JSESSIONID
        http-only: true
        secure: false
        same-site: lax
  tomcat:
    max-threads: 400
    max-connections: 600
    accept-count: 500

toss:
  secret-key: ${TOSS_SECRET_KEY}
  confirm-url: https://api.tosspayments.com/v1/payments/confirm
  cancel-url: https://api.tosspayments.com/v1/payments

management:
  endpoints:
    web:
      exposure:
        include: prometheus, health, info
  metrics:
    tags:
      application: SanSam
  endpoint:
    health:
      probes:
        enabled: true

cloud:
  aws:
    s3:
      bucket: ${AWS_BUCKET_NAME}
      custom:
        dir: /images
        defaultUrl: https://${AWS_BUCKET_NAME}.s3.ap-northeast-2.amazonaws.com/
      path:
        review: reviews
    region:
      static: ap-northeast-2
    stack:
      auto: false
    credentials:
      accessKey: ${AWS_ACCESS_KEY}
      secretKey: ${AWS_SECRET_KEY}

cors:
  allowed-origins: "http://localhost:3003"
websocket:
  allowed-origins: "http://localhost:3003"
```

---

## Chunk 2: 프론트엔드 Dockerfile + Nginx 설정

### Task 3: Front-End/Dockerfile 생성

**Files:**
- Create: `Front-End/Dockerfile`
- Create: `Front-End/nginx.conf`

- [ ] **Step 1: Nginx 설정 작성**

```nginx
# Front-End/nginx.conf
server {
    listen 80;
    server_name localhost;

    root /usr/share/nginx/html;
    index index.html;

    # Next.js static files
    location /_next/static/ {
        alias /usr/share/nginx/html/_next/static/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # API 프록시 → 백엔드
    location /api/ {
        proxy_pass http://backend:8083;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

- [ ] **Step 2: Next.js는 Node 서버로 실행 (Nginx 대신 standalone 모드)**

Next.js `output: 'standalone'` 설정이 없으면 Nginx로 정적 서빙이 안 됨.
`next.config.js`에 `output: 'standalone'` 추가:

수정 파일: `Front-End/next.config.js`

```js
const nextConfig = {
  output: 'standalone',
  reactStrictMode: false,
  swcMinify: true,
  images: {
    domains: ['sansam2-bucket.s3.ap-northeast-2.amazonaws.com', 'shopping-phinf.pstatic.net'],
    formats: ['image/avif', 'image/webp'],
  },
  async rewrites() {
    return [{ source: '/api/:path*', destination: 'http://backend:8083/api/:path*' }];
  },
};

module.exports = nextConfig;
```

- [ ] **Step 3: Dockerfile 작성 (멀티스테이지, standalone 모드)**

```dockerfile
# Front-End/Dockerfile

# --- Stage 1: Build ---
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# --- Stage 2: Run ---
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3003

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3003
CMD ["node", "server.js"]
```

- [ ] **Step 4: 빌드 확인**

```bash
cd /Users/kimhanseop/Desktop/sansam/Front-End
docker build -t sansam-frontend:test .
```
Expected: `Successfully built ...`

- [ ] **Step 5: 임시 이미지 정리**

```bash
docker rmi sansam-frontend:test
```

---

## Chunk 3: .env + docker-compose.yml

### Task 4: .env 파일 생성

**Files:**
- Create: `sansam/.env`

- [ ] **Step 1: 환경변수 파일 작성**

```env
# sansam/.env

# MySQL
MYSQL_ROOT_PASSWORD=vlsksmsrnsk12!
MYSQL_DATABASE=sansam
MYSQL_USER=sansam
MYSQL_PASSWORD=sansam1234!

# Redis (비밀번호 없음)

# RabbitMQ
RABBITMQ_USER=dev
RABBITMQ_PASSWORD=dev

# Mail
MAIL_USERNAME=sansam250721@gmail.com
MAIL_PASSWORD=dgwj cvlz wpqt vfdo

# Toss Payments
TOSS_SECRET_KEY=test_gsk_docs_OaPz8L5KdmQXkzRz3y47BMw6

# AWS S3
AWS_BUCKET_NAME=sansam2-bucket
AWS_ACCESS_KEY=your_access_key
AWS_SECRET_KEY=your_secret_key
```

> **주의:** `.env`는 `.gitignore`에 추가할 것

---

### Task 5: docker-compose.yml 작성

**Files:**
- Create: `sansam/docker-compose.yml`

- [ ] **Step 1: docker-compose.yml 작성**

```yaml
# sansam/docker-compose.yml
version: '3.8'

networks:
  sansam-net:
    driver: bridge

volumes:
  mysql-data:
  redis-data:
  es-data:
  rabbitmq-data:

services:

  # ── 인프라 ──────────────────────────────

  mysql:
    image: mysql:8.0
    container_name: sansam-mysql
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
      MYSQL_DATABASE: ${MYSQL_DATABASE}
      MYSQL_USER: ${MYSQL_USER}
      MYSQL_PASSWORD: ${MYSQL_PASSWORD}
    ports:
      - "3308:3306"
    volumes:
      - mysql-data:/var/lib/mysql
    networks:
      - sansam-net
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-u", "root", "-p${MYSQL_ROOT_PASSWORD}"]
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 30s

  redis:
    image: redis:7-alpine
    container_name: sansam-redis
    ports:
      - "6380:6379"
    volumes:
      - redis-data:/data
    networks:
      - sansam-net
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 5

  rabbitmq:
    image: rabbitmq:3-management
    container_name: sansam-rabbitmq
    environment:
      RABBITMQ_DEFAULT_USER: ${RABBITMQ_USER}
      RABBITMQ_DEFAULT_PASS: ${RABBITMQ_PASSWORD}
    ports:
      - "5673:5672"
      - "15673:15672"
    volumes:
      - rabbitmq-data:/var/lib/rabbitmq
    networks:
      - sansam-net
    healthcheck:
      test: ["CMD", "rabbitmq-diagnostics", "ping"]
      interval: 15s
      timeout: 10s
      retries: 10
      start_period: 40s

  elasticsearch:
    image: elasticsearch:8.11.2
    container_name: sansam-elasticsearch
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
      - ES_JAVA_OPTS=-Xms512m -Xmx512m
    ports:
      - "9201:9200"
    volumes:
      - es-data:/usr/share/elasticsearch/data
    networks:
      - sansam-net
    healthcheck:
      test: ["CMD-SHELL", "curl -s http://localhost:9200/_cluster/health | grep -q '\"status\":\"green\"\\|\"status\":\"yellow\"'"]
      interval: 20s
      timeout: 10s
      retries: 10
      start_period: 60s

  # ── 애플리케이션 ──────────────────────────

  backend:
    build:
      context: ./Back-End
      dockerfile: Dockerfile
    container_name: sansam-backend
    environment:
      MYSQL_USER: ${MYSQL_USER}
      MYSQL_PASSWORD: ${MYSQL_PASSWORD}
      RABBITMQ_USER: ${RABBITMQ_USER}
      RABBITMQ_PASSWORD: ${RABBITMQ_PASSWORD}
      MAIL_USERNAME: ${MAIL_USERNAME}
      MAIL_PASSWORD: ${MAIL_PASSWORD}
      TOSS_SECRET_KEY: ${TOSS_SECRET_KEY}
      AWS_BUCKET_NAME: ${AWS_BUCKET_NAME}
      AWS_ACCESS_KEY: ${AWS_ACCESS_KEY}
      AWS_SECRET_KEY: ${AWS_SECRET_KEY}
    ports:
      - "8083:8083"
    depends_on:
      mysql:
        condition: service_healthy
      redis:
        condition: service_healthy
      rabbitmq:
        condition: service_healthy
      elasticsearch:
        condition: service_healthy
    networks:
      - sansam-net
    healthcheck:
      test: ["CMD-SHELL", "curl -s http://localhost:8083/actuator/health | grep -q 'UP'"]
      interval: 15s
      timeout: 10s
      retries: 10
      start_period: 60s

  frontend:
    build:
      context: ./Front-End
      dockerfile: Dockerfile
    container_name: sansam-frontend
    ports:
      - "3003:3003"
    depends_on:
      backend:
        condition: service_healthy
    networks:
      - sansam-net
```

---

### Task 6: .gitignore에 .env 추가

- [ ] **Step 1: .gitignore 확인 후 .env 추가**

```bash
echo ".env" >> /Users/kimhanseop/Desktop/sansam/.gitignore
# 없으면 생성
echo ".env" > /Users/kimhanseop/Desktop/sansam/.gitignore
```

---

## Chunk 4: 전체 기동 검증

### Task 7: docker-compose 실행 및 검증

- [ ] **Step 1: 전체 빌드 및 기동**

```bash
cd /Users/kimhanseop/Desktop/sansam
docker-compose up --build
```

- [ ] **Step 2: 컨테이너 상태 확인**

```bash
docker-compose ps
```
Expected: 모든 서비스 `running (healthy)` 상태

- [ ] **Step 3: 프론트엔드 접속 확인**

브라우저에서 `http://localhost:3003` 접속

- [ ] **Step 4: 백엔드 헬스체크 확인**

```bash
curl http://localhost:8083/actuator/health
```
Expected: `{"status":"UP"}`

- [ ] **Step 5: RabbitMQ 관리 UI 확인**

브라우저에서 `http://localhost:15673` 접속 (ID: dev / PW: dev)

- [ ] **Step 6: Elasticsearch 상태 확인**

```bash
curl http://localhost:9201/_cluster/health
```
Expected: `"status":"green"` 또는 `"yellow"`

- [ ] **Step 7: 종료**

```bash
docker-compose down
# 볼륨까지 초기화하려면
docker-compose down -v
```
