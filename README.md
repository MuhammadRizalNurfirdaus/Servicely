# 🔧 Servicely - Jasa Service Elektronik

**Platform pemesanan jasa service elektronik berbasis web dengan sistem manajemen pesanan real-time**

---

## 📋 Informasi Proyek

| | |
|---|---|
| **Nama** | Muhammad Rizal Nurfirdaus |
| **NIM** | 20230810088 |
| **Kelas** | TINFC-2023-04 |
| **Mata Kuliah** | Rekayasa Perangkat Lunak |
| **Dosen Pengampu** | Iwan Lesmana, S.Kom., M.Kom. |

---

## 📖 Deskripsi

**Servicely** adalah aplikasi web untuk pemesanan jasa service elektronik yang menghubungkan pelanggan dengan teknisi profesional. Aplikasi ini memiliki tiga aktor utama:

1. **User (Pelanggan)** - Memesan jasa service dan melakukan pembayaran
2. **Admin** - Mengelola pesanan, kategori, dan penugasan teknisi
3. **Teknisi** - Menerima dan mengerjakan pesanan service

### ✨ Fitur Utama

- 🔐 **Autentikasi** - Register, Login, Google OAuth
- 📦 **Manajemen Pesanan** - Create, track, dan manage service orders
- 💳 **Simulasi Pembayaran** - Transfer/DANA dan COD (Cash on Delivery)
- 👨‍🔧 **Penugasan Teknisi** - Admin assign teknisi ke pesanan
- 📊 **Dashboard** - Statistik dan ringkasan untuk setiap role
- ⏱️ **Real-time Flow** - Status pesanan: PENDING → CONFIRMED → ON_THE_WAY → IN_PROGRESS → COMPLETED

---

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js + TypeScript
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Authentication**: JWT + bcrypt

### Frontend
- **Framework**: React + TypeScript
- **Build Tool**: Vite
- **Styling**: Custom CSS (Dark Mode)
- **Icons**: Lucide React
- **HTTP Client**: Axios

---

## 🚀 Cara Menjalankan

### Prerequisites
- Node.js v18+
- PostgreSQL Database
- npm atau yarn

### 1. Clone Repository
```bash
git clone <repository-url>
cd Servicely
```

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Setup Environment
Buat file `.env` di folder `backend/`:
```env
DATABASE_URL="postgresql://user:password@host:port/database"
JWT_SECRET="your-secret-key"
PORT=5000
```

### 4. Setup Database
```bash
cd backend
npx prisma db push
npx prisma db seed
```

### 5. Jalankan Aplikasi
```bash
npm run dev:all
```

Aplikasi akan berjalan di:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000

---

## 👤 Akun Testing

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@servicely.com | admin123 |
| Teknisi | teknisi@servicely.com | teknisi123 |
| User | (Register sendiri) | - |

---

## 📁 Struktur Proyek

```
Servicely/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   ├── src/
│   │   ├── controllers/     # Business logic
│   │   ├── middlewares/     # Auth & validation
│   │   ├── routes/          # API endpoints
│   │   └── index.ts         # Entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── contexts/        # React contexts
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   └── App.tsx          # Main app
│   └── package.json
│
├── package.json             # Root scripts
├── README.md
└── .gitignore
```

---

## 📋 Flow Status Pesanan

```
PENDING        → User membuat pesanan
     ↓
CONFIRMED      → Admin konfirmasi (assign teknisi + estimasi tiba)
     ↓
ON_THE_WAY     → Teknisi berangkat ke lokasi
     ↓
IN_PROGRESS    → Teknisi mengerjakan service
     ↓
COMPLETED      → Service selesai
```

---

## 💳 Metode Pembayaran

1. **Transfer/DANA** - Bayar dulu, teknisi datang setelah konfirmasi
2. **COD (Cash on Delivery)** - Bayar ke teknisi setelah service selesai

---

## 📝 API Endpoints

### Auth
- `POST /api/auth/register` - Register user baru
- `POST /api/auth/login` - Login
- `POST /api/auth/google` - Google OAuth

### User
- `GET /api/users/dashboard` - Dashboard data
- `GET /api/users/orders` - Daftar pesanan
- `POST /api/users/orders` - Buat pesanan baru
- `POST /api/users/orders/:id/pay` - Simulasi pembayaran

### Admin
- `GET /api/admin/users` - Daftar users
- `GET /api/admin/orders` - Daftar semua pesanan
- `PUT /api/admin/orders/:id` - Update pesanan

### Technician
- `GET /api/technician/orders` - Pesanan assigned
- `PUT /api/technician/orders/:id/status` - Update status

---

## 📄 Lisensi

Proyek ini dibuat untuk keperluan akademik - Mata Kuliah Rekayasa Perangkat Lunak.

---

**© 2026 Muhammad Rizal Nurfirdaus - TINFC-2023-04**
