# Book Library API

A simple RESTful API for managing a book library system. You can add authors, categories, books, and upload book cover images to Google Cloud Storage.

## What This API Does

- **Manage Authors** - Add, update, delete, and search for authors
- **Manage Categories** - Create book categories like Fiction, Science, History
- **Manage Books** - Add books with details like title, ISBN, year, pages
- **Upload Covers** - Upload book cover images to Google Cloud Storage
- **Search & Filter** - Find books by author, category, or year range

## Technologies Used

| Technology           | What it does                     |
| -------------------- | -------------------------------- |
| Node.js              | JavaScript runtime               |
| Express.js           | Web framework for creating APIs  |
| PostgreSQL           | Database to store data           |
| Sequelize            | Makes database work easier (ORM) |
| Google Cloud Storage | Stores book cover images         |
| Multer               | Handles file uploads             |
| Winston              | Logs errors and activities       |
| Joi                  | Validates incoming data          |
| Swagger              | Creates API documentation        |

## Project Structure

```
├── src/
│   ├── config/          # Database & Swagger configurations
│   ├── controllers/     # Route handler logic (the "Brains")
│   ├── middleware/      # Error handling & validation guards
│   ├── models/          # Database schemas & definitions
│   ├── routes/          # API endpoint definitions
│   ├── services/        # External logic (Google Cloud Storage)
│   ├── utils/           # Shared helper functions
│   ├── validations/     # Request data validation rules
│   ├── migrations/      # Database schema version control
│   └── seeders/         # Initial sample data for testing
├── docs/                # Postman collections & documentation
├── .env.example         # Template for environment variables
├── server.js            # Entry point - starts the Express server
└── README.md            # Project documentation
```

## Getting Started

### Step 1: Install Node.js

Download and install Node.js from [nodejs.org](https://nodejs.org) (get the LTS version)

### Step 2: Install PostgreSQL

Download and install PostgreSQL from [postgresql.org](https://www.postgresql.org/download/windows/)

During installation:

- Remember your password (you'll need it)
- Keep default port (5433)

### Step 3: Download the Project

```
git clone https://github.com/bilal-akmal-2004/DB_integeration/tree/main/book-library-api
cd book-library-api
```

### Step 4: Start the Project

```
npm install
```

### Step 5: Setup the .env file

Create your .env file while following the example.env
copy .env.example .env

### Step 6: Create the Database

Open pgAdmin 4 (installed with PostgreSQL):

- Right-click on "Databases"
- Click "Create" → "Database"
- Name it book_library
- Click "Save"

### Step 7: Run Database Migrations

This creates all the tables in your database:

```
npm run migrate
```

### Step 8: Add Sample Data (Optional)

This adds example authors, categories, and books:

```
npm run seed
```

### Step 9: Start the Server

```
npm run dev
```

##

You are now ready to use this project.
