# JobTrack: setup

JobTrack runs on its own: the app is on your GitHub page and your jobs are in your Google Drive. No other service is used.

You do this once. About 15 minutes, on the PC, signed in to the Google account whose Drive you want to use.

## 1. Connect Google Drive and Calendar

1. Open **script.google.com** and click **New project**. Name it `JobTrack`.
2. Delete everything in the editor. Open `google/Kodi.gs` from this folder with Notepad, copy all of it, paste it there and press **Ctrl+S**.
3. At the top, choose the function **fillo** and click **Run**.
4. Google asks for permission. Because this is your own private script, it says *"Google hasn't verified this app"*. Click **Advanced → Go to JobTrack → Allow**. Tick every box: Drive (to keep your jobs), Calendar (phone notifications) and email (the email reminder, sent from your own account).
5. In the **Execution log** below you see `ÇELËSI / KEY:` and a long code. Copy it somewhere safe.
6. Click **Deploy → New deployment**. Click the gear and choose **Web app**. Set:
   - Execute as: **Me**
   - Who has access: **Anyone**
7. Click **Deploy** and copy the **Web app URL** (it ends with `/exec`).

"Anyone" is needed so your phone and PC can reach it without signing in each time. Nobody gets in without your key, so **never share the key or the QR code**.

## 2. Put the app on the web

1. On **github.com** create a new **public** repository named `jobtrack`. (Free GitHub Pages needs a public one. It holds only the app, never your jobs or your key.)
2. **Add file → Upload files**: drag in everything from this folder, then **Commit changes**.
3. **Settings → Pages → Branch: main, / (root) → Save**.
4. After 1–2 minutes your app is at `https://YOUR-GITHUB-NAME.github.io/jobtrack/`

## 3. PC

1. Open that address in **Chrome** or **Edge**.
2. Click the install icon at the right of the address bar. JobTrack becomes its own app.
3. In JobTrack: **Cilësimet → Google Drive**: paste the address and the key, click **Lidhe**.
4. **Cilësimet → Njoftimet → Lejo njoftimet**.
5. To start it with Windows: in Edge or Chrome open `edge://apps` or `chrome://apps`, right-click JobTrack and choose *Start app when you sign in*.

PC notifications come while JobTrack is open. It can be minimized.

## 4. Phone (Android)

1. On the PC: **Cilësimet → Shfaq kodin**. Scan it with the phone camera and open it in **Chrome**.
2. Tap **Po, lidhe**.
3. Chrome menu **⋮ → Add to Home screen → Install**.
4. Install the **Google Calendar** app if you don't have it, with the same Google account. In its menu check that the calendar **JobTrack** is ticked, and in its settings that **Sync** is on. Allow its notifications.

Now in WhatsApp or Viber: hold a message, tap **Share**, choose **JobTrack**. The job is filled in for you.

## Reminders when JobTrack is closed

- **Phone:** a Google Calendar notification with all open jobs, in the morning and then every 2 hours during work time. Change it in *Cilësimet → Njoftimet* (*Kujtoji të hapurat*, *Puna fillon*, *Puna mbaron*).
- **Email:** *Cilësimet → Kujtesa me email*. Turn it on, choose how many a day and the time of each. An email can come up to about 5 minutes after the time. No open jobs, no email.

## Where things are

Google Drive, folder **JobTrack**:
- `jobtrack-data.json`: all jobs, clients and reminders. Don't edit it by hand.
- `Skedarët`: photos and files you add to jobs.
- `Kopje rezervë`: a copy from every morning, kept for 30 days. To go back to one: download it, then *Cilësimet → Ktheje nga skedari*.

## Updating to a new version

1. On GitHub: **Add file → Upload files**, drag in everything from the new folder, **Commit changes**. After 1–2 minutes close JobTrack and open it again (twice if it still looks old). Your jobs stay.
2. If you already did part 1: open the script again, replace all of it with the new `google/Kodi.gs` and press **Ctrl+S**. Choose the function **fillo**, click **Run** and accept the permissions (the key stays the same). Then *Deploy → Manage deployments → pencil → Version: New version → Deploy*. The address and the key stay the same.

## If something goes wrong

- **"Google nuk u përgjigj"**: check that *Who has access* is **Anyone** and that the address ends with `/exec`.
- **You changed Kodi.gs**: *Deploy → Manage deployments → pencil → Version: New version → Deploy*. The address stays the same.
- **Somebody saw your key**: run the function **celesIRi**, then disconnect and connect again with the new key.

To show your email in the footer, open `credit.js`, type it between the quotes and upload the file again.
