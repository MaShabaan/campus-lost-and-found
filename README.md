# Campus Lost & Found

A simple full-stack campus project built with React, Express, and MongoDB. Students can report lost or found items, browse items, and submit claims. Staff members review claims and confirm when an item is returned.

## Project folders

- `client`: React frontend.
- `server`: Express API, MongoDB models, authentication, and uploaded item images.

## Requirements

- Node.js and npm.
- A MongoDB database (MongoDB Atlas or a local MongoDB server).

## Environment setup

Create a file named `.env` inside the `server` folder. Use `server/.env.example` as a guide and enter your own values:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=put_a_long_random_secret_here
PORT=5000
```

Do not upload the real `.env` file to GitHub.

## First Staff manager setup

The first Staff manager is created once for a new database. From the `server` folder, run:

```bash
node scripts/createFirstStaff.js
```

Enter the manager name, email, and password in the terminal. This first account receives `canManageStaff: true`. The project does not allow other Staff members to receive that permission through the website. If a Staff account already exists, the script stops.

For the database already used by the team, do not run this script again because the first Staff manager account has already been created.

## Run the backend

Open a terminal in the `server` folder and run these commands once when setting up the project:

```bash
npm install
```

Then start the API:

```bash
npm start
```

The server uses `const API_URL = "httpprocess.env.REACT_APP_API_URL://localhost:5000";
`. You should see `Connected to MongoDB` and `Server running on port 5000`.

## Run the frontend

Open another terminal in the `client` folder and run:

```bash
npm install
npm start
```

The React app opens at `http://localhost:3000`.

## Main roles and permissions

### Student

- Register and sign in.
- Report Lost or Found items.
- Browse and search for items from the Home page.
- Upload or change a profile picture from the Profile page.
- Submit a claim for an active Found item that they did not report themselves.
- Follow claim status: `Under Review`, `Approved`, `Rejected`, or `Returned`.

### Staff

- Sign in using an account created by the main Staff manager.
- Change the temporary password on first login.
- View claim requests.
- Approve or reject a claim and add a note for the Student.
- Confirm that an approved item was collected; its status then becomes `Returned to Owner`.
- Delete any published item. Related claim requests are removed with that item.
- Block or unblock a Student account when required.

### Main Staff manager

- Has all Staff permissions.
- Can view Staff accounts and create new Staff members.
- New Staff accounts receive a temporary password and must change it before using the rest of the website.
- New Staff members cannot create other Staff accounts.

## Claim process

1. A Student opens an active Found item and submits an explanation.
2. The claim appears in the Staff claims page with the Student and item details.
3. Staff approves or rejects the claim and may write a note.
4. When a claim is approved, the item becomes `Claimed`.
5. After the Student collects the item, Staff confirms the handover. The claim and item are marked `Returned to Owner`. The item remains in the system as a record and is no longer available for new claims.

Only the Staff API can approve, reject, or confirm item return. A Student cannot mark an item as returned through the item edit endpoint.
