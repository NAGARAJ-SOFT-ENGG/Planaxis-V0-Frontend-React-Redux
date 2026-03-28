import { FaPhone, FaEnvelope, FaPen } from "react-icons/fa";
import { Avatar } from "@assets";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UpdateAssociateDrawer } from "./Associates/updateassociate";
export const EmployeeCard = ({ associate }) => {

    const [isUpdateOpen, setIsUpdateOpen] = useState(false);
    const navigate = useNavigate();
    const { user_id, user_name, phone_number, email, designation, employeeImg } = associate;

    const handlePenClick = (e) => {
        e.stopPropagation();
        setIsUpdateOpen(true);
    };

    const handleCardClick = () => {
        navigate(`/associateinfo/${user_id}`);
    };

    return (
        <div onClick={handleCardClick} className="relative bg-white rounded-lg shadow-sm p-4 w-full max-w-[260px] mx-auto hover:shadow-md transition-all cursor-pointer">
            <div className="absolute top-2 right-2 cursor-pointer text-teal-400">
                <FaPen onClick={handlePenClick} size={14} />
            </div>

            <div className="flex flex-col items-center gap-2">
                <img
                    src={employeeImg || Avatar}
                    alt="Employee"
                    className="w-16 h-16 rounded-full object-cover bg-gray-100"
                />
                <h3 className="font-bold">
                    {user_name
                        ?.split(' ')
                        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                        .join(' ')}
                </h3>
                <p className="text-pink-500">{designation}</p>
                <div className="flex items-start gap-2 mt-3 text-gray-600 text-sm">
                    <FaPhone className="text-teal-400 mt-1" />
                    <span>{phone_number}</span>
                </div>
                <div className="flex items-start gap-2 text-gray-600 text-sm">
                    <FaEnvelope className="text-teal-400 mt-1" />
                    <span>{email || 'N/A'}</span>
                </div>
            </div>

            {isUpdateOpen && (
                <UpdateAssociateDrawer
                    isOpen={isUpdateOpen}
                    onClose={() => setIsUpdateOpen(false)}
                    associateToEdit={associate} // Pass the full associate object
                />
            )}
        </div>
    );
};
