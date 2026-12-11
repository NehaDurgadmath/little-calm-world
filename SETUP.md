# Switch on the shared galaxy (about 5 minutes)

GitHub Pages can show a website but cannot remember what visitors write. A Google Sheet does that part.

1. Open [sheets.new](https://sheets.new) and name the sheet **Calm world stars**.
2. In the sheet, choose **Extensions → Apps Script**.
3. Delete what is there, paste everything from `Code.gs`, and save.
4. Choose **Deploy → New deployment**, pick the type **Web app**, then set:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Choose **Deploy** and approve the Google permission screen. Google may warn that the app is not verified, because you wrote it yourself.
6. Copy the **Web app URL** (it ends in `/exec`).
7. In your GitHub repository open `js/config.js`, paste the address between the quotes, and commit.

## Checking stars

New stories appear in the `stars` tab with an empty box. Tick **show** to light a star for everyone. Untick it any time to take it down. Check often, and never tick anything unkind, worrying, or with someone's name or details in it.

If a story sounds like someone is in danger, do not publish it.
