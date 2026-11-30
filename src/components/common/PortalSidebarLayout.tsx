import React from 'react';

export interface SidebarNavItem {
  id: string;
  label: string;
  count?: number;
  icon: React.ComponentType<{ className?: string }>;
}

interface PortalSidebarLayoutProps {
  title?: string;
  items: SidebarNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  children: React.ReactNode;
}

export const PortalSidebarLayout: React.FC<PortalSidebarLayoutProps> = ({
  title,
  items,
  activeId,
  onSelect,
  children,
}) => {
  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start">
      {/* Mobile / Tablet: Single-line scrollable pill bar (never wraps into multiple rows) */}
      <div className="w-full lg:hidden overflow-x-auto pb-1">
        <div className="flex items-center gap-2 w-max">
          {items.map((item) => {
            const Icon = item.icon;
            const active = activeId === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelect(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${active
                    ? 'bg-[#162C22] text-white'
                    : 'bg-white border border-[#E2D9C8] text-[#3F4A44] hover:bg-[#FAF7F2]'
                  }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
                {item.count !== undefined && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${active ? 'bg-white/20 text-white' : 'bg-[#FAF7F2] text-[#5C6660]'
                      }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop: Clean Left Vertical Navbar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-24 tm-card p-3 space-y-1">
        {title && (
          <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-[#5C6660]">
            {title}
          </div>
        )}
        <nav className="space-y-0.5" aria-label={title || 'Portal Navigation'}>
          {items.map((item) => {
            const Icon = item.icon;
            const active = activeId === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelect(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-left transition cursor-pointer ${active
                    ? 'bg-[#162C22] text-white shadow-xs'
                    : 'text-[#3F4A44] hover:bg-[#FAF7F2] hover:text-[#162C22]'
                  }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#E88A56]' : 'text-[#5C6660]'}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.count !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${active ? 'bg-white/15 text-white' : 'bg-[#FAF7F2] text-[#5C6660] border border-[#E2D9C8]'
                      }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 w-full space-y-6">{children}</div>
    </div>
  );
};

