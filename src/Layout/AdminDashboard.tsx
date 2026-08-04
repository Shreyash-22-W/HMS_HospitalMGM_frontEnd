import { Outlet } from "react-router-dom";
import Header from "../Components/Header/Header";
import Sidebar from "../Components/Admin/Sidebar/Sidebar";
// import Sidebar from "../Admin/Sidebar/Sidebar";

const AdminDashboard = () => {
  return (
    <div className="flex">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        <Header />
        <Outlet />
      </div>
    </div>
  );
};

export default AdminDashboard;