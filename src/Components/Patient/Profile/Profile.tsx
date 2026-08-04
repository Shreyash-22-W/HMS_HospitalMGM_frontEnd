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
import { useSelector } from "react-redux";
import { bloodGroups } from "../../../Data/DropdownData";
import { useDisclosure } from "@mantine/hooks";
import { formatDate } from "../../../Utility/DateUtility";
import { useEffect } from "react";
import { getPatient, updatePatient } from "../../../Service/PatientProfileService";
import { useForm } from "@mantine/form";
import { errorNotification, successNotification } from "../../../Utility/NotificationUtil";

import { arrayToCSV } from "../../../Utility/OtherUtility";
import {  bloodGroupLabels } from "../../../Data/DropdownData";

const patient: any = {
  name: "John Doe",
  email: "john.doe@example.com",
  dob: "1990-05-15",
  phone: "+91 9876543210",
  address: "123, Main Street, Mumbai, India",
  aadharNo: "1234-5678-9012",
  bloodGroup: "O+",
  allergies: "Peanuts",
  chronicDisease: "Diabetes",
  profilePicture: "https://randomuser.me/api/portraits/men/75.jpg",
};

// Open Profile in Preview.js

const Profile = () => {
  const user = useSelector((state: any) => state.user);

  const [opened, { open, close }] = useDisclosure(false);
  const [editMode, setEdit] = useState(false);
  const [profile, setProfile] = useState<any>({});

  useEffect(() => {
    getPatient(user.profileId)
      .then((data) => {
        setProfile({
          ...data,
          allergies: data.allergies
            ? JSON.parse(data.allergies)
            : null,

          chronicDisease: data.chronicDisease
            ? JSON.parse(data.chronicDisease)
            : null,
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
      aadharNo: '',
      bloodGroup: '',
      allergies: [],
      chronicDisease: [],
    },

    validate: {
      dob: (value: any) =>
        !value ? "Date of Birth is required" : undefined,

      phone: (value: any) =>
        !value ? "Phone number is required" : undefined,

      address: (value: any) =>
        !value ? "Address is required" : undefined,

      aadharNo: (value: any) =>
        !value ? "Aadhar number is required" : undefined,
    },
  });

  const handleSubmit = (e: any) => {
    let values = form.getValues();

    form.validate();

    if (!form.isValid()) return;

    console.log(values);

    updatePatient({
      ...profile,
      ...values,

        bloodGroup: values.bloodGroup || null,
        
      allergies: values.allergies
        ? JSON.stringify(values.allergies)
        : null,
      chronicDisease: values.chronicDisease
        ? JSON.stringify(values.chronicDisease)
        : null,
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
    <form onSubmit={form.onSubmit(handleSubmit)} className="p-10">
      <div className="flex justify-between items-center">
        <div className="flex gap-5 items-center">
          <div className="flex flex-col items-center gap-3">
            <Avatar
              variant="filled"
              src="/Alex.png"
              size={150}
              alt="it's me"
            />

            {editMode && (
              <Button
                size="sm"
                onClick={open}
                variant="filled"
              >
                Upload
              </Button>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <div className="text-3xl font-medium text-neutral-900">
              {user?.name}
            </div>

            <div className="text-xl text-neutral-700">
              {user?.email}
            </div>
          </div>
        </div>

        {!editMode ? (
          <Button
            size="lg"
            onClick={() => setEdit(true)}
            variant="filled"
            leftSection={<IconEdit />}
          >
            Edit
          </Button>
        ) : (
          <Button
            size="lg"
            type="submit"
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
                <Table.Td>
                  <DateInput {...form.getInputProps("dob")} placeholder="Date of birth" />
                </Table.Td>
              ) : (
                <Table.Td className="text-xl font-medium">
                  {formatDate(profile.dob) ?? '-'}
                </Table.Td>
              )}
            </Table.Tr>

            <Table.Tr>
              <Table.Td className="font-semibold text-xl">
                Phone
              </Table.Td>

              {editMode ? (
                <Table.Td>
                  <NumberInput {...form.getInputProps("phone")}
                    maxLength={10}
                    clampBehavior="strict"
                  />
                </Table.Td>
              ) : (
                <Table.Td>{profile.phone ?? '-'}</Table.Td>
              )}
            </Table.Tr>
 
            <Table.Tr>
              <Table.Td className="font-semibold text-xl">
                Address
              </Table.Td>

              {editMode ? (
                <Table.Td>
                  <TextInput {...form.getInputProps("address")}
                    placeholder="Address" />
                </Table.Td>
              ) : (
                <Table.Td>{profile.address ?? '-'}</Table.Td>
              )}
            </Table.Tr>

            <Table.Tr>
              <Table.Td className="font-semibold text-xl">
                Aadhar No
              </Table.Td>

              {editMode ? (
                <Table.Td>
                  <NumberInput {...form.getInputProps("aadharNo")}
                    maxLength={12}
                    clampBehavior="strict"
                    placeholder="Aadhar number"
                    hideControls
                  />
                </Table.Td>
              ) : (
                <Table.Td>{profile.aadharNo ?? '-'}</Table.Td>
              )}
            </Table.Tr>

            <Table.Tr>
              <Table.Td className="font-semibold text-xl">
                Blood Group
              </Table.Td>

              {editMode ? (
                <Table.Td>
                  <Select {...form.getInputProps("bloodGroup")}
                    placeholder="Blood group"
                    data={bloodGroups}
                  />
                </Table.Td>
              ) : (
       <Table.Td>
      {profile?.bloodGroup
    ? bloodGroupLabels[profile.bloodGroup]
    : "-"}
       </Table.Td>       )}
       
            </Table.Tr>

            <Table.Tr>
              <Table.Td className="font-semibold text-xl">
                Allergies
              </Table.Td>

              {editMode ? (
                <Table.Td>
                  <TagsInput {...form.getInputProps("allergies")}
                    placeholder="Allergies separated by comma"
                  />
                </Table.Td>
              ) : (
                <Table.Td>{arrayToCSV(profile.allergies) ?? '-'}</Table.Td>  
              )}
            </Table.Tr>

            <Table.Tr>
              <Table.Td className="font-semibold text-xl">
                Chronic Disease
              </Table.Td>

              {editMode ? (
                <Table.Td>
                  <TagsInput {...form.getInputProps("chronicDisease")}
                    placeholder="Chronic Disease separated by comma"
                  />
                </Table.Td>
              ) : (
                <Table.Td>{arrayToCSV(profile.chronicDisease) ?? '-'}</Table.Td>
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
        {/* Modal content was not visible in the screenshots */}
      </Modal>
    </form>
  );
};

export default Profile;






















































































// import {
//   Avatar,
//   Button,
//  Divider,
//   Modal,
//   NumberInput,
//   Select,
//   Table,
//   TagsInput,
//   TextInput,
// } from "@mantine/core";

// import { DateInput } from "@mantine/dates";
// import { IconEdit } from "@tabler/icons-react";
// import { useState } from "react";
// import { useSelector } from "react-redux";
// import { bloodGroups } from "../../Data/DropdownData";
// import { useDisclosure } from "@mantine/hooks";
// import { formatDate } from "../../Utility/DateUtility";
// import { useEffect} from "react";
// import { getPatient, updatePatient} from "../../Service/PatientProfileService";
// import { useForm } from "@mantine/form";
// import { errorNotification, successNotification } from "../../Utility/NotificationUtil";
// import { arrayToCSV } from "../../Utility/OtherUtility";



// const patient: any = {
//   name: "John Doe",
//   email: "john.doe@example.com",
//   dob: "1990-05-15",
//   phone: "+91 9876543210",
//   address: "123, Main Street, Mumbai, India",
//   aadharNo: "1234-5678-9012",
//   bloodGroup: "O+",
//   allergies: "Peanuts",
//   chronicDisease: "Diabetes",
//   profilePicture: "https://randomuser.me/api/portraits/men/75.jpg",
// };

// // Open Profile in Preview.js

// const Profile = () => {
//   const user = useSelector((state: any) => state.user);

//   const [opened, { open, close }] = useDisclosure(false);
//   const [editMode, setEdit] = useState(false);
//   const[profile,setProfile] =useState<any>({})


// useEffect(() => {
//   getPatient(user.profileId)
//     .then((data) => {
//       setProfile({
//         ...data,
//         allergies: data.allergies
//           ? arrayToCSV(JSON.parse(data.allergies))
//           : null,

//         chronicDisease: data.chronicDisease
//           ? JSON.parse(data.chronicDisease)
//           : null,
//       });
//     })
//     .catch((error) => {
//       console.log(error);
//     });
// }, []);

// const form = useForm ({
//   initialValues: {
//     dob: '',
//     phone: '',
//     address: '',
//     aadharNo:'',
//     bloodGroup: '',
//     allergies: [],
//     chronicDisease:[],

//   },

// validate: {
//   dob: (value:any) =>
//     !value ? "Date of Birth is required" : undefined,

//   phone: (value:any) =>
//     !value ? "Phone number is required" : undefined,

//   address: (value:any) =>
//     !value ? "Address is required" : undefined,

//   aadharNo: (value:any) =>
//     !value ? "Aadhar number is required" : undefined,
// },
// });

// const handleSubmit = (e: any) => {
//   let values = form.getValues();

//   form.validate();

//   if (!form.isValid()) return;

//   console.log(values);

//   updatePatient({
//     ...profile,
//     ...values,
//     allergies: values.allergies
//       ? JSON.stringify(values.allergies)
//       : null,
//     chronicDisease: values.chronicDisease
//       ? JSON.stringify(values.chronicDisease)
//       : null,
//   })
//     .then((data) => {
//       successNotification("Profile updated successfully");
//       setProfile(data);
//       setEdit(false);
//     })
//     .catch((error) => {
//       console.log(error);
//       errorNotification(error.response.data.errorMessage);
//     });
// };


//   return (
//     <form onSubmit={form.onSubmit(handleSubmit)} className="p-10">
//       <div className="flex justify-between items-center">
//         <div className="flex gap-5 items-center">
//           <div className="flex flex-col items-center gap-3">
//             <Avatar
//               variant="filled"
//               src="/Alex.png"
//               size={150}
//               alt="it's me"
//             />

//             {editMode && (
//               <Button
//                 size="sm"
//                 onClick={open}
//                 variant="filled"
//               >
//                 Upload
//               </Button>
//             )}
//           </div>

//           <div className="flex flex-col gap-3">
//             <div className="text-3xl font-medium text-neutral-900">
//               {user?.name}
//             </div>

//             <div className="text-xl text-neutral-700">
//               {user?.email}
//             </div>
//           </div>
//         </div>

//         {!editMode ? (
//           <Button
//             size="lg"
//             onClick={() => setEdit(true)}
//             variant="filled"
//             leftSection={<IconEdit />}
//           >
//             Edit
//           </Button>
          
//         ) : (
//           <Button
//             size="lg"
//             type="submit"
//             variant="filled"
//           >
//             Submit
//           </Button>
//         )}
//       </div>

//       <Divider my="xl" />

//       <div>
//         <div className="text-2xl font-medium mb-5 text-neutral-900">
//           Personal Information
//         </div>

//         <Table
//           striped
//           stripedColor="primary.1"
//           verticalSpacing="md"
//           withRowBorders={false}
//         >
//           <Table.Tbody className="[&>tr]:!mb-3">

//             <Table.Tr>
//             <Table.Td className="font-semibold text-xl">
//             Date of Birth
//              </Table.Td>

//              {editMode ? (
//              <Table.Td>
//               <DateInput {...form.getInputProps("dob")}  placeholder="Date of birth" />
//               </Table.Td>
//               ) : (
//               <Table.Td className="text-xl font-medium">
//               {formatDate(profile.dob)??'-'}
//               </Table.Td>
//                )}
//               </Table.Tr>

//             <Table.Tr>
//               <Table.Td className="font-semibold text-xl">
//                 Phone
//               </Table.Td>

//               {editMode ? ( 
//                 <Table.Td>
//                   <NumberInput {...form.getInputProps("phone")}
//                     maxLength={10}
//                     clampBehavior="strict"
//                   />
//                 </Table.Td>
//               ) : (
//                 <Table.Td>{profile.phone??'-'}</Table.Td>
//               )}
//             </Table.Tr>

//             <Table.Tr>
//               <Table.Td className="font-semibold text-xl">
//                 Address
//               </Table.Td>

//               {editMode ? (
//                 <Table.Td>
//                   <TextInput {...form.getInputProps("address")}
//                   placeholder="Address" />
//                 </Table.Td>
//               ) : (
//                 <Table.Td>{profile.address??'-'}</Table.Td>
//               )}
//             </Table.Tr>

//             <Table.Tr>
//               <Table.Td className="font-semibold text-xl">
//                 Aadhar No
//               </Table.Td>

//               {editMode ? (
//                 <Table.Td>
//                   <NumberInput  {...form.getInputProps("aadharNo")}
//                     maxLength={12}
//                     clampBehavior="strict"
//                     placeholder="Aadhar number"
//                     hideControls
//                   />
//                 </Table.Td>
//               ) : (
//                 <Table.Td>{profile.aadharNo??'-'}</Table.Td>
//               )}
//             </Table.Tr>

//             <Table.Tr>
//               <Table.Td className="font-semibold text-xl">
//                 Blood Group
//               </Table.Td>

//               {editMode ? (
//                 <Table.Td>
//                   <Select {...form.getInputProps("bloodGroup")}
//                     placeholder="Blood group"
//                     data={bloodGroups}
//                   />
//                 </Table.Td>
//               ) : (
//                 <Table.Td>{profile.bloodGroup??'-'}</Table.Td>
//               )}
//             </Table.Tr>

//             <Table.Tr>
//               <Table.Td className="font-semibold text-xl">
//                 Allergies
//               </Table.Td>

//               {editMode ? (
//                 <Table.Td>
//                   <TagsInput {...form.getInputProps("allergies")}
//                     placeholder="Allergies separated by comma"
//                   />
//                 </Table.Td>
//               ) : (
//                 <Table.Td>(profile.allergies)??'-'</Table.Td>
//               )}
//             </Table.Tr>

//             <Table.Tr>
//               <Table.Td className="font-semibold text-xl">
//                 Chronic Disease
//               </Table.Td>

//               {editMode ? (
//                 <Table.Td>
//                   <TagsInput {...form.getInputProps("chronicDisease")}
//                     placeholder="Chronic Disease separated by comma"
//                   />
//                 </Table.Td>
//               ) : (
//                 <Table.Td>{profile .chronicDisease??'-'}</Table.Td>
//               )}
//             </Table.Tr>

//           </Table.Tbody>
//         </Table>
//       </div>

//       <Modal
//         centered
//         opened={opened}
//         onClose={close}
//         title={
//           <span className="text-xl font-medium">
//             Upload Profile Picture
//           </span>
//         }
//       >
//         {/* Modal content was not visible in the screenshots */}
//       </Modal>
//     </form>
//   );
// };

// export default Profile;