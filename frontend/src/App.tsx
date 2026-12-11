import { createBrowserRouter, Navigate, Route, RouterProvider, Routes } from 'react-router-dom'
import { GuestRoute } from './app/GuestRoute'
import { ProtectedRoute } from './app/ProtectedRoute'
import { LoginPage } from './features/auth/pages/LoginPage'
import { WorkspacePage } from './features/workspace/pages/WorkspacePage'
import { HomePage } from './app/HomePage'
import { AdminRoute } from './app/AdminRoute'
import { AdminLayout } from './features/admin/components/AdminLayout'
import { AdminHomePage } from './features/documents/pages/AdminHomePage'

const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      {
        path: "/login",
        element: <LoginPage />,
      },
    ],
  },
  {
    path: "/",
    element: <ProtectedRoute />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "account",
        element: <WorkspacePage />,
      },
      {
        path: "admin",
        element: <AdminRoute />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              {
                index: true,
                element: <AdminHomePage />,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
])

export default function App() {
  return <RouterProvider router={router} />;
}
