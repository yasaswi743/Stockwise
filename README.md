# StockWise – Inventory Management System

## About the Project

I developed **StockWise** as an inventory management application using the MERN stack.

The main purpose of this project is to make product and stock management easier through a simple dashboard. Users can add products, update product information, remove products, search and filter the inventory, and identify products that are running low on stock.

I built the frontend using React and connected it to a backend developed with Node.js and Express. MongoDB is used to store product information.

While building this project, I also used CodeZero with GitHub Copilot CLI to understand my code, review the implementation, and identify areas that could be improved.

## Features

- **Dashboard:** Displays inventory information, total inventory value, stock health, and category summaries.
- **Add Products:** Add products with their name, category, price, quantity, and minimum stock level.
- **Edit Products:** Update existing product information.
- **Delete Products:** Remove products from the inventory.
- **Search:** Find products using the search feature.
- **Category Filter:** Filter products based on their category.
- **Sorting:** Sort products by name, price, and quantity.
- **Low Stock Alerts:** Identify products that have reached their minimum stock level.
- **Data Storage:** Store product information in MongoDB Atlas.

## Technologies Used

**Frontend**
- React.js
- JavaScript
- HTML
- CSS
- Axios

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB Atlas
- Mongoose

**Development Tools**
- Visual Studio Code
- CodeZero
- Git and GitHub
- GitHub Copilot CLI

## Project Structure

```text
StockWise/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   └── productController.js
│   │
│   ├── models/
│   │   └── Product.js
│   │
│   ├── routes/
│   │   └── productRoutes.js
│   │
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   └── package.json
│
├── .gitignore
└── README.md
```

## How to Run the Project

### 1. Clone the Repository

```bash
git clone https://github.com/yasaswi743/Stockwise.git
cd Stockwise
```

### 2. Start the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and add your MongoDB connection string:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start the backend:

```bash
npm run dev
```

The backend runs on `http://localhost:5000`.

### 3. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite, usually `http://localhost:5173`.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Get all products |
| POST | `/api/products` | Add a new product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |

## Database

I used MongoDB Atlas to store product information.

Each product contains:

- Product name
- Category
- Price
- Quantity
- Minimum stock level
- Created and updated timestamps

Mongoose schemas are used to define the product structure and validation rules.

## Validation and Error Handling

I added validation on both the backend and database schema.

Some validations include:

- Product name and category cannot be empty.
- Price cannot be negative.
- Quantity must be a non-negative whole number.
- Minimum stock level must be a non-negative whole number.
- Invalid product IDs are handled.
- Appropriate responses are returned when a product is not found.

##Screenshots 
## Application Screenshots

### Dashboard
![StockWise Dashboard](screenshots/dashboard.png.png)

### Inventory Management
![StockWise Inventory](screenshots/inventory.png.png)

### Add Product
![Add Product](screenshots/add-product.png.png)

## My Experience Using CodeZero

I used CodeZero with GitHub Copilot CLI during development. Instead of using it only to generate code, I used it to understand the existing implementation, review my work, and identify possible improvements.

### Activity 1 – Understanding the Project Structure

**What I asked CodeZero:**

I asked it to analyze my StockWise project and explain the frontend structure, backend structure, MongoDB connection, API routes, controllers, and how data moves from React to MongoDB.

**What I learned:**

- How the frontend communicates with the backend.
- Why controllers, routes, and models are separated.
- How the MongoDB connection is established.
- How product information travels through the application.

**My involvement:** I checked the explanation against my actual project files to understand the implementation.

### Activity 2 – Backend Code Review

**What I asked CodeZero:**

I asked it to review my backend files, including `productController.js`, `Product.js`, `productRoutes.js`, and `server.js`.

I specifically asked it to check CRUD operations, input validation, invalid IDs, error handling, and possible security issues without modifying my files.

**What I learned:**

- Identified edge cases in numeric input validation.
- Understood how invalid request bodies could affect API responses.
- Reviewed error handling and API security limitations.
- Learned about improvements such as restricting CORS and adding authentication.

**My involvement:** I reviewed the suggestions and compared them with my existing code instead of blindly accepting changes.

### Activity 3 – Frontend Code Review

**What I asked CodeZero:**

I asked CodeZero to review my React frontend, especially state management, API communication, CRUD operations, search, filtering, sorting, loading states, and error handling.

**What CodeZero identified:**

1. API loading failures could appear as an empty inventory instead of displaying an error.
2. The price input could reject decimal values because its step was not configured.
3. The API URL was fixed to localhost, which would need to be configurable for deployment.
4. Submit and delete actions could be triggered multiple times while a request was pending.
5. Previous toast timers could dismiss newer notifications too early.

CodeZero also confirmed that search, category filtering, sorting, and responsive table handling were present in the reviewed frontend.

**My involvement:**

I reviewed these findings and understood why each issue could affect the user experience. I used the suggestions to identify possible improvements in my existing React code. I did not blindly apply generated changes.

### How I Used AI During Development

I treated CodeZero as a development assistant rather than relying on it to build the complete application. I used its explanations and review suggestions to understand my code better, verify implementation details, and identify potential issues.

I also made sure to review the suggestions myself before deciding what to change.

## Testing

I manually checked the main application workflows:

- Adding a product with valid details.
- Checking validation for invalid quantity values.
- Checking validation for negative prices.
- Editing existing product details.
- Deleting a product.
- Searching and filtering products.
- Checking low-stock information.
- Refreshing the application to verify stored product data.

## Future Improvements

Some features I would like to add in the future:

- User authentication and role-based access.
- Pagination for larger inventories.
- More detailed inventory reports.
- Improved dashboard analytics.

## GitHub Repository

[View StockWise on GitHub](https://github.com/yasaswi743/Stockwise)

## My Experience Using CodeZero

For a more detailed record of my CodeZero activities, prompts, findings, and improvements, see [CodeZero Usage Documentation](CODEZERO_USAGE.md).
