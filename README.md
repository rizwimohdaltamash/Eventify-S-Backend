# Event Booking Platform - Backend

A RESTful API backend for an event booking platform built with Node.js, Express, Prisma, and MongoDB.

## 🏗️ Architecture

### Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **ORM**: Prisma
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Environment Variables**: dotenv

### Project Structure
```
backend/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── controllers/           # Route controllers
│   ├── middleware/            # Auth middleware
│   ├── routes/                # API routes
│   └── lib/                   # Utilities
├── server.js                  # Main server file
├── package.json
└── .env                       # Environment variables
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB database (local or cloud like MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the backend directory:
   ```env
   DATABASE_URL="mongodb+srv://username:password@cluster.mongodb.net/database"
   JWT_SECRET="your-super-secret-jwt-key"
   PORT=5000
   FRONTEND_URL="http://localhost:5173"
   ```

4. **Generate Prisma client**
   ```bash
   npx prisma generate
   ```

5. **Push database schema**
   ```bash
   npx prisma db push
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```

   The server will start on `http://localhost:5000`

## 📚 API Documentation

### Authentication Routes (`/api/auth`)

#### Register
- **POST** `/api/auth/register`
- **Body**: `{ email, password, name, role? }`
- **Response**: `{ message, user, token }`

#### Login
- **POST** `/api/auth/login`
- **Body**: `{ email, password }`
- **Response**: `{ message, user, token }`

#### Get Current User
- **GET** `/api/auth/me`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: `{ user }`

### Event Routes (`/api/events`)

#### Get Public Events
- **GET** `/api/events/public`
- **Response**: Array of events with availability info
- **Features**: Returns user's booking status if authenticated

#### Get All Events (Admin)
- **GET** `/api/events`
- **Response**: Array of events with full attendee details

#### Get Single Event
- **GET** `/api/events/:id`
- **Response**: Event object with attendees

#### Create Event
- **POST** `/api/events`
- **Body**: `{ title, description, location, date, capacity }`
- **Response**: Created event

#### Update Event
- **PUT** `/api/events/:id`
- **Body**: `{ title?, description?, location?, date?, capacity? }`
- **Response**: Updated event

#### Delete Event
- **DELETE** `/api/events/:id`
- **Response**: Success message

### Attendee/Booking Routes (`/api/attendees`)

#### Get All Attendees
- **GET** `/api/attendees`
- **Response**: Array of all attendees

#### Get Attendees by Event
- **GET** `/api/attendees/event/:eventId`
- **Response**: Array of attendees for specific event

#### Book Event
- **POST** `/api/attendees/book`
- **Body**: `{ eventId, name, email, userId? }`
- **Response**: `{ message, attendee }`
- **Status**: Creates booking with `PENDING` status

#### Update Booking Status (Admin Only)
- **PATCH** `/api/attendees/:id/status`
- **Headers**: `Authorization: Bearer <admin-token>`
- **Body**: `{ status, rejectionReason? }`
- **Status Values**: `PENDING`, `APPROVED`, `REJECTED`, `CANCELLED`
- **Response**: `{ message, attendee }`

#### Add Attendee Manually (Admin)
- **POST** `/api/attendees`
- **Body**: `{ name, email, eventId }`
- **Response**: Created attendee (auto-approved)

#### Update Attendee
- **PUT** `/api/attendees/:id`
- **Body**: `{ name?, email? }`
- **Response**: Updated attendee

#### Delete Attendee
- **DELETE** `/api/attendees/:id`
- **Response**: Success message

#### Cancel Booking (User)
- **DELETE** `/api/attendees/cancel/:eventId`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: Success message

## 🗄️ Database Schema

### User Model
```prisma
model User {
  id            String     @id @default(auto()) @map("_id") @db.ObjectId
  email         String     @unique
  name          String?
  role          String     @default("user") // "admin" or "user"
  createdAt     DateTime   @default(now())
  updatedAt     DateTime   @updatedAt
  attendees     Attendee[]
  accounts      Account[]
}
```

### Event Model
```prisma
model Event {
  id          String     @id @default(auto()) @map("_id") @db.ObjectId
  title       String
  description String
  location    String
  date        DateTime
  capacity    Int
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
  attendees   Attendee[]
}
```

### Attendee Model
```prisma
model Attendee {
  id               String        @id @default(auto()) @map("_id") @db.ObjectId
  name             String
  email            String
  eventId          String        @db.ObjectId
  userId           String?       @db.ObjectId
  status           BookingStatus @default(PENDING)
  statusUpdatedAt  DateTime?
  statusUpdatedBy  String?
  rejectionReason  String?
  event            Event         @relation(fields: [eventId], references: [id])
  user             User?         @relation(fields: [userId], references: [id])
  createdAt        DateTime      @default(now())
  updatedAt        DateTime      @updatedAt
}
```

### Booking Status Enum
```prisma
enum BookingStatus {
  PENDING     // Awaiting admin approval
  APPROVED    // Booking confirmed
  REJECTED    // Booking denied
  CANCELLED   // Cancelled by user or admin
}
```

## 🔐 Authentication & Authorization

### JWT Authentication
- Tokens expire in 7 days
- Token payload: `{ id, email, role }`
- Include in requests: `Authorization: Bearer <token>`

### Role-Based Access Control
- **User**: Can book events, view own bookings, cancel bookings
- **Admin**: Full access + manage events, approve/reject bookings, add attendees

### Protected Routes
Routes requiring authentication use `authMiddleware`
Routes requiring admin access use `authMiddleware` + `requireAdmin`

## 🎯 Key Features

### Booking Workflow
1. User submits booking → Status: `PENDING`
2. Admin reviews → Updates to `APPROVED`/`REJECTED`/`CANCELLED`
3. Only `APPROVED` bookings count toward event capacity
4. Users can cancel `PENDING` or `APPROVED` bookings

### Capacity Management
- Only APPROVED attendees count toward capacity
- Prevents overbooking
- Real-time availability calculation
- Admin can override if needed

### Audit Trail
- `statusUpdatedAt`: Timestamp of status change
- `statusUpdatedBy`: Admin who updated the status
- `rejectionReason`: Optional reason for rejection

## 🛠️ Available Scripts

```bash
# Development with auto-reload
npm run dev

# Production
npm start

# Prisma commands
npx prisma generate        # Generate Prisma client
npx prisma db push         # Push schema to database
npx prisma studio          # Open Prisma Studio GUI
```

## 🌍 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | MongoDB connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Secret key for JWT signing | `your-secret-key` |
| `PORT` | Server port | `5000` |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:5173` |

## 🐛 Debugging

### Common Issues

**Prisma Client Not Generated**
```bash
npx prisma generate
```

**Database Connection Error**
- Check `DATABASE_URL` in `.env`
- Verify MongoDB cluster is accessible
- Check IP whitelist in MongoDB Atlas

**CORS Error**
- Verify `FRONTEND_URL` in `.env`
- Check CORS configuration in `server.js`

## 📝 License

ISC

