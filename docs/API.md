# Dokumentasi Verifikasi API: Mo Makan Apss

Hasil verifikasi langsung terhadap seluruh **29 endpoint** backend memakai akun uji berprefiks `mkn_` (data pribadi, email, nomor telepon, token, password, dan API key disamarkan). Semua post, story, dan komentar uji telah dihapus kembali setelah pengujian; tidak ada data pihak ketiga yang diubah atau dicatat.

Base URL: `<VITE_API_BASE_URL>/api/v1` (HTTPS).  
Header umum: `apiKey: <VITE_API_KEY>`. Untuk selain `/register` dan `/login`, tambahkan `Authorization: Bearer <token>`.

> [!IMPORTANT]
> **Temuan yang berdampak pada rencana implementasi (perlu konfirmasi pemilik proyek):**
> 1. **`POST /update-profile` (F-14):** wajib menyertakan `email` (jika tidak ada → HTTP `500`), **tetapi** jika mengirim email sendiri yang belum berubah, server menolak dengan HTTP `404` `{ code: "409", status: "CONFLICT", message: "Email already taken" }`. Pengguna tidak bisa menyimpan perubahan profil lain tanpa mengganti email.
> 2. **Status follow (F-15):** `GET /user/:userId` **tidak** mengembalikan field `isFollow`. Status follow harus diturunkan di klien dari daftar `GET /my-following`.
> 3. **Jumlah komentar di feed (`PostCard`):** `explore-post`, `following-post`, dan `users-post` **tidak** mengembalikan `comments` maupun `totalComments`. Daftar komentar hanya ada di `GET /post/:postId`.
> 4. **Story sendiri (F-19):** `GET /following-story` **tidak** memuat story milik sendiri, dan `POST /create-story` **tidak** mengembalikan `id` story. Daftar story sendiri tidak bisa diambil dari API yang ada.
> 5. **`POST /upload-image` & stabilitas server:** pada uji CLI maupun browser, endpoint merespons `200 OK` dengan `url`, lalu **request berikutnya langsung mendapat `502 Bad Gateway` dari nginx** (di browser tampil sebagai error CORS karena halaman `502` nginx tidak memuat header `Access-Control-Allow-Origin`) sampai proses server pulih. Selain itu, URL `/images/*` hasil upload sempat mengembalikan **HTTP `404`** sehingga UI menampilkan fallback `"Foto tidak tersedia"`. Karena itulah klien wajib memvalidasi file sebelum upload dan **menyimpan `uploadedUrl` agar tombol retry tidak mengunggah ulang** (terbukti berhasil pada uji Fase 4!).
> 6. **Logout:** `GET /logout` mengembalikan `200 OK`, namun token lama **masih diterima** oleh `GET /user` (`200 OK`). Penghapusan token lokal dan cache klien wajib selalu dilakukan.

---

## 1. Jawaban Pertanyaan Wajib Fase 0

