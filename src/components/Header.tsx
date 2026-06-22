import React, { useState, useEffect } from 'react';
import { Search, Bell, Globe, Sparkles, AlertCircle } from 'lucide-react';

interface HeaderProps {
  pageTitle: string;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  onOpenAiHelp: () => void;
  notificationsCount: number;
  currentUser?: { name: string; role: string; email: string };
}

export default function Header({ 
  pageTitle, 
  globalSearch, 
  setGlobalSearch, 
  onOpenAiHelp,
  notificationsCount,
  currentUser
}: HeaderProps) {
  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');

  // Generate Initials
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(p => p[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  const activeUser = currentUser || { name: 'Harshal Pawar', role: 'Portal Administrator', email: 'pawarharshal2110@gmail.com' };

  useEffect(() => {
    // Dynamic system simulation starting at current environment timestamp or standard ticker
    const updateTime = () => {
      const now = new Date();
      
      // We will adjust/override so that it consistently displays the 2026 date context
      // User requested format: "EST | Jun 18, 2026 | 09:30 AM"
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const mm = months[now.getMonth()] || 'Jun';
      const dd = String(now.getDate()).padStart(2, '0');
      const yyyy = '2026'; // Stick to requested year context
      
      let hr = now.getHours();
      const ampm = hr >= 12 ? 'PM' : 'AM';
      hr = hr % 12;
      hr = hr ? hr : 12; // first hour is 12
      const mins = String(now.getMinutes()).padStart(2, '0');
      
      setDateStr(`${mm} ${dd}, ${yyyy}`);
      setTimeStr(`${String(hr).padStart(2, '0')}:${mins} ${ampm}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 30000); // update every 30 seconds to conserve overhead
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-16 bg-white border-b border-[#6D6E71]/20 px-6 flex items-center justify-between min-w-0 select-none">
      {/* Page Title */}
      <div className="flex items-center gap-3">
        <h2 className="font-sans font-bold text-lg text-[#6D6E71] tracking-tight">
          {pageTitle}
        </h2>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-6">
        {/* Global Search Bar */}
        <div className="relative w-64">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="h-4 w-4 text-[#6D6E71]" />
          </span>
          <input
            id="global-search-input"
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search Tickets, CRM, Contracts..."
            className="w-full bg-gray-50 border border-[#6D6E71]/20 rounded-sm py-1.5 pl-9 pr-4 text-xs focus:outline-none focus:border-[#8BC53D] focus:bg-white transition-all font-sans"
          />
        </div>

        {/* AI Co-Pilot Assistant Trigger */}
        <button
          id="btn-ai-header"
          onClick={onOpenAiHelp}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#8BC53D] hover:bg-[#8BC53D]/90 text-white rounded-sm text-xs font-bold transition-colors cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <span>AI Assistant</span>
        </button>

        {/* Timezone Ticker Display */}
        <div className="flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-sm font-mono text-[11px] font-bold text-[#6D6E71]">
          <Globe className="w-3 h-3 text-[#8BC53D]" />
          <span>EST</span>
          <span className="text-gray-300">|</span>
          <span>{dateStr || 'Jun 18, 2026'}</span>
          <span className="text-gray-300">|</span>
          <span>{timeStr || '10:35 AM'}</span>
        </div>

        {/* Notifications and Profile */}
        <div className="flex items-center gap-4">
          {/* Notification icon */}
          <div className="relative cursor-pointer hover:bg-gray-50 p-1.5 rounded-sm">
            <Bell className="w-4 h-4 text-[#6D6E71]" />
            {notificationsCount > 0 && (
              <span className="absolute -top-[1px] -right-[1px] flex h-4 w-4 items-center justify-center rounded-full bg-[#EF3E20] text-[9px] font-extrabold text-white">
                {notificationsCount}
              </span>
            )}
          </div>

          <div className="h-8 w-[1px] bg-gray-200" />

          {/* User profile capsule */}
          <div className="flex items-center gap-2">
            <div className="text-right">
              <p className="text-xs font-bold text-[#6D6E71] leading-none">{activeUser.name}</p>
              <p className="text-[9px] text-[#6D6E71]/80 leading-normal">{activeUser.role}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-[#6D6E71] text-white flex items-center justify-center font-bold text-xs uppercase border border-gray-200">
              {getInitials(activeUser.name)}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
