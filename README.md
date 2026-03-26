# Timeless E-Commerce

A full-stack e-commerce application built with Vanilla JavaScript (frontend) and Node.js/Express (backend), integrated with MongoDB and Stripe.

## Features

- Product listing and search
- Add/remove/decrease items in cart
- Stripe Checkout payment flow
- Automatic order creation after successful payment
- Order history by user ID
- Order lookup by email
- Admin panel for creating, updating, and deleting products
- Automatic sample product seeding on first run

## Tech Stack

- Frontend: HTML, CSS, Vanilla JavaScript
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose
- Payments: Stripe
- Container: Docker, Docker Compose

## Project Structure

```text
.
|-- public/
|   |-- index.html
|   |-- catalog.html
|   |-- cart.html
|   |-- orders.html
|   |-- admin.html
|   |-- admin-edit.html
|   |-- success.html
|   |-- app.js
|   `-- style.css
|-- routes/
|   |-- productRoutes.js
|   |-- orderRoutes.js
|   `-- paymentRoutes.js
|-- models/
|   |-- Product.js
|   `-- Order.js
|-- server.js
|-- Dockerfile
`-- docker-compose.yml
```

## Requirements

- Node.js 18+ (recommended: 20)
- npm
- MongoDB (local or via Docker)
- Stripe test secret key

## Environment Variables

Create a .env file in the project root:

```env
PORT=5005
MONGO_URI=mongodb://localhost:27017/ecommerce
STRIPE_SECRET_KEY=sk_test_xxx
```

Notes:

- When using Docker Compose, MONGO_URI can point to the mongodb service.
- If STRIPE_SECRET_KEY is not provided, the app falls back to sk_test_mock.

## Local Setup

1. Install dependencies:

	```bash
	npm install
	```

2. Start the application:

	```bash
	npm start
	```

3. Open in browser:

	```text
	http://localhost:5005
	```

## Run with Docker

1. Create your .env file.
2. Start containers:

	```bash
	docker compose up --build
	```

3. Application URL:

	```text
	http://localhost:5005
	```

4. Stop containers:

	```bash
	docker compose down
	```

## API Endpoints

Base URL: /api

### Products

- GET /api/products
- GET /api/products?keyword=watch
- GET /api/products/:id
- POST /api/products
- PUT /api/products/:id
- DELETE /api/products/:id

### Orders

- POST /api/orders
- GET /api/orders/myorders/:userId
- GET /api/orders/by-email/:email

### Payment

- POST /api/payment/create-checkout-session
- GET /api/payment/checkout-session/:sessionId

## Frontend Pages

- /index.html: Home page
- /catalog.html: Product catalog
- /cart.html: Cart and checkout
- /success.html: Stripe payment success return page
- /orders.html: Order history
- /admin.html: Product management
- /admin-edit.html: Product edit page
