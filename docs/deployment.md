# Hướng Dẫn Triển Khai Môi Trường Production — HelloHabit Clone

Tài liệu này mô tả đầy đủ quy trình đưa **HelloHabit Clone** lên máy chủ thực tế (Linux VPS / Cloud VM) bằng Docker Compose với HTTPS tự động, lưu trữ PostgreSQL bền vững, di chuyển cơ sở dữ liệu an toàn, ghi nhật ký JSON có cấu trúc và kiểm tra sức khỏe tự động.

---

## 1. Kiến Trúc Triển Khai Production

```mermaid
flowchart LR
    User["Trình duyệt người dùng (HTTPS :443)"]
    Proxy["Caddy 2 / Nginx Reverse Proxy<br/>TLS 1.3 + HSTS + Security Headers"]
    FE["Next.js 15 Standalone<br/>frontend:3000 (/api/health)"]
    BE["FastAPI + Uvicorn (N workers)<br/>backend:8000 (/api/v1/health/ready)"]
    MIG["One-Shot Migrate Container<br/>alembic upgrade head"]
    PG[("PostgreSQL 16<br/>postgres_prod_data (Volume)")]
    RD[("Redis 7 AOF<br/>redis_prod_data (Volume)")]

    User -->|HTTPS 443| Proxy
    Proxy -->|"/api/v1/*"| BE
    Proxy -->|"/*"| FE
    MIG -.->|"Chạy trước khi Backend khởi động"| PG
    BE --> PG
    BE --> RD
```

### Các nguyên tắc bảo mật & độ tin cậy mặc định
- **Cô lập mạng nội bộ:** `postgres` và `redis` chỉ nằm trong mạng Docker `internal: true`, **không mở cổng `5432` hay `6379` ra ngoài Internet**.
- **Container không chạy quyền root:** Cả `backend` (`appuser`, UID `1001`) và `frontend` (`nextjs`, UID `1001`) đều chạy dưới user hệ thống không đặc quyền.
- **Lưu trữ bền vững:** Dữ liệu PostgreSQL (`postgres_prod_data`), Redis AOF (`redis_prod_data`) và chứng chỉ TLS (`caddy_data`) được gắn vào Named Volumes — an toàn tuyệt đối khi restart hoặc nâng cấp container.
- **Xoay vòng log tự động:** Mọi service áp dụng `json-file` (`max-size: 10m`, `max-file: 5`) chống đầy ổ đĩa.
- **Tự khởi động lại:** Toàn bộ service sản xuất dùng `restart: always`; chỉ container `migrate` dùng `restart: "no"`.

---

## 2. Yêu Cầu Máy Chủ & Chuẩn Bị Ban Đầu

1. **Máy chủ Linux** (Ubuntu 22.04/24.04 LTS hoặc Debian 12, tối thiểu 2 vCPU, 2 GB RAM, 20 GB SSD).
2. **Phần mềm:** Docker Engine `>= 24.x` và Docker Compose Plugin `v2`.
3. **Tên miền (DNS):** Trỏ bản ghi `A` / `AAAA` của tên miền (ví dụ `app.example.com`) về địa chỉ IP công khai của máy chủ.
4. **Tường lửa (UFW):** Chỉ mở các cổng cần thiết:
   ```bash
   sudo ufw allow OpenSSH
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw allow 443/udp   # HTTP/3 (Caddy)
   sudo ufw enable
   ```

---

## 3. Cấu Hình Biến Môi Trường Production (Không Commit Secrets)

Sao chép mẫu cấu hình production và đặt quyền đọc/ghi chỉ riêng chủ sở hữu:

```bash
cp .env.production.example .env.production
chmod 600 .env.production
```

Tạo các khóa bí mật ngẫu nhiên đạt chuẩn mật mã học:

```bash
# JWT_SECRET_KEY (>= 64 ký tự hex)
openssl rand -hex 32

# POSTGRES_PASSWORD & REDIS_PASSWORD
openssl rand -base64 32 | tr -dc 'A-Za-z0-9' | head -c 32; echo
```

