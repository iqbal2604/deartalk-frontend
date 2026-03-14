# DearTalk Frontend

PWA (Progressive Web App) frontend untuk DearTalk — real-time messaging application.  
UI terinspirasi dari WhatsApp, dibangun dengan React + Vite.

## Tech Stack

| Tech | Kegunaan |
|------|----------|
| React 18 | UI framework |
| Vite 5 | Build tool |
| vite-plugin-pwa | PWA: Service Worker, manifest, offline |
| Zustand | State management |
| Axios | HTTP client |
| React Router v6 | Routing |
| date-fns | Date formatting |
| react-hot-toast | Notifikasi |

## Fitur

- ✅ **PWA** — installable, offline support, push-ready
- ✅ **Auth** — login, register, logout dengan JWT
- ✅ **Real-time** — WebSocket dengan auto-reconnect
- ✅ **Chat pribadi & group** — buat, lihat, hapus room
- ✅ **Manajemen pesan** — kirim, edit, hapus (soft delete)
- ✅ **Manajemen member** — tambah/keluarkan member (admin only)
- ✅ **Profil** — lihat & edit username/avatar
- ✅ **Cari user** — berdasarkan username/email
- ✅ **Unread counter** — badge jumlah pesan belum dibaca
- ✅ **Pagination** — lazy load riwayat pesan (scroll ke atas)
- ✅ **Responsive** — mobile-first, desktop side-by-side
- ✅ **Dark mode** — tema dark ala WhatsApp

## Struktur Project

```
deartalk/
├── public/
│   ├── favicon.svg
│   └── icon.svg
├── src/
│   ├── api/
│   │   └── index.js          # Axios instance + semua API calls
│   ├── components/
│   │   ├── Avatar.jsx         # Reusable avatar dengan inisial & warna
│   │   ├── ChatWindow.jsx     # Area chat utama (messages + input)
│   │   ├── MessageBubble.jsx  # Bubble pesan (edit/delete menu)
│   │   ├── NewChatModal.jsx   # Modal buat chat pribadi/group
│   │   ├── ProfileModal.jsx   # Modal edit profil user
│   │   ├── RoomInfoModal.jsx  # Modal info room & manajemen member
│   │   └── Sidebar.jsx        # Daftar room + search
│   ├── hooks/
│   │   └── useWebSocket.js    # WS hook dengan auto-reconnect
│   ├── pages/
│   │   ├── ChatPage.jsx       # Layout utama (Sidebar + ChatWindow)
│   │   ├── LoginPage.jsx      # Halaman login
│   │   └── RegisterPage.jsx   # Halaman register
│   ├── store/
│   │   └── index.js           # Zustand store (auth + chat)
│   ├── styles/
│   │   └── global.css         # CSS variables, dark theme, animasi
│   ├── utils/
│   │   └── index.js           # Format tanggal, inisial, warna avatar
│   └── main.jsx               # Entry point + routing
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```

## Setup & Development

### 1. Clone & Install

```bash
cd deartalk
npm install
```

### 2. Konfigurasi environment

```bash
cp .env.example .env
```

Edit `.env`:
```env
VITE_API_URL=http://localhost:8080/api/v1
VITE_WS_URL=ws://localhost:8080
```

### 3. Jalankan dev server

```bash
npm run dev
```

Buka `http://localhost:5173`

### 4. Build production

```bash
npm run build
npm run preview   # preview build lokal
```

Output ada di folder `dist/` — siap deploy ke Railway, Vercel, Netlify, dll.

## PWA Icons

Untuk install sebagai app, perlu file icon:

1. Gunakan https://realfavicongenerator.net atau tools serupa
2. Upload `public/icon.svg`
3. Download dan simpan:
   - `public/pwa-192x192.png`
   - `public/pwa-512x512.png`
   - `public/apple-touch-icon.png`

## Deploy ke Railway

```bash
# Tambahkan static site service di Railway
# Set environment variables:
# VITE_API_URL=https://your-backend.railway.app/api/v1
# VITE_WS_URL=wss://your-backend.railway.app

npm run build
# Deploy folder dist/
```

## WebSocket

Frontend menggunakan WebSocket di endpoint:
```
ws://localhost:8080/ws/{roomId}?token={jwt_token}
```

Pastikan backend DearTalk menghandle koneksi WS di endpoint tersebut.  
Payload event yang diharapkan dari server:

```json
{ "type": "new_message", "payload": { ...Message } }
{ "type": "message_edited", "payload": { ...Message } }
{ "type": "message_deleted", "payload": { "id": 123 } }
```

## API Integration

Semua endpoint sesuai `swagger.json`:

| Endpoint | Method | Keterangan |
|----------|--------|-----------|
| `/auth/register` | POST | Daftar akun |
| `/auth/login` | POST | Login, dapat JWT |
| `/auth/logout` | POST | Logout |
| `/users/me` | GET/PUT | Profil sendiri |
| `/users/search?q=` | GET | Cari user |
| `/users/{id}` | GET | Profil user lain |
| `/rooms` | GET/POST | List & buat room |
| `/rooms/{id}` | GET/PUT/DELETE | Detail, update, hapus |
| `/rooms/{id}/members` | POST | Tambah member |
| `/rooms/{id}/members/{userId}` | DELETE | Hapus member |
| `/rooms/{id}/messages` | GET/POST | History & kirim pesan |
| `/rooms/{id}/read` | POST | Tandai sudah dibaca |
| `/messages/{id}` | PUT/DELETE | Edit & hapus pesan |
