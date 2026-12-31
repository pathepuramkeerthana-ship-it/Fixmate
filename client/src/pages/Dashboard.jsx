import { useAuth } from "../context/AuthContext";
import CustomerDashboard from "../components/dashboards/CustomerDashboard";
import ProviderDashboard from "../components/dashboards/ProviderDashboard";
import AdminDashboard from "../components/dashboards/AdminDashboard";

function Dashboard() {
  const { user } = useAuth();

  if (user.role === "admin") {
    return <AdminDashboard />;
  }

  if (user.role === "provider") {
    return <ProviderDashboard />;
  }

  return <CustomerDashboard />;
}

export default Dashboard;
