import React, { useContext, lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { ProtectedRoute } from './ProtectedRoute';
import { PageLoader } from '../components/PageLoader/PageLoader';

const Landing = lazy(() => import('../pages/Landing/Landing').then((m) => ({ default: m.Landing })));
const HowItWorks = lazy(() => import('../pages/HowItWorks/HowItWorks').then((m) => ({ default: m.HowItWorks })));
const SignIn = lazy(() => import('../pages/Auth/SignIn').then((m) => ({ default: m.SignIn })));
const SignUp = lazy(() => import('../pages/Auth/SignUp').then((m) => ({ default: m.SignUp })));
const Dashboard = lazy(() => import('../pages/Dashboard/Dashboard').then((m) => ({ default: m.Dashboard })));
const ExploreProjects = lazy(() => import('../pages/ExploreProjects/ExploreProjects').then((m) => ({ default: m.ExploreProjects })));
const ProjectDetails = lazy(() => import('../pages/ProjectDetails/ProjectDetails').then((m) => ({ default: m.ProjectDetails })));
const FindTeammates = lazy(() => import('../pages/FindTeammates/FindTeammates').then((m) => ({ default: m.FindTeammates })));
const Profile = lazy(() => import('../pages/Profile/Profile').then((m) => ({ default: m.Profile })));
const CreateProject = lazy(() => import('../pages/CreateProject/CreateProject').then((m) => ({ default: m.CreateProject })));
const MyProjects = lazy(() => import('../pages/MyProjects/MyProjects').then((m) => ({ default: m.MyProjects })));
const Workspace = lazy(() => import('../pages/Workspace/Workspace').then((m) => ({ default: m.Workspace })));
const WorkspaceOverview = lazy(() => import('../pages/Workspace/Workspace').then((m) => ({ default: m.WorkspaceOverview })));
const WorkspaceTasks = lazy(() => import('../pages/Workspace/Workspace').then((m) => ({ default: m.WorkspaceTasks })));
const WorkspaceTeam = lazy(() => import('../pages/Workspace/Workspace').then((m) => ({ default: m.WorkspaceTeam })));
const WorkspaceActivity = lazy(() => import('../pages/Workspace/Workspace').then((m) => ({ default: m.WorkspaceActivity })));
const Notifications = lazy(() => import('../pages/Notifications/Notifications').then((m) => ({ default: m.Notifications })));
const Settings = lazy(() => import('../pages/Settings/Settings').then((m) => ({ default: m.Settings })));
const NotFound = lazy(() => import('../pages/NotFound/NotFound').then((m) => ({ default: m.NotFound })));

export const AppRoutes = () => {
  const { currentUser } = useContext(AppContext);

  return (
    <Suspense fallback={<PageLoader />}>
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

        {/* Nested Routes for Project Workspace */}
        <Route
          path="/projects/:id"
          element={
            <ProtectedRoute>
              <Workspace />
            </ProtectedRoute>
          }
        >
          <Route index element={<WorkspaceOverview />} />
          <Route path="tasks" element={<WorkspaceTasks />} />
          <Route path="team" element={<WorkspaceTeam />} />
          <Route path="activity" element={<WorkspaceActivity />} />
        </Route>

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
    </Suspense>
  );
};

export default AppRoutes;
