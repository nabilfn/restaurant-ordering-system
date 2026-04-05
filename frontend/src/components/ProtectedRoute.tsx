import { getUser } from '../services/auth';

interface Props {
  children: React.ReactNode;
  allowedRoles: string[];
}

const ProtectedRoute = ({ children, allowedRoles }: Props) => {
  const user = getUser();

  if (!user) {
    window.location.href = '/login';
    return null;
  }

  if (!allowedRoles.includes(user.role)) {
    window.location.href = '/login';
    return null;
  }

  return <>{children}</>;
};

export default ProtectedRoute;