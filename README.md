# duely.

Every notice, turned into a plan.

College students get dozens of notices a week: placement drive mails, exam fee circulars, scholarship posts and WhatsApp forwards. The dates and rules are buried in long text, and missing one deadline can cost a job offer. duely reads the notice for you and turns it into a plan you can act on.

**Live:** https://duely.sushank.dev
**Demo video:** https://vimeo.com/1254966035
**Demo login:** `demo@duely.app` / `admin123` (or press "Try the demo")

## What it does

- **Paste or screenshot a notice.** Placement mail, exam circular, WhatsApp forward, or a photo of a notice board. The AI pulls out every date, the eligibility rules, documents to keep ready, the steps to take and the links.
- **Checks if you're eligible.** Fill in your CGPA, branch, batch and backlogs once. duely checks each drive against them in code (not the AI), so the verdict is reliable and explains why.
- **Board grouped by urgency.** Overdue, next 48 hours, this week, later. Each notice has a checklist that tracks your progress.
- **Calendar view.** Every date from every notice on one month grid, with a day agenda and the next 14 days.
- **Insights.** Progress, the busiest day ahead, load over the next six weeks, and how many drives you qualify for.
- **Your next moves.** The three most urgent unticked steps across all notices, tickable right from the board.
- **Ask duely.** Chat with your board: "What's due this week?", "Which drives am I eligible for?". Answers come only from your own notices, with a no-AI fallback so it always answers.
- **Reminders.** A bell with what needs attention, browser notifications a day and an hour before each date, Google Calendar links and `.ics` export for one notice or all of them.
- **Share.** Copy a clean summary or send it to WhatsApp in one tap.
- Dark mode, works on phones, and every user's data is private to them.

## How it's built

| Part | What |
| --- | --- |
| Hosting, database, sign-in | **AWS Amplify Gen 3**: managed Postgres with row level security, email and password auth, one `aws amplifygen3 deploy` |
| App | Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui, Motion |
| AI | AI SDK with Amazon Nova Lite on **Amazon Bedrock** and Gemini, tried in the order `AI_ORDER` gives. The live app uses Gemini first while Bedrock access is pending on the account |
| Data | Two tables, `profiles` and `notices`, created by a migration in `migrations/`. Every row belongs to its owner and RLS policies only let users read and change their own rows |

The whole project was built with the **AWS Amplify skill from the AWS Agent Toolkit**, which set up the Gen 3 project, the local stack (Postgres, auth and a mail catcher in Docker), the migration with its grants and RLS policies, the secrets, the deploys and the custom domain. It runs in the Mumbai region (ap-south-1).

![AWS Agent Toolkit with the aws-amplify skill](docs/agent-toolkit-proof.png)

### Flow

1. The browser signs in with the Amplify backend client and keeps the session in a cookie.
2. `POST /api/extract` checks the session, rate limits per user, and asks the model for structured output that must match a zod schema (`src/lib/extract-schema.ts`).
3. The preview shows the plan. On save, the notice goes straight to Postgres through the backend client, protected by RLS.
4. Eligibility, urgency buckets, calendar, insights and reminders are computed in the browser from the saved notices.

## Run it locally

You need Node 22+, Docker and the AWS CLI with `aws amplifygen3`.

```bash
npm ci
aws amplifygen3 local run        # starts Postgres, auth and the Next.js dev server
```

Create `.env.local` with the AI settings:

```bash
BEDROCK_REGION=us-east-1
AI_MODEL_ID=us.amazon.nova-lite-v1:0
GEMINI_API_KEY=...               # optional backup model
AI_ORDER=bedrock,gemini
```

## Deploy

```bash
printf %s "$GEMINI_API_KEY" | aws amplifygen3 var set GEMINI_API_KEY --secret
aws amplifygen3 deploy
```

## Safety and cost

- Per user and per IP hourly limits on the AI routes (`EXTRACT_LIMIT_PER_HOUR`, `ASK_LIMIT_PER_HOUR`) and a daily cap on all AI calls (`AI_DAILY_CAP`). Common chat questions are answered from the board with no AI call.
- Row level security on every table, security headers on every page, no secrets in the browser.
- Runs on the Amplify free plan. A notice costs a fraction of a cent with Nova Lite.

## License

MIT
