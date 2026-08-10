import { Button, Modal, ScrollArea } from "@mantine/core";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  cancelAppointment,
  getTodaysAppointments,
} from "../../../Service/AppointmentService";

import {
  extractTimeIn12HourFormat,
  formatDate,
} from "../../../Utility/DateUtitlity";

import {
  errorNotification,
  successNotification,
} from "../../../Utility/NotificationUtil";

const Appointments = () => {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [cancelModalOpened, setCancelModalOpened] =
    useState<boolean>(false);

  const [selectedAppointment, setSelectedAppointment] =
    useState<any>(null);

  // ============================================
  // GET TODAY'S APPOINTMENTS
  // ============================================
  const loadAppointments = async () => {
    try {
      setLoading(true);

      const response = await getTodaysAppointments();

      console.log("Today's appointments:", response);

      setAppointments(response || []);
    } catch (error) {
      console.error(
        "Error loading today's appointments:",
        error
      );

      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // LOAD APPOINTMENTS WHEN COMPONENT LOADS
  // ============================================
  useEffect(() => {
    loadAppointments();
  }, []);

  // ============================================
  // OPEN CANCEL CONFIRMATION
  // ============================================
  const openCancelModal = (appointment: any) => {
    setSelectedAppointment(appointment);
    setCancelModalOpened(true);
  };

  // ============================================
  // CLOSE CANCEL MODAL
  // ============================================
  const closeCancelModal = () => {
    setCancelModalOpened(false);
    setSelectedAppointment(null);
  };

  // ============================================
  // CANCEL APPOINTMENT
  // ============================================
  const handleCancelAppointment = async () => {
    if (!selectedAppointment?.id) {
      console.error("Appointment ID not found");
      return;
    }

    try {
      await cancelAppointment(selectedAppointment.id);

      // Remove appointment from UI
      setAppointments((prevAppointments) =>
        prevAppointments.filter(
          (appointment) =>
            appointment.id !== selectedAppointment.id
        )
      );

      closeCancelModal();

      successNotification("Appointment cancelled successfully");
    } catch (error: any) {
      console.error(
        "Error cancelling appointment:",
        error
      );

      errorNotification(
        error.response?.data?.errorMessage ||
        "Failed to cancel appointment"
      );
    }
  };

  // ============================================
  // ADD APPOINTMENT
  // ============================================
  const handleAddAppointment = () => {
    navigate("/admin/appointments");
  };

  // ============================================
  // APPOINTMENT CARD
  // ============================================
  const appointmentCard = (app: any) => {
    return (
      <div
        key={app.id}
        className="
          p-3
          mb-3
          border
          rounded-xl
          border-l-4
          border-purple-500
          shadow-md
          bg-purple-100
        "
      >
        {/* TOP SECTION */}
        <div className="flex justify-between items-start gap-3">

          {/* PATIENT / DOCTOR */}
          <div>
            <div className="font-semibold text-base">
              {app.patientName || "Patient"}
            </div>

            <div className="text-sm text-gray-500">
              {app.doctorName || "Doctor"}
            </div>
          </div>

          {/* TIME / REASON */}
          <div className="text-right">

            <div className="text-sm text-gray-500">
              {app.appointmentTime
                ? extractTimeIn12HourFormat(
                    app.appointmentTime
                  )
                : ""}
            </div>

            <div className="text-sm text-gray-500">
              {app.reason || "Appointment"}
            </div>

          </div>
        </div>

        {/* BOTTOM SECTION */}
        <div className="flex justify-between items-center mt-2">

          {/* DATE */}
          <div className="text-xs text-gray-400">
            {app.appointmentTime
              ? formatDate(app.appointmentTime)
              : ""}
          </div>

          {/* CANCEL BUTTON */}
          <Button
            size="xs"
            color="red"
            variant="light"
            onClick={() => openCancelModal(app)}
          >
            Cancel
          </Button>

        </div>
      </div>
    );
  };

  // ============================================
  // UI
  // ============================================
  return (
    <>
      {/* ========================================
          TODAY'S APPOINTMENTS CARD
      ======================================== */}
      <div
        className="
          p-3
          border
          rounded-xl
          bg-purple-50
          shadow-xl
          flex
          flex-col
          gap-3
        "
      >

        {/* HEADER */}
        <div className="flex justify-between items-center">

          <div className="text-xl font-semibold">
            Today's Appointment
          </div>

          <Button
            size="sm"
            color="violet"
            onClick={handleAddAppointment}
          >
            + Add
          </Button>

        </div>

        {/* APPOINTMENT LIST */}
        <ScrollArea.Autosize
          mah={330}
          mx="auto"
          w="100%"
        >
          {loading ? (
            <div className="text-center text-gray-500 p-5">
              Loading appointments...
            </div>
          ) : appointments.length > 0 ? (
            appointments.map((app) =>
              appointmentCard(app)
            )
          ) : (
            <div className="text-center text-gray-500 p-5">
              No appointments today
            </div>
          )}
        </ScrollArea.Autosize>
      </div>

      {/* ========================================
          CANCEL CONFIRMATION MODAL
      ======================================== */}
      <Modal
        opened={cancelModalOpened}
        onClose={closeCancelModal}
        title="Cancel Appointment"
        centered
      >

        <div className="mb-4 text-gray-700">
          Are you sure you want to cancel this
          appointment?
        </div>

        {/* SELECTED APPOINTMENT */}
        {selectedAppointment && (
          <div className="p-3 mb-5 bg-gray-100 rounded-lg">

            <div className="font-semibold">
              {selectedAppointment.patientName ||
                "Patient"}
            </div>

            <div className="text-sm text-gray-500">
              Doctor:{" "}
              {selectedAppointment.doctorName ||
                "Doctor"}
            </div>

            <div className="text-sm text-gray-500">
              Reason:{" "}
              {selectedAppointment.reason ||
                "Appointment"}
            </div>

            <div className="text-sm text-gray-500">
              Date:{" "}
              {selectedAppointment.appointmentTime
                ? formatDate(
                    selectedAppointment.appointmentTime
                  )
                : ""}
            </div>

            <div className="text-sm text-gray-500">
              Time:{" "}
              {selectedAppointment.appointmentTime
                ? extractTimeIn12HourFormat(
                    selectedAppointment.appointmentTime
                  )
                : ""}
            </div>

          </div>
        )}

        {/* MODAL BUTTONS */}
        <div className="flex justify-end gap-3">

          <Button
            variant="default"
            onClick={closeCancelModal}
          >
            No
          </Button>

          <Button
            color="red"
            onClick={handleCancelAppointment}
          >
            Yes, Cancel
          </Button>

        </div>

      </Modal>
    </>
  );
};

export default Appointments;