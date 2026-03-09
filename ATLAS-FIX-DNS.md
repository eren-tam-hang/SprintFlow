# Fix "Database unavailable" / DNS (querySrv) connection issue

If you see **Database unavailable** or the backend log shows **querySrv ECONNREFUSED**, your network or DNS is blocking the default Atlas connection. Use one of these:

---

## Option 1: Use "Standard" connection string from Atlas (recommended)

1. In **MongoDB Atlas**, go to **Database** → click **Connect** on your cluster.
2. Choose **"Drivers"** (or "Connect your application").
3. Select **Node.js** and version **5.5 or later**.
4. Look for a link or toggle: **"Use a connection string with a full host list"** or **"Standard connection string"** (sometimes under "Edit" or "I have a connection string").
5. Copy that string — it will look like:
   ```text
   mongodb://USER:PASS@cluster0-shard-00-00.cklrta7.mongodb.net:27017,cluster0-shard-00-01.cklrta7.mongodb.net:27017,cluster0-shard-00-02.cklrta7.mongodb.net:27017/sprintflow?ssl=true&replicaSet=atlasxxxxxx&authSource=admin
   ```
6. Put it in **`backend/.env`** as:
   ```env
   MONGO_URI=<paste that string, and change the database name to sprintflow if needed>
   ```
7. Restart the backend: `cd backend` then `node src/index.js`.

---

## Option 2: Try another network (quick test)

- Connect your PC to **mobile hotspot** (phone data).
- Restart the backend and try the app again.
- If it works, your usual network (e.g. school/work Wi‑Fi) is blocking or breaking Atlas DNS.

---

## Option 3: Try Google DNS (Windows)

Sometimes changing DNS fixes SRV lookup:

1. **Settings** → **Network & Internet** → **Wi‑Fi** → your network → **Edit** under "DNS server assignment".
2. Set to **Manual**, turn **IPv4** On.
3. Preferred DNS: **8.8.8.8**, Alternate: **8.8.4.4**. Save.
4. Restart the backend and try again.
