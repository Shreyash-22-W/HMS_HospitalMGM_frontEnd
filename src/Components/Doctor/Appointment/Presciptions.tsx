import React, { useEffect, useState } from 'react';
import { DataTable, DataTableFilterMeta } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';
import {
    TextInput,
    ActionIcon,
    Modal,
    Card,
    Title,
    Divider,
    Grid,
    Text,
} from '@mantine/core';
import { IconSearch, IconEye, IconMedicineSyrup } from '@tabler/icons-react';
import { useDisclosure } from '@mantine/hooks';
import { FilterMatchMode } from 'primereact/api';
import { useNavigate } from 'react-router-dom';
import { getPrescriptionsByPatientId } from '../../../Service/AppointmentService';
import { formatDate } from '../../../Utility/DateUtility';

const Prescriptions = ({ appointment }: { appointment: any }) => {
    const navigate = useNavigate();
    const [globalFilterValue, setGlobalFilterValue] = useState<string>('');
    const [opened, { open, close }] = useDisclosure(false);
    const [data, setData] = useState<any[]>([]);
    const [medicineData, setMedicineData] = useState<any[]>([]);

    const [filters, setFilters] = useState<DataTableFilterMeta>({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
    });

    const onGlobalFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        let _filters: any = { ...filters };
        _filters['global'].value = value;

        setFilters(_filters);
        setGlobalFilterValue(value);
    };

    useEffect(() => {
        if (!appointment?.patientId) return;

        getPrescriptionsByPatientId(appointment.patientId)
            .then((res) => {
                setData(res);
            })
            .catch((err) => {
                console.error("Error fetching prescriptions:", err);
            });
    }, [appointment?.patientId]);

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

    const handleMedicine = (medicine: any[]) => {
        setMedicineData(medicine ?? []);
        open();
    };

    const actionBodyTemplate = (rowData: any) => {
        return (
            <div className="flex gap-2">
                <ActionIcon
                    onClick={() =>
                        navigate("/doctor/appointments/" + rowData.appointmentId)
                    }
                >
                    <IconEye size={20} stroke={1.5} />
                </ActionIcon>
                <ActionIcon
                    color="red"
                    onClick={() => handleMedicine(rowData.medicines)}
                >
                    <IconMedicineSyrup size={20} stroke={1.5} />
                </ActionIcon>
            </div>
        );
    };

    const renderHeader = () => {
        return (
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-2">
                <TextInput
                    leftSection={<IconSearch />}
                    fw={500}
                    value={globalFilterValue}
                    onChange={onGlobalFilterChange}
                    placeholder="Keyword Search"
                />
            </div>
        );
    };

    return (
        <div>
            <DataTable
                header={renderHeader}
                stripedRows
                value={data}
                size="small"
                paginator
                rows={10}
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                rowsPerPageOptions={[10, 25, 50]}
                dataKey="id"
                filters={filters}
                filterDisplay="menu"
                globalFilterFields={["doctorName", "notes", "status"]}
                emptyMessage="No prescriptions found."
                currentPageReportTemplate="Showing {first} to {last} of {totalRecords} entries"
            >
                <Column field="doctorName" header="Doctor" sortable />

                <Column
                    field="prescriptionDate"
                    header="Prescription Date"
                    sortable
                    body={(rowData) => formatDate(rowData.prescriptionDate)}
                />

                <Column
                    field="medicine"
                    header="Medicines"
                    sortable
                    body={(rowData) => rowData.medicines?.length ?? 0}
                />

                <Column
                    field="notes"
                    header="Notes"
                    style={{ minWidth: "14rem" }}
                />

                <Column
                    field="status"
                    header="Status"
                    sortable
                    body={statusBodyTemplate}
                />

                <Column
                    headerStyle={{ width: "5rem", textAlign: "center" }}
                    bodyStyle={{ textAlign: "center", overflow: "visible" }}
                    body={actionBodyTemplate}
                />
            </DataTable>

            <Modal opened={opened} onClose={close} title="Medicines" centered>
                {medicineData.length === 0 ? (
                    <Text color="dimmed" size="sm" mt="md">
                        No medicines prescribed for this appointment.
                    </Text>
                ) : (
                    medicineData.map((med: any, index: number) => (
                        <Card
                            key={med.medicineId ?? index}
                            shadow="md"
                            radius="md"
                            padding="lg"
                            withBorder
                            mb="md"
                        >
                            <Title order={4} mb="sm">
                                {med.name} ({med.type})
                            </Title>

                            <Divider my="sm" />

                            <Grid>
                                <Grid.Col span={6}>
                                    <Text size="sm" fw={500}>Dosage</Text>
                                    <Text>{med.dosage}</Text>
                                </Grid.Col>

                                <Grid.Col span={6}>
                                    <Text size="sm" fw={500}>Frequency</Text>
                                    <Text>{med.frequency}</Text>
                                </Grid.Col>

                                <Grid.Col span={6}>
                                    <Text size="sm" fw={500}>Duration</Text>
                                    <Text>{med.duration} days</Text>
                                </Grid.Col>

                                <Grid.Col span={6}>
                                    <Text size="sm" fw={500}>Route</Text>
                                    <Text>{med.route}</Text>
                                </Grid.Col>

                                <Grid.Col span={6}>
                                    <Text size="sm" fw={500}>Prescription ID</Text>
                                    <Text>{med.prescriptionId}</Text>
                                </Grid.Col>

                                <Grid.Col span={6}>
                                    <Text size="sm" fw={500}>Medicine ID</Text>
                                    <Text>{med.medicineId ?? "N/A"}</Text>
                                </Grid.Col>

                                <Grid.Col span={12}>
                                    <Text size="sm" fw={500}>Instructions</Text>
                                    <Text>{med.instructions}</Text>
                                </Grid.Col>
                            </Grid>
                        </Card>
                    ))
                )}
            </Modal>
        </div>
    );
};

export default Prescriptions;