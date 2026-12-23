import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Register from "./Pages/Register";
import Login from "./Pages/Login";
import "./App.css";
import ForgotPassword from "./Pages/ForgotPassword";
import Chat from "./Pages/Chat";
import ProtectedRoute from "./Components/ProtectedRoute";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword/>} />
        <Route path="/chat" element={ <ProtectedRoute> <Chat/> </ProtectedRoute>}/>
      </Routes>
    </BrowserRouter>
  );
}
