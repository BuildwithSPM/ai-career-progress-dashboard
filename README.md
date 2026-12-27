# AI Career Progress Dashboard

A mobile-friendly PWA for tracking Scaler learning, AI Solution Architect and AI Product Manager skills, enterprise-style portfolio simulations, and staged freelance readiness.

## Use on GitHub Pages

[Open the live dashboard](https://buildwithspm.github.io/ai-career-progress-dashboard/) on your phone, then choose **Add to Home Screen** or **Install app**.

## Learning workflow

- The dashboard shows progress by role and enrollment track, recommends a next step, and explains the eligibility criteria for role-specific topics.
- Scaler topics are never locked. Advanced enrollment omits M01/M02 from the class progress bar, but those topics remain available for self-study and can be prerequisites for role skills.
- Every topic card has a full, editable, copy-ready GPT tutor prompt tailored to that topic, the selected role, prerequisites, practice evidence, and related projects.
- **Next focus:** the dashboard shows the next topic for AI Architect, AI Product Manager, and Freelancing. Learning depth levels: L1 Awareness, L2 Working (with guidance), L3 Independent (build and troubleshoot), L4 Architect (choose and defend trade-offs).
- Enterprise-style projects are portfolio simulations, not live production experience. The project briefs explain the supervised internal/client-pilot evidence needed to demonstrate real workplace delivery.

## Three-Perspective Learning

Open any Scaler topic and expand **Three-Perspective Learning (recommended)**. Each topic connects three views, using topic-specific content from [perspectives.json](./perspectives.json):

1. **AI Product Manager - business** (secondary career target)
2. **AI Engineer - technical** (shared technical foundation)
3. **AI Solution Architect - architecture** (primary career target, highest weight)

A perspective is deliberately skipped where it adds no value (for example, no product lens for Python syntax or DSA). For each topic you track, separately from the Scaler status: per-perspective status, depth (L0-L4) and interview level (L1-L3 with the assessment basis), concept-level depth with dependencies, concept prerequisites, practical evidence, remaining gaps and the class-attended date. L3 interview levels require a practical exercise, scenario/design review or mock interview; multiple-choice or self-checks are capped at L2. Nothing is marked complete automatically.

The prompt builder defaults to **Three-Perspective Learning** for Scaler topics; the AI Architect, AI Product Manager and Freelancing modes are unchanged (Architect/PM prompts now also include the topic-specific focus).

## Career readiness

The **Career readiness** tab shows two independent tracks (AI Solution Architect and AI Product Manager) with shared, Architect-specific and PM-specific competencies, Scaler coverage, demonstrated depth, practical evidence, interview readiness and outstanding additional learning. There is no combined readiness percentage, and Scaler coverage never counts as readiness. The tab also holds:

- A collapsible **Projects** list: the continuous **Vehicle CO2 Emissions Prediction** project (evolving from EDA to production architecture), portfolio projects P001-P006 (status stays in Topics), and your own projects added with **+ Add project** (name, track tags, problem, linked topic IDs, milestones, status, evidence, notes). Rows carry ASA/APM tags rather than separate role groups, because most projects serve both tracks.
- **Architecture decision exercises** with tutor-evaluation prompts that assess reasoning and trade-offs.
- An **Architecture Decision Record** portfolio (copyable as Markdown).
- **Market relevance validation** per track. The app never fetches job data; it shows "Not validated", "Limited sample" or "Stale" unless you record when and how many job descriptions you checked.

## Freelance readiness

The existing **Freelance path** now keeps two tracks separate:

- **Existing engineering services** remain ready to offer and are not gated by Scaler or AI milestones. Each service has its own portfolio-evidence field, plus an editable engineering profile draft.
- **AI services** are potential offers, not current skill claims. Each service has its own F0-F6 stages: dated market validation, skill verification, practical delivery, portfolio, service definition, profile/acquisition, and paid delivery. Completing a stage requires its evidence fields and the previous stage to be manually completed; no stage is unlocked or completed by Scaler progress.
- Scaler topics mapped to a service are shown as learning signals. Independent skill evidence and practical L1-L3 assessments are recorded separately. L3 requires practical implementation or design artefacts; theory-only answers do not qualify.
- Market research is recorded manually with dates and source URLs. Published project budgets and estimated rates have separate fields. The app does not scrape marketplaces, invent rates, submit proposals, contact clients, publish profiles, or accept work. Platform guidance links are provided for the user to review before acting.
- Use public, synthetic, or explicitly authorised data only. Keep private client, employer, credential, payment, and contract information out of portfolio evidence and backups.

## Data compatibility and rollback

- Existing topic IDs, statuses, evidence, gates, broad freelance stages and preferences are untouched. New career and freelance data lives in optional fields (including `perspectives`, `exercises`, `adrs`, `market`, `projects`, and `aiFreelance`) in the same local-storage record, JSON backup and Drive file. The existing local-storage keys are unchanged.
- Backups are now `version: 2`; version 1 backups still restore. Older app versions can read version 2 backups but ignore, and on their next save drop, the new fields.
- Rollback: download a JSON backup first, then redeploy the previous commit. Restoring that backup in a later version brings the new data back.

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
