import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { I18nProvider } from '../i18n/I18nProvider'
import { AuthProvider } from '../context/AuthContext'
import { ToastProvider } from '../context/ToastContext'
import { RequireRole, GuestOnly } from './guards'
import { ROLES } from '../utils/constants'
import { PageLoader } from '../components/ui/States'

import DonorLayout from '../components/layout/DonorLayout'
import StaffLayout from '../components/layout/StaffLayout'

const WelcomePage = lazy(() => import('../pages/auth/WelcomePage'))
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage'))
const LoginPage = lazy(() => import('../pages/auth/LoginPage'))
const StaffLoginPage = lazy(() => import('../pages/auth/StaffLoginPage'))
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage'))
import NotFoundPage from '../pages/NotFoundPage'

const DonorHomePage = lazy(() => import('../pages/donor/DonorHomePage'))
const RequestsPage = lazy(() => import('../pages/donor/RequestsPage'))
const MatchingRequestsPage = lazy(() => import('../pages/donor/MatchingRequestsPage'))
const RequestDetailsPage = lazy(() => import('../pages/donor/RequestDetailsPage'))
const CentersPage = lazy(() => import('../pages/donor/CentersPage'))
const BookAppointmentPage = lazy(() => import('../pages/donor/BookAppointmentPage'))
const MyAppointmentsPage = lazy(() => import('../pages/donor/MyAppointmentsPage'))
const DonationHistoryPage = lazy(() => import('../pages/donor/DonationHistoryPage'))
const NotificationsPage = lazy(() => import('../pages/donor/NotificationsPage'))
const ProfilePage = lazy(() => import('../pages/donor/ProfilePage'))
const EditProfilePage = lazy(() => import('../pages/donor/EditProfilePage'))

const StaffDashboardPage = lazy(() => import('../pages/staff/StaffDashboardPage'))
const BloodStockPage = lazy(() => import('../pages/staff/BloodStockPage'))
const StaffRequestsPage = lazy(() => import('../pages/staff/StaffRequestsPage'))
const CreateRequestPage = lazy(() => import('../pages/staff/CreateRequestPage'))
const StaffRequestDetailsPage = lazy(() => import('../pages/staff/StaffRequestDetailsPage'))
const EditRequestPage = lazy(() => import('../pages/staff/EditRequestPage'))
const StaffAppointmentsPage = lazy(() => import('../pages/staff/StaffAppointmentsPage'))
const TimeSlotsPage = lazy(() => import('../pages/staff/TimeSlotsPage'))
const StaffNotificationsPage = lazy(() => import('../pages/staff/StaffNotificationsPage'))

/**
 * Routes (SDD section 7):
 *   /                Welcome        /register  Register     /login  Donor login
 *   /donor/...       Donor screens  (role DONOR)
 *   /staff/login     Staff login
 *   /staff/...       Staff screens  (role BLOOD_BANK_STAFF)
 */
export default function App() {
  return (
    <I18nProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<GuestOnly><WelcomePage /></GuestOnly>} />
                <Route path="/register" element={<GuestOnly><RegisterPage /></GuestOnly>} />
                <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
                <Route path="/staff/login" element={<GuestOnly><StaffLoginPage /></GuestOnly>} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />

                <Route
                  path="/donor"
                  element={
                    <RequireRole role={ROLES.DONOR}>
                      <DonorLayout />
                    </RequireRole>
                  }
                >
                  <Route index element={<DonorHomePage />} />
                  <Route path="requests" element={<RequestsPage />} />
                  <Route path="requests/:requestId" element={<RequestDetailsPage />} />
                  <Route path="matching" element={<MatchingRequestsPage />} />
                  <Route path="centers" element={<CentersPage />} />
                  <Route path="book" element={<BookAppointmentPage />} />
                  <Route path="appointments" element={<MyAppointmentsPage />} />
                  <Route path="history" element={<DonationHistoryPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                  <Route path="profile/edit" element={<EditProfilePage />} />
                </Route>

                <Route
                  path="/staff"
                  element={
                    <RequireRole role={ROLES.STAFF}>
                      <StaffLayout />
                    </RequireRole>
                  }
                >
                  <Route index element={<StaffDashboardPage />} />
                  <Route path="stock" element={<BloodStockPage />} />
                  <Route path="requests" element={<StaffRequestsPage />} />
                  <Route path="requests/new" element={<CreateRequestPage />} />
                  <Route path="requests/:requestId" element={<StaffRequestDetailsPage />} />
                  <Route path="requests/:requestId/edit" element={<EditRequestPage />} />
                  <Route path="appointments" element={<StaffAppointmentsPage />} />
                  <Route path="slots" element={<TimeSlotsPage />} />
                  <Route path="notifications" element={<StaffNotificationsPage />} />
                </Route>

                <Route path="/home" element={<Navigate to="/" replace />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </I18nProvider>
  )
}
