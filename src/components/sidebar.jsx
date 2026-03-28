// Sidebar.jsx
import { Link } from "react-router-dom";
import React, { lazy, Suspense } from "react";
import { useLocation } from "react-router-dom";

const LazyHomeIcon = lazy(() => import('@heroicons/react/24/outline').then(module => ({ default: module.HomeIcon })));
const LazyUserCircleIcon = lazy(() => import('@heroicons/react/24/outline').then(module => ({ default: module.UserCircleIcon })));
const LazyXMarkIcon = lazy(() => import('@heroicons/react/24/outline').then(module => ({ default: module.XMarkIcon })));
const LazyFolderIcon = lazy(() =>
  import('@heroicons/react/24/outline').then((module) => ({
    default: module.FolderIcon, // Project
  }))
);
const LazyUserGroupIcon = lazy(() =>
  import('@heroicons/react/24/outline').then((module) => ({
    default: module.UserGroupIcon, // Client
  }))
);
const LazyClipboardDocumentCheckIcon = lazy(() =>
  import('@heroicons/react/24/outline').then((module) => ({
    default: module.ClipboardDocumentCheckIcon, // Task
  }))
);
const IconFallback = ({ className = "w-5 h-5" }) => <div className={className} />;

const SidebarComponent = ({ onClose, isMobile }) => {
  const location = useLocation();

  return (
    <Suspense fallback={<div className="p-4"><IconFallback className="w-full h-64 bg-gray-100 rounded" /></div>}>
      <div className={`h-full bg-white shadow-md p-4 md:p-6 flex flex-col ${isMobile ? "w-[min(80vw,320px)]" : "w-full md:w-64"}`}>
        {isMobile && (
          <div className="flex justify-end mb-4 md:hidden">
            <button onClick={onClose}>
              <Suspense fallback={<IconFallback className="w-6 h-6" />}>
                <LazyXMarkIcon className="w-6 h-6 text-gray-700" />
              </Suspense>
            </button>
          </div>
        )}
        <div className="text-2xl font-bold mb-6 text-teal-600 hidden md:block">Logo</div>
        <div className="flex flex-col gap-4">
          <SidebarItem to="/dashboard" Icon={LazyHomeIcon} label="Dashboard" active={location.pathname === "/dashboard"} />
          <SidebarItem to="/associate" Icon={LazyUserCircleIcon} label="Associates" active={location.pathname === "/associate"} />
          <SidebarItem to="/clients" Icon={LazyUserGroupIcon} label="Clients" active={location.pathname === "/clients"} />
          <SidebarItem to="/projects" Icon={LazyFolderIcon} label="Projects" active={location.pathname === "/projects"} />
          <SidebarItem to="/task" Icon={LazyClipboardDocumentCheckIcon} label="Tasks  " active={location.pathname === "/task"} />
        </div>
      </div>
    </Suspense>
  );
};
const SidebarItemComponent = ({ Icon, label, to, active }) => {
  return (
    <Link to={to}>
      <div className={`flex items-center gap-3 px-4 py-2 rounded-lg cursor-pointer transition ${active ? "bg-teal-100 text-teal-700 font-semibold" : "hover:bg-gray-100 text-gray-700"}`}>
        <Suspense fallback={<IconFallback className="w-5 h-5" />}>
          <Icon className="w-5 h-5" />
        </Suspense>
        <span>{label}</span>
      </div>
    </Link>
  );
};

export const Sidebar = React.memo(SidebarComponent);
const SidebarItem = React.memo(SidebarItemComponent);
