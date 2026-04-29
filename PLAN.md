# 📋 Kế Hoạch Xây Dựng: MongoDB Query Web Interface

## 🎯 Tổng Quan Dự Án

Xây dựng một web application cho phép người dùng nhập và thực thi các câu truy vấn MongoDB trực tiếp trên trình duyệt, hiển thị kết quả theo thời gian thực. Ứng dụng hỗ trợ 4 chế độ truy vấn riêng biệt, mỗi chế độ chỉ cho phép loại query tương ứng.

---

## 🗂️ Các Chế Độ Truy Vấn

| Chế Độ | Tên Hiển Thị | Loại Query MongoDB Cho Phép | Màu Sắc Định Danh |
|--------|-------------|-----------------------------|--------------------|
| `SELECT` | 🔍 Find / Select | `find()`, `findOne()`, `aggregate()`, `countDocuments()` | Xanh lam |
| `INSERT` | ➕ Insert | `insertOne()`, `insertMany()` | Xanh lá |
| `UPDATE` | ✏️ Update | `updateOne()`, `updateMany()`, `replaceOne()` | Vàng cam |
| `DELETE` | 🗑️ Delete | `deleteOne()`, `deleteMany()` | Đỏ |

> **Quy tắc:** Mỗi chế độ chỉ cho phép thực thi đúng loại query tương ứng. Nếu người dùng nhập sai loại query, hệ thống sẽ cảnh báo và từ chối thực thi.

---

## 🏗️ Kiến Trúc Hệ Thống

```
┌─────────────────────────────────┐
│           FRONTEND              │
│  React + Monaco Editor + Axios  │
└────────────────┬────────────────┘
                 │ REST API (HTTP)
┌────────────────▼────────────────┐
│            BACKEND              │
│      Node.js + Express.js       │
│  Query Validator + Rate Limiter │
└────────────────┬────────────────┘
                 │ Mongoose / MongoDB Driver
┌────────────────▼────────────────┐
│            DATABASE             │
│           MongoDB               │
└─────────────────────────────────┘
```

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** React (Vite)
- **Code Editor:** Monaco Editor (VS Code-style editor trên web)
- **HTTP Client:** Axios
- **Styling:** Vanilla CSS (Dark theme, Glassmorphism)
- **Icons:** Lucide React
- **Syntax Highlighting:** Monaco Editor tích hợp sẵn

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database Driver:** Mongoose + MongoDB Native Driver
- **Validation:** Custom Query Validator Middleware
- **Security:** `express-rate-limit`, `helmet`, `cors`
- **Env Config:** `dotenv`

### Database
- **DBMS:** MongoDB (local hoặc MongoDB Atlas)

---

## 📁 Cấu Trúc Thư Mục

```
web/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── QueryEditor/
│   │   │   │   ├── QueryEditor.jsx       # Monaco Editor wrapper
│   │   │   │   └── QueryEditor.css
│   │   │   ├── ModeSelector/
│   │   │   │   ├── ModeSelector.jsx      # Tabs chọn chế độ
│   │   │   │   └── ModeSelector.css
│   │   │   ├── ResultPanel/
│   │   │   │   ├── ResultPanel.jsx       # Hiển thị kết quả JSON
│   │   │   │   └── ResultPanel.css
│   │   │   ├── Toolbar/
│   │   │   │   ├── Toolbar.jsx           # Nút Run, Clear, Export
│   │   │   │   └── Toolbar.css
│   │   │   └── StatusBar/
│   │   │       └── StatusBar.jsx         # Hiển thị thời gian, số records
│   │   ├── hooks/
│   │   │   └── useQueryExecutor.js       # Custom hook gửi query lên server
│   │   ├── utils/
│   │   │   └── queryValidator.js         # Validate query phía client
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   └── queryController.js        # Xử lý logic thực thi query
│   │   ├── middleware/
│   │   │   ├── queryValidator.js         # Kiểm tra loại query vs chế độ
│   │   │   └── rateLimiter.js            # Giới hạn request
│   │   ├── routes/
│   │   │   └── queryRoutes.js            # API routes
│   │   ├── services/
│   │   │   └── mongoService.js           # Kết nối và thực thi MongoDB
│   │   └── utils/
│   │       └── parseQuery.js             # Parse chuỗi query thành object
│   ├── server.js
│   ├── .env
│   └── package.json
│
└── PLAN.md
```

