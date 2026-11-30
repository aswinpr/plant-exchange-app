# Plant Exchange App

Plant Exchange is a full-stack community platform for listing, discovering, and exchanging plants. It combines a React user interface, a Django REST and WebSocket backend, MongoDB/MongoEngine data storage, a FastAPI AI integration service, Redis-backed chat infrastructure, and Cloudinary image hosting.

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Repository Structure](#repository-structure)
- [Prerequisites](#prerequisites)
- [Quick Start with Docker](#quick-start-with-docker)
- [Local Development Without Docker](#local-development-without-docker)
- [Environment Variables](#environment-variables)
- [Frontend Routes](#frontend-routes)
- [Backend API](#backend-api)
- [AI Service API](#ai-service-api)
- [WebSocket Chat](#websocket-chat)
- [Data Models](#data-models)
- [Database and Seed Data](#database-and-seed-data)
- [Image Uploads](#image-uploads)
- [Production and Railway Deployment](#production-and-railway-deployment)
- [Development Commands](#development-commands)
- [Testing](#testing)
- [Implementation Notes and Current Limitations](#implementation-notes-and-current-limitations)
- [Troubleshooting](#troubleshooting)

## Features

### Community plant exchange

- Register and log in with username, email, password, and optional full name.
- Maintain a profile with name, biography, profile image, and location.
- Create, browse, filter, edit, and delete plant exchange listings.
- Mark listings as free, trade, or sell.
- Add a price, up to five images, plant type, city, state, and coordinates.
- Browse listings by plant type, city, exchange type, or title search.
- View detailed listings and increment each listing's view count.
- View the signed-in user's own listings.

### Discovery and location

- Search and filter a local plant catalog.
- Search Perenual through the AI service proxy.
- Save a user's current latitude and longitude.
- Discover available listings inside a configurable radius using the Haversine formula.
- Sort nearby listings by calculated distance.

### Plant information and AI

- Search plants by name through Perenual.
- Retrieve Perenual plant details and care-guide sections.
- Identify plants from uploaded images through PlantNet.
- Receive identification confidence, common and scientific names, family, genus, and reference images.
- Run a simplified plant-health assessment.
- Get image validation, API configuration, timeout, and recognition responses.

### Chat

- Create or reuse a two-user conversation.
- List conversations and their participants.
- Retrieve message history oldest-first.
- Mark incoming unread messages as read when the history is opened.
- Send and broadcast messages with Django Channels and Redis.

## Architecture

```text
React/Vite Frontend (5173)
        |
        | REST / JWT
        v
Django REST + Daphne (8000) ---- Redis (6379)
        |                            |
        | MongoEngine                 + Channel groups
        v
MongoDB (27017)                 WebSocket /ws/chat/:id/

Django ---------> FastAPI AI (8001) ---------> Perenual API
                                              PlantNet API

All services ----> Cloudinary for uploaded images
```

- The React frontend communicates with Django over `/api/v1`.
- Django uses MongoDB as the application database through MongoEngine.
- Django still uses a local SQLite database for Django's built-in framework tables.
- Daphne exposes Django HTTP and ASGI WebSocket traffic.
- Redis provides the Django Channels backing store.
- FastAPI calls external Perenual and PlantNet APIs.
- Cloudinary stores profile, post, and general image uploads.

## Technology Stack

| Area | Technology |
|---|---|
| Frontend | React 19, Vite 8, React Router 7, Zustand, Axios, TanStack React Query, Tailwind CSS 3 |
| Backend | Django 5, Django REST Framework, Simple JWT, MongoEngine, PyMongo |
| Real-time | Django Channels 4, Daphne, Redis |
| AI integration | FastAPI, Uvicorn, HTTPX, Pillow |
| Database | MongoDB 7 plus SQLite for Django internals |
| Media | Cloudinary |
| External APIs | Perenual and PlantNet |
| Containers | Docker and Docker Compose |
| Deployment | Railway-ready Docker/Start configurations |

## Repository Structure

```text
plant-exchange-app/
├── backend/
│   ├── core/                 # Django settings, URLs, ASGI, uploads
│   ├── users/                # MongoEngine users and JWT authentication
│   ├── posts/                # Plant exchange listings
│   ├── plants/               # Local plant catalog and Perenual proxy
│   ├── chat/                 # Conversations, messages, Channels consumer
│   ├── location/             # Saved locations and nearby-post search
│   ├── seed_plants.py        # Local plant catalog seed script
│   └── manage.py
├── ai-services/
│   └── main.py               # FastAPI Perenual and PlantNet integration
├── frontend/
│   └── src/
│       ├── api/              # REST API wrappers
│       ├── components/       # Shared UI components
│       ├── pages/            # Application screens
│       ├── store/            # Zustand authentication store
│       └── hooks/            # Shared React hooks
├── docker-compose.yml
├── .env.example
└── README.md
```

There is no mobile application directory in the current repository; Flutter is not an implemented component in this checkout.

## Prerequisites

Choose Docker-based setup or run each service directly.

### Docker setup

- Docker Engine
- Docker Compose

### Native setup

- Python 3.11+
- Node.js 20+ (Node 20 is used by the frontend Docker image)
- MongoDB 7-compatible server
- Redis 7-compatible server
- A Cloudinary account
- Optional Perenual and PlantNet API keys

## Quick Start with Docker

1. Copy the environment template:

```bash
cp .env.example .env
```

2. Configure at minimum `MONGO_URI`, `AI_SERVICE_URL`, `CORS_ALLOWED_ORIGINS`, and the API credentials used by the features you want to enable.

   Docker Compose points Django at its local MongoDB and AI containers, regardless of `MONGO_URI` or `AI_SERVICE_URL` in `.env`, and configures the frontend API URL and CORS for IPv4 loopback. For this machine, use `127.0.0.1` rather than `localhost` for the frontend; the IPv6 `localhost` route currently hangs.

3. Build and start every service:

```bash
docker compose up --build
```

The frontend and backend source directories are mounted into their containers.
Vite uses polling for reliable change detection on Docker Desktop, and Django's
ASGI-aware `runserver` reloads the backend when Python files change. Source
changes apply automatically without rebuilding the images.

4. Open the application:

| Service | URL |
|---|---|
| React frontend | http://127.0.0.1:5173 |
| Django API | http://localhost:8000/api/v1 |
| Django admin | http://localhost:8000/admin/ |
| FastAPI | http://localhost:8001 |
| FastAPI documentation | http://localhost:8001/docs |

To stop and retain MongoDB data:

```bash
docker compose down
```

To reset all Compose volumes:

```bash
docker compose down -v
```

## Local Development Without Docker

If needed, copy `.env.example` to `.env` at the repository root. Its default
MongoDB, Redis, and AI service URLs target services running on your machine.
Docker Compose overrides those URLs with container service names, so you can
use the same `.env` file for either workflow.

Stop the Docker stack before starting the local frontend/backend; both modes
use the same ports.

### 1. MongoDB and Redis

Start MongoDB, Redis, and the AI service locally. The URLs in `.env` should
point to `localhost` for these services.

### 2. Django backend

```bash
cd backend
python -m venv .venv
```

Windows activation:

```powershell
.venv\Scripts\Activate.ps1
```

macOS/Linux activation:

```bash
source .venv/bin/activate
```

Install and run:

```bash
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 0.0.0.0:8000
```

For WebSockets, the ASGI/Daphne server is preferred:

```bash
daphne -b 0.0.0.0 -p 8000 core.asgi:application
```

### 3. FastAPI AI service

```bash
cd ai-services
python -m venv .venv
.venv\Scripts\Activate.ps1  # Windows
# source .venv/bin/activate # macOS/Linux
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8001 --reload
```

### 4. React frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend defaults to `http://localhost:8000/api/v1` when `VITE_API_URL` is absent.

## Environment Variables

The repository template is `.env.example`.

| Variable | Used by | Purpose |
|---|---|---|
| `DEBUG` | Django | Enables Django debug behavior and local media serving |
| `SECRET_KEY` | Django | Django cryptographic secret |
| `ALLOWED_HOSTS` | Django | Comma-separated additional hosts |
| `MONGO_URI` | Django | MongoDB connection URI |
| `MONGO_DB_NAME` | Template | Mongo database name for tooling/configuration |
| `REDIS_URL` | Django Channels | Redis channel-layer URI |
| `AI_SERVICE_URL` | Django | Internal FastAPI base URL |
| `JWT_ACCESS_TOKEN_LIFETIME_MINUTES` | Django | Access-token lifetime |
| `JWT_REFRESH_TOKEN_LIFETIME_DAYS` | Django | Refresh-token lifetime |
| `CORS_ALLOWED_ORIGINS` | Django and FastAPI | Comma-separated browser origins |
| `CSRF_TRUSTED_ORIGINS` | Django | Comma-separated trusted origins |
| `PERENUAL_API_KEY` | FastAPI | Perenual plant search/detail/care API |
| `PLANTNET_API_KEY` | FastAPI | PlantNet identification and health analysis API |
| `CLOUDINARY_CLOUD_NAME` | Django | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Django | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Django | Cloudinary API secret |
| `VITE_API_URL` | React | Django REST API base URL |

Example Docker values:

```dotenv
DEBUG=True
SECRET_KEY=replace-this-with-a-real-secret-key
ALLOWED_HOSTS=localhost,127.0.0.1

MONGO_URI=mongodb://mongo:27017/plant_exchange
MONGO_DB_NAME=plant_exchange
REDIS_URL=redis://redis:6379/0
AI_SERVICE_URL=http://ai:8001

JWT_ACCESS_TOKEN_LIFETIME_MINUTES=60
JWT_REFRESH_TOKEN_LIFETIME_DAYS=7
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
CSRF_TRUSTED_ORIGINS=http://localhost:5173

PERENUAL_API_KEY=your_perenual_api_key
PLANTNET_API_KEY=your_plantnet_api_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

VITE_API_URL=http://localhost:8000/api/v1
```

Never commit real secrets or `.env` files.

## Frontend Routes

| Route | Page | Access |
|---|---|---|
| `/` | Plant listing home/feed | Public |
| `/login` | Sign in | Public |
| `/register` | Create account | Public |
| `/posts/:id` | Listing detail | Public |
| `/plants` | Plant catalog | Public |
| `/create-post` | Create listing | Protected |
| `/profile` | Profile management | Protected |
| `/chat` | Conversations and messages | Protected |
| `/nearby` | Nearby listings | Public |
| `/plant-ai` | Plant identification interface | Public |

Authentication state is stored in a Zustand store. Access and refresh JWT values are persisted in `localStorage`. On application startup, a valid access token is used to restore the user profile. On a 401 response, the frontend requests a refresh token and retries the original request.

## Backend API

All Django REST endpoints use the `/api/v1` prefix unless noted. Most mutating and private endpoints require `Authorization: Bearer <access_token>`.

### Authentication and users

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/login/` | Public | Simple JWT login |
| POST | `/auth/refresh/` | Public | Refresh access token |
| POST | `/users/register/` | Public | Register and return user plus tokens |
| POST | `/users/login/` | Public | Register custom login response |
| GET | `/users/profile/` | Authenticated | Get profile |
| PATCH | `/users/profile/` | Authenticated | Update name, biography, location, or profile image |

Registration requires username and password. Passwords are BCrypt-hashed before storage. Registration and login return:

```json
{
  "message": "Operation successful.",
  "user": {},
  "tokens": {
    "access": "<jwt>",
    "refresh": "<jwt>"
  }
}
```

### Listings

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/posts/` | Public | Paginated available-post list |
| POST | `/posts/` | Authenticated | Create listing |
| GET | `/posts/<post_id>/` | Public | Get listing and increment views |
| PATCH | `/posts/<post_id>/` | Owner | Update listing |
| DELETE | `/posts/<post_id>/` | Owner | Delete listing |
| GET | `/posts/user/my-posts/` | Authenticated | List signed-in user's posts |

`GET /posts/` accepts `plant_type`, `city`, `exchange_type`, `search`, and `page`. It returns 10 posts per page.

Create/update fields:

- `title`: required on create, up to 200 characters
- `description`: required on create, up to 2,000 characters
- `plant_type`: required on create
- `exchange_type`: `free`, `trade`, or `sell`
- `price`: defaults to `0.0`
- `images`: up to five URLs
- `city`
- `state`
- `latitude`
- `longitude`
- `is_available`: update only

### Plant catalog

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/plants/` | Public | Search local MongoDB plant catalog |
| GET | `/plants/<plant_id>/` | Public | Get a local plant |
| GET | `/plants/search/perenual/?q=<name>` | Public | Proxy Perenual search through FastAPI |

Local plant filters are `search`, `type`, `care_level`, and `indoor=true|false`.

### Location

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/location/` | Authenticated | Get saved user location |
| POST | `/location/` | Authenticated | Create or update location |
| GET | `/location/nearby/?lat=<lat>&lon=<lon>&radius=<km>` | Public | Find nearby available listings |

The nearby radius defaults to 50 km. Posts with missing or zero coordinates are excluded.

### Chat

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/chat/conversations/` | Authenticated | List user's conversations |
| POST | `/chat/conversations/` | Authenticated | Start or retrieve a two-user conversation |
| GET | `/chat/conversations/<conversation_id>/messages/` | Participant | Get messages and mark incoming messages read |

### Images

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/upload/image/` | Authenticated | Upload one image |
| POST | `/upload/images/` | Authenticated | Upload multiple post images |

Single-image uploads accept JPEG, JPG, PNG, WebP, and GIF up to 10 MB.

Multi-image uploads accept JPEG, PNG, and WebP up to 5 MB each and a maximum of five files.

## AI Service API

FastAPI runs on port 8001.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Service health and API-key configuration |
| POST | `/plants/identify` | Identify a plant from a multipart image |
| POST | `/plants/disease-detect` | Simplified health assessment |
| GET | `/plants/search?q=<name>&page=<page>` | Perenual plant search |
| GET | `/plants/<perenual_id>` | Perenual plant details |
| GET | `/plants/<perenual_id>/care-guide` | Perenual care-guide sections |

`/plants/identify` accepts an image up to 10 MB. It supports PlantNet's top five matches and confidence labels:

- Very High: greater than 80%
- High: greater than 60%
- Medium: greater than 40%
- Low: 40% or below

`/plants/disease-detect` currently derives a health score from PlantNet identification confidence plus 20 points. It does not contain a dedicated trained disease model. The feature is therefore a confidence-based assessment and not a medical or agronomic diagnosis.

## WebSocket Chat

Daphne exposes:

```text
ws://localhost:8000/ws/chat/<conversation_id>/
```

Send a JSON frame:

```json
{
  "message": "Hello!",
  "sender_id": "<mongo_user_id>"
}
```

The server saves the message in MongoDB, updates the conversation's last message, and broadcasts:

```json
{
  "type": "chat_message",
  "message": "Hello!",
  "sender_id": "<mongo_user_id>",
  "message_id": "<mongo_message_id>",
  "timestamp": "ISO-8601 timestamp"
}
```

The current consumer accepts the conversation ID and sender ID from client traffic and does not yet validate WebSocket JWT identity or conversation participation.

## Data Models

### User

Stored in the `users` MongoDB collection.

- `username`, unique
- `email`, unique
- BCrypt `password`
- `full_name`
- `bio`
- `profile_image`
- `location`
- `is_active`
- `is_verified`
- `created_at`
- `updated_at`

### Post

Stored in the `posts` collection and owned by a MongoEngine `User` reference.

- `title`
- `description`
- `plant_type`
- `exchange_type`: `free`, `trade`, or `sell`
- `price`
- `images`
- `city`
- `state`
- `latitude`
- `longitude`
- `owner`
- `is_available`
- `views_count`
- timestamps

### Plant

Stored in the `plants` collection.

- Name and scientific name
- Family and plant type
- Care level: `Easy`, `Moderate`, or `Hard`
- Sunlight
- Water frequency
- Temperature
- Humidity
- Description
- Pet toxicity
- Indoor/outdoor indicator
- Image URL
- Search tags
- Source: `manual` or `perenual`
- Perenual identifier

### Conversation

Stored in `conversations`.

- Two or more `User` references
- `last_message`
- timestamps

### Message

Stored in `messages`.

- Conversation reference
- Sender reference
- Text content
- Read status
- Creation timestamp

### UserLocation

Stored in `locations`.

- Unique user reference
- City
- State
- Country
- Latitude
- Longitude
- Update timestamp

## Database and Seed Data

Django manages application collections with MongoEngine rather than Django's ORM. MongoEngine connects from `core/settings.py` using `MONGO_URI`.

The SQLite file `backend/db.sqlite3` is for Django internals and development migrations. It is not the primary store for users, posts, plants, chat, or locations.

Seed the local plant catalog:

```bash
docker exec plant_backend python seed_plants.py
```

Native development:

```bash
cd backend
python seed_plants.py
```

The seed script populates common houseplants. It avoids adding duplicates that already use the same seed names.

## Image Uploads

The Django upload endpoints send files to Cloudinary. The returned `secure_url` is intended to be stored in a user profile or post `images` array.

The upload service applies:

- Automatic quality and format optimization
- A 1,200-pixel crop limit
- Folders under `plant-exchange/`
- Single-image and multi-image limits described above

Cloudinary credentials are mandatory only for upload operations.

## Production and Railway Deployment

The repository contains Dockerfiles and Railway TOML files for the root, backend, frontend, and AI service.

Production environment variables should be set in the hosting platform. At minimum:

- Django: `SECRET_KEY`, `DEBUG=False`, `MONGO_URI`, `REDIS_URL`, `AI_SERVICE_URL`, `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS`
- AI: `PERENUAL_API_KEY`, `PLANTNET_API_KEY`, `CORS_ALLOWED_ORIGINS`
- Frontend: `VITE_API_URL`
- Upload: all three Cloudinary variables

Recommended public architecture:

1. Deploy MongoDB and Redis as managed services.
2. Deploy Django as a Daphne ASGI web service.
3. Deploy FastAPI as a separate web service.
4. Deploy the React/Vite application or build it behind a static host/Nginx.
5. Configure HTTPS and Railway hostnames in allowed hosts and CORS settings.
6. Point `AI_SERVICE_URL` to the internal or public FastAPI service URL.
7. Point `VITE_API_URL` to the public Django `/api/v1` URL.

The frontend production Dockerfile builds and serves through Nginx. Its Nginx configuration is in `frontend/nginx.conf`.

## Development Commands

### Frontend

```bash
cd frontend
npm run dev
npm run build
npm run lint
npm run preview
```

### Django

```bash
cd backend
python manage.py check
python manage.py migrate
python manage.py test
```

### FastAPI

```bash
cd ai-services
uvicorn main:app --reload --port 8001
```

### Docker

```bash
docker compose up --build
docker compose ps
docker compose logs -f backend
docker compose logs -f ai
docker compose logs -f frontend
docker compose down
```

## Testing

The repository contains Django `tests.py` files for users, posts, plants, chat, and location, but they should be reviewed and expanded before relying on them as a complete test suite.

Run Django tests:

```bash
cd backend
python manage.py test
```

Run frontend linting:

```bash
cd frontend
npm run lint
```

Run frontend production compilation:

```bash
cd frontend
npm run build
```

There is currently no dedicated automated test suite or CI workflow configuration in this checkout.

## Implementation Notes and Current Limitations

- MongoDB is the application datastore; SQLite is only used by Django internals.
- The Docker Compose MongoDB service enables root credentials, while a local `MONGO_URI` must be configured consistently with that authentication setup.
- Django and FastAPI share environment variables through the root `.env`.
- `MONGO_DB_NAME` is documented by the template but is not used directly by `core/settings.py`; MongoDB connection data is taken from `MONGO_URI`.
- `/api/v1/auth/login/` and `/api/v1/auth/refresh/` use Simple JWT.
- `/api/v1/users/login/` is a separate custom BCrypt login endpoint and `/api/v1/users/register/` creates MongoEngine users.
- The WebSocket consumer does not currently implement JWT validation or verify participant membership.
- The REST chat API can list/create conversations and read messages, but message creation via REST is not implemented; messages are created through WebSockets.
- Disease detection is simulated from identification confidence and is not a real disease-detection model.
- Nearby search calculates Haversine distance in Python across available posts; it does not use a MongoDB geospatial index.
- The post detail, post list, and plant detail routes can be public and authenticated state is handled in the React store.
- There is no Flutter project in the current repository despite older stack descriptions.
- The frontend currently uses browser `localStorage` for refresh and access tokens.
- Uploaded image URLs are not automatically deleted when a post or profile image is removed.
- Logs in upload and WebSocket code include operational debugging output and should be reduced before production.

## Troubleshooting

### MongoDB connection failures

- Confirm `MONGO_URI` uses `mongo:27017` inside Docker and `localhost:27017` for native processes.
- If authentication is enabled in MongoDB, include username and password in the URI.
- Confirm the MongoDB container is running:

```bash
docker compose ps mongo
docker compose logs mongo
```

### Redis/WebSocket failures

- Confirm `REDIS_URL=redis://redis:6379/0` inside Docker.
- Confirm Redis is running and the Django ASGI process is Daphne.
- Check for an unreadable `ws://` URL, especially if the frontend is deployed over HTTPS; use `wss://` in production.

### Frontend cannot reach Django

- Set `VITE_API_URL=http://localhost:8000/api/v1` for native development.
- Ensure CORS includes the frontend origin.
- Restart the Vite process after changing `VITE_API_URL`.

### FastAPI keys are not configured

- Configure `PERENUAL_API_KEY` and `PLANTNET_API_KEY`.
- Health-check the service at `http://localhost:8001/health`.
- Plant search will return 503 when Perenual is not configured.

### Cloudinary uploads fail

- Set all Cloudinary credentials.
- Verify file type and size limits.
- Check Django logs for Cloudinary response errors.

### Port conflicts

The default ports are:

- 5173: React
- 8000: Django
- 8001: FastAPI
- 6379: Redis
- 27017: MongoDB
