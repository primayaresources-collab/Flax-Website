# Firebase booking setup (about 10 minutes)

Limits bookings to 3 per hour for every customer and stores each booking in Firestore.

1. Go to https://console.firebase.google.com and click **Create a project** (e.g. "flax-hair-studio"). Google Analytics is optional.
2. In the project: **Build > Firestore Database > Create database**. Choose location **asia-southeast1 (Singapore)**, start in **production mode**.
3. Open the **Rules** tab, replace everything with the contents of `firestore.rules` in this folder, and click **Publish**.
4. Go to **Project settings (gear icon) > General > Your apps > Web (</>)**. Register an app called "Flax website" (no hosting needed).
5. Copy the `firebaseConfig` values (apiKey, authDomain, projectId, appId) into `js/config.js` under `firebase`.
6. Send the values to Claude (or paste them yourself) and publish the site.

Viewing bookings: Firestore Database > Data > `bookings`. Each booking has name, phone, date, time, services and total.

Freeing a slot (no-show or cancellation): open `slots`, find the document for that date and hour (e.g. `2027-01-05_13`), and lower `count` by 1. Optionally set the booking's `status` to `cancelled`.

Changing the limit: change `perHour` in `js/config.js` and the `<= 3` in `firestore.rules` to the same number, then publish the rules again.

The `apiKey` in a Firebase web config is not a secret; the security rules above are what protect the data.
