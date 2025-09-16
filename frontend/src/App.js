import "./css/App.css";
import SignUp from "./SignUp";
import Home from "./Home";
import Login from "./Login";
import ForgotPassword from "./ForgotPassword";
import Products from "./Products";
import AddProduct from "./AddProduct";
import { Route, Routes } from "react-router-dom";
import Contact from "./Contact";
import AdminMessages from "./jsx/AdminMessages";
import Wishlist from "./jsx/Wishlist";
import AdminDashboard from "./AdminDashboard";
import EditProduct from "./EditProduct";

import AdminLogin from "./AdminLogin";
import ProtectedRoute from "./ProtectedRoute";
import AdminReviews from "./jsx/AdminReviews";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/home" element={<Home />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/products" element={<Products />} />
      {/* CRUD protégé */}
      <Route
        path="/admin/products/add"
        element={
          <ProtectedRoute admin>
            <AddProduct />
          </ProtectedRoute>
        }
      />
      <Route path="/contact" element={<Contact />} />
      <Route path="/wishlist" element={<Wishlist />} />
      {/* Dashboard protégé */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute admin>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      {/* Edit product protégé */}
      <Route
        path="/admin/products/:id/edit"
        element={
          <ProtectedRoute admin>
            <EditProduct />
          </ProtectedRoute>
        }
      />
      <Route path="/admin/login" element={<AdminLogin />} />

      <Route
        path="/admin/reviews"
        element={
          <ProtectedRoute>
            <AdminReviews />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/messages"
        element={
          <ProtectedRoute admin>
            <AdminMessages />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