| Pertanyaan | Jawaban Terverifikasi |
|---|---|
| Pembungkus response & format error | Sukses: `{ code: "200", status: "OK", message, data? }` (`code` berupa **string**). `login` menaruh `user` & `token` di top-level; `upload-image` menaruh `url` di top-level. Banyak mutasi tidak mengembalikan `data`. Error validasi (`400`): `{ code: "400", status: "BAD_REQUEST", errors: [{ type, message, field, expected, actual }] }`. Error domain (`401`/`404`/`500`): `{ code, status, message, errors? }`. **Catatan:** HTTP status bisa tidak sama dengan `body.code` (contoh: `update-profile` email duplicate → HTTP `404` / `code: "409"`; password salah saat login → HTTP `404`; post ID tidak ada → HTTP `500`). |
| Letak token pada response login | Top-level `token` (bukan di dalam `data`). Payload JWT berisi kunci `email`, `userId`, `role`, `iat` dan **tidak memiliki `exp`**. |
| Metadata pagination & batas maksimal `size` | Di dalam `data`: `{ totalItems, totalPages, currentPage, <posts\|users\|stories>: [...] }`. Teruji `size=5` saat `totalItems=6` → `totalPages: 2`, `currentPage: 1`, 5 item. Batas maksimal `size` di atas 6 belum bisa dipastikan karena saat uji jumlah post publik hanya 6; tetap gunakan `currentPage < totalPages` untuk `hasMore`. |
| Post & story menyertakan username pemilik? | **Ya.** Keduanya memuat `user: { id, username, email, profilePictureUrl, createdAt }`. (Field `name` tidak ada di objek `user` ini; jangan tampilkan `email` pengguna lain di UI.) |
| Komentar ada di detail post & menyertakan username penulis? | **Ya.** `GET /post/:postId` memuat `data.comments: [{ id, comment, user: { id, username, email, profilePictureUrl, createdAt } }]`. Endpoint daftar post tidak menyertakan komentar maupun `totalComments`. |
| Status sudah like & jumlah like | Setiap objek post (di feed maupun detail) menyertakan `isLike` (`boolean`) dan `totalLikes` (`number`). Terverifikasi berubah `false/0` → `true/1` → `false/0`. |
| Status sudah follow | Tidak tersedia di `GET /user/:userId`. Perlu diturunkan di sisi klien dari daftar `GET /my-following`. |
| Struktur `following-story` | Flat array di `data.stories` (tidak dikelompokkan per user), **tidak** memuat story milik sendiri. Item di `following-story` memuat `totalViews`, `createdAt`, `updatedAt` (tanpa `expiredAt`). Sebaliknya, `GET /story/:storyId` memuat `expiredAt` (+24 jam dari `createdAt`) tanpa `totalViews`. |
| Akses & bentuk `story-views` | Siapa pun yang login bisa memanggil `GET /story-views/:storyId` (termasuk bukan pemilik story → HTTP `200`). Membuka `GET /story/:storyId` otomatis mencatat penonton. Bentuk: `data: [{ id, user: { id, name, username, profilePictureUrl } }]`. |
| Field URL & batas ukuran `upload-image` | Top-level `url` (`<VITE_API_BASE_URL>/images/<timestamp>-<namafile>`). Batas ukuran maksimal server **belum diuji** agar tidak mengganggu server bersama; klien membatasi JPG/PNG/WebP ≤ 5 MB sesuai `PRD.md`. Perhatikan temuan `502` pasca-upload di atas. |
| Register menerima `profilePictureUrl` kosong? | **Ya.** `POST /register` menerima `profilePictureUrl: ""` (HTTP `200`) dan menyimpannya sebagai `""`. Avatar bawaan dapat dirender langsung sebagai fallback di komponen `UserAvatar`. |
| `update-profile`: wajib semua field? Aturan username? | Field selain `email` opsional (nilai lama dipertahankan bila tidak dikirim). `email` wajib ada (jika tidak → `500`), namun mengirim email sendiri yang sama menghasilkan HTTP `404` / `code: "409" "Email already taken"`. Username bertitik (`.`) diterima oleh server (`200 OK`). |
| CORS mengizinkan permintaan browser? | **Ya.** Preflight `OPTIONS` dengan `Origin: http://localhost:5173` mengembalikan `204` dengan `Access-Control-Allow-Origin: *`, `Access-Control-Allow-Methods: GET,HEAD,PUT,PATCH,POST,DELETE`, `Access-Control-Allow-Headers: apiKey,Authorization,Content-Type`. Respons `GET` juga menyertakan `Access-Control-Allow-Origin: *`. |

---

## 2. Daftar Verifikasi 29 Endpoint

