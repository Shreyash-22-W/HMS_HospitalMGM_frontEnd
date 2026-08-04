import {
  Avatar,
  Button,
  Divider,
  Modal,
  NumberInput,
  Select,
  Table,
  TagsInput,
  TextInput,
} from "@mantine/core";

import { DateInput } from "@mantine/dates";
import { IconEdit } from "@tabler/icons-react";
import { useState } from "react";
import { useDisclosure } from "@mantine/hooks";
import { useSelector } from "react-redux";
import {
  doctorDepartments,
  doctorSpecializations,
} from "../../../Data/DropdownData";

import { useEffect } from "react";
// import { getPatient } from "../../../Service/PatientProfileService";
import{getPatient, updatePatient} from "../../../Service/PatientProfileService";
import { errorNotification, successNotification } from "../../../Utility/NotificationUtil";
import { getDoctor, updateDoctor } from "../../../Service/DoctorProfileService";
import { useForm } from "@mantine/form";
import { formatDate } from "../../../Utility/DateUtility";

const doctor: any = {
  name: "Dr. John Doe",
  email: "dr.john.doe@example.com",
  dob: "1985-07-20",
  phone: "+91 9123456789",
  address: "456, Oak Avenue, New Delhi, India",
  licenseNo: "DL12345XYZ",
  specialization: "Cardiology",
  department: "Cardiology",
  totalExp: 10, // years of experience
  profilePicture: "https://randomuser.me/api/portraits/men/75.jpg",
};



// Open Profile in Preview.js

