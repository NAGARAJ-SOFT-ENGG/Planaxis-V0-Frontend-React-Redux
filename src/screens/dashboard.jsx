import { useState, useEffect, useCallback } from "react"; // Import useEffect
import { StatCard, CustomDataTable } from "@components"; // Added CustomDataTable

import { useAuth } from "@hooks";
import { fetchDashboardPerformanceService as getDashboardPerformance, v1DashboardGetCards } from "@services";
import { Layout } from "@components";

const Dashboard = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const { user } = useAuth(); // Get user from AuthContext

    // Local state for dashboard data
    const [performanceData, setPerformanceData] = useState(null); // For existing performance data
    const [isLoadingPerformance, setIsLoadingPerformance] = useState(true); // Renamed for clarity
    const [isPerformanceError, setIsPerformanceError] = useState(false); // Renamed for clarity
    const [performanceMessage, setPerformanceMessage] = useState(''); // Renamed for clarity

    // State for the new summary cards
    const [summaryCardData, setSummaryCardData] = useState(null);
    const [isLoadingCards, setIsLoadingCards] = useState(true);
    const [cardsError, setCardsError] = useState('');

    // State for Today's Details Table, will be populated from API
    const [todayDetailsData, setTodayDetailsData] = useState([]);

    // Column definitions for Today's Details Table
    const todayDetailsColumns = [
        { field: 'name', header: 'Employee Name', sortable: true }, // Changed from emp_name to name
        { field: 'punch_in', header: 'Punch In', sortable: true },
        { field: 'punch_out', header: 'Punch Out', sortable: true },
        { field: 'actual_hours', header: 'Working Hours', sortable: true }, // Changed from working_hours
        { field: 'planned_hours', header: 'Task Planned Hrs', sortable: true }, // Changed from task_planned_hrs
        { field: 'completed_hours', header: 'Actual Duration', sortable: true }, // Changed from actual_duration, assuming completed_hours is actual
    ];

    useEffect(() => {
        if (user?.user_id) {
            const fetchData = async () => {
                setIsLoadingPerformance(true);
                setIsPerformanceError(false);
                setPerformanceMessage('');
                try {
                    const data = await getDashboardPerformance(user.user_id); // Call service directly
                    setPerformanceData(data);
                } catch (err) {
                    setIsPerformanceError(true);
                    setPerformanceMessage(err.response?.data?.message || err.message || "Failed to fetch dashboard performance.");
                    console.error("Error fetching dashboard performance:", err);
                } finally {
                    setIsLoadingPerformance(false);
                }
            };
            fetchData();
        }
    }, [user?.user_id]);

    // useEffect to fetch summary card data
    useEffect(() => {
        const fetchCardData = async () => {
            setIsLoadingCards(true);
            setCardsError('');
            try {
                const data = await v1DashboardGetCards();
                if (data && data.summary) {
                    setSummaryCardData(data.summary);
                } else {
                    setCardsError("Summary data not found in API response.");
                }

                if (data && data.employees) {
                    // Transform employee data for the table
                    const transformedEmployeeData = data.employees.map(emp => ({
                        id: emp.employee_id, // Assuming CustomDataTable uses 'id' or you can configure it
                        name: emp.name,
                        punch_in: emp.attendance?.punch_in || 'N/A',
                        punch_out: emp.attendance?.punch_out || 'N/A',
                        actual_hours: emp.attendance?.actual_hours ? `${emp.attendance.actual_hours} hrs` : 'N/A',
                        planned_hours: emp.tasks?.planned_hours ? `${emp.tasks.planned_hours} hrs` : 'N/A',
                        completed_hours: emp.tasks?.completed_hours ? `${emp.tasks.completed_hours} hrs` : 'N/A',
                    }));
                    setTodayDetailsData(transformedEmployeeData);
                } else {
                    // Handle case where employees array might be missing
                    setTodayDetailsData([]);
                    console.warn("Employee data not found in API response for table.");
                }
            } catch (err) {
                setCardsError(err.response?.data?.message || err.message || "Failed to fetch team summary.");
                console.error("Error fetching team summary:", err);
            } finally {
                setIsLoadingCards(false);
            }
        };
        fetchCardData();
    }, []); // Fetch once on component mount

    const handleCloseMobileSidebar = useCallback(() => {
        setIsSidebarOpen(false);
    }, []);

    const displayName = user?.user_name
        ? user.user_name
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ')
        : "User";

    return (
        <Layout>

            {/* Greeting */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center  gap-4 text-gray-600">
                <div>
                    <h2 className="text-xl font-semibold">Good morning, {displayName}</h2>
                    <p className="text-sm text-gray-500">Here you can find your team status</p>
                </div>
                <div className="text-left sm:text-right">
                    <p className="text-sm">{new Date().toLocaleDateString("en-US", { weekday: "long" })}</p>
                    <p className="font-bold">{new Date().toLocaleDateString("en-GB")}</p>
                </div>
            </div>

            {/* Stat Cards Section */}
            <div className="mt-6">
                {isLoadingCards && <p>Loading summary...</p>}
                {cardsError && <p className="text-red-500">Error loading summary: {cardsError}</p>}
                {summaryCardData && !isLoadingCards && !cardsError && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 p-4 ">
                        <StatCard
                            title="Total Present"
                            value={summaryCardData.present_count !== undefined ? summaryCardData.present_count.toString() : '--'}
                            bgColor="bg-green-100"
                        // icon={<FaUserCheck className="text-green-500" />} // Example icon
                        />
                        <StatCard
                            title="Avg Working Hours"
                            value={summaryCardData.avg_working_hours ? `${summaryCardData.avg_working_hours} hrs` : '--'}
                            bgColor="bg-blue-100"
                        // icon={<FaClock className="text-blue-500" />} // Example icon
                        />
                        <StatCard
                            title="Tasks Planned"
                            value={summaryCardData.total_tasks_planned !== undefined ? summaryCardData.total_tasks_planned.toString() : '--'}
                            bgColor="bg-yellow-100"
                        // icon={<FaTasks className="text-yellow-500" />} // Example icon
                        />
                        <StatCard
                            title="Tasks Completed"
                            value={summaryCardData.total_tasks_completed !== undefined ? summaryCardData.total_tasks_completed.toString() : '--'}
                            bgColor="bg-purple-100"
                        // icon={<FaCheckCircle className="text-purple-500" />} // Example icon
                        />
                        
                    </div>
                )}
            </div>

            {/* Today's Details Table */}
            <div className="mt-8">
                <h3 className="mb-4 text-xl font-semibold text-gray-700">Today's Activity</h3>
                <CustomDataTable
                    data={todayDetailsData}
                    columns={todayDetailsColumns}
                    scrollHeight="calc(100vh - 450px)" // Adjust scroll height as needed
                />
            </div>
        </Layout>
    );
};
export default Dashboard;