---

## 🖥️ Thiết Kế UI/UX

### Layout Tổng Thể

```
┌──────────────────────────────────────────────────────────┐
│  🗄️ MongoDB Query Interface                    [⚙️ Settings]│
├──────────────────────────────────────────────────────────┤
│  Collection: [_______________▼]  Database: [_______▼]    │
├─────────┬────────────────────────────────────────────────┤
│ 🔍 FIND │ ➕ INSERT │ ✏️ UPDATE │ 🗑️ DELETE             │
├─────────┴────────────────────────────────────────────────┤
│                   QUERY EDITOR (Monaco)                  │
│  ┌────────────────────────────────────────────────────┐  │
│  │  db.users.find({ age: { $gt: 18 } })               │  │
│  │                                                    │  │
│  └────────────────────────────────────────────────────┘  │
│  [▶ Run Query]  [🗑 Clear]  [📋 Copy]  [📤 Export JSON]   │
├──────────────────────────────────────────────────────────┤
│  RESULT PANEL                                            │
│  ┌────────────────────────────────────────────────────┐  │
│  │  ✅ 42 documents found  |  Time: 12ms              │  │
│  │  ──────────────────────────────────────────────    │  │
│  │  [  { "_id": "...", "name": "Alice", ... },         │  │
│  │     { "_id": "...", "name": "Bob",   ... }  ]      │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

### Theme & Màu Sắc

```css
/* Color Palette - Dark Theme */
--bg-primary:      #0d1117;   /* Nền chính */
--bg-secondary:    #161b22;   /* Nền panel */
--bg-card:         #21262d;   /* Card, editor */
--accent-find:     #3b82f6;   /* Mode SELECT - Xanh lam */
--accent-insert:   #22c55e;   /* Mode INSERT - Xanh lá */
--accent-update:   #f59e0b;   /* Mode UPDATE - Vàng cam */
--accent-delete:   #ef4444;   /* Mode DELETE - Đỏ */
--text-primary:    #e6edf3;
--text-secondary:  #8b949e;
--border:          #30363d;
```

---

## 🔌 Backend API Design

### Base URL: `http://localhost:5000/api`

#### POST `/query/execute`
Thực thi câu query MongoDB.

**Request Body:**
```json
{
  "mode": "SELECT",
  "database": "mydb",
  "collection": "users",
  "query": "db.users.find({ age: { $gt: 18 } })"
}
```

**Response (Success):**
```json
{
  "success": true,
  "mode": "SELECT",
  "executionTime": "12ms",
  "count": 42,
  "data": [ "..." ]
}
```

**Response (Error - Sai loại query):**
```json
{
  "success": false,
  "error": "INVALID_QUERY_TYPE",
  "message": "Chế độ SELECT chỉ cho phép: find(), findOne(), aggregate(), countDocuments()"
}
```

#### GET `/databases`
Lấy danh sách các database trong MongoDB.

#### GET `/databases/:dbName/collections`
Lấy danh sách collections của một database.

---

## 🔐 Query Validation Logic

### Bảng Kiểm Tra Query Hợp Lệ

```javascript
const ALLOWED_OPERATIONS = {
  SELECT: ['find', 'findOne', 'aggregate', 'countDocuments', 'distinct'],
  INSERT: ['insertOne', 'insertMany'],
  UPDATE: ['updateOne', 'updateMany', 'replaceOne', 'findOneAndUpdate'],
  DELETE: ['deleteOne', 'deleteMany', 'findOneAndDelete'],
};

// Hàm kiểm tra
function validateQueryMode(queryString, mode) {
  const allowedOps = ALLOWED_OPERATIONS[mode];
  const usedOp = extractOperation(queryString); // e.g., "find", "insertOne"
  if (!allowedOps.includes(usedOp)) {
    return {
      valid: false,
      message: `Chế độ ${mode} không hỗ trợ "${usedOp}()"`,
    };
  }
  return { valid: true };
}
```

