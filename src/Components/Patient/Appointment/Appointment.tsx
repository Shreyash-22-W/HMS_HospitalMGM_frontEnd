import React, { useState, useEffect } from 'react';
import { FilterMatchMode, FilterOperator } from 'primereact/api';
import {
    DataTable,
    DataTableFilterMeta
} from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';

import {
    ActionIcon,
    Button,
    LoadingOverlay,
    Modal,
    Select,
    Text,
    Textarea,
    TextInput,
    SegmentedControl
} from '@mantine/core';

import {
    IconEdit,
    IconPlus,
    IconSearch,
    IconTrash
} from '@tabler/icons-react';

import { useDisclosure } from '@mantine/hooks';
import { getDoctorDropdown } from '../../../Service/DoctorProfileService';
import { DateTimePicker } from '@mantine/dates';
import { useForm } from '@mantine/form';
import { appointmentReasons } from '../../../Data/DropdownData';
import { useSelector } from 'react-redux';

import {
    cancelAppointment,
    getAppointmentsByPatient,
    scheduleAppointment
} from '../../../Service/AppointmentService';

import {
    errorNotification,
    successNotification
} from '../../../Utility/NotificationUtil';

import { formatDateWithTime } from '../../../Utility/DateUtility';import { modals } from '@mantine/modals';

import 'primereact/resources/themes/lara-light-blue/theme.css';
import { Toolbar } from 'primereact/toolbar';

interface Country {
    name: string;
    code: string;
}

interface Representative {
    name: string;
    image: string;
}

interface Customer {
    id: number;
    name: string;
    country: Country;
    company: string;
    date: string | Date;
    status: string;
    verified: boolean;
    activity: number;
    representative: Representative;
    balance: number;
}

