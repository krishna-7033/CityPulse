# CityPulse

### Homepage
![CityPulse Homepage](./Screenshots/Screenshot 2026-12-20 at 12.03.46 AM.png)

CityPulse is a full-stack local-news discovery app. Search an Indian city or location to find recent YouTube news coverage, see related reports grouped into stories, and explore which cities are trending across the app.

> **Project status:** This README describes the features and integrations implemented so far. The application is functional with a Google-signed-in user flow, news search, story grouping, and AI-generated summaries for Plus users. A simulated monthly/yearly subscription flow is implemented for development; real payment processing and production billing are not yet implemented.

## Current feature highlights

- Search by city or topic through a modern React interface.
- View grouped news stories with categories, source channels, publication time, and direct YouTube links.
- Restore a Google user's recent search and profile after reopening the app.
- See the five most-searched mapped locations on the interactive India map.
- Activate a simulated monthly or yearly CityPulse Plus subscription.
- Unlock Ollama-generated AI summaries for active Plus users.
- Includes a summary-generation path for users whose stored subscription is an active, unexpired Plus plan.
- Provides a demo membership checkout for monthly (₹99) and yearly (₹799) Plus plans. Successful demo outcomes activate Plus in MongoDB; failed outcomes leave it inactive.

## What it does

- Searches YouTube for news related to a city using three query variations: “news”, “latest news”, and “today news”.
- Limits results to videos published in the last 24 hours and searches the India region.
- Filters likely irrelevant videos, removes duplicates and similar titles, scores candidates for relevance and recency, and limits repeated channels.
- Uses an LLM to assess local relevance, assign a news category, create clean factual story titles, and group reports about the same event.
- Presents grouped stories and their source videos in a React interface, with loading, empty, and error states.
- Tracks search activity in MongoDB and displays the five most-searched mapped cities on an interactive India map.
- Supports Google sign-in. Signed-in users can restore their profile and have their latest search saved.
- Includes a summary-generation path for users whose stored subscription is an active, unexpired Plus plan.

## How the LLM is used

The current AI integration runs **Llama 3.2 (`llama3.2:latest`) locally through Ollama**. The backend sends prompts to Ollama’s local `/api/chat` endpoint; `OLLAMA_URL` can override the default `http://127.0.0.1:11434` address. The model is used for two tasks:

1. **News classification and story grouping:** The backend supplies candidate video titles, descriptions, channels, publication dates, and the searched location. The model returns structured JSON containing whether each item is local news, its category, a shared story key, a cleaned-up story title, and a confidence score. The application validates this output before using it.
2. **Story summaries:** For eligible Plus users, source information for a grouped story is sent to the model to produce a short, neutral summary constrained to the supplied material.

Because inference is local, the LLM prompts are sent to the configured Ollama instance rather than a hosted Gemini inference endpoint. The code includes a commented-out Gemini implementation as a previous/backup approach, but the active AI service uses Ollama. The model is more accurately described as **open-weight**; “open source” can have a narrower licensing meaning, so check the model’s current license and terms before redistributing it or using it commercially.

If classification fails, the news search continues with a fallback classification for the prefiltered candidate videos. If summary generation fails, the API returns a summary-unavailable message rather than stopping the search.

## Technology

- **Frontend:** React 19, Vite, Axios, React OAuth, `react-simple-maps`, TopoJSON, and World Atlas geography data.
- **Backend:** Node.js, Express 5, Axios, Mongoose, MongoDB, Google authentication verification, JWT, and demo subscription/payment routes.
- **News source:** YouTube Data API v3.
- **Local AI runtime/model:** Ollama with `llama3.2:latest`.

## Project structure

```text
CityPulse/
├── backend/
│   ├── config/       # MongoDB connection
│   ├── middleware/   # JWT authentication
│   ├── models/       # User, city-search, and payment schemas
│   ├── routes/       # Authentication, search, city, and demo payment APIs
│   ├── services/     # YouTube discovery, Ollama AI, and analytics
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/  # Google sign-in and India map
    │   └── App.jsx      # Main search and news experience
    └── package.json
```

## Requirements

- Node.js and npm.
- MongoDB, either local or hosted.
- A Google Cloud project with the YouTube Data API v3 enabled and an API key.
- A Google OAuth web client ID for sign-in (optional if you are not testing authentication).
- Ollama installed and running, with the `llama3.2:latest` model available. The AI integration is optional at runtime because news search has a classification fallback, but Ollama is needed for actual LLM classification and summaries.

## Configuration

Create a private `backend/.env` file (it is ignored by Git) with the backend settings:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/citypulse
YOUTUBE_API_KEY=your_youtube_data_api_key
GOOGLE_CLIENT_ID=your_google_oauth_web_client_id
JWT_SECRET=replace_with_a_long_random_secret
OLLAMA_URL=http://127.0.0.1:11434
```

For a hosted MongoDB database, use its connection string for `MONGODB_URI`. Keep real keys and secrets out of source control.

Create `frontend/.env` for Vite:

```env
VITE_API_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_oauth_web_client_id
```

`VITE_GOOGLE_CLIENT_ID` should match the backend `GOOGLE_CLIENT_ID`. Vite exposes `VITE_` variables to browser code, so do not put private secrets in the frontend environment file.

## Run locally

1. Start MongoDB and Ollama. Pull the model once if it is not already installed: `ollama pull llama3.2`.
2. Install and start the backend:

   ```bash
   cd backend
   npm install
   node server.js
   ```

   The backend connects to MongoDB before listening on port 5000 by default.

3. In a separate terminal, install and start the frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. Open the local URL printed by Vite. Search works with the backend, MongoDB, and a valid YouTube API key. Sign-in additionally requires the Google OAuth client configuration. LLM classification and summaries require Ollama to be running with the configured model.

The frontend also provides `npm run build`, `npm run lint`, and `npm run preview` scripts.

## API overview

| Method | Endpoint                     | Purpose                                                                                 | Authentication |
| ------ | ---------------------------- | --------------------------------------------------------------------------------------- | -------------- |
| `GET`  | `/`                          | API health check                                                                        | No             |
| `GET`  | `/api/news/:city`            | Search news for a city and record the search                                            | No             |
| `GET`  | `/api/search?q=:topic`       | Search and save the user's last topic; may include summaries for an active Plus account | Bearer JWT     |
| `POST` | `/api/auth/google`           | Verify Google sign-in and issue a JWT                                                   | No             |
| `GET`  | `/api/auth/me`               | Restore the authenticated user's profile                                                | Bearer JWT     |
| `GET`  | `/api/cities/top`            | Return the five most-searched cities                                                    | No             |
| `POST` | `/api/payments/create-order` | Create a pending demo payment for a monthly or yearly Plus plan                         | Bearer JWT     |
| `POST` | `/api/payments/complete`     | Complete a demo payment as success or failure and update the user's subscription        | Bearer JWT     |

## Notes and current limitations

- JWTs are stored in browser `sessionStorage`, so the session lasts only for the current browser session.
- The India map displays only popular cities with coordinates defined in the frontend; unrecognized locations can still be searched but are not plotted.
- The Plus summary condition reads subscription fields from the user record.
- The subscription flow is a demo only: it creates local payment records, supports simulated success/failure outcomes, and does not use a live Razorpay or another payment gateway.
- Password-related helpers and fields may exist in the user model, but implemented authentication uses Google sign-in.
- Search results depend on YouTube Data API availability and quota.
- LLM classification and summaries are generated content and should be reviewed for accuracy.
