# ShopEasy: Simple E-commerce Store (CodeAlpha Task 1)

**Live demo:** _add your Vercel link here_

## Features
- Product listing with search
- Product details page
- Shopping cart that stays after page refresh
- Checkout and order processing (cash on delivery, stock is updated)
- User registration and login (JWT, hashed passwords)
- "My Orders" page

## Tech
React (Vite) + Tailwind CSS · Node.js + Express · MongoDB (Mongoose)

## Folders
```
backend/   Express API (models: User, Product, Order)
frontend/  React app
```

## API
| Method | Route | Login needed |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | no |
| GET | /api/products, /api/products/:id | no |
| POST | /api/orders | yes |
| GET | /api/orders/mine | yes |

## Run locally
Backend: `cd backend && cp .env.example .env && npm install && npm run seed && npm run dev`  
Frontend: `cd frontend && cp .env.example .env && npm install && npm run dev`
