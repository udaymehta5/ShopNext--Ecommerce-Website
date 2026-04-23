# ShopNext - Full Stack eCommerce Website

ShopNext is a Node.js + Express + MongoDB eCommerce demo project with:

- User registration and login
- Google sign-in support
- JWT-based authentication
- User profile and cart APIs
- Orange/white storefront UI with ~50 products across categories
- About and Contact pages

## Tech Stack

- Node.js
- Express
- MongoDB (Atlas)
- Vanilla HTML/CSS/JS frontend

## Project Structure

- `server.js` - backend server and API routes
- `controllers/userController.js` - user profile controller
- `controllers/cartController.js` - cart controller
- `public/` - frontend pages and scripts
- `.env` - environment variables

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure `.env`:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=8000
GOOGLE_CLIENT_ID=your_google_client_id
DB_NAME=main_project_db
```

3. Run in development mode (auto reload with nodemon):

```bash
npm run dev
```

4. Run in production mode:

```bash
npm start
```

## Main Pages

- `/` - Homepage (with links to Register/Login)
- `/register.html` - Registration page
- `/login.html` - Login page
- `/shop.html` - Shop dashboard (after login)
- `/about.html` - About page
- `/contact.html` - Contact page

## API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/google`

### User

- `GET /api/user/me` (requires Bearer token)

### Cart

- `GET /api/cart` (requires Bearer token)
- `POST /api/cart/add` (requires Bearer token)
- `DELETE /api/cart/:productId` (requires Bearer token)

## Notes

- If MongoDB DNS errors appear (`querySrv ECONNREFUSED`), check network DNS and Atlas network access.
- Login token is stored in `localStorage`.
- Cart supports API-backed mode and local fallback for resilience.

