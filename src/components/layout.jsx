import { useState, useCallback } from "react";
import { Header, Sidebar } from "@components";

export const Layout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleCloseMobileSidebar = useCallback(() => {
    setIsSidebarOpen(false);
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Mobile Sidebar */}
      <div className={`fixed top-0 left-0 z-50 h-full bg-white shadow-md transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} md:hidden`}>
        <Sidebar isMobile onClose={handleCloseMobileSidebar} />
      </div>

      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-30 z-40 md:hidden"
          onClick={handleCloseMobileSidebar}
        />
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:block md:w-64">
        <Sidebar />
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />
      <div className="mt-6 max-h-[80vh] overflow-y-auto">{children}</div>
      </main>
    </div>
  );
};

