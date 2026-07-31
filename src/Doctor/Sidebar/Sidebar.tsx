import React from "react";
import {
  IconHeartbeat,
  IconLayoutGrid,
  IconStethoscope,
  IconMoodHeart,
  IconCalendarCheck,
  IconVaccine,
  IconUser,
} from "@tabler/icons-react";
import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import { Avatar, Text } from "@mantine/core";



const links = [
  {
    name: "Dashboard",
    url: "/doctor/dashboard",
    icon: <IconLayoutGrid stroke={1.5} />,
  },

  {
    name: "Patients",
    url: "/doctor/patients",
    icon: <IconMoodHeart stroke={1.5} />,
  },
  {
    name: "Appointments",
    url: "/doctor/appointments",
    icon: <IconCalendarCheck stroke={1.5} />,
  },
  {
   name: "Profile",
    url: "/doctor/profile",
    icon: <IconUser stroke={1.5} />,
  } ,


  {
    name: "Pharmacy",
    url: "/doctor/pharmacy",
    icon: <IconVaccine stroke={1.5} />,
  },
  
];

const Sidebar = () => {

  const user = useSelector((state: any) => state.user);


  return (
    <div className="flex">
      <div className="w-64">

      </div>
    <div className="w-64 fixed h-screen overflow-y-auto hide-scrollbar bg-dark flex flex-col gap-7 items-center">
      {/* Logo */}
      <div className='fixed z-[500] py-3 bg-dark text-primary-400 flex gap-1 items-center justify-center'>
        <IconHeartbeat size={40} stroke={2.5} />
        <span className="font-heading font-semibold text-3xl">
          Pulse
        </span>
      </div>

      <div className='flex flex-col mt-20 gap-5'>

       

      

      {/* Profile */}
      <div className="flex flex-col gap-2 items-center">
        <div className="p-1 bg-white rounded-full shadow-lg">
          <Avatar
            variant="filled"
            src="/Alex.png"
              size="xl"
            alt="Alex"
          />
        </div>

        <span className="font-medium text-light">{user.name}</span>
        <Text c="dimmed" className='text-light' size="xs">
          {user.role }
        </Text>
      </div>

      {/* Navigation */}
      <div className="flex flex-col gap-6">
  {links.map((link) => {
  return (
    <NavLink
      to={link.url}
      key={link.url}
      className={({ isActive }) =>
        `flex items-center gap-5 w-full font-medium text-light px-7 py-6 rounded-lg ${
          isActive
            ? "bg-primary-400 text-black"
            : "hover:bg-gray-100 hover:text-dark"
        }`
      }
    >
      {link.icon}
      <span>{link.name}</span>
    </NavLink>
  );
})}
      </div>


    </div>
      </div>
      </div>

    
  );
};

export default Sidebar;