const Profile = () => {
  const user = useSelector((state: any) => state.user);

  const [opened, { open, close }] = useDisclosure(false);
  const [editMode, setEdit] = useState(false);

  const [profile, setProfile] = useState<any>({});

  useEffect(() => {
  getDoctor(user.profileId)
    .then((data) => {
      setProfile({
        ...data,
        dob: data.dob ? new Date(data.dob) : undefined,   
      });
    })
    .catch((error) => {
      console.log(error);
    });
}, []);

  const form = useForm({
    initialValues: {
      dob: '',
      phone: '',
      address: '',
      licenseNo: '',
      specialization: '',
      department: '',
      totalExp: '',
    },

    validate: {
      dob: (value: any) =>
        !value ? "Date of Birth is required" : undefined,

      phone: (value: any) =>
        !value ? "Phone number is required" : undefined,

      address: (value: any) =>
        !value ? "Address is required" : undefined,

      licenseNo: (value: any) =>
        !value ? "licenseNo number is required" : undefined,
    },
  });
const handleEdit = () => {
  form.setValues({
    ...profile,
    dob: profile.dob ? new Date(profile.dob) : undefined,
  });

  setEdit(true);
};


  const handleSubmit = (e: any) => {
    let values = form.getValues();

    form.validate();

    if (!form.isValid()) return;

    console.log(values);

    updateDoctor({
      ...profile,
      ...values

      //  allergies: values.allergies
      //   ? JSON.stringify(values.allergies)
      //   : null,
      // chronicDisease: values.chronicDisease
      //   ? JSON.stringify(values.chronicDisease)
      //   : null,   
    
    })
      .then((data) => {
        successNotification("Profile updated successfully");
        setProfile({...profile,...values});
        setEdit(false);
      })
      .catch((error) => {
        console.log(error);
        errorNotification(error.response.data.errorMessage);
      });
  };
 
  return (
    <div className="p-10">
      <div className="flex justify-between items-center">
        <div className="flex gap-5 items-center">
          <div className="flex flex-col items-center gap-3">
            <Avatar
              variant="filled"
              src="/alex.png"
              size={150}
              alt="it's me"
            />

            {editMode && (
              <Button size="sm" onClick={open} variant="filled">
                Upload
              </Button>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <div className="text-3xl font-medium text-neutral-900">
              {user.name}
            </div>

            <div className="text-xl text-neutral-700">
              {user.email}
            </div>
          </div>
        </div>

        {!editMode ? (
          <Button
            size="lg"
            onClick={handleEdit}
            variant="filled"
            leftSection={<IconEdit />}
          >
            Edit
          </Button>
        ) : (
          <Button
            size="lg"
            onClick={handleSubmit}
            variant="filled"
          >
            Submit
          </Button>
        )}
      </div>

      <Divider my="xl" />

      <div>
        <div className="text-2xl font-medium mb-5 text-neutral-900">
          Personal Information
        </div>

        <Table
          striped
          stripedColor="primary.1"
          verticalSpacing="md"
          withRowBorders={false}
        >
          <Table.Tbody className="[&>tr]:!mb-3">
            <Table.Tr>
              <Table.Td className="font-semibold text-xl">
                Date of Birth
              </Table.Td>

              {editMode ? (
                <Table.Td className="text-xl">
                  <DateInput {...form.getInputProps("dob")} placeholder="Date of birth" />
                </Table.Td>
              ) : (
       <Table.Td className="text-xl">
  {formatDate(profile.dob) ?? '-'}
</Table.Td>
              )}
            </Table.Tr>

            <Table.Tr>
              <Table.Td className="font-semibold text-xl">
                Phone
              </Table.Td>

              {editMode ? (
                <Table.Td className="text-xl">
                  <NumberInput
                     {...form.getInputProps("phone")}
                    maxLength={10}
                    clampBehavior="strict"
                    placeholder="Phone number"
                    hideControls
                  />
                </Table.Td>
              ) : (
                <Table.Td className="text-xl">
                  {profile.phone}
                </Table.Td>
              )}
            </Table.Tr>

              {/* Address */}
  <Table.Tr>
    <Table.Td className="font-semibold text-xl">
      Address
    </Table.Td>

    {editMode ? (
      <Table.Td>
        <TextInput
          {...form.getInputProps("address")}
          defaultValue={doctor.address}
          placeholder="Address"
        />
      </Table.Td>
    ) : (
      <Table.Td className="text-xl">
        {profile.address?? '-'}
      </Table.Td>
    )}
  </Table.Tr>

    {/* License Number */}
  <Table.Tr>
    <Table.Td className="font-semibold text-xl">
      License Number
    </Table.Td>

    {editMode ? (
      <Table.Td>
        <TextInput
           {...form.getInputProps("licenseNo")}
          defaultValue={profile.licenseNo}
          placeholder="LicenseNo"
        />
      </Table.Td>
    ) : (
      <Table.Td className="text-xl">
        {profile.licenseNo?? '-'}
      </Table.Td>
    )}
  </Table.Tr>

   {/* Specialization */}
  <Table.Tr>
    <Table.Td className="font-semibold text-xl">
      Specialization
    </Table.Td>

    {editMode ? (
      <Table.Td>
        <Select
          {...form.getInputProps("specialization")}
          defaultValue={doctor.specialization}
          data={doctorSpecializations}
          placeholder="Specialization"
        />
      </Table.Td>
    ) : (
      <Table.Td className="text-xl">
        {profile.specialization?? '-'}
      </Table.Td>
    )}
  </Table.Tr>

            <Table.Tr>
              <Table.Td className="font-semibold text-xl">
                Department
              </Table.Td>

              {editMode ? (
                <Table.Td className="text-xl">
                  <Select
                    {...form.getInputProps("department")}
                    placeholder="Department"
                    data={doctorDepartments}
                  />
                </Table.Td>
              ) : (
                <Table.Td className="text-xl">
                  {profile.department?? '-'}
                </Table.Td>
              )}
            </Table.Tr>

            <Table.Tr>
              <Table.Td className="font-semibold text-xl">
                Total Experience
              </Table.Td>
{editMode ? (
  <Table.Td className="text-xl">
    <NumberInput
      {...form.getInputProps("totalExp")}
      maxLength={2}
      max={50}
      clampBehavior="strict"
      placeholder="Total experience"
      hideControls
    />
  </Table.Td>
) : (
  <Table.Td className="text-xl">
    {profile.totalExp ? `${profile.totalExp} years` : ""}
  </Table.Td>
)}
            </Table.Tr>
          </Table.Tbody>
        </Table>
      </div>

      <Modal
        centered
        opened={opened}
        onClose={close}
        title={
          <span className="text-xl font-medium">
            Upload Profile Picture
          </span>
        }
      >
      </Modal>
    </div>
  );
};

export default Profile;