// data/associatesData.js

export const associate = {
  id: 1,
  name: "Suresh",
  status: "Active",
  designation: "Backend Developer",
  email: "employeename@mail.com",
  phone: "+12 345 6789 0",
  profileImage: "/assets/avatar.png", // Can use imported Avatar too
  attendance: {
    month: "April, 2025",
    totalDays: 24,
    present: 20,
    leave: 4
  },
  tasks: [
    {
      id: 1,
      activity: "Create new screens",
      date: "2025-04-19",
      remarks: "Can't able to finalize...",
      status: "Completed"
    },
    {
      id: 2,
      activity: "Create new screens",
      date: "2025-04-19",
      remarks: "Can't able to finalize...",
      status: "In Progress"
    },
    {
      id: 3,
      activity: "Create new screens",
      date: "2025-04-18",
      remarks: "Can't able to finalize...",
      status: "Yet to start"
    },
    {
      id: 4,
      activity: "Create new screens",
      date: "2025-04-18",
      remarks: "Can't able to finalize...",
      status: "Completed"
    }
  ]
};