| # | Method | Path | HTTP | Response Ringkas / Catatan |
|---|---|---|---|---|
| 1 | POST | `/register` | 200 | `{ code, status, message: "User Created", data: { name, username, email, password (hash), profilePictureUrl, phoneNumber, bio, website } }`. Menerima `profilePictureUrl: ""`. |
| 2 | POST | `/login` | 200 | `{ code, status, message, user: { id, username, name, email, role, profilePictureUrl, phoneNumber, bio, website }, token }`. Password salah → HTTP `404`. |
| 3 | GET | `/logout` | 200 | `{ code, status, message: "Logout successful" }`. Token lama masih aktif di server. |
| 4 | GET | `/user` | 200 | `{ code, status, message: "User found", data: { id, username, name, email, profilePictureUrl, phoneNumber, bio, website, totalFollowing, totalFollowers } }`. Tanpa token → `401`. |
| 5 | GET | `/user/:userId` | 200 | Sama seperti `/user`. Tidak menyertakan `isFollow`. |
| 6 | POST | `/update-profile` | 200 | `{ code, status, message: "User Updated" }`. Tanpa `email` → `500`. Email sendiri yang sama → HTTP `404` (`code: "409"`). |
| 7 | POST | `/upload-image` | 200 | `{ code, status, message: "Upload image success", url }`. File di luar gambar belum diuji karena server sempat `502` tepat setelah 2 kali uji PNG 1×1. |
| 8 | POST | `/create-post` | 200 | `{ code, status, message: "Post Created" }` (tanpa `data`/`id`). |
| 9 | POST | `/update-post/:postId` | 200 | `{ code, status, message: "Post Updated" }`. |
| 10 | DELETE | `/delete-post/:postId` | 200 | `{ code, status, message: "Post Deleted" }`. |
| 11 | GET | `/explore-post` | 200 | `data: { totalItems, posts, totalPages, currentPage }`. |
| 12 | GET | `/following-post` | 200 | `data: { totalItems, posts, totalPages, currentPage }`. |
| 13 | GET | `/users-post/:userId` | 200 | `data: { totalItems, posts, totalPages, currentPage }`. |
| 14 | GET | `/post/:postId` | 200 | `data: { id, userId, imageUrl, caption, isLike, totalLikes, user, comments, createdAt, updatedAt }`. ID tidak ada → HTTP `500`. |
| 15 | POST | `/like` | 200 | `{ code, status, message: "Post Liked" }`. |
| 16 | POST | `/unlike` | 200 | `{ code, status, message: "Post unliked" }`. |
| 17 | POST | `/create-comment` | 200 | `{ code, status, message: "Comment Created" }` (tanpa `data`/`id`). |
| 18 | DELETE | `/delete-comment/:commentId` | 200 | `{ code, status, message: "Comment Deleted" }`. |
| 19 | POST | `/follow` | 200 | `{ code, status, message: "User Followed" }`. Body: `{ userIdFollow }`. |
| 20 | DELETE | `/unfollow/:userId` | 200 | `{ code, status, message: "User Unfollowed" }`. |
| 21 | GET | `/my-following` | 200 | `data: { totalItems, users, totalPages, currentPage }`. |
| 22 | GET | `/my-followers` | 200 | `data: { totalItems, users, totalPages, currentPage }`. |
| 23 | GET | `/following/:userId` | 200 | `data: { totalItems, users, totalPages, currentPage }`. |
| 24 | GET | `/followers/:userId` | 200 | `data: { totalItems, users, totalPages, currentPage }`. |
| 25 | POST | `/create-story` | 200 | `{ code, status, message: "Story Created" }` (tanpa `data`/`id`). |
| 26 | DELETE | `/delete-story/:storyId` | 200 | `{ code, status, message: "Story Deleted" }`. |
| 27 | GET | `/story/:storyId` | 200 | `data: { id, userId, imageUrl, caption, user, expiredAt, createdAt, updatedAt }`. Mencatat pemanggil ke `story-views`. |
| 28 | GET | `/story-views/:storyId` | 200 | `data: [{ id, user: { id, name, username, profilePictureUrl } }]`. Bisa diakses akun lain. |
| 29 | GET | `/following-story` | 200 | `data: { totalItems, stories, totalPages, currentPage }`. Tanpa story sendiri & tanpa `expiredAt`. |