const Appointment = () => {

    const [appointments, setAppointments] = useState<any[]>([]);
    const [doctors, setDoctors] = useState<any[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [opened, { open, close }] = useDisclosure(false);
    const user = useSelector((state: any) => state.user);
    const [tab, setTab] = useState<string>('Today');
    const [globalFilterValue, setGlobalFilterValue] = useState<string>('');

    const [filters, setFilters] = useState<DataTableFilterMeta>({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        doctorName: {
            operator: FilterOperator.AND,
            constraints: [{ value: null, matchMode: FilterMatchMode.STARTS_WITH }]
        },
        reason: {
            operator: FilterOperator.AND,
            constraints: [{ value: null, matchMode: FilterMatchMode.CONTAINS }]
        },
        notes: {
            operator: FilterOperator.AND,
            constraints: [{ value: null, matchMode: FilterMatchMode.CONTAINS }]
        },
        status: {
            operator: FilterOperator.OR,
            constraints: [{ value: null, matchMode: FilterMatchMode.EQUALS }]
        }
    });

    const getCustomers = (data: any[]) => {
        return [...(data || [])].map((d) => {
            d.appointmentTime = new Date(d.appointmentTime);
            return d;
        });
    };

    const fetchData = () => {
        getAppointmentsByPatient(user.profileId)
            .then((data: any[]) => {
                setAppointments(getCustomers(data));
            })
            .catch((error: any) => {
                console.error("Error fetching appointments:", error);
            });
    };

    useEffect(() => {
        fetchData();

        getDoctorDropdown()
            .then((data: any[]) => {
                console.log(data);

                setDoctors(
                    data.map((doctor: any) => ({
                        value: "" + doctor.id,
                        label: doctor.name,
                    }))
                );
            })
            .catch((error: any) => {
                console.error("Error fetching doctors:", error);
            });

    }, []);

    const onGlobalFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        let _filters: any = { ...filters };
        _filters['global'].value = value;

        setFilters(_filters);
        setGlobalFilterValue(value);
    };

    const getSeverity = (status: string) => {
        switch (status) {
            case 'CANCELLED':
                return 'danger';

            case 'COMPLETED':
                return 'success';

            case 'SCHEDULED':
                return 'info';

            default:
                return undefined;
        }
    };

    const statusBodyTemplate = (rowData: any) => {
        return <Tag value={rowData.status} severity={getSeverity(rowData.status)} />;
    };

    const handleSubmit = (values: any) => {
        setLoading(true);

        scheduleAppointment(values)
            .then(() => {
                close();
                form.reset();
                successNotification("Appointment scheduled successfully");
                fetchData();
            })
            .catch((error: any) => {
                errorNotification(
                    error.response?.data?.errorMessage ||
                    "Failed to schedule appointment"
                );
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const handleCancel = (rowData: any) => {
        cancelAppointment(rowData.id)
            .then(() => {
                successNotification("Appointment cancelled successfully");
                setAppointments((prev) =>
                    prev.map((a) => (a.id === rowData.id ? { ...a, status: "CANCELLED" } : a))
                );
            })
            .catch((error: any) => {
                errorNotification(
                    error.response?.data?.errorMessage ||
                    "Failed to cancel appointment"
                );
            });
    };

    const openCancelModal = (rowData: any) => {
        modals.openConfirmModal({
            title: "Cancel Appointment",
            children: (
                <Text size="sm">
                    Are you sure you want to cancel this appointment?
                </Text>
            ),
            labels: { confirm: "Cancel Appointment", cancel: "Keep Appointment" },
            confirmProps: { color: "red" },
            onConfirm: () => handleCancel(rowData),
        });
    };

    const actionBodyTemplate = (rowData: any) => {
        return (
            <div className="flex justify-center items-center gap-2">
                <ActionIcon
                    variant="filled"
                    color="teal"
                    radius="md"
                    size="md"
                    onClick={() => open()}
                >
                    <IconEdit size={16} />
                </ActionIcon>
                <ActionIcon
                    variant="filled"
                    color="pink"
                    radius="md"
                    size="md"
                    onClick={() => openCancelModal(rowData)}
                >
                    <IconTrash size={16} />
                </ActionIcon>
            </div>
        );
    };

    const timeTemplate = (rowData: any) => {
        return (
            <span>{formatDateWithTime(rowData.appointmentTime)}</span>
        );
    };

    const form = useForm({
        initialValues: {
            doctorId: "",
            patientId: user.profileId,
            appointmentTime: new Date(),
            reason: "",
            notes: "",
        },

        validate: {
            doctorId: (value: string) =>
                !value ? "Doctor is required" : undefined,

            appointmentTime: (value: Date | null) =>
                !value ? "Appointment time is required" : undefined,

            reason: (value: string) =>
                !value ? "Reason for appointment is required" : undefined,
        },
    });

    const leftToolbarTemplate = () => {
        return (
            <Button
                leftSection={<IconPlus />}
                onClick={open}
                variant="filled"
            >
                Schedule Appointment
            </Button>
        );
    };

    const rightToolbarTemplate = () => {
        return (
            <TextInput
                leftSection={<IconSearch />}
                fw={500}
                value={globalFilterValue}
                onChange={onGlobalFilterChange}
                placeholder="Keyword Search"
            />
        );
    };

    const centerToolBarTemplate = () => {
        return (
            <SegmentedControl
                value={tab}
                variant='filled'
                color={tab === "Today" ? "blue" : tab === "Upcoming" ? "green" : "red"}
                onChange={setTab}
                data={["Today", "Upcoming", "Past"]}
            />
        );
    };

    const filteredAppointments = appointments.filter((appointment) => {

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const appointmentDay = new Date(appointment.appointmentTime);
        appointmentDay.setHours(0, 0, 0, 0); // Strip time from appointment date

        if (tab === "Today") {
            return appointmentDay.getTime() === today.getTime();
        } else if (tab === "Upcoming") {
            return appointmentDay.getTime() > today.getTime();
        } else if (tab === "Past") {
            return appointmentDay.getTime() < today.getTime();
        }

        return true; // Default case, show all appointments
    });

    return (
        <div className="card">
            <Toolbar className="mb-4" start={leftToolbarTemplate} center={centerToolBarTemplate} end={rightToolbarTemplate}></Toolbar>
            <DataTable
                stripedRows
                value={filteredAppointments}
                size="small"
                paginator
                rows={10}
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                rowsPerPageOptions={[10, 25, 50]}
                dataKey="id"
                filters={filters}
                filterDisplay="menu"
                globalFilterFields={[
                    "doctorName",
                    "reason",
                    "notes",
                    "status",
                ]}
                emptyMessage="No appointment found."
                currentPageReportTemplate="Showing {first} to {last} of {totalRecords} entries"
            >
                <Column
                    field="doctorName"
                    header="Doctor"
                    sortable
                    filter
                    filterPlaceholder="Search by name"
                    style={{ minWidth: "14rem" }}
                />

                <Column
                    field="appointmentTime"
                    header="Appointment Time"
                    sortable
                    style={{ minWidth: "14rem" }}
                    body={timeTemplate}
                />

                <Column
                    field="reason"
                    header="Reason"
                    sortable
                    filter
                    filterPlaceholder="Search by name"
                    style={{ minWidth: "14rem" }}
                />

                <Column
                    field="notes"
                    header="Notes"
                    sortable
                    filter
                    filterPlaceholder="Search by name"
                    style={{ minWidth: "14rem" }}
                />

                <Column
                    field="status"
                    header="Status"
                    sortable
                    filter
                    filterMenuStyle={{ width: "14rem" }}
                    style={{ minWidth: "12rem" }}
                    body={statusBodyTemplate}
                />

                <Column
                    headerStyle={{ width: "5rem", textAlign: "center" }}
                    bodyStyle={{ textAlign: "center", overflow: "visible" }}
                    body={actionBodyTemplate}
                />
            </DataTable>

            <Modal
                opened={opened}
                size="lg"
                onClose={close}
                title={
                    <div className="text-xl font-semibold text-primary-500">
                        Schedule Appointment
                    </div>
                }
                centered
            >
                <LoadingOverlay
                    visible={loading}
                    zIndex={1000}
                    overlayProps={{ radius: "sm", blur: 2 }}
                />

                <form
                    onSubmit={form.onSubmit(handleSubmit)}
                    className="grid grid-cols-1 gap-5"
                >
                    <Select
                        {...form.getInputProps("doctorId")}
                        withAsterisk
                        data={doctors}
                        label="Doctor"
                        placeholder="Select Doctor"
                    />

                    <DateTimePicker
                        minDate={new Date()}
                        {...form.getInputProps("appointmentTime")}
                        withAsterisk
                        label="Appointment Time"
                        placeholder="Pick date and time"
                    />

                    <Select
                        {...form.getInputProps("reason")}
                        data={appointmentReasons}
                        withAsterisk
                        label="Reason for Appointment"
                        placeholder="Enter reason for appointment"
                    />

                    <Textarea
                        {...form.getInputProps("notes")}
                        label="Additional Notes"
                        placeholder="Enter any additional notes"
                    />

                    <Button
                        type="submit"
                        variant="filled"
                        fullWidth
                    >
                        Submit
                    </Button>
                </form>
            </Modal>
        </div>
    );
};

export default Appointment;