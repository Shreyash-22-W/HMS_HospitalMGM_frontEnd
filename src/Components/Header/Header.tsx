import React, { useEffect } from "react";
import { Link } from "react-router-dom";

import { ActionIcon, Button } from "@mantine/core";
import {
  IconBellRinging,
  IconLayoutSidebarLeftCollapse,
} from "@tabler/icons-react";
import ProfileMenu from "./Profilemenu";
import { useDispatch, useSelector } from "react-redux";
import { removeJwt } from "../../Slices/JwtSlice";

const Header = () => {


const dispatch=useDispatch();
const jwt = useSelector((state: any) => state.jwt);
const handleLogout = () => {
  console.log("Logout");
  dispatch(removeJwt());

};

  return (
    <div className="bg-light shadow-lg w-full h-16 flex justify-between items-center px-5">
      {/* Left */}
      <ActionIcon variant="transparent" size="xl" aria-label="Toggle Sidebar">
        <IconLayoutSidebarLeftCollapse
          style={{ width: "90%", height: "90%" }}
          stroke={1.5}
        />
      </ActionIcon>

      <div className="flex gap-5 items-center">
        {jwt ? (
          <Button color="red" onClick={handleLogout}>
            Logout
          </Button>
        ) : (
          <Link to="/login">
            <Button>Login</Button>
          </Link>
        )}

       {jwt && (
  <>
    <ActionIcon variant="transparent" size="md" aria-label="Notifications">
      <IconBellRinging
        style={{ width: "90%", height: "90%" }}
        stroke={1.5}
      />
    </ActionIcon>

    <ProfileMenu />
  </>
)}
      </div>
    </div>
  );
};

export default Header;