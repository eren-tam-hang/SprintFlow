# Start MongoDB for SprintFlow

You're seeing **"Database unavailable"** because MongoDB isn't running. Use **one** of the options below.

---

## Option 1: MongoDB Atlas (free, no install) — recommended

1. **Sign up**  
   Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) → **Try Free** → create an account.

2. **Create a free cluster**  
   - Choose a cloud provider (e.g. AWS) and a region close to you.  
   - Cluster name can stay as-is (e.g. `Cluster0`).  
   - Click **Create**.

3. **Create a database user**  
   - In the left sidebar: **Database Access** → **Add New Database User**.  
   - Choose **Password**; set a username and password (save them).  
   - Role: **Atlas Admin** (or **Read and write to any database**).  
   - **Create User**.

4. **Allow network access**  
   - In the left sidebar: **Network Access** → **Add IP Address**.  
   - Click **Allow Access from Anywhere** (adds `0.0.0.0/0`).  
   - **Confirm**.

5. **Get the connection string**  
   - Back to **Database** → **Connect** on your cluster.  
   - Choose **Connect your application** → copy the URI. It looks like:  
     `mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/`

6. **Set it in your project**  
   - Open `backend/.env`.  
   - Replace `MONGO_URI` with your URI and add the database name:  
     ```env
     MONGO_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/sprintflow
     ```  
   - Use your real username and password (replace `<password>` in the string if present).  
   - Save the file.

7. **Restart the backend**  
   Stop the Node process (Ctrl+C in the terminal where it’s running), then start it again:
   ```bash
   cd backend
   node src/index.js
   ```
   You should see: **MongoDB connected: ...**

---

## Option 2: Docker (if you have Docker Desktop)

1. **Start Docker Desktop** (must be running).
2. In a terminal:
   ```bash
   cd d:\Project
   docker-compose up -d
   ```
3. Keep `MONGO_URI=mongodb://localhost:27017/sprintflow` in `backend/.env`.
4. Restart the backend (see step 7 above).

---

## Option 3: Install MongoDB locally

1. Download and install from [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community).
2. Start the MongoDB service (e.g. from Windows Services or `net start MongoDB`).
3. Keep `MONGO_URI=mongodb://localhost:27017/sprintflow` in `backend/.env`.
4. Restart the backend (see step 7 above).
