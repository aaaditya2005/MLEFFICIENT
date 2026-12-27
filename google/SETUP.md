# Connect ML Efficient to Google Sheets

## 1. Create the sheet and receipt folder

1. Sign in to the Google account that should own the responses. Open [Apps Script](https://script.google.com/home) and click **New project**.
2. Replace the default code in Code.gs with [this file](Code.gs) and save. Name the project **ML Efficient registrations**.
3. Select **setup** in the function dropdown, click **Run**, review the requested permissions, and authorize the script if you approve. Do not run doPost manually.
4. The execution log links to **ML Efficient 4.0 Registrations** and **ML Efficient 4.0 Payment Receipts**. Keep both restricted to authorized organizers. The script does not enable public sharing. If you share the sheet with another reviewer, grant them separate access to the folder as needed.
5. Keep the Registrations tab and its columns in order. The last column prevents duplicate rows when the same submission is retried.

## 2. Connect the website

1. In Apps Script choose **Deploy → New deployment → Web app**. Choose **Execute as Me** and **Who has access → Anyone**. This lets the server call the web app. Its code requires a secret key to write and has no read endpoint. If your organization blocks anonymous web apps, stop and ask your Workspace administrator about an approved integration.
2. Click **Deploy**. Copy the web app URL ending in /exec. Use the deployed URL, not the editor URL or /dev test URL.
3. In **Project Settings → Script properties**, find REGISTRATION_SCRIPT_KEY. Keep this value private. Never paste it into chat, frontend code, or a VITE_ variable.
4. For local development add these server settings to the existing .env file, replacing both placeholders.

~~~dotenv
REGISTRATION_SCRIPT_URL=https://script.google.com/macros/s/DEPLOYMENT_ID/exec
REGISTRATION_SCRIPT_KEY=PASTE_THE_SCRIPT_PROPERTY_HERE
~~~

5. Restart with **npm run dev** and use the Vite dev URL from the terminal. The static preview has no API. For Vercel, add the same two settings in **Project → Settings → Environment Variables** for the intended environment and redeploy. Keep the Apps Script project private.

## 3. Verify before sharing

- Use an open registration window in the admin panel. The date settings use India time. The built-in form takes priority over the external Google Form when both server settings are present.
- Use fictional details, a unique test registration number and a small sample PNG. Choose **Review details → Submit registration**. Check that one row was added and that the receipt link opens in the authorized account. The site accepts JPG, PNG or WebP up to 3 MB.
- The receipt is evidence for manual review. The site does not verify that money was received. Replace public/payment-qr.png and update demoQr in src/RegistrationSection.tsx before taking real payments.
- If you see only Review and Edit, verify the two settings, restart or redeploy, and check the registration window. If submission fails, verify the deployment access and key, then check Apps Script **Executions**. After changing the deployed script, update its deployment to a new version.
- Before public promotion enable request rate limiting on POST /api/register at the hosting provider. Use only authorized test data and remove test rows and files once verified.

[Google web app deployment](https://developers.google.com/apps-script/guides/web) · [Script properties](https://developers.google.com/apps-script/guides/properties) · [Vercel server settings](https://vercel.com/docs/environment-variables)
