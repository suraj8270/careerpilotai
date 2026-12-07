import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutGrid,
  BotMessageSquare,
  FileSearch,
  Mic,
  UserCog,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { label: 'Overview', path: '/dashboard', icon: LayoutGrid },
  { label: 'AI Mentor', path: '/mentor', icon: BotMessageSquare },
  { label: 'Resume Scan', path: '/resume', icon: FileSearch },
  { label: 'Mock Interview', path: '/interview', icon: Mic },
  { label: 'Skill Profile', path: '/profile', icon: UserCog }
];

export default function AppLayout({ children }) {
  const { dbUser, firebaseUser, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const orbRef = useRef(null);

  useEffect(() => {
    const orb = orbRef.current;
    if (!orb) return;

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let currentX = targetX;
    let currentY = targetY;
    let rafId;

    const onMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const animate = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      orb.style.transform = `translate3d(${currentX - 280}px, ${currentY - 280}px, 0)`;
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const displayName = dbUser?.name || firebaseUser?.displayName || 'Student';
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="canvas-60 text-[#F4EDE0] flex flex-col">
      {/* Layer 0: 60fps GPU-Accelerated Coral/Cream Glow Orb */}
      <div ref={orbRef} className="cursor-orb" />

      {/* Layer 1: Architectural Vertical Fluted Glass Ribs */}
      <div className="fluted-overlay" />

      {/* Layer 2: Foreground UI */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <header className="sticky top-0 z-40 px-4 sm:px-8 pt-4 pb-2">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <Link to="/dashboard" className="flex items-center gap-2.5 text-[#F4EDE0]">
              <span className="text-xl font-bold tracking-tight">~ CareerPilot</span>
            </Link>

            {/* Desktop Floating Frosted Pill Nav */}
            <nav className="hidden md:flex items-center gap-1 px-2 py-1.5 rounded-full glass-card">
              {NAV_ITEMS.map((item) => {
                const active = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium transition flex items-center gap-2 ${
                      active
                        ? 'bg-[#F4EDE0]/16 text-[#F4EDE0] shadow-inner'
                        : 'text-[#F4EDE0]/75 hover:text-[#F4EDE0]'
                    }`}
                  >
                    {active && <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B5B]" />}
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right Cream Avatar Pill + Logout */}
            <div className="flex items-center gap-2.5">
              <Link
                to="/profile"
                title={displayName}
                className="w-9 h-9 rounded-full bg-[#F4EDE0] text-[#14213D] flex items-center justify-center text-xs font-bold shadow-md hover:scale-105 transition"
              >
                {initials}
              </Link>

              <button
                onClick={logout}
                title="Sign Out"
                className="hidden sm:flex w-9 h-9 rounded-full glass-card items-center justify-center text-[#F4EDE0]/80 hover:text-[#FF6B5B] transition"
              >
                <LogOut className="w-4 h-4" />
              </button>

              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden w-9 h-9 rounded-full glass-card flex items-center justify-center text-[#F4EDE0]"
              >
                {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Mobile Dropdown Menu */}
          {mobileOpen && (
            <div className="md:hidden mt-3 glass-card rounded-2xl p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium ${
                      active
                        ? 'bg-[#F4EDE0]/15 text-[#F4EDE0]'
                        : 'text-[#F4EDE0]/75 hover:text-[#F4EDE0]'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-[#FF6B5B]" />
                    {item.label}
                  </Link>
                );
              })}
              <button
                onClick={logout}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-[#FF6B5B]"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          )}
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6">{children}</main>
      </div>
    </div>
  );
}