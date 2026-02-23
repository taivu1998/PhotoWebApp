# PhotoShare

A full-stack photo sharing web application built with **React**, **Node.js/Express**, and **MongoDB**. Users can register accounts, upload photos, comment on photos, control photo visibility, and track activity across the platform — all within a responsive Material Design interface.

Built as the capstone project for Stanford CS142: Web Applications.

---

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Database Setup](#database-setup)
  - [Running the Application](#running-the-application)
- [API Reference](#api-reference)
  - [Authentication](#authentication)
  - [Users](#users)
  - [Photos](#photos)
  - [Comments](#comments)
  - [Activities](#activities)
- [Data Models](#data-models)
- [Frontend Components](#frontend-components)
- [Security](#security)
- [Testing](#testing)
- [Configuration](#configuration)

---

## Features

### Authentication & User Management
- **Session-based authentication** with Express sessions
- **User registration** with form validation (unique login names, password confirmation, required fields)
- **Salted password hashing** using SHA-1 via Node.js `crypto`
- Protected routes that redirect unauthenticated users to the login page

### Photo Sharing
- **Photo upload** with server-side file storage (timestamped filenames to avoid collisions)
- **Photo gallery** per user with full comment threads
- **Commenting system** — any logged-in user can comment on visible photos
- Photos displayed as Material-UI cards with metadata (date, author, comments)

### Visibility Control
- **Granular photo privacy** — uploaders choose between public and restricted visibility
- **Per-user visibility lists** — select exactly which users can view a restricted photo
- Visibility enforcement across all endpoints: photo galleries, user profile thumbnails, activity feeds, and sidebar activity
- Visibility fields stripped from API responses to prevent client-side information leakage

### Activity Feed
- **Platform-wide activity feed** showing the 5 most recent activities across all users
- Tracked activity types: login, logout, registration, photo upload, comment
- Photo thumbnails displayed for photo-related activities
- **Real-time refresh** — feed updates automatically when new activities occur via prop-based event propagation

### User Profile Enhancements
- **Most recently uploaded photo** displayed as a clickable thumbnail on each user's profile
- **Photo with most comments** displayed alongside, with comment count
- Server-side computation of both metrics (not computed on the client)

### Sidebar Activity Indicators
- Each user in the sidebar shows their **most recent activity** with contextual details
- Photo thumbnails for photo-related activities, icons for login/logout/registration
- Visibility-aware — restricted photo references are hidden from unauthorized users

---

## Architecture

```
                     +-----------------------+
                     |    photo-share.html   |
                     |  (HTML entry point)   |
                     +-----------+-----------+
                                 |
                     +-----------v-----------+
                     | photoShare.bundle.js  |     Webpack bundle
                     | (compiled/*)          |
                     +-----------+-----------+
                                 |
              +------------------+------------------+
              |                                     |
   +----------v----------+            +-------------v-----------+
   |     React SPA       |   Axios    |    Express Server       |
   |                      +---------->|    (webServer.js)        |
   |  HashRouter          |   HTTP    |                         |
   |  Material-UI         |<----------+  express-session        |
   |  Component Tree      |   JSON    |  body-parser            |
   |                      |           |  multer (file uploads)  |
   +----------------------+           +-------------+-----------+
                                                    |
                                      +-------------v-----------+
                                      |     MongoDB             |
                                      |   (cs142project6)       |
                                      |                         |
                                      |  Collections:           |
                                      |   - users               |
                                      |   - photos              |
                                      |   - activities          |
                                      |   - schemainfos         |
                                      +-------------------------+
```

**Data flow:** React components make Axios HTTP requests to the Express API. The server queries MongoDB via Mongoose, applies visibility filtering and authentication checks, and returns JSON responses. Session state is managed server-side with `express-session`. File uploads are handled by `multer` and stored on disk in the `images/` directory.

**State management:** The root `PhotoShare` component holds global application state (logged-in user, refresh flags) and passes it down via props. Child-to-parent communication uses callback props (`onNewActivityAdded`, `onNewPhotoUploaded`, `onLoggedOut`). Boolean "flip" flags trigger re-fetches in child components via `componentDidUpdate`.

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Frontend** | React | 16.5.2 |
| **Routing** | React Router (HashRouter) | 5.1.2 |
| **UI Framework** | Material-UI (Core, Icons, Lab) | 4.9.x |
| **HTTP Client** | Axios | 0.19.2 |
| **Backend** | Express | 4.16.4 |
| **Database** | MongoDB | 4.x |
| **ODM** | Mongoose | 5.9.1 |
| **File Uploads** | Multer | 1.4.2 |
| **Sessions** | express-session | 1.17.1 |
| **Bundler** | Webpack | 4.5.0 |
| **Transpiler** | Babel (env, react, stage-2) | 6.26.0 |
| **Linter** | ESLint (Airbnb config) | 5.8.0 |
| **Async Utilities** | async | 3.1.1 |

---

## Project Structure

```
PhotoWebApp/
├── components/                     # React UI components
│   ├── topBar/                     #   Navigation bar (logout, activities, upload)
│   ├── userList/                   #   Sidebar user list with activity indicators
│   ├── userDetail/                 #   User profile page
│   ├── userPhotos/                 #   Photo gallery per user
│   ├── loginRegister/              #   Authentication container
│   ├── photoUpload/                #   Photo upload with visibility controls
│   ├── activityFeed/               #   Platform-wide activity feed
│   └── helperComponents/           #   Reusable sub-components
│       ├── photo/                  #     Photo card with comment form
│       ├── comment/                #     Individual comment display
│       ├── activity/               #     Activity item renderer
│       ├── lastActivity/           #     Per-user sidebar activity
│       ├── loginForm/              #     Login form
│       ├── registerForm/           #     Registration form
│       ├── userLink/               #     Clickable user name link
│       └── photoLink/              #     Link to user's photo gallery
├── schema/                         # Mongoose schema definitions
│   ├── user.js                     #   User model
│   ├── photo.js                    #   Photo model (with comments subdocument)
│   ├── activity.js                 #   Activity model
│   └── schemaInfo.js               #   Schema version info
├── lib/
│   └── fetchModelData.js           #   Promise-based HTTP fetch utility
├── images/                         #   Uploaded photo storage
├── styles/
│   └── main.css                    #   Global styles
├── compiled/                       #   Webpack output
│   └── photoShare.bundle.js
├── test/                           #   Mocha test suite
│   ├── serverApiTest.js            #     API endpoint tests (12 tests)
│   ├── sessionInputApiTest.js      #     Auth, upload, registration tests (19 tests)
│   └── cs142passwordTest.js        #     Password hashing tests (5 tests)
├── photoShare.jsx                  #   Root React component & router
├── webServer.js                    #   Express API server
├── loadDatabase.js                 #   Database seeder
├── cs142password.js                #   Password hashing module
├── photo-share.html                #   HTML entry point
├── webpack.config.js               #   Webpack configuration
├── .babelrc                        #   Babel presets
├── .eslintrc.json                  #   ESLint rules
└── package.json
```

---

## Getting Started

### Prerequisites

- **Node.js** >= 12.x (tested with v20.x; uses `--openssl-legacy-provider` flag for build on Node 17+)
- **MongoDB** >= 4.x running locally on the default port (27017)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd PhotoWebApp

# Install server and client dependencies
npm install

# Install test dependencies
cd test && npm install && cd ..
```

### Database Setup

Seed the database with 6 test users, 12 photos, and associated comments:

```bash
node loadDatabase.js
```

This populates the `cs142project6` MongoDB database. Default credentials for all test users use the password `weak`.

| User | Login Name |
|------|-----------|
| Ian Malcolm | `malcolm` |
| Ellen Ripley | `ripley` |
| Peregrin Took | `took` |
| Rey Kenobi | `kenobi` |
| April Ludgate | `ludgate` |
| John Ousterhout | `ouster` |

### Running the Application

```bash
# Build the frontend bundle
# (Use the NODE_OPTIONS flag on Node.js 17+ due to OpenSSL changes)
NODE_OPTIONS=--openssl-legacy-provider npm run build

# Start the server
node webServer.js
```

Open [http://localhost:3000/photo-share.html](http://localhost:3000/photo-share.html) in your browser.

#### Development Mode

```bash
# Watch mode — rebuilds on file changes
NODE_OPTIONS=--openssl-legacy-provider npm run build:w

# In a separate terminal, start the server with auto-restart
npx nodemon webServer.js
```

---

## API Reference

All endpoints return JSON. Authenticated endpoints require an active session (established via `/admin/login`). Unauthenticated requests to protected endpoints receive `401 Unauthorized`.

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/admin/login` | No | Log in with `login_name` and `password`. Returns user object (without password fields). Creates a login activity. |
| `POST` | `/admin/logout` | Yes | Destroy session. Creates a logout activity. |

### Users

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/user/list` | Yes | List all users (`_id`, `first_name`, `last_name`). |
| `GET` | `/user/:id` | Yes | Get user details (`_id`, `first_name`, `last_name`, `location`, `description`, `occupation`). |
| `POST` | `/user` | No | Register a new user. Required: `login_name`, `password`, `first_name`, `last_name`. Optional: `location`, `description`, `occupation`. Creates a registration activity. |

### Photos

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/photosOfUser/:id` | Yes | Get all photos for a user with populated comment authors. Filtered by visibility. Visibility fields stripped from response. |
| `POST` | `/photos/new` | Yes | Upload a photo (`multipart/form-data`). Optional fields: `useVisibilityList` (boolean), `visibilityList` (JSON array of user IDs). Creates an upload activity. |
| `GET` | `/mostRecentPhoto/:id` | Yes | Get the user's most recently uploaded photo (visibility-filtered). Returns `null` if none visible. |
| `GET` | `/photoWithMostComment/:id` | Yes | Get the user's photo with the most comments (visibility-filtered). Returns `null` if none visible. |

### Comments

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/commentsOfPhoto/:photo_id` | Yes | Add a comment to a photo. Body: `{ comment: "text" }`. Returns `403` if the photo's visibility list excludes the commenter. Creates a comment activity. |

### Activities

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/recentActivities` | Yes | Get the 5 most recent activities across all users. Photo thumbnails for restricted photos are redacted based on the requesting user's permissions. |
| `GET` | `/lastActivity/:id` | Yes | Get a specific user's most recent activity. Restricted photo references are redacted. |

### Diagnostics

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/test/info` | No | Returns schema version info. |
| `GET` | `/test/counts` | No | Returns document counts for all collections. |

---

## Data Models

### User

```javascript
{
  _id:             ObjectId,    // Auto-generated
  first_name:      String,      // Required
  last_name:       String,      // Required
  location:        String,
  description:     String,
  occupation:      String,
  login_name:      String,      // Unique
  password_digest: String,      // SHA-1 hash (40 hex chars)
  salt:            String       // Random salt (16 hex chars)
}
```

### Photo

```javascript
{
  _id:                  ObjectId,
  file_name:            String,           // Stored in /images/
  date_time:            Date,             // Default: Date.now
  user_id:              ObjectId,         // Photo owner
  comments: [{
    _id:                ObjectId,
    comment:            String,
    date_time:          Date,
    user_id:            ObjectId          // Comment author
  }],
  use_visibility_list:  Boolean,          // Default: false
  visibility_list:      [ObjectId]        // Users who can view (when enabled)
}
```

### Activity

```javascript
{
  _id:              ObjectId,
  user_id:          ObjectId,       // Who performed the action
  activity_type:    String,         // "User logging in.", "User logging out.",
                                    // "User registering.", "A photo upload.",
                                    // "A comment added."
  date_time:        Date,           // Default: Date.now
  photo_file_name:  String,         // Associated photo (if applicable)
  photo_user_name:  String          // Photo owner's name (if applicable)
}
```

---

## Frontend Components

The application is a single-page app using `HashRouter`. The component tree is rooted in `PhotoShare`, which manages global state and distributes it via props.

### Route Map

| Path | Component | Description |
|------|-----------|-------------|
| `/login-register` | `LoginRegister` | Login and registration forms (unauthenticated) |
| `/users/:userId` | `UserDetail` | User profile with bio, most recent photo, most commented photo |
| `/photos/:userId` | `UserPhotos` | Photo gallery with comment threads and inline comment forms |
| `/photoupload` | `PhotoUpload` | Upload form with optional visibility list selection |
| `/activityfeed` | `ActivityFeed` | 5 most recent activities across the platform |
| `/users` | `UserList` | Full user directory |
| `/` | Redirect | Redirects to logged-in user's profile |

### Component Hierarchy

```
PhotoShare                          # Root — holds global state
├── TopBar                          # AppBar: greeting, Activities/Logout/Upload buttons
├── UserList (sidebar)              # User directory, always visible when logged in
│   ├── UserLink                    #   Clickable user name
│   └── LastActivity                #   Per-user most recent activity
└── [Route Content]                 # Main content area
    ├── UserDetail                  #   Profile bio + photo thumbnails
    │   └── PhotoLink               #     Link to user's gallery
    ├── UserPhotos                  #   Photo gallery
    │   └── Photo[]                 #     Photo cards
    │       ├── CardMedia           #       Image display
    │       ├── Comment[]           #       Existing comments
    │       │   └── UserLink        #         Comment author link
    │       └── TextField + Button  #       New comment form
    ├── LoginRegister               #   Auth page
    │   ├── LoginForm               #     Username + password
    │   └── RegisterForm            #     Full registration form
    ├── PhotoUpload                 #   Upload with visibility
    │   ├── RadioGroup              #     Public / restricted toggle
    │   ├── Checkbox List           #     User selection for visibility
    │   └── Snackbar alerts         #     Success / error feedback
    └── ActivityFeed                #   Activity list
        └── Activity[]              #     Activity items with thumbnails
```

### State Refresh Pattern

The app uses boolean "flip" flags to trigger data re-fetches across the component tree without a centralized state manager:

1. An action occurs (e.g., photo upload, new comment)
2. The callback prop flips a boolean in `PhotoShare` state (`newActivityAddedFlipped`, `newPhotoUploadedFlipped`)
3. Child components detect the change in `componentDidUpdate` and re-fetch their data
4. The UI updates without a full page reload

---

## Security

| Concern | Approach |
|---------|----------|
| **Password storage** | Passwords are salted (16 random hex chars) and hashed with SHA-1. Plaintext passwords are never stored or logged. |
| **Password leakage** | Login response explicitly strips `password_digest` and `salt` before sending user data to the client. |
| **Session management** | Server-side sessions via `express-session`. Session contains only `login_name` and `user_id`. |
| **Route protection** | Every API endpoint (except login, register, and test endpoints) validates `request.session.login_name` before processing. |
| **Visibility enforcement** | Photo visibility is checked server-side across all photo-returning endpoints. Visibility metadata (`use_visibility_list`, `visibility_list`) is stripped from all API responses. |
| **Comment authorization** | Commenting on visibility-restricted photos returns `403 Forbidden` for unauthorized users. |
| **Activity redaction** | Activity feed and sidebar activity endpoints redact `photo_file_name` for photos the requesting user cannot access. |
| **Type-safe comparisons** | MongoDB ObjectIds are converted to strings via `String()` before comparison, preventing type coercion bugs after JSON serialization. |

---

## Testing

The project includes a Mocha test suite with 36 tests across three files.

```bash
# Install test dependencies (one-time)
cd test && npm install && cd ..

# Password hashing tests (no server required)
cd test && npx mocha cs142passwordTest.js

# API tests (requires running server + freshly seeded database)
# IMPORTANT: Run serverApiTest.js FIRST — it expects exact document counts.
# sessionInputApiTest.js mutates the database (creates users, uploads photos).
node loadDatabase.js
node webServer.js &                        # Start from project root directory
cd test
npx mocha serverApiTest.js                 # 12 tests
npx mocha sessionInputApiTest.js           # 19 tests
```

| Test Suite | Tests | Covers |
|-----------|-------|--------|
| `cs142passwordTest.js` | 5 | `makePasswordEntry`, `doesPasswordMatch`, salt uniqueness |
| `serverApiTest.js` | 12 | `/user/list`, `/user/:id`, `/photosOfUser/:id`, login flow |
| `sessionInputApiTest.js` | 19 | Login/logout, session enforcement, comment creation, photo upload, user registration, duplicate rejection |

> **Note:** The server must be started from the project root directory so that `fs.writeFile("./images/...")` resolves correctly during photo upload tests.

### Linting

```bash
npm run lint
```

Uses ESLint with `eslint:recommended` and `plugin:react/recommended` rules, parsed by `babel-eslint`.

---

## Configuration

### Environment

| Variable | Default | Description |
|----------|---------|-------------|
| MongoDB URI | `mongodb://localhost/cs142project6` | Configured in `webServer.js` and `loadDatabase.js` |
| Server port | `3000` | Configured in `webServer.js` |
| Session secret | `secretKey` | Configured in `webServer.js` |
| Image storage | `./images/` | Relative to server working directory |

### Webpack

Entry point: `./photoShare.jsx` bundled to `compiled/photoShare.bundle.js`

Loaders:
- **Babel** (`.js`, `.jsx`) — presets: `env`, `react`, `stage-2`
- **CSS** (`style-loader` + `css-loader`) — inlined into the bundle
- **Images** (`url-loader` + `file-loader`) — images under 8KB inlined as data URIs

### Build Commands

| Command | Description |
|---------|-------------|
| `npm run build` | Single production build |
| `npm run build:w` | Watch mode (rebuilds on file changes) |
| `npm run lint` | Run ESLint across server and client code |

---

## License

ISC
