import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./components/Home";
import Register from "./components/auth/Register";
import Login from "./components/auth/Login";
import Profile from "./components/auth/Profile";
import ItemsList from "./components/Items/ItemsList";
import ReportItem from "./components/ReportItem/ReportItem";
import ItemDetails from "./components/ReportItem/ItemDetails";
import MyClaims from "./components/Claims/MyClaims";
import StaffClaims from "./components/Claims/StaffClaims";
import ManageStaff from "./components/Claims/ManageStaff";
import ChangePassword from "./components/auth/ChangePassword";

function App() {
  const location = useLocation();
  const token = localStorage.getItem("token");
  const isAuthenticated = Boolean(token);

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch (error) {
    user = null;
  }

  const mustChangePassword = user?.mustChangePassword === true;
  const isStudent = user?.role === "student";
  const isStaff = user?.role === "staff";
  const canManageStaff = user?.canManageStaff === true;
  const canUseWebsite = isAuthenticated && !mustChangePassword;

  const hideNavbar = ["/", "/login", "/register", "/change-password"].includes(
    location.pathname
  );

  return (
    <>
      {!hideNavbar && canUseWebsite && <Navbar />}

      <Routes>
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <Navigate
                to={mustChangePassword ? "/change-password" : "/home"}
                replace
              />
            ) : (
              <Login />
            )
          }
        />

        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate
                to={mustChangePassword ? "/change-password" : "/home"}
                replace
              />
            ) : (
              <Login />
            )
          }
        />

        <Route
          path="/register"
          element={isAuthenticated ? <Navigate to="/home" replace /> : <Register />}
        />

        <Route
          path="/change-password"
          element={
            isAuthenticated && mustChangePassword ? (
              <ChangePassword />
            ) : (
              <Navigate to={isAuthenticated ? "/home" : "/login"} replace />
            )
          }
        />

        <Route
          path="/home"
          element={canUseWebsite ? <Home /> : <Navigate to={isAuthenticated ? "/change-password" : "/login"} replace />}
        />

        <Route
          path="/profile"
          element={canUseWebsite ? <Profile /> : <Navigate to={isAuthenticated ? "/change-password" : "/login"} replace />}
        />

        <Route
          path="/my-claims"
          element={
            canUseWebsite && isStudent ? (
              <MyClaims />
            ) : (
              <Navigate to={isAuthenticated ? (mustChangePassword ? "/change-password" : "/home") : "/login"} replace />
            )
          }
        />

        <Route
          path="/staff/claims"
          element={
            canUseWebsite && isStaff ? (
              <StaffClaims />
            ) : (
              <Navigate to={isAuthenticated ? (mustChangePassword ? "/change-password" : "/home") : "/login"} replace />
            )
          }
        />

        <Route
          path="/staff/manage"
          element={
            canUseWebsite && isStaff && canManageStaff ? (
              <ManageStaff />
            ) : (
              <Navigate to={isAuthenticated ? (mustChangePassword ? "/change-password" : "/home") : "/login"} replace />
            )
          }
        />

        <Route
          path="/items"
          element={canUseWebsite ? <ItemsList /> : <Navigate to={isAuthenticated ? "/change-password" : "/login"} replace />}
        />

        <Route
          path="/items/:id"
          element={canUseWebsite ? <ItemDetails /> : <Navigate to={isAuthenticated ? "/change-password" : "/login"} replace />}
        />

        <Route path="/search" element={<Navigate to="/home" replace />} />

        <Route
          path="/report"
          element={canUseWebsite ? <ReportItem /> : <Navigate to={isAuthenticated ? "/change-password" : "/login"} replace />}
        />

        <Route path="/create-item" element={<Navigate to="/report" replace />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
