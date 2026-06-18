import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Bell, User, LogOut, LayoutDashboard, Shield, Landmark } from 'lucide-react';
import { logoutUser } from '../../store/slices/authSlice.js';
import { fetchNotifications, markNotificationRead } from '../../store/slices/notificationSlice.js';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { notifications, unreadCount } = useSelector((state) => state.notifications);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchNotifications());
    }
  }, [isAuthenticated, dispatch]);

  const handleLogout = () => {
    dispatch(logoutUser());
    setShowUserDropdown(false);
    navigate('/');
  };

  const handleNotificationClick = (id) => {
    dispatch(markNotificationRead(id));
  };

  // Close menus on page navigation
  useEffect(() => {
    setIsOpen(false);
    setShowUserDropdown(false);
    setShowNotifications(false);
  }, [location]);

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'owner') return '/owner';
    return '/dashboard';
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-50 glass-panel border-b border-dark-border h-20 flex items-center justify-between px-6 md:px-12">
      {/* Brand logo */}
      <Link to="/" className="flex items-center gap-2 group">
        <Landmark className="h-7 w-7 text-gold transition-transform duration-500 group-hover:rotate-12" />
        <span className="font-serif text-2xl font-light tracking-[0.2em] text-white">
          PRIME <span className="font-bold text-gold">ESTATE</span>
        </span>
      </Link>

      {/* Desktop Navigation Links */}
      <div className="hidden md:flex items-center gap-8 font-sans font-medium text-sm tracking-widest text-gray-300">
        <Link to="/" className={`hover:text-gold transition-colors ${location.pathname === '/' ? 'text-gold' : ''}`}>HOME</Link>
        <Link to="/listings" className={`hover:text-gold transition-colors ${location.pathname === '/listings' ? 'text-gold' : ''}`}>PROPERTIES</Link>
        <Link to="/about" className={`hover:text-gold transition-colors ${location.pathname === '/about' ? 'text-gold' : ''}`}>ABOUT</Link>
        {isAuthenticated && (
          <Link to={getDashboardLink()} className="hover:text-gold transition-colors flex items-center gap-1.5">
            <LayoutDashboard className="h-4 w-4 text-gold" />
            DASHBOARD
          </Link>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {isAuthenticated ? (
          <>
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-gray-300 hover:text-gold transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 bg-gold text-dark font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 15 }}
                    className="absolute right-0 mt-3 w-80 glass-panel border border-gold-muted rounded-md shadow-2xl p-4 z-50 overflow-hidden"
                  >
                    <div className="flex items-center justify-between border-b border-dark-border pb-2 mb-2">
                      <span className="font-bold text-sm text-white font-sans tracking-wide">NOTIFICATIONS</span>
                      <span className="text-xs text-gold font-sans font-bold">{unreadCount} UNREAD</span>
                    </div>

                    <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                      {notifications.length === 0 ? (
                        <div className="text-center py-6 text-xs text-gray-500 font-sans">No notifications yet</div>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n._id}
                            onClick={() => handleNotificationClick(n._id)}
                            className={`p-2.5 rounded text-xs transition-colors cursor-pointer border ${
                              n.isRead 
                                ? 'bg-transparent border-transparent text-gray-400' 
                                : 'bg-gold/5 border-gold/20 text-gray-200 hover:bg-gold/10'
                            }`}
                          >
                            <p className="font-sans font-medium">{n.message}</p>
                            <span className="text-[10px] text-gray-500 block mt-1">
                              {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-2 border border-gold/40 hover:border-gold px-3.5 py-1.5 rounded-full text-sm text-gray-300 hover:text-white transition-all font-sans tracking-wider"
              >
                <User className="h-4 w-4 text-gold" />
                <span className="max-w-[80px] truncate">{user?.name.split(' ')[0]}</span>
              </button>

              <AnimatePresence>
                {showUserDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 15 }}
                    className="absolute right-0 mt-3 w-52 glass-panel border border-dark-border rounded-md shadow-2xl p-2 z-50"
                  >
                    <div className="px-3 py-2 border-b border-dark-border mb-1 text-xs">
                      <p className="font-bold text-white leading-none mb-1">{user?.name}</p>
                      <span className="text-gold capitalize font-semibold tracking-wider">{user?.role}</span>
                    </div>

                    <Link
                      to={getDashboardLink()}
                      className="flex items-center gap-2 px-3 py-2 text-xs text-gray-300 hover:bg-gold/5 hover:text-gold rounded transition-colors"
                    >
                      <LayoutDashboard className="h-3.5 w-3.5" />
                      Dashboard
                    </Link>

                    {user?.role === 'admin' && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2 px-3 py-2 text-xs text-gray-300 hover:bg-gold/5 hover:text-gold rounded transition-colors"
                      >
                        <Shield className="h-3.5 w-3.5" />
                        Admin Controls
                      </Link>
                    )}

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-red-950/20 hover:text-red-300 rounded transition-colors border-t border-dark-border mt-1 pt-2"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        ) : (
          <Link
            to="/login"
            className="font-sans font-medium text-xs tracking-widest text-dark bg-gold hover:bg-gold-light px-5 py-2.5 rounded transition-all shadow-lg shadow-gold/10 hover:shadow-gold/20"
          >
            ENTER
          </Link>
        )}

        {/* Mobile menu trigger */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden p-2 text-gray-300 hover:text-gold transition-colors"
          aria-label="Toggle Menu"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-20 right-0 w-3/4 h-[calc(100vh-80px)] glass-panel border-l border-dark-border p-6 flex flex-col justify-between md:hidden z-40"
          >
            <div className="flex flex-col gap-6 text-base tracking-widest font-sans font-bold pt-4 text-gray-300">
              <Link to="/" className="hover:text-gold transition-colors">HOME</Link>
              <Link to="/listings" className="hover:text-gold transition-colors">PROPERTIES</Link>
              <Link to="/about" className="hover:text-gold transition-colors">ABOUT</Link>
              {isAuthenticated && (
                <Link to={getDashboardLink()} className="hover:text-gold transition-colors">DASHBOARD</Link>
              )}
            </div>

            {!isAuthenticated && (
              <Link
                to="/login"
                className="w-full text-center text-dark font-sans font-bold text-xs tracking-widest bg-gold py-3.5 rounded"
              >
                SIGN IN / REGISTER
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
