import './App.css';
import SignUp from './SignUp';
import Home from './Home';
import Login from './Login';
import ForgotPassword from './ForgotPassword';
import Products from "./Products";
import { Route, Routes } from 'react-router-dom';
import Contact from "./Contact";


function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/home" element={<Home />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/products" element={<Products />} />
      <Route path="/contact" element={<Contact />} />
    </Routes>
    
  
  );
}

export default App;
