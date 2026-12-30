# The feedback form's script

`Code.gs` receives the form of `sms-space/feedback.html`, saves it in a private Google Sheet and emails claybird.apps@gmail.com that something came.
It is not part of the website: it runs in Google Apps Script, in the Google account that sets it up.

## Set it up, once

1. Sign in to Google as **claybird.apps@gmail.com** and open <https://script.google.com>. Choose **New project** and name it "SMS Space feedback".
2. Delete what is in the editor, paste all of `Code.gs`, and save.
3. Pick `setup` in the list beside **Run**, and press **Run**. Google asks for permission: **Review permissions**, pick the account, **Advanced**, **Go to SMS Space feedback**, **Allow**.
   It says "unverified" because it is your own script. The log at the bottom shows the address of the new sheet.
4. **Deploy**, **New deployment**, the gear, **Web app**. Execute as: **Me**. Who has access: **Anyone**. **Deploy**.
5. Copy the **Web app URL**. It starts with `https://script.google.com/macros/s/` and ends with `/exec`.
6. Put it into `data-endpoint=""` in `sms-space/feedback.html`.

Opening the URL in a browser shows `{"ok":true,"about":"SMS Space feedback"}`.

## Later changes

After changing the code: **Deploy**, **Manage deployments**, the pencil, Version **New version**, **Deploy**. The address stays the same.

## What it does against spam

A field that only robots fill in, a shortest time, at most three links, 40 entries an hour and 200 a day from everybody together, and no entry twice.
Entries older than 12 months are deleted every night, as the privacy policy says. Keep the sheet private.
