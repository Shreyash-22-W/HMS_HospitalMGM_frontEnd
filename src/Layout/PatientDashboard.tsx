import { Outlet } from "react-router-dom";
import Header from "../Components/Header/Header";
import Sidebar from "../Components/Patient/Sidebar/Sidebar";
import Chatbot from "../Components/Chatbot/Chatbot";


const PatientDashboard = () => {
  return (
    <div className="flex">
      <Sidebar/>

      <div className="w-full overflow-hidden flex flex-col">
        <Header />
        <Outlet />
        <Chatbot />
      </div>
    </div>
  );
};

export default PatientDashboard;