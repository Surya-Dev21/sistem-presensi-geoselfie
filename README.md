# SIPRES Guru

Aplikasi Presensi Guru berbasis Laravel & Inertia React.

## Persyaratan Sistem

- PHP >= 8.3
- Composer
- Node.js >= 18 & NPM

---

## Cara Setup Proyek

1. **Clone repository & masuk ke direktori:**
   ```bash
   git clone <repository-url>
   cd ABSEN-GURU
   ```

2. **Install dependency backend & frontend:**
   ```bash
   composer install
   npm install
   ```

3. **Salin file konfigurasi `.env`:**
   ```bash
   cp .env.example .env
   ```

4. **Generate Application Key:**
   ```bash
   php artisan key:generate
   ```

5. **Jalankan server pengembangan:**
   ```bash
   php artisan dev
   ```
   *Atau jalankan terpisah di dua terminal:*
   ```bash
   # Terminal 1
   php artisan serve

   # Terminal 2
   npm run dev
   ```

---

## Migrasi & Seeding Database

1. **Buat file database SQLite (jika menggunakan SQLite):**
   ```bash
   touch database/database.sqlite
   ```

2. **Jalankan migrasi database:**
   ```bash
   php artisan migrate
   ```

3. **Jalankan seeder (opsional, untuk mengisi data awal):**
   ```bash
   php artisan db:seed
   ```

4. **Reset database dan jalankan seeder ulang:**
   ```bash
   php artisan migrate:fresh --seed
   ```

---

## Contoh Variabel `.env`

### 1. SQLite (Default)
```env
APP_NAME="SIPRES Guru"
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=sqlite

SESSION_DRIVER=database
QUEUE_CONNECTION=database
CACHE_STORE=database

VITE_APP_NAME="${APP_NAME}"
```

### 2. MySQL / MariaDB
```env
APP_NAME="SIPRES Guru"
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=absen_guru
DB_USERNAME=root
DB_PASSWORD=

SESSION_DRIVER=database
QUEUE_CONNECTION=database
CACHE_STORE=database

VITE_APP_NAME="${APP_NAME}"
```
