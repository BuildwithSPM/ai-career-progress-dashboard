# AI Career Progress Dashboard

A mobile-friendly PWA for tracking Scaler learning, AI Solution Architect and AI Product Manager skills, enterprise-style portfolio simulations, and staged freelance readiness.

## Use on GitHub Pages

[Open the live dashboard](https://buildwithspm.github.io/ai-career-progress-dashboard/) on your phone, then choose **Add to Home Screen** or **Install app**.

## Learning workflow

- The dashboard shows progress by role and enrollment track, recommends a next step, and explains the eligibility criteria for role-specific topics.
- Scaler topics are never locked. Advanced enrollment omits M01/M02 from the class progress bar, but those topics remain available for self-study and can be prerequisites for role skills.
- Every topic card has a full, editable, copy-ready GPT tutor prompt tailored to that topic, the selected role, prerequisites, practice evidence, and related projects.
- **Next focus and reminders:** the dashboard shows the next topic for AI Architect, AI Product Manager, and Freelancing. In **Backup & settings**, choose roles, days, and time, then tap **Add to Calendar** to get calendar alerts that name the topic for each session. On iPhone (iOS 16.4+), open the Home Screen app and tap **Enable notifications** to get today's focus when you open it and an update when your next topic changes. Notifications cannot arrive while the app is closed; calendar alerts can.
- Enterprise-style projects are portfolio simulations, not live production experience. The project briefs explain the supervised internal/client-pilot evidence needed to demonstrate real workplace delivery.

## Privacy and progress

- Progress is saved in this browser's local storage; the app does not upload it to GitHub or a server.
- To move progress between devices, use Save to Google Drive / Load from Drive, or export a JSON backup and restore it on the other device.

## Google Drive sync

The app saves one file, `AI_Career_Progress.json`, to your own Google Drive using the `drive.file` scope (it can only see files it created). One-time setup:

1. In console.cloud.google.com create a project and enable the **Google Drive API**.
2. Configure the OAuth consent screen (External; add your Google account as a test user).
3. Create an **OAuth client ID** of type Web application with authorized JavaScript origin `https://buildwithspm.github.io`.
4. Put the client ID in [sync-config.json](./sync-config.json) as `googleClientId` (client IDs are public by design), or paste it in Backup & settings.
5. After the first save, copy the Drive file ID from the "Open in Drive" link into `driveFileId`.

Never commit access tokens or progress backups.

## Privacy and progress (continued)
- Review a generated prompt before pasting it into a GPT service; it includes the selected topic and tracker status.
- Never commit exported progress backups, private evidence links, client details, credentials, or employer-confidential data.
- This public repository contains the generic roadmap and app code, not personal progress.

## Run locally

From this folder, run:

```powershell
python preview_server.py
```

Then open `http://localhost:8000`. The helper serves JavaScript with the correct MIME type for local service-worker testing.