---

## 3. Contoh Response Tersamarkan

### Login (`POST /login` — 200)
```json
{
  "code": "200",
  "status": "OK",
  "message": "Authentication successful",
  "user": {
    "id": "<USER_ID>",
    "username": "mkn_uji_a",
    "name": "Uji Akun A",
    "email": "<EMAIL_REDACTED>",
    "role": "general",
    "profilePictureUrl": "",
    "phoneNumber": "<PHONE_REDACTED>",
    "bio": "Bio uji",
    "website": "https://example.com"
  },
  "token": "<JWT_REDACTED>"
}
```

### Post pada daftar (`explore-post`, `following-post`, `users-post`)
```json
{
  "code": "200",
  "status": "OK",
  "message": "Success",
  "data": {
    "totalItems": 1,
    "posts": [
      {
        "id": "<POST_ID>",
        "userId": "<USER_ID>",
        "imageUrl": "<VITE_API_BASE_URL>/images/<TIMESTAMP>-test.png",
        "caption": "mkn_uji sate B",
        "isLike": false,
        "totalLikes": 0,
        "user": {
          "id": "<USER_ID>",
          "username": "mkn_uji_b",
          "email": "<EMAIL_REDACTED>",
          "profilePictureUrl": "",
          "createdAt": "2026-12-25T14:22:31.596Z"
        },
        "createdAt": "2026-12-25T14:22:32.491Z",
        "updatedAt": "2026-12-25T14:22:32.491Z"
      }
    ],
    "totalPages": 1,
    "currentPage": 1
  }
}
```

### Detail post (`GET /post/:postId` — 200)
Sama seperti objek post di atas, ditambah field:
```json
"comments": [
  {
    "id": "<COMMENT_ID>",
    "comment": "Enak sekali uji komentar",
    "user": {
      "id": "<USER_ID>",
      "username": "mkn_uji_a",
      "email": "<EMAIL_REDACTED>",
      "profilePictureUrl": "",
      "createdAt": "2026-12-25T14:22:31.471Z"
    }
  }
]
```

### Error validasi (`400`) & Unauthorized (`401`) & Conflict (`404`)
```json
// 400 BAD_REQUEST
{
  "code": "400",
  "status": "BAD_REQUEST",
  "errors": [
    {
      "type": "stringMin",
      "message": "The 'passwordRepeat' field length must be greater than or equal to 6 characters long.",
      "field": "passwordRepeat",
      "expected": 6,
      "actual": 5
    }
  ]
}

// 401 UNAUTHORIZED (GET /user tanpa token)
{
  "code": "401",
  "status": "UNAUTHORIZED",
  "message": "Unauthorized please login first"
}

// 404 (update-profile dengan email sendiri)
{
  "code": "409",
  "status": "CONFLICT",
  "message": "Email already taken"
}
```

---

## 4. Catatan Pengujian & Privasi Data
- Akun uji yang dibuat saat verifikasi memakai prefiks `mkn_ujia_*` / `mkn_ujib_*` (tanpa menyimpan password di mana pun).
- Pada uji pertama dan kedua, request setelah `POST /upload-image` gagal `502 Bad Gateway` sebelum data post/story/follow dibuat. Uji ketiga menggunakan URL PNG hasil upload yang sudah ada dan menyelesaikan seluruh endpoint follow, post, like, comment, story, dan logout, lalu menghapus semua post, story, dan komentar uji.
- Field `email` dan `phoneNumber` yang dikembalikan server pada objek `user` lain **wajib dibuang saat pemetaan di `src/api/*`** agar tidak terekspos ke komponen/UI.
