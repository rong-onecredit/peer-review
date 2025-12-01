# Peer Review System

A comprehensive quarterly employee performance review system built with Next.js 14, TypeScript, and Prisma.

## Features

- **Admin Dashboard** - Manage employees, create review cycles, and view analytics
- **Anonymous Reviews** - Token-based anonymous review forms for honest feedback
- **Weighted Scoring** - Configurable weights (70% supervisor, 10% coworkers, 10% self)
- **7 Performance Categories** - Execution, Organisation, Collaboration, Innovation, Quality, Leadership, Professionalism
- **Performance Analytics** - Visual charts comparing employee performance over time
- **Dark/Light Mode** - Full theme support
- **Google OAuth + Magic Link** - Secure authentication for reviewers and admins

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: SQLite with Prisma ORM
- **Authentication**: NextAuth.js
- **Styling**: Tailwind CSS
- **Charts**: Recharts

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Copy `.env.example` to `.env` and update:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="generate-random-secret-here"
NEXTAUTH_URL="http://localhost:3000"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
ADMIN_EMAIL="your-admin-email@company.com"
```

**Get Google OAuth Credentials:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create project → Enable Google+ API → Create OAuth 2.0 Client ID
3. Add redirect URI: `http://localhost:3000/api/auth/callback/google`

**Generate NextAuth Secret:**
```bash
openssl rand -base64 32
```

### 3. Initialize Database

```bash
npx prisma generate
npx prisma db push
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Usage Guide

### Admin Workflow

1. **Sign In** - Enter your admin email to receive magic link
2. **Add Employees** - Navigate to Employees → Add Employee
3. **Create Review Cycle**:
   - Select employee + quarter/year
   - Assign 1 supervisor (70% weight) + 2 coworkers (10% each)
   - Self-review auto-assigned (10%)
4. **Distribute Links** - Copy unique review links and send to reviewers
5. **Monitor Progress** - Track submissions in real-time
6. **View Analytics** - Compare performance trends over time

### Reviewer Workflow

1. Receive unique review link from admin
2. Complete 7-category review (score 1-10 per category)
3. Add optional comments
4. Submit (one-time only, anonymous)

## Performance Categories

| Category | Weight | Description |
|----------|--------|-------------|
| Execution | 40% | Delivery, reliability, technical proficiency |
| Organisation | 15% | Planning, prioritization, time management |
| Collaboration | 10% | Teamwork, communication, culture |
| Innovation | 10% | Creativity, initiative, adaptability |
| Quality of Work | 20% | Accuracy, attention to detail |
| Leadership | 5% | Guidance, mentorship, proactiveness |
| Professionalism | 5% | Conduct, punctuality, behavior |

## Scoring System

**Reviewer Weights:**
- Supervisor: 70%
- Coworker 1: 10%
- Coworker 2: 10%
- Self: 10%

**Final Score Calculation:**
```
Category Score = (Supervisor × 0.70) + (Coworker1 × 0.10) + (Coworker2 × 0.10) + (Self × 0.10)

Final Score = (Execution × 0.40) + (Organisation × 0.15) + (Collaboration × 0.10) +
              (Innovation × 0.10) + (Quality × 0.20) + (Leadership × 0.05) +
              (Professionalism × 0.05)
```

## Project Structure

```
app/
├── api/              # API routes
├── auth/             # Sign in pages
├── dashboard/        # Admin dashboard
└── review/[token]/   # Anonymous review form
```

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import on [Vercel](https://vercel.com)
3. Add environment variables
4. Deploy

### Production Database

For production, migrate to PostgreSQL:
1. Update `prisma/schema.prisma` datasource to `postgresql`
2. Set `DATABASE_URL` to PostgreSQL connection string
3. Run `npx prisma migrate dev`

## Troubleshooting

**Prisma 403 Errors:**
```bash
export PRISMA_ENGINES_CHECKSUM_IGNORE_MISSING=1
npx prisma generate
```

**Database GUI:**
```bash
npx prisma studio
```

## License

MIT
