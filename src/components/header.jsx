import { Bars3Icon } from "@heroicons/react/24/outline";
import { Avatar } from "@assets";
import { useLocation } from "react-router-dom";
// import { useSelector } from "react-redux"; // Removed
// import {selectUser} from '@redux'; // Removed
import { useAuth } from "@hooks";

export const Header = ({ onMenuClick }) => {
  const { user } = useAuth(); // Get user from useAuth

  const displayName = user?.user_name
  ? user.user_name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ')
  : "User";
    const displayDesignation = user?.designation || "N/A";

  const location = useLocation();
     const getTitle = () => {
    const path = location.pathname.split("/")[1];
    switch (path) {
        case "":
        case "dashboard": 
            return "Dashboard";
        case "associates":
            return "Associates";
        case "projects": // Added case for projects
            return "Projects";
        default:
            return path ? path.charAt(0).toUpperCase() + path.slice(1) : "Page";
    }
  };
  return (
    <header className="flex justify-between items-center bg-white p-4 shadow-sm rounded-md relative">
      <button className="md:hidden z-10" onClick={onMenuClick}>
        <Bars3Icon className="w-6 h-6 text-gray-700" />
      </button>

     <h1 className="text-xl font-bold text-gray-700 absolute left-1/2 transform -translate-x-1/2 md:static md:transform-none">
        {getTitle()}
      </h1>

      <div className="flex items-center gap-4">

        <div className="hidden sm:block">
          <p className="text-sm font-medium text-gray-700">{displayName}</p>
                    <p className="text-xs text-gray-500">{displayDesignation}</p>
        </div>
                <img
            className="h-10 w-10 rounded-full object-cover bg-gray-200"
            src={user?.employeeImg || Avatar}
            
        />
      </div>
    </header>
  );
};