Cập nhật `.env.production` với các giá trị thật (chi tiết toàn bộ biến xem tại [docs/environment.md](environment.md)):
- `APP_DOMAIN=app.example.com` và `TLS_EMAIL=ops@example.com`
- `APP_ENV=production`, `DEBUG=false`, `LOG_JSON=true`, `COOKIE_SECURE=true`
- `CORS_ORIGINS=https://app.example.com`
- `NEXT_PUBLIC_API_BASE_URL=https://app.example.com/api/v1`
- Cấu hình SMTP thật (`MAIL_MODE=smtp`, `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM`) cho luồng đặt lại mật khẩu.

> **Rào chắn an toàn tự động:** Backend (`backend/app/core/config.py`) sẽ **từ chối khởi động** nếu `APP_ENV=production` mà `DEBUG=true`, `COOKIE_SECURE=false`, `JWT_SECRET_KEY` chứa từ khóa mẫu (`CHANGE_ME`, `replace-with`), hoặc `CORS_ORIGINS` chứa `*` / `http://`.

---

## 4. Triển Khai HTTPS

### Phương án A — Caddy 2 tự động Let's Encrypt (Khuyến nghị, tích hợp sẵn)
Tệp [docker-compose.prod.yml](../docker-compose.prod.yml) và [docker/caddy/Caddyfile](../docker/caddy/Caddyfile) đã cấu hình sẵn:
- Tự động cấp & gia hạn chứng chỉ TLS 1.3 từ Let's Encrypt.
- Tự động chuyển hướng `HTTP (:80) → HTTPS (:443)`.
- Gắn đầy đủ Security Headers (`HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) và ẩn header `Server`.
- Định tuyến cùng gốc tên miền (same-origin): `/api/v1/*` → `backend:8000`, phần còn lại → `frontend:3000`, giúp cookie `HttpOnly` hoạt động ở chế độ first-party `SameSite=Lax`.

### Phương án B — Nginx + Certbot (Nếu máy chủ đã có Nginx)
1. Sao chép mẫu [docker/nginx/hellohabit.conf](../docker/nginx/hellohabit.conf) vào `/etc/nginx/sites-available/hellohabit.conf` và đổi `app.example.com` thành tên miền thật.
2. Kích hoạt site và cấp chứng chỉ TLS:
   ```bash
   sudo ln -s /etc/nginx/sites-available/hellohabit.conf /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   sudo certbot --nginx -d app.example.com
   sudo systemctl status certbot.timer   # Xác nhận tự gia hạn
   ```
3. Khi dùng Nginx bên ngoài, khởi chạy các service trừ `caddy` và map `127.0.0.1:3000:3000`, `127.0.0.1:8000:8000` qua file override cục bộ.

---

## 5. Quy Trình Khởi Chạy Lần Đầu & Di Chuyển Cơ Sở Dữ Liệu

### Bước 1: Kiểm tra cú pháp Compose trước khi chạy
```bash
docker compose -f docker-compose.prod.yml --env-file .env.production config -q
```

### Bước 2: Build và khởi chạy toàn bộ stack
```bash
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```
Trình tự khởi động được kiểm soát chặt bởi `depends_on`:
1. `postgres` & `redis` khởi động và vượt qua `healthcheck`.
2. Service one-shot **`migrate`** chạy `alembic upgrade head` một lần duy nhất (tránh race condition giữa nhiều Uvicorn worker) và thoát với mã `0`.
3. `backend` chỉ khởi động sau khi `migrate` hoàn tất (`service_completed_successfully`) và mở cổng sau khi `/api/v1/health/ready` trả `200 OK`.
4. `frontend` khởi động khi `backend` khỏe mạnh và sẵn sàng trên `/api/health`.
5. `caddy` mở cổng `80/443`, cấp chứng chỉ TLS và phục vụ lưu lượng thực tế.

### Bước 3: Kiểm tra xác thực sau triển khai (Post-Deploy Verification)
```bash
# 1. Trạng thái tất cả container phải là healthy (riêng migrate là Exited (0))
docker compose -f docker-compose.prod.yml --env-file .env.production ps

# 2. Liveness & Readiness Backend qua HTTPS
curl -fsS https://app.example.com/api/v1/health
curl -fsS https://app.example.com/api/v1/health/ready

# 3. Liveness Frontend qua HTTPS
curl -fsS https://app.example.com/api/health

# 4. Kiểm tra Security Headers & tắt Swagger Docs ở Production (phải trả 404)
curl -fsSI https://app.example.com/login | grep -iE "strict-transport|x-frame-options|x-content-type|content-security-policy"
curl -s -o /dev/null -w "%{http_code}\n" https://app.example.com/api/v1/../docs

# 5. Xem log JSON có cấu trúc của Backend
docker compose -f docker-compose.prod.yml --env-file .env.production logs --tail=30 backend
```

---

## 6. Quy Trình Cập Nhật Phiên Bản Mới & Rollback An Toàn

### Cập nhật bản phát hành mới (Zero/Low-Downtime)
```bash
# 1. BẮT BUỘC sao lưu PostgreSQL trước khi chạy migration
mkdir -p backups
docker compose -f docker-compose.prod.yml --env-file .env.production exec -T postgres \
  sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" | gzip' \
  > "backups/pre-upgrade-$(date +%Y%m%d-%H%M%S).sql.gz"

# 2. Kéo code/image mới
git pull origin main
docker compose -f docker-compose.prod.yml --env-file .env.production build backend frontend

# 3. Chạy migration an toàn
docker compose -f docker-compose.prod.yml --env-file .env.production run --rm migrate

# 4. Khởi động lại dịch vụ ứng dụng
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --remove-orphans
```

### Quy trình Rollback khi gặp sự cố
```bash
# Nếu cần lùi 1 bản migration (chỉ thực hiện khi đã có bản backup):
docker compose -f docker-compose.prod.yml --env-file .env.production run --rm migrate alembic downgrade -1

# Khôi phục toàn bộ CSDL từ bản sao lưu:
gunzip -c backups/pre-upgrade-YYYYMMDD-HHMMSS.sql.gz | \
  docker compose -f docker-compose.prod.yml --env-file .env.production exec -T postgres \
  sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

---

## 7. Sao Lưu Định Kỳ, Giám Sát & CI/CD

- **Sao lưu tự động hằng ngày (Cron trên máy chủ):**
  ```cron
  0 3 * * * cd /opt/hellohabit && docker compose -f docker-compose.prod.yml --env-file .env.production exec -T postgres sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" | gzip' > /opt/hellohabit/backups/daily-$(date +\%Y\%m\%d).sql.gz && find /opt/hellohabit/backups -name "daily-*.sql.gz" -mtime +14 -delete
  ```
- **Giám sát sức khỏe (Uptime Monitoring):** Cấu hình probe bên ngoài (UptimeRobot / BetterStack / Prometheus Blackbox) gọi:
  - `GET https://app.example.com/api/v1/health/ready` mỗi 60s (cảnh báo khi trả `503`).
  - `GET https://app.example.com/api/health` mỗi 60s.
- **Thu thập Log có cấu trúc:** Backend ghi JSON ra `stdout` với trường `timestamp`, `level`, `logger`, `request_id`, `message`, `method`, `path`, `status_code`, `duration_ms` — tương thích trực tiếp với Loki/Promtail, Datadog hoặc CloudWatch Logs.
- **CI/CD GitHub Actions:**
  - [.github/workflows/ci.yml](../.github/workflows/ci.yml): Chạy tự động trên mọi PR/Push (Secret hygiene, Docker Compose validation, Ruff, Mypy, Alembic, Pytest, ESLint, TypeScript, Vitest, Next Build, Docker Build, Playwright E2E).
  - [.github/workflows/deploy.yml](../.github/workflows/deploy.yml): Khi gắn thẻ phát hành (`git tag v1.0.0 && git push --tags`) hoặc chạy tay `workflow_dispatch`, tự động build & push image lên GHCR (`ghcr.io`), và (nếu bật `DEPLOY_ENABLED=true` trong GitHub Environment) tự động thực hiện chuỗi *Backup → Pull → Migrate → Up → Health Check*.
