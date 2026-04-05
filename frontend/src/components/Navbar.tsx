import { getUser, logout } from '../services/auth';

interface Props {
  title: string;
  accentColor?: string;
}

const Navbar = ({ title, accentColor = 'bg-orange-500' }: Props) => {
  const user = getUser();

  return (
    <div className="bg-gray-900/80 backdrop-blur-sm px-6 py-4 flex items-center justify-between border-b border-gray-800 sticky top-0 z-40">
      <div className="flex items-center gap-3">
        <div className={`w-1 h-8 ${accentColor} rounded-full`} />
        <div>
          <h1 className="text-white font-bold text-base leading-none">{title}</h1>
          <p className="text-gray-600 text-xs mt-0.5">OrderEase</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
          <span className="text-gray-500 text-xs hidden sm:block">Live</span>
        </div>

        {user && (
          <>
            <div className="hidden sm:block text-right">
              <p className="text-gray-300 text-sm font-medium leading-none">{user.name}</p>
              <p className="text-gray-600 text-xs mt-0.5 capitalize">{user.role}</p>
            </div>

            {(user?.role === 'admin' || user?.role === 'staff') && (
              <button
                onClick={() => window.location.href = '/dashboard'}
                className="bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white text-xs font-medium px-3 py-2 rounded-xl border border-gray-700/50 transition-all hidden sm:block"
              >
                Analytics
              </button>
            )}

            <button
              onClick={logout}
              className="bg-gray-800 hover:bg-red-500/10 hover:text-red-400 text-gray-500 text-xs font-medium px-3 py-2 rounded-xl border border-gray-700/50 hover:border-red-500/20 transition-all"
            >
              Sign out
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default Navbar;