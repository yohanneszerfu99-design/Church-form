# Calgary Kidanemehret Ethiopian Orthodox Tewahdo Church
## Service Request Form

A mobile-friendly web form for church service requests, hosted on GitHub Pages. Visitors scan a QR code, fill out the form, and submissions are saved to Google Sheets with an email notification sent to the church office.

---

## Live Form

Once deployed, your form will be available at:
```
https://<your-github-username>.github.io/<repository-name>/
```

---

## Files

| File | Purpose |
|------|---------|
| `index.html` | The visitor-facing service request form |
| `qr-generator.html` | Generate, download, and print the QR code |
| `Code.gs` | Google Apps Script backend (paste into Google Sheets) |

---

## Setup Instructions

### Step 1 — Fork or upload this repo to GitHub

1. Go to [github.com](https://github.com) and sign in (create a free account if needed)
2. Click the **+** button → **New repository**
3. Name it (e.g. `church-form`), set it to **Public**
4. Click **Create repository**
5. Upload `index.html`, `qr-generator.html`, and `README.md` using the **Add file → Upload files** button

### Step 2 — Enable GitHub Pages

1. In your repository, click **Settings**
2. Scroll to **Pages** in the left sidebar
3. Under **Source**, select **Deploy from a branch**
4. Choose branch: `main`, folder: `/ (root)`
5. Click **Save**
6. After ~60 seconds, your site is live at `https://<username>.github.io/<repo-name>/`

### Step 3 — Set up the Google Apps Script backend

1. Go to [sheets.new](https://sheets.new) to create a new Google Spreadsheet
2. Click **Extensions → Apps Script**
3. Delete any existing code and paste the entire contents of `Code.gs`
4. Click **Deploy → New deployment**
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Click **Deploy** and authorize when prompted
6. Copy the **Web App URL**

### Step 4 — Connect the form to Google Sheets

1. Open `index.html` in a text editor
2. Find this line near the bottom of the file:
   ```
   const APPS_SCRIPT_URL = 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE';
   ```
3. Replace `YOUR_GOOGLE_APPS_SCRIPT_URL_HERE` with the URL you copied
4. Save the file and re-upload it to GitHub (or edit directly in GitHub's web editor)

### Step 5 — Generate your QR code

1. Open `https://<username>.github.io/<repo-name>/qr-generator.html`
2. Paste your GitHub Pages form URL
3. Click **Generate QR Code**
4. Download or print the QR code and display it at the church entrance

---

## Form Services

The form supports three service types, each saved to a separate worksheet in Google Sheets:

- **Membership Request** → saved to *Membership Requests* tab
- **Baptism Request** → saved to *Baptism Requests* tab
- **Baptism Certificate Request** → saved to *Baptism Certificate Requests* tab

Each submission also triggers an email notification to the spreadsheet owner.

---

## Updating the Form

To make changes to the form after it's live:

1. Edit `index.html` directly in GitHub (click the file → pencil icon)
2. Commit the changes
3. GitHub Pages will automatically redeploy within ~60 seconds

---

## Need Help?

Open an issue in this repository or contact your web administrator.
