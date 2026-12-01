# MVC Architecture + Middleware in Express.js

A small Users CRUD API that shows how an Express app is split into **Model, View, Controller**, and how **middleware** wraps around it.

## Folder structure

```
ppt/
├── server.js                    # Entry point: wires middleware + routes together
├── router/userRouter.js         # Routes: URL + HTTP method -> controller
├── controller/userController.js # Controller: handles req/res, calls the model
├── model/userModel.js           # Model: data access (reads/writes data/users.json)
├── middleware/
│   ├── logger.js                # Application-level middleware (every request)
│   ├── requestValidator.js      # Route-level middleware (POST / PUT only)
│   └── errorHandler.js          # Error-handling middleware (4 args, registered last)
└── data/users.json              # "Database"
```

In a REST API the **View** is the JSON response (`res.json(...)`) the controller sends.

## Request flow

```
Client -> express.json() -> logger -> router -> [validateUserRequest] -> controller -> model -> users.json
                                                                             |
                                                  on error: next(err) -> errorHandler -> JSON error
```

## Kinds of middleware shown

| Kind | Where | Example |
|---|---|---|
| Built-in | `server.js` | `express.json()` |
| Application-level (custom) | `server.js` | `logger` |
| Route-level | `router/userRouter.js` | `validateUserRequest` on POST/PUT |
| 404 catch-all | `server.js` | unknown routes |
| Error-handling | `server.js` (last) | `errorHandler(err, req, res, next)` |

## Run

```
npm install
npm start        # or: npm run dev   (auto-restart with nodemon)
```

Server: http://localhost:3000 (set `PORT` in a `.env` file to change it).

## Endpoints

| Method | URL | Body |
|---|---|---|
| GET | /api/users | |
| GET | /api/users/:uid | |
| POST | /api/users | `{ "name": "Asha", "email": "asha@example.com" }` |
| PUT | /api/users/:uid | `{ "name": "...", "email": "..." }` |
| DELETE | /api/users/:uid | |

## Live demo script (PowerShell)

```powershell
# create
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/users -ContentType "application/json" -Body '{"name":"Asha","email":"asha@example.com"}'
# list
Invoke-RestMethod http://localhost:3000/api/users
# validation middleware stops this one (400)
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/users -ContentType "application/json" -Body '{"name":"NoEmail"}'
# 404 handler
Invoke-RestMethod http://localhost:3000/nope
# bad JSON -> error-handling middleware (400)
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/users -ContentType "application/json" -Body '{bad json'
```

Watch the server terminal: the `logger` middleware prints every request with its status code and time.
