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

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/home" element={<Home />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/products" element={<Products />} />
      <Route path="/admin/products/add" element={<AddProduct />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/admin/messages" element={<AdminMessages />} />
      <Route path="/wishlist" element={<Wishlist />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/products/:id/edit" element={<EditProduct />} />
    </Routes>
  );
}

export default App;
