import { Breadcrumbs, Text, Card, Group, Title, Badge, Tabs, Divider } from "@mantine/core";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { IconStethoscope, IconVaccine, IconClipboardHeart } from "@tabler/icons-react";
import ApReport from "./ApReport";
import Prescriptions from "./Presciptions";
import { getAppointmentDetails } from "../../../Service/AppointmentService";

const AppointmentDetails = () => {
    const { id } = useParams<{ id: string }>();
    const [appointment, setAppointment] = useState<any>({});

    useEffect(() => {
        if (!id) return;
        getAppointmentDetails(id).then((res) => {
            console.log("Appointment Details:", res);
            setAppointment(res);
        }).catch((err) => {
            console.error("Error fetching appointment details:", err);
        });
    }, [id])

    return (
        <div className="pt-4">

            <Breadcrumbs mb="md">
                <Link className="text-primary-400 hover:underline" to="/doctor/dashboard">Dashboard</Link>
                <Link className="text-primary-400 hover:underline" to="/doctor/appointments">Appointments</Link>
                <Text className="text-primary-400">Details</Text>
            </Breadcrumbs>

            <Card shadow="sm" padding="lg" radius="md" withBorder>
                <Group justify="space-between" mb="sm">
                    <Title order={3}>{appointment.patientName}</Title>
                    <Badge color={appointment.status === 'CANCELLED' ? 'red' : 'green'} variant="light">
                        {appointment.status}
                    </Badge>
                </Group>

                <div className="grid grid-cols-2 gap-5">
                    <Text><strong>Email:</strong> {appointment.patientEmail}</Text>
                    <Text><strong>Phone:</strong> {appointment.patientPhone}</Text>
                </div>

                <div className="grid grid-cols-2 gap-5 mt-2">
                    <Text><strong>Reason:</strong> {appointment.reason}</Text>
                    <Text>
                        <strong>Appointment Time:</strong>{" "}
                        {appointment.appointmentTime && new Date(appointment.appointmentTime).toLocaleString()}
                    </Text>
                </div>

                {appointment.notes && (
                    <Text mt="sm" size="sm" c="dimmed">
                        <strong>Notes:</strong> {appointment.notes}
                    </Text>
                )}
            </Card>

            <Tabs variant="pills" my="md" defaultValue="medical">
                <Tabs.List>
                    <Tabs.Tab value="medical" leftSection={<IconStethoscope size={12} />}>
                        Medical History
                    </Tabs.Tab>
                    <Tabs.Tab value="prescriptions" leftSection={<IconVaccine size={20} />}>
                        Prescriptions
                    </Tabs.Tab>
                    <Tabs.Tab value="reports" leftSection={<IconClipboardHeart size={20} />}>
                        Reports
                    </Tabs.Tab>
                </Tabs.List>
                <Divider my="md" />

                <Tabs.Panel value="medical">
                    Medical
                </Tabs.Panel>

                <Tabs.Panel value="prescriptions">
                    <Prescriptions appointment={appointment} />
                </Tabs.Panel>

                <Tabs.Panel value="reports">
                    {id && <ApReport appointment={appointment} />}
                </Tabs.Panel>
            </Tabs>
        </div>
    )
}

export default AppointmentDetails