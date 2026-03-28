// import React, { useState, useMemo } from 'react';
// import { Spinner, CustomDataTable } from "@components";
// import { FaEye, FaPen, FaSearch, FaPlus } from "react-icons/fa";
// import {Button, Input} from "@components";

// export const AssociateListTable = ({
//     associates,
//     isLoading,
//     isError,
//     message,
//     onEditAssociate,
//     onRowClick,
//     onAddAssociate,
// }) => {
//     const [searchTerm, setSearchTerm] = useState('');

//     // Columns definition remains the same
//     const tableColumns = [
//         {
//             field: 'user_name',
//             header: 'Name',
//             sortable: true,
//             body: (rowData) => rowData.user_name
//                 ?.split(' ')
//                 .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
//                 .join(' ')
//         },
//         { field: 'designation', header: 'Designation', sortable: true },
//         { field: 'phone_number', header: 'Phone', sortable: true },
//         { field: 'email', header: 'Email', sortable: true, body: (rowData) => rowData.email || 'N/A' },
//     ];

//     const filteredAssociates = useMemo(() => {
//         if (!associates) return [];
//         if (!searchTerm) return associates;

//         return associates.filter(associate =>
//             (associate.user_name && associate.user_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
//             (associate.email && associate.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
//             (associate.designation && associate.designation.toLowerCase().includes(searchTerm.toLowerCase()))
//         );
//     }, [associates, searchTerm]);


//     // actionsBodyTemplate remains the same
//     const actionsBodyTemplate = (rowData) => {
//         return (
//             <div className="flex items-center space-x-2">
//                 <button
//                     onClick={(e) => {
//                         e.stopPropagation(); // Prevent row click handler if actions are within a clickable row
//                         if (onRowClick) {
//                             onRowClick({ data: rowData }); // Simulate event object for navigation
//                         }
//                     }}
//                     className="p-button-rounded p-button-text text-blue-500 hover:bg-blue-50 p-2 rounded-full"
//                     aria-label="View Associate"
//                     title="View Details"
//                 >
//                     <FaEye size={14} />
//                 </button>
//                 <button
//                     onClick={(e) => {
//                         e.stopPropagation(); // Prevent row click handler
//                         onEditAssociate(rowData);
//                     }}
//                     className="p-button-rounded p-button-text text-teal-400 hover:bg-teal-50 p-2 rounded-full"
//                     aria-label="Edit Associate"
//                     title="Edit Associate"
//                 >
//                     <FaPen size={14} />
//                 </button>
//             </div>
//         );
//     };

//     if (isLoading) {
//         return <Spinner />;
//     }

//     if (isError) {
//         return <p className="text-red-500 text-center py-5">Error loading associates: {message}</p>;
//     }

//     if (!associates || associates.length === 0) {
//         return (
//             <div className="text-center py-10">
//                 <p className="text-gray-500 text-lg">No associates found.</p>
//             </div>
//         );
//     }

//     return (
//         <div>
//             <div className="mb-4 p-4">
//                 <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
//                     <div className="relative w-full sm:w-auto flex-grow sm:flex-grow-0">
//   <Input
//     type="text"
//     placeholder="Search"
//     value={searchTerm}
//     onChange={(e) => setSearchTerm(e.target.value)}
//     className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500 shadow-sm text-sm"
//   />
//   <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
//     <FaSearch className="text-gray-400" />
//   </span>
// </div>
//                   <Button onClick={onAddAssociate} className="py-2 px-3">
//   <div className="flex items-center space-x-2">
//     <span><FaPlus /></span>
//     <span>Add Associate</span>
//   </div>
// </Button>
//                 </div>
//             </div>

//             <CustomDataTable
//                 data={filteredAssociates}
//                 columns={tableColumns}
//                 actions={actionsBodyTemplate}
//                 paginationOptions={{ rows: 10, rowsPerPageOptions: [5, 10, 25, 50] }}
//                 // Adjust scrollHeight if the header takes up too much space, e.g., calc(100vh - 340px)
//                 scrollHeight="calc(100vh - 350px)" 
//                 onRowClick={onRowClick}
//             />
//         </div>
//     );
// };