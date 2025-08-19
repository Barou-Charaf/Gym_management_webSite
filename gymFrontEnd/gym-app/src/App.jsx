import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Import components
import Home from './pages/Home';
import Trainers from './pages/Trainers';
import TrainerProfile from './pages/Trainers/TrainerProfile';
import Login from './pages/Auth/Login';
import Products from './pages/Shop/Products';
import ProductDetail from './pages/Shop/ProductDetail';
import Equipment from './pages/Equipment/Equipment';

// Import Dashboard components
import ClientDashboard from './pages/Dashboard/ClientDashboard';
import ClientProfile from './pages/Dashboard/ClientProfile';
import ClientBookings from './pages/Dashboard/ClientBookings';
import ClientNotifications from './pages/Dashboard/ClientNotifications';
import ClientChat from './pages/Dashboard/ClientChat';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="min-h-screen bg-white">
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Home />} />

            {/* Add more routes here as we build them */}
            <Route path="/equipment" element={<Equipment />} />
            <Route path="/shop" element={<Products />} />
            <Route path="/products/:productId" element={<ProductDetail />} />
            <Route path="/trainers" element={<Trainers />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<div className="p-8 text-center"><h1 className="text-2xl font-bold">Register Page - Coming Soon</h1></div>} />
            <Route path="/trainers/:trainerId" element={<TrainerProfile />} />

            {/* Client Dashboard Routes */}
            <Route path="/dashboard" element={<ClientDashboard />}>
              <Route index element={<ClientProfile />} />
              <Route path="profile" element={<ClientProfile />} />
              <Route path="bookings" element={<ClientBookings />} />
              <Route path="notifications" element={<ClientNotifications />} />
              <Route path="chat" element={<ClientChat />} />
            </Route>
          </Routes>

          {/* Toast notifications */}
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
