import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./App.css";

import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Dashboard from "./pages/StudentDashboard";
import Users from "./pages/Users";
import Books from "./pages/Books";
import SignUp from "./pages/SignUp";
import AdminDashboard from "./pages/AdminDashboard";
import Home from "./pages/Home";
import StudentDashboard from "./pages/StudentDashboard";
import GenerateReport from "./pages/GenerateReport";
import IssuedBooks from "./pages/IssuedBooks";

function App() {
  return (
    <>
      <BrowserRouter>
        <Navbar />

        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/dashboard" element={<AdminDashboard/>} />
           <Route path="/reports" element={<GenerateReport />} />
           <Route path="/issued-books" element={<IssuedBooks />} />
          <Route path="/student-dashboard" element={<StudentDashboard />} />
          <Route path="/home" element={<Home />} />
          <Route path="/users" element={<Users />} />
          <Route path="/books" element={<Books />} />
        </Routes>
      </BrowserRouter>

      <ToastContainer position="top-right" autoClose={2000} />
    </>
  );
}

export default App;
