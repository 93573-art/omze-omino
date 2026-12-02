# Omze AI — Ultimate Edition starter

A multi-user AI website starter built with Flask, SQLite/SQLAlchemy, Flask-Login,
CSRF protection, rate limiting, and the OpenAI Responses API.

## Included
- Public landing page and email/password registration/login
- Password hashing, user-owned chats, persistent chat history
- Per-user chat isolation and delete endpoint
- Responses API chat with optional web search
- Text/Markdown/PDF/DOCX document extraction and image input
- Image generation endpoint (requires image model access and API billing)
- Browser speech dictation and text-to-speech read-aloud
- Admin overview for addresses configured in `ADMIN_EMAILS`
- CSRF protection, upload size/type checks, rate limiting, secure cookie options

## Local setup

Python 3.10+ recommended.

### Windows PowerShell
```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

### macOS / Linux
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Edit `.env`:
1. Add your OpenAI API key.
2. Set `SECRET_KEY` to a long random value.
3. Set `ADMIN_EMAILS` to your email address.
4. Confirm `OPENAI_MODEL` and `OPENAI_IMAGE_MODEL` are available to your API project.

Run:
```bash
python app.py
```
Open http://127.0.0.1:5000 and register using the email configured in
`ADMIN_EMAILS` to get administrator access.

## API key and costs
Create an API key at https://platform.openai.com/api-keys. ChatGPT subscriptions
do not include API usage; API calls are billed separately. Web search and image
generation can add costs. Keep the key only in the server-side `.env` file.
Never add it to browser JavaScript or commit `.env`.

If a configured model is unavailable, set `OPENAI_MODEL` / `OPENAI_IMAGE_MODEL`
to model IDs enabled in your OpenAI API project. Check the current model and
image generation docs:
- https://platform.openai.com/docs/models
- https://platform.openai.com/docs/guides/text
- https://platform.openai.com/docs/guides/image-generation

## Deploying publicly — essential
This is a feature-rich starter, not a finished audited SaaS product. Before
inviting the public:
- Use PostgreSQL (set `DATABASE_URL`) and a managed persistent object store for uploads/images.
- Set `COOKIE_SECURE=1`, use HTTPS, set a strong `SECRET_KEY`, and configure trusted proxy handling.
- Use Redis for rate-limit storage; the in-memory limiter is not shared across workers.
- Add email verification, password reset, account deletion/export, privacy policy and terms.
- Add moderation/abuse controls, usage quotas, billing, spend alerts, and per-user cost limits.
- Add backups, monitoring, logging redaction, database migrations, and security review.
- Configure deployment secrets in your host's secret manager, not in source control.
- Run with Gunicorn, e.g. `gunicorn -w 2 -b 0.0.0.0:$PORT app:app`.
- Configure a proper domain and HTTPS certificate.

## Current limitations
No guaranteed answer to every possible question. Model outputs can be inaccurate.
The app currently has no email verification/password reset, subscriptions/payments,
live realtime voice, or enterprise compliance features. File extraction is basic;
PDFs with scanned pages need OCR. Images are passed to the model in the request
and are not stored in chat history. This starter is not independently security-audited.


## Omino website knowledge
Omze now loads `knowledge/omino.md` into its assistant instructions for every
chat. This file contains a summary of the supplied Omino website pages
(home, About, Mobiles and Watches). You can edit it to add confirmed product
details, policies, FAQs and other brand information. Avoid putting confidential
customer data or secrets in this file. The current public pages do not expose
enough readable information to verify specific product models, specifications,
prices or stock; Omze is instructed not to make those up.


## Omino product knowledge
Omze loads `knowledge/omino.md` automatically for every chat. It contains the Omino brand overview and the product prices/features transcribed from the public Omino mobiles, watches and audio pages. Prices are presented as Omino website-listed GBP prices, not independently verified prices. Edit this file whenever the website catalogue changes.

## Embed Omze in Google Sites or another website
1. Deploy this Flask app to an HTTPS host and configure the required environment variables in the deployment section above.
2. Set `EMBED_MODE=1` and `COOKIE_SECURE=1` in the hosting environment. `EMBED_MODE=1` configures the session cookie for a cross-site iframe; some browsers may still restrict third-party cookies.
3. Open `EMBED-CODE.html`, replace `YOUR-OMZE-DOMAIN` with your deployed app domain, and paste the iframe into your site's HTML/embed element. In Google Sites, use **Insert → Embed → Embed code**.
4. Visitors can register and sign in within the embedded app. They need the hosted app's URL to be publicly reachable.

The iframe snippet cannot work until the app has been deployed and the placeholder domain has been replaced. Do not put your OpenAI API key in the iframe or browser code; keep it only in the server environment.
