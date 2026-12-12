# Booking sheet setup (about 5 minutes)

This limits bookings to 3 per hour for all customers and saves every booking in a Google Sheet.

1. Create a new Google Sheet (e.g. "Flax Bookings").
2. In the sheet: Extensions > Apps Script. Delete the sample code and paste `Code.gs` from this folder. Save.
3. Deploy > New deployment > Select type: Web app.
   - Execute as: **Me**
   - Who has access: **Anyone**
   Click Deploy and allow the permissions.
4. Copy the Web app URL (ends with `/exec`) and paste it into `js/config.js` as `bookingApi`.

How it works
- Each hour (12pm, 1pm ... 9pm) takes up to 3 bookings. 12:00 and 12:30 share the 12pm hour.
- A booking is saved when the customer taps "Continue to WhatsApp". If the hour is full, they are asked to pick another time, and full hours show "(fully booked)".
- To free a slot (no-show or cancellation), type `cancelled` in the Status column of that row.
- To change the limit, edit `CAP` at the top of Code.gs and deploy a new version.
