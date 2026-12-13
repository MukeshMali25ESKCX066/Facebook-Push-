import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ApprovalPending from "./pages/ApprovalPending";
import SuperAdmin from "./pages/SuperAdmin";
import AuthProvider from "./AuthProvider";
import "./index.css";

function LegacyRedirect({ hash = "" }) {
  const destination = `/legacy${hash}`;

  useEffect(() => {
    window.location.replace(destination);
  }, [destination]);

  return null;
}

function HomeRedirect() {
  useEffect(() => {
    window.location.replace("/pagecrew-suite-home/index.html");
  }, []);

  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/suuperadmin" element={<SuperAdmin />} />
          <Route path="/approval-pending" element={<ApprovalPending />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<LegacyRedirect hash="#dashboard" />} />
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
