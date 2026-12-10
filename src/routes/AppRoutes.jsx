import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { ProtectedRoute } from './ProtectedRoute';
import { Landing } from '../pages/Landing/Landing';
import { HowItWorks } from '../pages/HowItWorks/HowItWorks';
import { SignIn } from '../pages/Auth/SignIn';
import { SignUp } from '../pages/Auth/SignUp';
import { Dashboard } from '../pages/Dashboard/Dashboard';
import { ExploreProjects } from '../pages/ExploreProjects/ExploreProjects';
import { ProjectDetails } from '../pages/ProjectDetails/ProjectDetails';
import { FindTeammates } from '../pages/FindTeammates/FindTeammates';
import { Profile } from '../pages/Profile/Profile';
import { CreateProject } from '../pages/CreateProject/CreateProject';
import { MyProjects } from '../pages/MyProjects/MyProjects';
import { Workspace } from '../pages/Workspace/Workspace';
import { Notifications } from '../pages/Notifications/Notifications';
import { Settings } from '../pages/Settings/Settings';
import { NotFound } from '../pages/NotFound/NotFound';

export const AppRoutes = () => {
  const { currentUser } = useContext(AppContext);

  return (
    <Routes>
      {/* Root Route: If logged in, shows Landing; if guest, locks to /sign-in */}
      <Route
        path="/"
        element={
          currentUser ? <Landing /> : <Navigate to="/sign-in" replace />
        }
      />

      {/* Auth Pages: Only pages open before signing in */}
      <Route path="/sign-in" element={<SignIn />} />
      <Route path="/sign-up" element={<SignUp />} />

      {/* Protected Pages: All application tabs remain locked until signed in */}
      <Route
        path="/how-it-works"
        element={
          <ProtectedRoute>
            <HowItWorks />
          </ProtectedRoute>
        }
      />

      {/* Protected Pages: Locked until user signs in or creates an account */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/explore"
        element={
          <ProtectedRoute>
            <ExploreProjects />
          </ProtectedRoute>
        }
      />
      <Route
        path="/project/:id"
        element={
          <ProtectedRoute>
            <ProjectDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/find-teammates"
        element={
          <ProtectedRoute>
            <FindTeammates />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile/:id"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/create-project"
        element={
          <ProtectedRoute>
            <CreateProject />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-projects"
        element={
          <ProtectedRoute>
            <MyProjects />
          </ProtectedRoute>
        }
      />
      <Route
        path="/projects/:id"
        element={
          <ProtectedRoute>
            <Workspace />
          </ProtectedRoute>
        }
      />
      <Route
        path="/projects/:id/*"
        element={
          <ProtectedRoute>
            <Workspace />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <Notifications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        }
      />

      {/* 404 Route: Redirects guests to Sign In, shows 404 only when signed in */}
      <Route
        path="*"
        element={
          <ProtectedRoute>
            <NotFound />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

export default AppRoutes;
