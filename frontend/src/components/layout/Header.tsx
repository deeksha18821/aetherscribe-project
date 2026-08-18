import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import {
  Stethoscope,
  LogOut,
  User as UserIcon,
  Shield,
  LayoutDashboard,
  Users,
  FileText,
  Bell,
  CheckCheck,
  AlertTriangle,
  Info,
  AlertCircle,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { Role } from '../../types/auth';
import { alertService } from '../../services/alert.service';
import { AlertItem } from '../../types/alert';

export const Header: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isAlertsOpen, setIsAlertsOpen] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchAlerts = async () => {
    if (!isAuthenticated) return;
    try {
      const data = await alertService.getAlerts(false, 10);
      setAlerts(data.alerts);
      setUnreadCount(data.unreadCount);
    } catch {
      // Suppress silent header error
    }
  };

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 30000); // 30s background poll for fresh alerts
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsAlertsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleMarkAsRead = async (alertId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await alertService.markAsRead(alertId);
      setAlerts((prev) =>
        prev.map((a) => (a.id === alertId ? { ...a, isRead: true } : a))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      // Ignored
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await alertService.markAllAsRead();
      setAlerts((prev) => prev.map((a) => ({ ...a, isRead: true })));
      setUnreadCount(0);
    } catch {
      // Ignored
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isLinkActive = (path: string) => location.pathname === path;

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-3 group" aria-label="AetherScribe Home">
          <div className="bg-sky-500/10 p-2 rounded-xl border border-sky-500/20 text-sky-400 group-hover:bg-sky-500/20 transition">
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-sky-400 to-teal-300 bg-clip-text text-transparent">
              AetherScribe
            </span>
            <span className="text-[10px] text-sky-400/80 block font-medium uppercase tracking-wider">
              AI Clinical System
            </span>
          </div>
        </Link>

        {isAuthenticated && user ? (
          <div className="flex items-center space-x-3 sm:space-x-6">
            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-2" aria-label="Main Navigation">
              {user.role === Role.DOCTOR && (
                <>
                  <Link
                    to="/doctor/dashboard"
                    className={`flex items-center space-x-2 text-sm transition px-3 py-1.5 rounded-lg ${
                      isLinkActive('/doctor/dashboard')
                        ? 'bg-sky-500/15 text-sky-400 font-semibold border border-sky-500/30'
                        : 'text-slate-300 hover:text-sky-400 hover:bg-slate-800'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Dashboard</span>
                  </Link>
                  <Link
                    to="/doctor/patients"
                    className={`flex items-center space-x-2 text-sm transition px-3 py-1.5 rounded-lg ${
                      isLinkActive('/doctor/patients')
                        ? 'bg-sky-500/15 text-sky-400 font-semibold border border-sky-500/30'
                        : 'text-slate-300 hover:text-sky-400 hover:bg-slate-800'
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    <span>Patients</span>
                  </Link>
                  <Link
                    to="/doctor/consultations/new"
                    className={`flex items-center space-x-2 text-sm transition px-3 py-1.5 rounded-lg ${
                      isLinkActive('/doctor/consultations/new')
                        ? 'bg-sky-500/15 text-sky-400 font-semibold border border-sky-500/30'
                        : 'text-slate-300 hover:text-sky-400 hover:bg-slate-800'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    <span>New Consultation</span>
                  </Link>
                </>
              )}

              {user.role === Role.ADMIN && (
                <>
                  <Link
                    to="/admin/dashboard"
                    className={`flex items-center space-x-2 text-sm transition px-3 py-1.5 rounded-lg ${
                      isLinkActive('/admin/dashboard')
                        ? 'bg-purple-500/15 text-purple-400 font-semibold border border-purple-500/30'
                        : 'text-slate-300 hover:text-purple-400 hover:bg-slate-800'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Dashboard</span>
                  </Link>
                  <Link
                    to="/admin/users"
                    className={`flex items-center space-x-2 text-sm transition px-3 py-1.5 rounded-lg ${
                      isLinkActive('/admin/users')
                        ? 'bg-purple-500/15 text-purple-400 font-semibold border border-purple-500/30'
                        : 'text-slate-300 hover:text-purple-400 hover:bg-slate-800'
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    <span>User Management</span>
                  </Link>
                  <Link
                    to="/admin/audit-logs"
                    className={`flex items-center space-x-2 text-sm transition px-3 py-1.5 rounded-lg ${
                      isLinkActive('/admin/audit-logs')
                        ? 'bg-purple-500/15 text-purple-400 font-semibold border border-purple-500/30'
                        : 'text-slate-300 hover:text-purple-400 hover:bg-slate-800'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    <span>Audit Logs</span>
                  </Link>
                </>
              )}
            </nav>

            <div className="flex items-center space-x-2 sm:space-x-3 pl-2 sm:pl-4 border-l border-slate-800">
              {/* Alert Notification Bell Popover */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsAlertsOpen(!isAlertsOpen)}
                  className="relative p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                  aria-label={`Clinical Alerts (${unreadCount} unread)`}
                  title="Clinical Alerts"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-slate-900 animate-pulse">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {isAlertsOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50 animate-fadeIn">
                    <div className="p-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-950">
                      <div className="flex items-center space-x-2">
                        <Bell className="w-4 h-4 text-sky-400" />
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
                          Clinical Alerts ({unreadCount} unread)
                        </span>
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-[11px] text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1 focus:outline-none"
                          aria-label="Mark all alerts as read"
                        >
                          <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/60">
                      {alerts.length === 0 ? (
                        <div className="p-8 text-center text-xs text-slate-500">
                          No alerts or notifications recorded.
                        </div>
                      ) : (
                        alerts.map((alert) => (
                          <div
                            key={alert.id}
                            className={`p-3.5 hover:bg-slate-800/40 transition flex items-start justify-between gap-3 ${
                              !alert.isRead ? 'bg-sky-500/5' : ''
                            }`}
                          >
                            <div className="space-y-1 text-xs flex-1">
                              <div className="flex items-center gap-1.5">
                                {alert.severity === 'HIGH' || alert.severity === 'CRITICAL' ? (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1">
                                    <AlertCircle className="w-3 h-3" /> High
                                  </span>
                                ) : alert.severity === 'MEDIUM' ? (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                                    <AlertTriangle className="w-3 h-3" /> Warning
                                  </span>
                                ) : (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-500/20 text-sky-300 border border-sky-500/30 flex items-center gap-1">
                                    <Info className="w-3 h-3" /> Info
                                  </span>
                                )}
                                <span className="text-[10px] text-slate-500">
                                  {new Date(alert.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>

                              <p className="text-slate-200 font-medium leading-snug">{alert.message}</p>

                              {alert.patient && (
                                <div className="text-[11px] text-slate-400 flex items-center gap-2">
                                  <span>Patient: <strong className="text-slate-300">{alert.patient.name} ({alert.patient.patientCode})</strong></span>
                                  {alert.consultationId && (
                                    <Link
                                      to={`/doctor/consultations/${alert.consultationId}`}
                                      onClick={() => setIsAlertsOpen(false)}
                                      className="text-sky-400 hover:text-sky-300 flex items-center gap-0.5 font-medium"
                                    >
                                      View <ExternalLink className="w-2.5 h-2.5" />
                                    </Link>
                                  )}
                                </div>
                              )}
                            </div>

                            {!alert.isRead && (
                              <button
                                onClick={(e) => handleMarkAsRead(alert.id, e)}
                                title="Mark as read"
                                aria-label={`Mark alert "${alert.message}" as read`}
                                className="p-1 text-slate-400 hover:text-sky-400 rounded transition shrink-0"
                              >
                                <CheckCheck className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile Badge */}
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-sky-400 shrink-0">
                  {user.role === Role.ADMIN ? <Shield className="w-4 h-4 text-purple-400" /> : <UserIcon className="w-4 h-4" />}
                </div>
                <div className="hidden sm:block text-left">
                  <div className="text-xs font-semibold text-slate-200 truncate max-w-[120px]">{user.name}</div>
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <span
                      className={`inline-block w-1.5 h-1.5 rounded-full ${
                        user.role === Role.ADMIN ? 'bg-purple-400' : 'bg-teal-400'
                      }`}
                    ></span>
                    {user.role} {user.specialty ? `• ${user.specialty}` : ''}
                  </div>
                </div>
              </div>

              <button
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out of your account"
                className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition focus:outline-none focus:ring-2 focus:ring-rose-500/40"
              >
                <LogOut className="w-4 h-4" />
              </button>

              {/* Mobile Hamburger Menu Toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition"
                aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center space-x-3">
            <Link
              to="/login"
              className="text-sm font-medium text-slate-300 hover:text-white px-4 py-2 rounded-lg transition hover:bg-slate-800"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="text-sm font-medium bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 rounded-lg transition shadow-md shadow-sky-600/20"
            >
              Register Account
            </Link>
          </div>
        )}
      </div>

      {/* Mobile Drawer Navigation */}
      {isAuthenticated && user && isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-950/95 backdrop-blur px-4 py-3 space-y-1 animate-fadeIn">
          {user.role === Role.DOCTOR && (
            <>
              <Link
                to="/doctor/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm transition ${
                  isLinkActive('/doctor/dashboard')
                    ? 'bg-sky-500/15 text-sky-400 font-semibold border border-sky-500/30'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </Link>
              <Link
                to="/doctor/patients"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm transition ${
                  isLinkActive('/doctor/patients')
                    ? 'bg-sky-500/15 text-sky-400 font-semibold border border-sky-500/30'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Patients Directory</span>
              </Link>
              <Link
                to="/doctor/consultations/new"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm transition ${
                  isLinkActive('/doctor/consultations/new')
                    ? 'bg-sky-500/15 text-sky-400 font-semibold border border-sky-500/30'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>New Consultation</span>
              </Link>
            </>
          )}

          {user.role === Role.ADMIN && (
            <>
              <Link
                to="/admin/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm transition ${
                  isLinkActive('/admin/dashboard')
                    ? 'bg-purple-500/15 text-purple-400 font-semibold border border-purple-500/30'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>System Dashboard</span>
              </Link>
              <Link
                to="/admin/users"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm transition ${
                  isLinkActive('/admin/users')
                    ? 'bg-purple-500/15 text-purple-400 font-semibold border border-purple-500/30'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>User Management</span>
              </Link>
              <Link
                to="/admin/audit-logs"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm transition ${
                  isLinkActive('/admin/audit-logs')
                    ? 'bg-purple-500/15 text-purple-400 font-semibold border border-purple-500/30'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Audit Trail</span>
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
};
