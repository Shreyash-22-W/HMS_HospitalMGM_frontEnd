import { BrowserRouter, Routes, Route } from "react-router-dom";
import AdminDashboard from "../Layout/AdminDashboard";
import Random from "../Components/Random";
// import LoginPage from "../Components/Pages/LoginPage";
// import RegisterPage from "../Components/Pages/RegisterPage";
import PublicRoute from "./PublicRoute";
import ProtectedRoute from "./ProtectedRoute";
import PatientDashboard from "../Layout/PatientDashboard";
import LoginPage from "../Pages/LoginPage";
import RegisterPage from "../Pages/RegisterPage";
import DoctorAppointmentPage from "../Pages/Doctor/DoctorAppointmentPage";
import DoctorDashboard from "../Layout/DoctorDashboard";
import DoctorAppoinentDetailsPage from "../Pages/Doctor/DoctorAppoinentDetailsPage";
import DoctorProfilePage from "../Pages/Doctor/DoctorProfilePage";
import PatientProfilePage from "../Pages/Patient/PatientProfilePage";
import PatientAppointmentPage from "../Pages/Patient/PatientAppointmentPage";
import NotFoundPage from "../Pages/Patient/NotFoundPage";
import Medicine from "../Components/Admin/Medicine/Medicine";


const AppRoutes = () => {
  return (
    <BrowserRouter>
    <Routes>
    <Route
        path="/"
        element={
          <PublicRoute>
                <LoginPage />
            </PublicRoute>
        }
    />
        
            <Route
                path="/login"
                element={
                    <PublicRoute>
                        <LoginPage />
                    </PublicRoute>
                }
            />

    <Route
        path="/register"
        element={
            <PublicRoute>
                <RegisterPage />
            </PublicRoute>
        }
    />

   <Route
  path="/admin"
  element={
    <ProtectedRoute>
      <AdminDashboard />
    </ProtectedRoute>
  }
>
  <Route path="dashboard" element={<Random />} />
  <Route path="medicine" element={<Medicine />} />
  <Route path="inventory" element={<Random />} />
  <Route path="sales" element={<Random />} />
  <Route path="patients" element={<Random />} />
  <Route path="doctors" element={<Random />} />
  <Route path="appointments" element={<DoctorAppointmentPage />} />
</Route>

    
   <Route
  path="/doctor"
  element={
    <ProtectedRoute>
      <DoctorDashboard />
    </ProtectedRoute>
  }
>
  <Route path="dashboard" element={<Random />} />
  <Route path="appointments" element={<DoctorAppointmentPage/>} />
  <Route path="appointments/:id" element={<DoctorAppoinentDetailsPage/>} />

  <Route path="book" element={<Random />} />
  <Route path="patients" element={<Random />} />
  <Route path="pharmacy" element={<Random />} />
  <Route path="profile" element={<DoctorProfilePage />} />
</Route>



    <Route
        path="/patient"
        element={
            <ProtectedRoute>
                <PatientDashboard />
            </ProtectedRoute>
        }
    >
        <Route path="dashboard" element={<Random />} />
        <Route path="profile" element={<PatientProfilePage/>} />
        <Route path="appointments" element={<PatientAppointmentPage />} />
        <Route path="book" element={<Random />} />
    </Route>
 
   <Route
    path="*"
    element={<NotFoundPage />}
  /> *

</Routes> 
    </BrowserRouter>
  );
}; 

export default AppRoutes;