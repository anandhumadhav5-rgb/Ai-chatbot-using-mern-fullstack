import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const savedUser = localStorage.getItem("user");

  // Parse safely to confirm a valid user object exists
  let isAuthenticated = false;
  try {
    const parsedUser = JSON.parse(savedUser);
    isAuthenticated = Boolean(parsedUser && parsedUser.id);
  } catch {
    isAuthenticated = false;
  }

  // If password validation / login hasn't succeeded, block access and redirect
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
