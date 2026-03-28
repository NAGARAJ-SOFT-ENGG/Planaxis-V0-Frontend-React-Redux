import React, { useEffect } from "react";
import { Bar } from "react-chartjs-2";
import { Chart, registerables } from "chart.js";
import { useSelector, useDispatch } from "react-redux";
import { fetchWeeklyChartData } from "@redux/slices/dashboardslice";
import { Spinner } from "./spinner"; // Assuming you have a Spinner component
import {
  selectWeeklyChartData,
  selectIsLoadingChart,
  selectIsErrorChart,
  selectChartMessage,
  selectUserId 
} from '@redux';

Chart.register(...registerables);

export const WeeklyOverviewChart = () => {
  const dispatch = useDispatch();

  // Get the userId from the auth slice
  const userId = useSelector(selectUserId);

  // Redux state for chart data
  const weeklyChartData = useSelector(selectWeeklyChartData);
  const isLoadingChart = useSelector(selectIsLoadingChart);
  const isErrorChart = useSelector(selectIsErrorChart);
  const chartMessage = useSelector(selectChartMessage);

  useEffect(() => {
    if (userId) { // Only dispatch if userId is available
      dispatch(fetchWeeklyChartData(userId)); // Pass the userId
    }
  }, [dispatch, userId]); // Add userId to the dependency array

  // Chart.js data
  const data = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: [
      {
        label: "Planned",
        backgroundColor: "#6366F1", 
        data: weeklyChartData ? weeklyChartData.map((day) => day.planned) : [],
        borderRadius: 4,
      },
      {
        label: "Completed",
        backgroundColor: "#FBBF24",
        data: weeklyChartData ? weeklyChartData.map((day) => day.completed) : [],
        borderRadius: 4,
      },
    ],
  };

  // Chart.js options
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
      },
      x: {
        barPercentage: 0.6,
        categoryPercentage: 0.5,
      },
    },
    plugins: {
      legend: {
        position: "top",
      },
      tooltip: {
        mode: "index",
        intersect: false,
      },
    },
  };

  return (
    <div className="bg-white shadow rounded-lg p-4 min-h-[300px] flex flex-col justify-center">
      <h3 className="font-semibold text-gray-700 mb-4">Weekly Overview</h3>

      {isLoadingChart ? (
        <div className="flex justify-center items-center h-64">
          <Spinner />
        </div>
      ) : isErrorChart ? (
        <p className="text-red-500 text-center">{chartMessage}</p>
      ) : weeklyChartData && weeklyChartData.length > 0 ? (
        <div className="h-64">
          <Bar data={data} options={options} />
        </div>
      ) : (
        <p className="text-gray-500 text-center">No chart data available.</p>
      )}
    </div>
  );
};
