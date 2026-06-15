import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getDashboardRoute } from '../constants/roles';

const Dashboard = () => {
  const { user } = useAuth();
  return <Navigate to={getDashboardRoute(user?.role)} replace />;
};

export default Dashboard;
