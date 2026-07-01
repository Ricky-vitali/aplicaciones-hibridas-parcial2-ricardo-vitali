import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Activities from './pages/Activities';
import ActivityDetail from './pages/ActivityDetail';
import MyReservations from './pages/MyReservations';
import AdminActivities from './pages/AdminActivities';
import ActivityCreate from './pages/ActivityCreate';
import ActivityEdit from './pages/ActivityEdit';
import NotFound from './pages/NotFound';

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/activities" element={<Activities />} />
          <Route path="/activities/:id" element={<ActivityDetail />} />

          <Route path="/my-reservations" element={
            <ProtectedRoute><MyReservations /></ProtectedRoute>
          } />

          <Route path="/admin/activities" element={
            <AdminRoute><AdminActivities /></AdminRoute>
          } />
          <Route path="/admin/activities/new" element={
            <AdminRoute><ActivityCreate /></AdminRoute>
          } />
          <Route path="/admin/activities/:id/edit" element={
            <AdminRoute><ActivityEdit /></AdminRoute>
          } />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
