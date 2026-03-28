import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import {
  Header,
  Sidebar,
  ProfileCard,
  Spinner,
  AttendanceCards,
  TaskList,
} from '@components';
import { fetchMonthlyAttendanceSummary } from '@services'; // Import the service
import { format } from 'date-fns'; // To format date for the service call

const AssociateInfoPage = () => {
  const { associateId: viewedUserId } = useParams();

  const [paramError, setParamError] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedYearMonth, setSelectedYearMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  // Placeholder states for AttendanceCards and TaskList if you keep them
  const [monthlyAttendance, setMonthlyAttendance] = useState(null);
  const [isLoadingAttendance, setIsLoadingAttendance] = useState(true); // Start with loading true
  const [attendanceError, setAttendanceError] = useState(null);
  const sourceUserId = 1; // Replace with real logic when needed

  useEffect(() => {
    setParamError(null);
    const numericViewedUserId = parseInt(viewedUserId, 10);

    if (!viewedUserId || isNaN(numericViewedUserId)) {
      const errorMsg = `Associate ID in URL ("${viewedUserId}") is invalid.`;
      setParamError(errorMsg);
      return;
    }
  }, [viewedUserId]);

  // useEffect to fetch attendance data when viewedUserId or selectedYearMonth changes
  useEffect(() => {
    if (viewedUserId && !paramError) {
      const numericViewedUserId = parseInt(viewedUserId, 10);
      if (isNaN(numericViewedUserId)) return; // Already handled by paramError but good practice

      const [year, month] = selectedYearMonth.split('/');

      const loadAttendance = async () => {
        setIsLoadingAttendance(true);
        setAttendanceError(null);
        try {
          // console.log(`Fetching attendance for userId: ${numericViewedUserId}, year: ${year}, month: ${month}`);
          const data = await fetchMonthlyAttendanceSummary(numericViewedUserId, year, month);
          setMonthlyAttendance(data);
        } catch (err) {
          console.error("Error fetching monthly attendance summary:", err);
          setAttendanceError(err.message || "Failed to load attendance data.");
          setMonthlyAttendance(null); // Clear old data on error
        } finally {
          setIsLoadingAttendance(false);
        }
      };
      loadAttendance();
    }
  }, [viewedUserId, selectedYearMonth, paramError]);

  const handleAttendanceMonthChange = (newYearMonth) => {
    setSelectedYearMonth(newYearMonth);
    // The useEffect above will trigger the fetch due to selectedYearMonth change
  };

  const handleCloseMobileSidebar = useCallback(() => {
    setIsSidebarOpen(false);
  }, []);

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50 relative">
      {/* Sidebar - Mobile */}
      <div className={`fixed top-0 left-0 h-full z-50 bg-white shadow-md transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} md:hidden`}>
        <Sidebar isMobile onClose={handleCloseMobileSidebar} />
      </div>
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-30 z-40 md:hidden"
          onClick={handleCloseMobileSidebar}
        />
      )}

      {/* Sidebar - Desktop */}
      <div className="hidden md:block md:w-64">
        <Sidebar />
      </div>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />

        {paramError && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 my-4" role="alert">
            <p className="font-bold">Page Error</p>
            <p>{paramError}</p>
          </div>
        )}

        {!paramError && (
          <div className="grid grid-cols-1 mt-5 lg:grid-cols-3 gap-6">
            {/* Profile Card */}
            <div className="lg:col-span-1">
              <ProfileCard /> {/* ProfileCard now fetches its own data */}
            </div>

            {/* Right Section: Attendance + Tasks */}
            <div className="lg:col-span-2 space-y-6">
              {/* Attendance Section */}
              <div>
                {isLoadingAttendance ? (
                  <div className="flex justify-center py-8"><Spinner /></div>
                ) : attendanceError ? (
                  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
                    <strong className="font-bold">Error!</strong> <span className="block sm:inline">{attendanceError}</span>
                  </div>
                ) : (
                  <AttendanceCards
                    attendance={monthlyAttendance}
                    onMonthChange={handleAttendanceMonthChange}
                    initialDate={selectedYearMonth}
                  />
                )}
              </div>

              {/* Task List */}
              <TaskList
                associateIdToView={viewedUserId}
                sourceUserIdForApi={sourceUserId}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AssociateInfoPage;
