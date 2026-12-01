
import { Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from './layouts/AppLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import SearchResultsPage from './pages/SearchResultsPage.jsx'
import PropertyDetailPage from './pages/PropertyDetailPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import BuyerDashboardPage from './pages/BuyerDashboardPage.jsx'
import SellerDashboardPage from './pages/SellerDashboardPage.jsx'
import AdminDashboardPage from './pages/AdminDashboardPage.jsx'
import { useAuth } from './context/AuthContext.jsx'

function RequireRole({ allowedRoles, children }) {
  const {
  user,
  role,
  authLoading,
  profileLoading,
  authError,
} = useAuth()

  if (authLoading || (user && profileLoading)) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-forest">
        Checking your account...
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!role) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center px-5 text-center text-charcoal">
        {authError || 'No profile data was returned. Please check the profile record and permissions.'}
      </div>
    )
  }

  if (!allowedRoles.includes(role)) {
    const roleHome = {
      buyer: '/buyer/dashboard',
      seller: '/seller/dashboard',
      admin: '/admin/dashboard',
    }

    return <Navigate to={roleHome[role] || '/'} replace />
  }

  return children
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/explore" element={<SearchResultsPage />} />
        <Route path="/properties/:propertyId" element={<PropertyDetailPage />} />
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/buyer"
          element={
            <RequireRole allowedRoles={['buyer']}>
              <BuyerDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/buyer/dashboard"
          element={
            <RequireRole allowedRoles={['buyer']}>
              <BuyerDashboardPage />
            </RequireRole>
          }
        />

        <Route
          path="/seller"
          element={
            <RequireRole allowedRoles={['seller']}>
              <SellerDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/seller/dashboard"
          element={
            <RequireRole allowedRoles={['seller']}>
              <SellerDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/seller/properties"
          element={
            <RequireRole allowedRoles={['seller']}>
              <SellerDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/seller/add-property"
          element={
            <RequireRole allowedRoles={['seller']}>
              <SellerDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/seller/enquiries"
          element={
            <RequireRole allowedRoles={['seller']}>
              <SellerDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/seller/profile"
          element={
            <RequireRole allowedRoles={['seller']}>
              <SellerDashboardPage />
            </RequireRole>
          }
        />

        <Route
          path="/admin"
          element={
            <RequireRole allowedRoles={['admin']}>
              <AdminDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <RequireRole allowedRoles={['admin']}>
              <AdminDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/admin/property-reviews"
          element={
            <RequireRole allowedRoles={['admin']}>
              <AdminDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/admin/property-reviews/:propertyId"
          element={
            <RequireRole allowedRoles={['admin']}>
              <AdminDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/admin/document-reviews"
          element={
            <RequireRole allowedRoles={['admin']}>
              <AdminDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/admin/users"
          element={
            <RequireRole allowedRoles={['admin']}>
              <AdminDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/admin/activity"
          element={
            <RequireRole allowedRoles={['admin']}>
              <AdminDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <RequireRole allowedRoles={['admin']}>
              <AdminDashboardPage />
            </RequireRole>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
