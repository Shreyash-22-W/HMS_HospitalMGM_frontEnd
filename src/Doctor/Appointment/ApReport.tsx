import {
  ActionIcon,
  Button,
  Fieldset,
  MultiSelect,
  NumberInput,
  Select,
  TextInput,
  Textarea,
} from "@mantine/core";

import { useForm } from "@mantine/form";
import { IconTrash } from "@tabler/icons-react";

import {
  symptoms,
  tests,
  dosageFrequencies,
} from "../../Data/DropdownData";
import { errorNotification, successNotification } from "../../Utility/NotificationUtil";
import { createAppointmentReport } from "../../Service/AppointmentService";
import { useState } from "react";

interface Medicine {
  name: string;
  dosage: string;
  frequency: string;
  duration: number;
  route: string;
  type: string;
  instructions: string;
}

const ApReport = ({ appointment }: any) => {

  const [loading, setLoading] = useState(false);

  const form = useForm({
    initialValues: {
      symptoms: [] as string[],
      tests: [] as string[],
      diagnosis: "",
      referral: "",
      notes: "",
      prescription: {
        notes: "",
        medicines: [] as Medicine[],
      },
    },

    validate: {
      symptoms: (value: string[]) =>
        value.length > 0 ? null : "Please select at least one symptom",

      diagnosis: (value: string) =>
        value?.trim() ? null : "Diagnosis is required",

      notes: (value: string) =>
        value?.trim() ? null : "Notes are required",

      prescription: {
        medicines: {
          name: (value: string) =>
            value?.trim() ? null : "Medicine name is required",

          dosage: (value: string) =>
            value?.trim() ? null : "Dosage is required",

          frequency: (value: string) =>
            value ? null : "Frequency is required",

          duration: (value: number) =>
            value > 0 ? null : "Duration must be greater than 0",

          route: (value: string) =>
            value ? null : "Route is required",

          type: (value: string) =>
            value ? null : "Type is required",

          instructions: (value: string) =>
            value?.trim() ? null : "Instructions are required",
        },
      },
    },
  });

  const insertMedicine = () => {
    form.insertListItem("prescription.medicines", {
      name: "",
      dosage: "",
      frequency: "",
      duration: 0,
      route: "",
      type: "",
      instructions: "",
    });
  };

  const removeMedicine = (index: number) => {
    form.removeListItem("prescription.medicines", index);
  };

  const handleSubmit = (values: typeof form.values) => {
    console.log("Form Submitted with values:", values);

    let data = {
      ...values,
      doctorId: appointment.doctorId,
      patientId: appointment.patientId,
      appointmentId: appointment.id,
      prescription: {
        ...values.prescription,
        doctorId: appointment.doctorId,
        patientId: appointment.patientId,
        appointmentId: appointment.id,
      },
    };

    setLoading(true);
    createAppointmentReport(data)
      .then((res) => {
        successNotification("Report created successfully");
        form.reset();
      })
      .catch((err) => {
        errorNotification(
          err?.response?.data?.errorMessage || "Failed to create report"
        );
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <div className="space-y-5">

        {/* Appointment Report */}
        <Fieldset
          className="grid gap-4 grid-cols-2"
          legend={
            <span className="text-lg font-medium text-primary-500">
              Appointment Report
            </span>
          }
          radius="md"
        >
          <MultiSelect
            className="col-span-2"
            label="Symptoms"
            data={symptoms}
            searchable
            withAsterisk
            placeholder="Select symptoms"
            {...form.getInputProps("symptoms")}
          />

          <MultiSelect
            className="col-span-2"
            label="Tests"
            data={tests}
            searchable
            placeholder="Select tests"
            {...form.getInputProps("tests")}
          />

          <TextInput
            label="Diagnosis"
            withAsterisk
            placeholder="Enter diagnosis"
            {...form.getInputProps("diagnosis")}
          />

          <TextInput
            label="Referral"
            placeholder="Enter referral"
            {...form.getInputProps("referral")}
          />

          <Textarea
            className="col-span-2"
            label="Notes"
            autosize
            minRows={3}
            withAsterisk
            placeholder="Enter notes"
            {...form.getInputProps("notes")}
          />
        </Fieldset>

        {/* Prescription */}
        <Fieldset
          className="grid gap-5"
          legend={
            <span className="text-lg font-medium text-primary-500">
              Prescription
            </span>
          }
          radius="md"
        >
          {form.values.prescription.medicines.map(
            (medicine: Medicine, index: number) => (
              <div
                key={index}
                className="border rounded-md p-4 grid gap-4 grid-cols-2"
              >
                <div className="flex col-span-2 items-center gap-2">
                  <h1 className="text-lg font-medium">
                    Medicine {index + 1}
                  </h1>

                  <ActionIcon
                    variant="filled"
                    color="red"
                    size="xs"
                    radius="sm"
                    onClick={() => removeMedicine(index)}
                  >
                    <IconTrash size={12} />
                  </ActionIcon>
                </div>

                <TextInput
                  label="Medicine"
                  withAsterisk
                  placeholder="Enter medicine name"
                  {...form.getInputProps(
                    `prescription.medicines.${index}.name`
                  )}
                />

                <TextInput
                  label="Dosage"
                  withAsterisk
                  placeholder="Enter dosage"
                  {...form.getInputProps(
                    `prescription.medicines.${index}.dosage`
                  )}
                />

                <Select
                  label="Frequency"
                  withAsterisk
                  placeholder="Enter frequency"
                  data={dosageFrequencies}
                  {...form.getInputProps(
                    `prescription.medicines.${index}.frequency`
                  )}
                />

                <NumberInput
                  label="Duration (days)"
                  withAsterisk
                  min={1}
                  placeholder="0"
                  {...form.getInputProps(
                    `prescription.medicines.${index}.duration`
                  )}
                />

                <Select
                  label="Route"
                  withAsterisk
                  placeholder="Select route"
                  data={[
                    "Oral",
                    "Intravenous",
                    "Topical",
                    "Inhalation",
                  ]}
                  {...form.getInputProps(
                    `prescription.medicines.${index}.route`
                  )}
                />

                <Select
                  label="Type"
                  withAsterisk
                  placeholder="Select type"
                  data={[
                    "Tablet",
                    "Capsule",
                    "Syrup",
                    "Injection",
                    "Ointment",
                  ]}
                  {...form.getInputProps(
                    `prescription.medicines.${index}.type`
                  )}
                />

                <TextInput
                  className="col-span-2"
                  label="Instructions"
                  withAsterisk
                  placeholder="Enter instructions"
                  {...form.getInputProps(
                    `prescription.medicines.${index}.instructions`
                  )}
                />
              </div>
            )
          )}

          <div className="flex justify-center">
            <Button
              mt="md"
              variant="outline"
              color="teal"
              radius="sm"
              onClick={insertMedicine}
            >
              Add Medicine
            </Button>
          </div>
        </Fieldset>

        <div className="flex items-center gap-4 justify-center">
          <Button
            loading={loading}
            type="submit"
            variant="filled"
            color="teal"
            radius="sm"
          >
            Submit Report
          </Button>

          <Button
            variant="filled"
            color="red"
            radius="sm"
          >
            Cancel
          </Button>
        </div>
      </div>
    </form>
  );
};

export default ApReport;