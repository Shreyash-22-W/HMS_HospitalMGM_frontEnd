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
    Text,
    TextInput,
    SegmentedControl
} from '@mantine/core';

import {
    IconEye,
    IconSearch,
    IconTrash
} from '@tabler/icons-react';

import { useSelector } from 'react-redux';

import {
    cancelAppointment,
    getAppointmentsByDoctor
} from '../../Service/AppointmentService';

import {
    errorNotification,
    successNotification
} from '../../Utility/NotificationUtil';

import { formatDateWithTime } from '../../Utility/DateUtility';
import { modals } from '@mantine/modals';

import 'primereact/resources/themes/lara-light-blue/theme.css';
import { Toolbar } from 'primereact/toolbar';
import { useNavigate } from 'react-router-dom';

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

    const navigate = useNavigate();
    const [appointments, setAppointments] = useState<any[]>([]);
    const user = useSelector((state: any) => state.user);
    const [tab, setTab] = useState<string>('Today');
    const [globalFilterValue, setGlobalFilterValue] = useState<string>('');

    const [filters, setFilters] = useState<DataTableFilterMeta>({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        patientName: {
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
        getAppointmentsByDoctor(user.profileId)
            .then((data: any[]) => {
                setAppointments(getCustomers(data));
            })
            .catch((error: any) => {
                console.error("Error fetching appointments:", error);
            });
    };

    useEffect(() => {
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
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
            <ActionIcon onClick={() => navigate("" + rowData.id)}>
            <IconEye size={20} stroke={1.5} />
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
            <Toolbar className="mb-4" center={centerToolBarTemplate} end={rightToolbarTemplate}></Toolbar>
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
                    "patientName",
                    "reason",
                    "notes",
                    "status",
                ]}
                emptyMessage="No appointment found."
                currentPageReportTemplate="Showing {first} to {last} of {totalRecords} entries"
            >
                <Column
                    field="patientName"
                    header="Patient"
                    sortable
                    filter
                    filterPlaceholder="Search by name"
                    style={{ minWidth: "14rem" }}
                />

                <Column
                      field="patientPhone"
                      header="Phone"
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
        </div>
    );
};

export default Appointment;