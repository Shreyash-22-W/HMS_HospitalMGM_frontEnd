import { BrowserRouter, Routes, Route } from "react-router-dom";
import AdminDashboard from "../Layout/AdminDashboard";
import Random from "../Components/Random";
import LoginPage from "../Components/Pages/LoginPage";
import RegisterPage from "../Components/Pages/RegisterPage";
import PublicRoute from "./PublicRoute";
import ProtectedRoute from "./ProtectedRoute";
import PatientDashboard from "../Layout/PatientDashboard";
import PatientProfilePage from "../Components/Pages/Patient/PatientProfilePage";
import DoctorDashboard from "../Layout/DoctorDashboard";
import DoctorProfilePage from "../Components/Pages/Doctor/DoctorProfilePage";
import PatientAppointmentPage from "../Components/Pages/Patient/PatientAppointmentPage";
import DoctorAppointmentPage from "../Components/Pages/Doctor/DoctorAppointmentPage";
import DoctorAppoinentDetailsPage from "../Components/Pages/Doctor/DoctorAppoinentDetailsPage";

const AppRoutes = () => {
  return (
    <BrowserRouter>
    <Routes>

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
        path="/"
        element={
            <ProtectedRoute>
                <AdminDashboard />
            </ProtectedRoute>
        }
    >
        <Route path="/dashboard" element={<Random />} />
        <Route path="/pharmacy" element={<Random />} />
        <Route path="/patients" element={<Random />} />
        <Route path="/doctors" element={<Random />} />
        <Route path="/appointments" element={<DoctorAppointmentPage/>} />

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

</Routes> 
    </BrowserRouter>
  );
}; 

export default AppRoutes;