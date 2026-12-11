# BuildTogether - Student Project Collaboration Platform

BuildTogether is a modern web application designed for university students to discover project ideas, match with peers based on skills, and track progress together.

## ✨ Features

- **Project Discovery**: Explore student projects across various categories with debounced search, sorting, filtering, and pagination, plus a **Live Open-Source GitHub Explorer** powered by the GitHub REST API (with loading, empty, error, and retry states).
- **Teammate Matching**: Find peers with skills in React, Python, UI/UX, Node.js, and more, plus live GitHub Portfolio repo lookup on student profiles.
- **Bookmarks & Saved Projects (Redux Toolkit)**: Real-time global bookmarking system powered by Redux Toolkit (`createSlice`, `useDispatch`, `useSelector`) with live badge counters in the navigation bar.
- **Project Creation & Workspace**: Nested React Router workspace (`Overview`, `Tasks`, `Team`, `Activity`) with full Task CRUD (create, toggle, inline edit, delete) and real-time dynamic progress calculation.
- **UI & Production Polish**: Global toast notifications, Error Boundary, accessible modals & account dropdown menu, `React.lazy` + `Suspense` route code splitting, and `React.memo` / `useMemo` / `useCallback` / `useRef` optimizations.
- **Authentication**:
  - Secure login & sign up with email and password.
  - Indian mobile number (10 digits) validation (`6-9` starting digits).
  - Name sanitization (numbers disallowed).
  - Password show/hide toggle.
  - Interactive password reset modal.
  - Social quick sign-in options.

## 🛠️ Tech Stack

- **Frontend**: React 18 (`React.lazy`, `Suspense`, `memo`, `useMemo`, `useCallback`, `useRef`)
- **State Management**: Redux Toolkit (`@reduxjs/toolkit` & `react-redux`) & React Context API
- **Testing**: Jest & React Testing Library (`@testing-library/react`, `@testing-library/jest-dom`)
- **APIs**: GitHub REST API (`fetch` with `AbortController` & retry handling) & Google OAuth 2.0 GIS SDK
- **Build Tool**: Vite
- **Routing**: React Router DOM v6 (protected & nested `<Outlet />` routes)
- **Icons**: Lucide React
- **Styling**: Modern CSS with CSS Variables & Responsive Design
- **Persistent Storage**: Browser `localStorage`

## 🚀 Getting Started

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/<your-username>/<your-repo-name>.git
   cd <your-repo-name>
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and visit:
   ```text
   http://localhost:5173/
   ```

## 📜 Available Scripts

- `npm run dev`: Runs the local development server.
- `npm run build`: Compiles and bundles the production app with code splitting.
- `npm run preview`: Previews the production build locally.
- `npm test`: Runs unit, integration, and UI tests with Jest and React Testing Library.
- `npm run test:watch`: Runs Jest in interactive watch mode.
