# Setup & Run

1. Copy `.env.example` to `.env` and fill in your MySQL credentials.

2. Install dependencies:

```powershell
cd c:\AwasoSMS
npm install
```

3. Ensure MySQL server is running and import `school.sql` if you need the schema/data.

4. Start the app:

```powershell
# For production
npm start

# For development (requires nodemon installed globally or as a dev dependency)
npm run dev
```

Notes:
- The project uses `dotenv` to load environment variables. If you run without `.env`, defaults in `config/db.js` will be used.
- Update `config/db.js` if you want to use connection pooling (recommended for production).
