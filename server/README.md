# StockVerse AI Backend Server

A robust Node.js/Express backend server with Supabase integration for the StockVerse AI financial platform.

## 🚀 Features

- **Authentication**: JWT-based auth with Supabase
- **Portfolio Management**: CRUD operations for user portfolios
- **Price Alerts**: Real-time alert system
- **Watchlists**: Stock watchlist management
- **Market Data**: Stock quotes and market information
- **Security**: Rate limiting, CORS, Helmet protection
- **Database**: Supabase PostgreSQL integration

## 📋 Prerequisites

- Node.js 18+ 
- Supabase account and project
- Environment variables configured

## 🛠️ Installation

1. **Install dependencies:**
   ```bash
   cd server
   npm install
   ```

2. **Environment Setup:**
   ```bash
   cp .env.example .env
   ```
   
   Fill in your Supabase credentials:
   ```env
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   JWT_SECRET=your_jwt_secret_key_here
   ```

3. **Start the server:**
   ```bash
   # Development mode with auto-reload
   npm run dev
   
   # Production mode
   npm start
   ```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/profile` - Get user profile

### Portfolio
- `GET /api/portfolio` - Get user portfolio
- `POST /api/portfolio` - Add stock to portfolio
- `PUT /api/portfolio/:id` - Update portfolio item
- `DELETE /api/portfolio/:id` - Remove from portfolio
- `GET /api/portfolio/summary` - Get portfolio summary

### Alerts
- `GET /api/alerts` - Get user alerts
- `POST /api/alerts` - Create new alert
- `PUT /api/alerts/:id` - Update alert
- `DELETE /api/alerts/:id` - Delete alert

### Watchlist
- `GET /api/watchlist` - Get user watchlist
- `POST /api/watchlist` - Add to watchlist
- `DELETE /api/watchlist/:id` - Remove from watchlist

### Market Data
- `GET /api/market/quote/:symbol` - Get stock quote
- `GET /api/market/quotes?symbols=AAPL,MSFT` - Get multiple quotes
- `GET /api/market/overview` - Get market overview
- `GET /api/market/search?query=apple` - Search stocks

## 🔒 Security Features

- **Rate Limiting**: Prevents API abuse
- **CORS**: Configured for frontend domains
- **Helmet**: Security headers
- **JWT Authentication**: Secure token-based auth
- **Input Validation**: Request data validation
- **Error Handling**: Comprehensive error management

## 🗄️ Database Schema

The server connects to Supabase with these tables:
- `profiles` - User profiles
- `portfolios` - User stock holdings
- `alerts` - Price alerts
- `watchlists` - Stock watchlists

## 🚦 Health Check

Check server status:
```bash
GET /health
```

Response:
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 3600,
  "environment": "development"
}
```

## 🔧 Configuration

### Environment Variables
- `PORT` - Server port (default: 3001)
- `NODE_ENV` - Environment (development/production)
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_ANON_KEY` - Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key
- `JWT_SECRET` - JWT signing secret

### Rate Limits
- General API: 100 requests/15 minutes
- Auth endpoints: 5 requests/15 minutes  
- Data endpoints: 30 requests/minute

## 🚀 Deployment

1. **Set production environment variables**
2. **Update CORS origins for your domain**
3. **Deploy to your preferred platform:**
   - Heroku
   - Railway
   - DigitalOcean
   - AWS
   - Vercel

## 📊 Monitoring

- Health check endpoint: `/health`
- Request logging with Morgan
- Error tracking and reporting
- Performance monitoring ready

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Add tests
5. Submit pull request

## 📄 License

MIT License - see LICENSE file for details