### Các Biện Pháp Bảo Mật
- ✅ **Whitelist operations:** Chỉ cho phép các method đã liệt kê.
- ✅ **Chặn lệnh nguy hiểm:** Cấm `drop()`, `dropDatabase()`, `dropCollection()`, `eval()`.
- ✅ **Giới hạn kết quả:** Mặc định tối đa **500 documents** mỗi query.
- ✅ **Rate limiting:** Tối đa 30 request/phút mỗi IP.
- ✅ **Query timeout:** Mỗi query timeout sau **10 giây**.
- ✅ **Validate collection name:** Chặn injection qua tên collection.

---

## 🚀 Lộ Trình Phát Triển

### Phase 1 — Backend Core (2-3 ngày)
- [ ] Khởi tạo project Node.js/Express
- [ ] Kết nối MongoDB bằng Mongoose
- [ ] Viết `parseQuery.js` để parse chuỗi query
- [ ] Viết `queryValidator.js` middleware
- [ ] Implement API `/query/execute`
- [ ] Implement API `/databases` và `/collections`
- [ ] Test với Postman

### Phase 2 — Frontend Foundation (2-3 ngày)
- [ ] Khởi tạo project React + Vite
- [ ] Cài đặt Monaco Editor
- [ ] Xây dựng `ModeSelector` (tabs 4 chế độ)
- [ ] Xây dựng `QueryEditor` với syntax highlighting
- [ ] Xây dựng `ResultPanel` hiển thị JSON đẹp
- [ ] Kết nối với backend qua Axios

### Phase 3 — Features & Polish (2-3 ngày)
- [ ] Thêm dropdown chọn Database / Collection
- [ ] Hiển thị execution time và số lượng records
- [ ] Thêm chức năng Export JSON / CSV
- [ ] Template query mẫu cho từng chế độ
- [ ] Lịch sử query (Query History)
- [ ] Hiển thị lỗi thân thiện với người dùng
- [ ] Responsive design

### Phase 4 — Advanced (Tùy chọn)
- [ ] Auto-complete tên collection và field
- [ ] Query History với localStorage
- [ ] Dark/Light theme toggle
- [ ] Phân trang kết quả (Pagination)
- [ ] Xem kết quả dạng Table thay vì JSON
- [ ] Tính năng lưu / đặt tên query

---

## 📦 Cài Đặt & Khởi Chạy

### Backend
```bash
cd backend
npm install express mongoose dotenv cors helmet express-rate-limit
node server.js
# Chạy tại: http://localhost:5000
```

### Frontend
```bash
cd frontend
npm create vite@latest . -- --template react
npm install axios @monaco-editor/react lucide-react
npm run dev
# Chạy tại: http://localhost:5173
```

### File `.env` (Backend)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017
DEFAULT_DB=admin
MAX_RESULTS=500
QUERY_TIMEOUT=10000
```

---

## 📊 Ví Dụ Query Cho Từng Chế Độ

### 🔍 SELECT Mode
```javascript
db.users.find({ age: { $gt: 18 }, status: "active" })
db.orders.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }])
```

### ➕ INSERT Mode
```javascript
db.users.insertOne({ name: "Alice", age: 25, email: "alice@example.com" })
db.products.insertMany([{ name: "Phone" }, { name: "Laptop" }])
```

### ✏️ UPDATE Mode
```javascript
db.users.updateOne({ name: "Alice" }, { $set: { age: 26 } })
db.products.updateMany({ stock: 0 }, { $set: { status: "out_of_stock" } })
```

### 🗑️ DELETE Mode
```javascript
db.users.deleteOne({ email: "spam@example.com" })
db.logs.deleteMany({ createdAt: { $lt: new Date("2024-01-01") } })
```

---

## ⚠️ Rủi Ro & Giải Pháp

| Rủi Ro | Mức Độ | Giải Pháp |
|--------|--------|-----------|
| Injection qua query string | Cao | Whitelist operations + parse an toàn |
| Query xóa/sửa nhầm dữ liệu | Cao | Confirm dialog cho UPDATE/DELETE |
| Query chạy quá lâu | Trung bình | Timeout 10s + maxTimeMS |
| Quá nhiều request | Thấp | Rate limiting 30 req/phút |
| Lộ thông tin DB | Trung bình | Không hiển thị connection string |

---

*Kế hoạch được tạo: 2026-04-29*
