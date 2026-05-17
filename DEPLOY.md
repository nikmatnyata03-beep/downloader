# Setup QStash Keep-Alive Schedule

## Apa yang terjadi?
QStash mengirim HTTP POST ke `/api/ping` app Render Anda setiap 10 menit.
Ini mencegah Render free tier spin down (sleep setelah 15 menit idle).

---

## Langkah 1 — Deploy ke Render

1. Push folder `media-dl/` ke GitHub
2. Buka https://render.com → New → Web Service
3. Connect repo GitHub
4. Render otomatis baca `render.yaml`
5. Klik **Deploy**
6. Catat URL app: `https://mediadl-xxxx.onrender.com`

---

## Langkah 2 — Buat akun Upstash

1. Buka https://console.upstash.com
2. Daftar gratis (tidak perlu kartu kredit)
3. Buka tab **QStash**
4. Catat **QSTASH_TOKEN** dari dashboard

---

## Langkah 3 — Buat Schedule di QStash

### Opsi A: Via Dashboard (mudah)
1. QStash → **Schedules** → **Create Schedule**
2. Isi:
   - **URL**: `https://mediadl-xxxx.onrender.com/api/ping`
   - **Cron**: `*/10 * * * *` (setiap 10 menit)
   - **Method**: POST
3. Klik **Create**

### Opsi B: Via curl (sekali jalan)
```bash
curl -X POST "https://qstash.upstash.io/v2/schedules" \
  -H "Authorization: Bearer YOUR_QSTASH_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "destination": "https://mediadl-xxxx.onrender.com/api/ping",
    "cron": "*/10 * * * *"
  }'
```

---

## Langkah 4 — Set environment variable di Render

1. Render Dashboard → Service → **Environment**
2. Add variable:
   - Key: `QSTASH_TOKEN`
   - Value: token dari Upstash
3. **Save** → Render auto redeploy

---

## Verifikasi

Cek app aktif:
```
GET https://mediadl-xxxx.onrender.com/api/health
```

Cek ping endpoint:
```
GET https://mediadl-xxxx.onrender.com/api/ping
```

Cek schedule di QStash dashboard → Logs → lihat POST masuk setiap 10 menit.

---

## Catatan Free Tier

| | Render Free | Upstash QStash Free |
|---|---|---|
| Limit | 750 jam/bulan | 500 msg/hari |
| Spin down | 15 menit idle | — |
| Keep-alive cost | 0 | ~144 msg/hari (10 menit × 6 × 24) |
| Sisa quota | — | 356 msg/hari untuk keperluan lain |

Cukup untuk 1 service 24/7.
