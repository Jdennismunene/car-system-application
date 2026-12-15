import { useCallback, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Entrance from "./components/Entrance/Entrance";

// Context providers
import { ListingsProvider } from "./context/ListingsContext";
import { SavedVehiclesProvider } from "./context/SavedVehiclesContext";
import { NotificationsProvider } from "./context/NotificationsContext";

// Homepage components
import Navbar from "./pages/Navbar";
import Hero from "./pages/Hero";
import FeaturedVehicles from "./pages/FeaturedVehicles";
import WhyChooseUs from "./pages/WhyChooseUs";
import SellYourCar from "./pages/SellYourCar";
import RideBooking from "./pages/RideBooking";
import OurServices from "./pages/OurServices";
import Contact from "./pages/Contact";
import FinalCTA from "./pages/FinalCTA";
import Footer from "./pages/Footer";

// Authentication pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";

// Customer dashboard
import DashboardLayout from "./pages/dashboard/DashboardLayout";
import DashboardHome from "./pages/dashboard/DashboardHome";
import ExploreVehicles from "./pages/dashboard/ExploreVehicles";
import MyListings from "./pages/dashboard/MyListings";
import CarRentals from "./pages/dashboard/CarRentals";
import RideBookings from "./pages/dashboard/RideBookings";
import CarParts from "./pages/dashboard/CarParts";
import SavedVehicles from "./pages/dashboard/SavedVehicles";
import Profile from "./pages/dashboard/Profile";
import Settings from "./pages/dashboard/Settings";
import Notifications from "./pages/dashboard/Notifications";
import VehicleDetails from "./pages/dashboard/VehicleDetails";
import VehicleComparison from "./pages/dashboard/VehicleComparison";
import Inquiries from "./pages/dashboard/Inquiries";
import AddVehicle from "./pages/dashboard/AddVehicle";
import EditVehicle from "./pages/dashboard/EditVehicle";

// Dealer dashboard
import DealerDashboardLayout from "./pages/dealer/DealerDashboardLayout";
import DealerOverview from "./pages/dealer/DealerOverview";
import DealerInventory from "./pages/dealer/DealerInventory";
import DealerAddVehicle from "./pages/dealer/DealerAddVehicle";
import DealerInquiries from "./pages/dealer/DealerInquiries";
import DealerAnalytics from "./pages/dealer/DealerAnalytics";
import DealerProfile from "./pages/dealer/DealerProfile";
import DealerNotifications from "./pages/dealer/DealerNotifications";
import DealerVerification from "./pages/dealer/DealerVerification";
import DealerSettings from "./pages/dealer/DealerSettings";

// Driver dashboard
import DriverDashboardLayout from "./pages/driver/DriverDashboardLayout";
import DriverOverview from "./pages/driver/DriverOverview";
import DriverRideRequests from "./pages/driver/DriverRideRequests";
import DriverTrips from "./pages/driver/DriverTrips";
import DriverVehicle from "./pages/driver/DriverVehicle";
import DriverAvailability from "./pages/driver/DriverAvailability";
import DriverEarnings from "./pages/driver/DriverEarnings";
import DriverNotifications from "./pages/driver/DriverNotifications";
import DriverProfile from "./pages/driver/DriverProfile";
import DriverVerification from "./pages/driver/DriverVerification";
import DriverSettings from "./pages/driver/DriverSettings";

// Admin dashboard
import AdminDashboardLayout from "./pages/admin/AdminDashboardLayout";
import AdminOverview from "./pages/admin/AdminOverview";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminVehicles from "./pages/admin/AdminVehicles";

function HomePage() {
  return (
    <main className="bg-dark text-white min-vh-100">
      <Navbar />
      <Hero />
      <FeaturedVehicles />
      <WhyChooseUs />
      <SellYourCar />
      <RideBooking />
      <OurServices />
      <Contact />
      <FinalCTA />
      <Footer />
    </main>
  );
}

function App() {
  const [introComplete, setIntroComplete] = useState(false);

  const handleIntroComplete = useCallback(() => {
    setIntroComplete(true);
  }, []);

  return (
    <NotificationsProvider>
      <ListingsProvider>
        <SavedVehiclesProvider>
          <BrowserRouter>
            {!introComplete ? (
              <Entrance onComplete={handleIntroComplete} />
            ) : (
              <Routes>
                {/* Homepage */}
                <Route path="/" element={<HomePage />} />

                {/* Authentication */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route
                  path="/reset-password/:uid/:token"
                  element={<ResetPassword />}
                />

                {/* Customer dashboard */}
                <Route path="/dashboard" element={<DashboardLayout />}>
                  <Route index element={<DashboardHome />} />

                  <Route path="vehicles" element={<ExploreVehicles />} />
                  <Route path="vehicles/:id" element={<VehicleDetails />} />
                  <Route path="compare" element={<VehicleComparison />} />

                  <Route path="listings" element={<MyListings />} />
                  <Route path="add-vehicle" element={<AddVehicle />} />
                  <Route path="edit-vehicle/:id" element={<EditVehicle />} />

                  <Route path="rentals" element={<CarRentals />} />
                  <Route path="rides" element={<RideBookings />} />
                  <Route path="parts" element={<CarParts />} />

                  <Route path="saved" element={<SavedVehicles />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="settings" element={<Settings />} />
                  <Route path="notifications" element={<Notifications />} />
                  <Route path="inquiries" element={<Inquiries />} />
                </Route>

                {/* Dealer dashboard */}
                <Route path="/dealer" element={<DealerDashboardLayout />}>
                  <Route index element={<DealerOverview />} />
                  <Route path="inventory" element={<DealerInventory />} />
                  <Route path="add-vehicle" element={<DealerAddVehicle />} />
                  <Route path="inquiries" element={<DealerInquiries />} />
                  <Route path="analytics" element={<DealerAnalytics />} />

                  <Route
                    path="notifications"
                    element={<DealerNotifications />}
                  />

                  <Route path="profile" element={<DealerProfile />} />
                  <Route path="verification" element={<DealerVerification />} />
                  <Route path="settings" element={<DealerSettings />} />
                </Route>

                {/* Driver dashboard */}
                <Route path="/driver" element={<DriverDashboardLayout />}>
                  <Route index element={<DriverOverview />} />
                  <Route path="requests" element={<DriverRideRequests />} />
                  <Route path="trips" element={<DriverTrips />} />
                  <Route path="vehicle" element={<DriverVehicle />} />
                  <Route path="availability" element={<DriverAvailability />} />
                  <Route path="earnings" element={<DriverEarnings />} />

                  <Route
                    path="notifications"
                    element={<DriverNotifications />}
                  />

                  <Route path="profile" element={<DriverProfile />} />
                  <Route path="verification" element={<DriverVerification />} />
                  <Route path="settings" element={<DriverSettings />} />
                </Route>

                {/* Admin dashboard */}
                <Route path="/admin" element={<AdminDashboardLayout />}>
                  <Route index element={<AdminOverview />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="vehicles" element={<AdminVehicles />} />
                </Route>
              </Routes>
            )}
          </BrowserRouter>
        </SavedVehiclesProvider>
      </ListingsProvider>
    </NotificationsProvider>
  );
}

export default App;
