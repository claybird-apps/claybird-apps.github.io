# The feedback form's script

`Code.gs` receives the form of `sms-space/feedback.html`. It saves each entry in a private Google Sheet and its screenshots in a private Drive folder,
and emails claybird.apps@gmail.com that something came. It is not part of the website: it runs in Google Apps Script, in the Google account that sets it up.

## Set it up, once (about five minutes)

Only the owner of the Google account can do this, because Google asks for a sign-in and a permission.

1. On a computer, sign in to Google as **claybird.apps@gmail.com** and open <https://script.google.com>. Choose **New project** and name it "SMS Space feedback".
2. Delete what is in the editor, paste all of `Code.gs`, and save (Ctrl+S).
3. In the bar on top, pick `setup` in the list beside **Debug**, then press **Run**. Google asks for permission: **Review permissions**, pick the account, **Advanced**,
   **Go to SMS Space feedback (unsafe)**, **Allow**. It says "unsafe" and "unverified" because it is your own script and Google has not looked at it. It asks for Sheets, Drive,
   sending email and running by itself; the script uses them only for the sheet, the folder, the notice and the nightly clean-up.
   The log at the bottom shows the addresses of the sheet and of the folder. Bookmark the sheet.
4. Top right: **Deploy**, **New deployment**, the gear, **Web app**. Execute as: **Me**. Who has access: **Anyone**. **Deploy**.
5. Copy the **Web app URL**. It starts with `https://script.google.com/macros/s/` and ends with `/exec`.
6. Put it into `data-endpoint=""` in `sms-space/feedback.html`.

Opening the URL in a browser shows `{"ok":true,"about":"SMS Space feedback"}`.

## Where to read the feedback

In the sheet "SMS Space feedback" in that account's Google Drive, one row for each entry, the newest at the bottom: when, what kind, the words, how often a bug happens or where a message
should go, the app details, an email address if one was given. The **Screenshots** column has links to the pictures.
**Status** is yours: write "Done" or "Fixed" there. Every new entry also sends an email with a link to the sheet; the words themselves stay in the sheet.

To delete one entry, for example when somebody asks, delete its row. Its screenshots follow by the next night. Drive keeps deleted files in its bin for 30 days; empty the bin to be
rid of them at once. Don't share the sheet or the folder.

## Later changes

After changing the code: **Deploy**, **Manage deployments**, the pencil, Version **New version**, **Deploy**. The address stays the same.

## What it does against misuse

A field that only robots fill in, a shortest time, at most three links, 40 entries an hour and 200 a day from everybody together, and no entry twice. Screenshots: at most three for an
entry, only real JPEGs up to 1.5 MB (the page turns every picture into one), 120 a day. Entries and their screenshots are deleted after 12 months, every night.
