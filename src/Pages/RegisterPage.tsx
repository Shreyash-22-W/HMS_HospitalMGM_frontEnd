import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, PasswordInput, TextInput, SegmentedControl } from "@mantine/core";
import { IconHeartbeat } from "@tabler/icons-react";
import { useForm } from "@mantine/form";
import { registerUser } from "../Service/UserService";
import { errorNotification, successNotification } from "../Utility/NotificationUtil";
// import { registerUser } from "../../Service/UserService";
// import {
//   errorNotification,
//   successNotification,
// } from "../../Utility/NotificationUtil";

const RegisterPage = () => {
  const navigate = useNavigate();

  const form = useForm({
    initialValues: {
      name: "",
      role: "PATIENT",
      email: "",
      password: "",
      confirmPassword: "",
    },

    validate: {
      name: (value: string) =>
        !value ? "Name is required" : null,

      email: (value: string) =>
        /^\S+@\S+$/.test(value) ? null : "Invalid email",

      password: (value: string) =>
        !value
          ? "Password is required"
          : !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,15}$/.test(
              value
            )
          ? "Password must be 8-15 characters long and include uppercase, lowercase, number, and special character"
          : null,

      confirmPassword: (
        value: string,
        values: {
          name: string;
          role: string;
          email: string;
          password: string;
          confirmPassword: string;
        }
      ) =>
        value === values.password
          ? null
          : "Passwords don't match",
    },
  });

  const handleSubmit = (values: typeof form.values) => {
    registerUser(values)
      .then((data) => {
        console.log(data);
        successNotification("Registered Successfully");
        navigate("/login");
      })
      .catch((error) => {
        errorNotification(error.response.data.errorMessage);
      });
  };

  return (
    <div
      style={{
        backgroundImage: 'url("/bg..jpeg")',
      }}
      className="h-screen w-screen !bg-cover !bg-center !bg-no-repeat flex flex-col items-center justify-center"
    >
      <div className="py-3 text-pink-500 flex gap-1 items-center justify-center">
        <IconHeartbeat size={45} stroke={2.5} />
        <span className="font-heading font-semibold text-4xl">
          Pulse
        </span>
      </div>

      <div className="w-[450px] backdrop-blur-md p-10 py-8 rounded-lg">
        <form
          onSubmit={form.onSubmit(handleSubmit)}
          className="flex flex-col gap-5
            [&_input]:placeholder-neutral-100
            [&_.mantine-Input-input]:!border-white
            focus-within:[&_.mantine-Input-input]:!border-pink-400
            [&_.mantine-Input-input]:!border
            [&_input]:!pl-2
            [&_svg]:text-white
            [&_input]:!text-white"
        >
          <div className="self-center font-bold font-heading text-white text-2xl">
            Register
          </div>

          <SegmentedControl
            {...form.getInputProps("role")}
            fullWidth
            size="md"
            radius="md"
            color="pink"
            bg="none"
            className="[&_*]:!text-white border border-white"
            data={[
              { label: "Patient", value: "PATIENT" },
              { label: "Doctor", value: "DOCTOR" },
              { label: "Admin", value: "ADMIN" },
            ]}
          />

          <TextInput
            {...form.getInputProps("name")}
            className="transition duration-300"
            variant="unstyled"
            size="md"
            radius="md"
            placeholder="Name"
          />

          <TextInput
            {...form.getInputProps("email")}
            className="transition duration-300"
            variant="unstyled"
            size="md"
            radius="md"
            placeholder="Email"
          />

          <PasswordInput
            {...form.getInputProps("password")}
            className="transition duration-300"
            variant="unstyled"
            size="md"
            radius="md"
            placeholder="Password"
          />

          <PasswordInput
            {...form.getInputProps("confirmPassword")}
            className="transition duration-300"
            variant="unstyled"
            size="md"
            radius="md"
            placeholder="Confirm Password"
          />

          <Button radius="md" size="md" type="submit" color="pink">
            Register
          </Button>

          <div className="text-neutral-100 text-sm self-center">
            Have an account?{" "}
            <Link
              to="/login"
              className="text-white hover:underline"
            >
              Login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;