import {
    ActionIcon,
    Card,
    Divider,
    Grid,
    Modal,
    SegmentedControl,
    Text,
    TextInput,
    Title
} from "@mantine/core";

import {
    IconDownload,
    IconEye,
    IconLayoutGrid,
    IconMedicineSyrup,
    IconSearch,
    IconTable
} from "@tabler/icons-react";

import { FilterMatchMode } from "primereact/api";
import { Column } from "primereact/column";
import {
    DataTable,
    DataTableFilterMeta
} from "primereact/datatable";

import { useEffect, useState } from "react";

import { formatDate } from "../../../Utility/DateUtitlity";

import { useNavigate } from "react-router-dom";

import {
    useDisclosure,
    useMediaQuery
} from "@mantine/hooks";

import { Toolbar } from "primereact/toolbar";

import PresCard from "./PresCard";

import {
    getPrescriptionsByPatientId,
    downloadPrescription
} from "../../../Service/AppointmentService";


const Prescriptions = ({ appointment }: any) => {

    const [view, setView] =
        useState<string>("table");

    const [data, setData] =
        useState<any[]>([]);

    const matches =
        useMediaQuery("(max-width: 768px)");

    const [opened, { open, close }] =
        useDisclosure(false);

    const [medicineData, setMedicineData] =
        useState<any[]>([]);

    const navigate =
        useNavigate();

    const [filters, setFilters] =
        useState<DataTableFilterMeta>({
            global: {
                value: null,
                matchMode: FilterMatchMode.CONTAINS
            }
        });

    const [globalFilterValue, setGlobalFilterValue] =
        useState<string>("");


    /*
     * ==============================
     * SEARCH
     * ==============================
     */

    const onGlobalFilterChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {

        const value =
            e.target.value;

        const _filters: any = {
            ...filters
        };

        _filters.global.value =
            value;

        setFilters(_filters);

        setGlobalFilterValue(value);
    };


    /*
     * ==============================
     * GET PRESCRIPTIONS
     * ==============================
     */

    useEffect(() => {

        if (!appointment?.patientId) {
            return;
        }

        console.log(
            "Getting prescriptions for patient:",
            appointment.patientId
        );

        getPrescriptionsByPatientId(
            appointment.patientId
        )
            .then((res) => {

                console.log(
                    "Prescriptions Data:",
                    res
                );

                setData(res || []);

            })
            .catch((err) => {

                console.error(
                    "Error fetching prescriptions:",
                    err
                );

                setData([]);

            });

    }, [appointment?.patientId]);


    /*
     * ==============================
     * VIEW MEDICINES
     * ==============================
     */

    const handleMedicine = (
        medicine: any[]
    ) => {

        console.log(
            "Selected Medicines:",
            medicine
        );

        setMedicineData(
            medicine || []
        );

        open();
    };


    /*
     * ==============================
     * DOWNLOAD PRESCRIPTION
     * ==============================
     */

    const handleDownloadPrescription = async (
        prescriptionId: any
    ) => {

        if (!prescriptionId) {

            console.error(
                "Prescription ID is missing"
            );

            return;
        }

        try {

            console.log(
                "Downloading prescription:",
                prescriptionId
            );

            const response =
                await downloadPrescription(
                    prescriptionId
                );

            const blob =
                new Blob(
                    [response.data],
                    {
                        type: "application/pdf"
                    }
                );

            const url =
                window.URL.createObjectURL(
                    blob
                );

            const link =
                document.createElement("a");

            link.href = url;

            link.download =
                `prescription-${prescriptionId}.pdf`;

            document.body.appendChild(
                link
            );

            link.click();

            document.body.removeChild(
                link
            );

            window.URL.revokeObjectURL(
                url
            );

        } catch (error: any) {

            console.error(
                "Error downloading prescription:",
                error
            );

        }
    };


    /*
     * ==============================
     * TOOLBAR
     * ==============================
     */

    const rightToolbarTemplate = () => {

        return (
            <div className="md:flex hidden flex-wrap gap-5 justify-end items-center">

                <SegmentedControl
                    value={view}
                    color="primary"
                    size={
                        matches
                            ? "xs"
                            : "md"
                    }
                    onChange={setView}
                    data={[
                        {
                            label:
                                <IconTable />,
                            value: "table"
                        },
                        {
                            label:
                                <IconLayoutGrid />,
                            value: "card"
                        }
                    ]}
                />

                <TextInput
                    className="lg:block hidden"
                    leftSection={
                        <IconSearch />
                    }
                    fw={500}
                    value={
                        globalFilterValue
                    }
                    onChange={
                        onGlobalFilterChange
                    }
                    placeholder="Keyword Search"
                />

            </div>
        );
    };


    /*
     * ==============================
     * ACTION BUTTONS
     * ==============================
     */

    const actionBodyTemplate = (
        rowData: any
    ) => {

        return (
            <div className="flex gap-2">

                {/* VIEW APPOINTMENT */}

                <ActionIcon
                    onClick={() =>
                        navigate(
                            "/doctor/appointments/" +
                            rowData.appointmentId
                        )
                    }
                    title="View Appointment"
                >

                    <IconEye
                        size={20}
                        stroke={1.5}
                    />

                </ActionIcon>


                {/* VIEW MEDICINES */}

                <ActionIcon
                    color="red"
                    onClick={() =>
                        handleMedicine(
                            rowData.medicines
                        )
                    }
                    title="View Medicines"
                >

                    <IconMedicineSyrup
                        size={20}
                        stroke={1.5}
                    />

                </ActionIcon>


                {/* DOWNLOAD PRESCRIPTION */}

                <ActionIcon
                    color="green"
                    onClick={() =>
                        handleDownloadPrescription(
                            rowData.id
                        )
                    }
                    title="Download Prescription"
                >

                    <IconDownload
                        size={20}
                        stroke={1.5}
                    />

                </ActionIcon>

            </div>
        );
    };


    /*
     * ==============================
     * RETURN
     * ==============================
     */

    return (

        <div>

            <Toolbar
                className="mb-4 !p-1"
                end={rightToolbarTemplate}
            />


            {/* ================= TABLE VIEW ================= */}

            {view === "table" && !matches ? (

                <DataTable
                    stripedRows
                    value={data}
                    size="small"
                    paginator
                    rows={10}

                    paginatorTemplate="
                        FirstPageLink
                        PrevPageLink
                        PageLinks
                        NextPageLink
                        LastPageLink
                        CurrentPageReport
                        RowsPerPageDropdown
                    "

                    rowsPerPageOptions={[
                        10,
                        25,
                        50
                    ]}

                    dataKey="id"

                    filters={filters}

                    onFilter={(e) =>
                        setFilters(e.filters)
                    }

                    filterDisplay="menu"

                    globalFilterFields={[
                        "doctorName",
                        "notes"
                    ]}

                    globalFilter={
                        globalFilterValue
                    }

                    emptyMessage={
                        "No prescription found."
                    }

                    currentPageReportTemplate="
                        Showing {first} to {last}
                        of {totalRecords} entries
                    "
                >

                    {/* DOCTOR */}

                    <Column
                        field="doctorName"
                        header="Doctor"
                        sortable
                    />


                    {/* DATE */}

                    <Column
                        field="prescriptionDate"
                        header="Prescription Date"
                        sortable
                        body={(rowData) =>
                            formatDate(
                                rowData.prescriptionDate
                            )
                        }
                    />


                    {/* MEDICINE COUNT */}

                    <Column
                        field="medicine"
                        header="Medicines"
                        body={(rowData) =>
                            rowData.medicines?.length ??
                            0
                        }
                    />


                    {/* NOTES */}

                    <Column
                        field="notes"
                        header="Notes"
                        style={{
                            minWidth:
                                "14rem"
                        }}
                    />


                    {/* ACTIONS */}

                    <Column
                        header="Actions"
                        headerStyle={{
                            width: "10rem",
                            textAlign: "center"
                        }}
                        bodyStyle={{
                            textAlign: "center",
                            overflow:
                                "visible"
                        }}
                        body={
                            actionBodyTemplate
                        }
                    />

                </DataTable>

            ) : (

                /* ================= CARD VIEW ================= */

                <div className="grid lg:grid-cols-4 md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-5">

                    {data?.map(
                        (prescription) => (

                            <PresCard
                                key={
                                    prescription.id
                                }
                                handleMedicine={
                                    handleMedicine
                                }
                                {...prescription}
                            />

                        )
                    )}


                    {data.length === 0 && (

                        <div className="col-span-4 text-center text-gray-500">

                            No prescription found.

                        </div>

                    )}

                </div>

            )}


            {/* ================= MEDICINE MODAL ================= */}

            <Modal
                opened={opened}
                size="xl"
                onClose={close}
                title="Medicines"
                centered
            >

                <div className="grid md:grid-cols-2 grid-cols-1 gap-5">

                    {medicineData?.map(
                        (
                            medicine: any,
                            index: number
                        ) => (

                            <Card
                                key={index}
                                shadow="md"
                                radius="md"
                                padding="lg"
                                withBorder
                            >

                                <Title
                                    order={4}
                                    mb="sm"
                                >

                                    {medicine.name}

                                    {medicine.type
                                        ? ` (${medicine.type})`
                                        : ""
                                    }

                                </Title>


                                <Divider my="sm" />


                                <Grid>

                                    <Grid.Col span={6}>

                                        <Text
                                            size="sm"
                                            fw={500}
                                        >
                                            Dosage:
                                        </Text>

                                        <Text>
                                            {medicine.dosage ||
                                                "N/A"}
                                        </Text>

                                    </Grid.Col>


                                    <Grid.Col span={6}>

                                        <Text
                                            size="sm"
                                            fw={500}
                                        >
                                            Frequency:
                                        </Text>

                                        <Text>
                                            {medicine.frequency ||
                                                "N/A"}
                                        </Text>

                                    </Grid.Col>


                                    <Grid.Col span={6}>

                                        <Text
                                            size="sm"
                                            fw={500}
                                        >
                                            Duration:
                                        </Text>

                                        <Text>
                                            {medicine.duration !=
                                                null
                                                ? `${medicine.duration} days`
                                                : "N/A"
                                            }
                                        </Text>

                                    </Grid.Col>


                                    <Grid.Col span={6}>

                                        <Text
                                            size="sm"
                                            fw={500}
                                        >
                                            Route:
                                        </Text>

                                        <Text>
                                            {medicine.route ||
                                                "N/A"}
                                        </Text>

                                    </Grid.Col>


                                    <Grid.Col span={6}>

                                        <Text
                                            size="sm"
                                            fw={500}
                                        >
                                            Prescription ID:
                                        </Text>

                                        <Text>
                                            {
                                                medicine.prescriptionId ??
                                                "N/A"
                                            }
                                        </Text>

                                    </Grid.Col>


                                    <Grid.Col span={6}>

                                        <Text
                                            size="sm"
                                            fw={500}
                                        >
                                            Medicine ID:
                                        </Text>

                                        <Text>
                                            {
                                                medicine.medicineId ??
                                                "N/A"
                                            }
                                        </Text>

                                    </Grid.Col>


                                    <Grid.Col span={12}>

                                        <Text
                                            size="sm"
                                            fw={500}
                                        >
                                            Instructions:
                                        </Text>

                                        <Text>
                                            {
                                                medicine.instructions ||
                                                "N/A"
                                            }
                                        </Text>

                                    </Grid.Col>

                                </Grid>

                            </Card>

                        )
                    )}

                </div>


                {medicineData.length === 0 && (

                    <Text
                        c="dimmed"
                        size="sm"
                        mt="md"
                    >

                        No medicines prescribed
                        for this appointment.

                    </Text>

                )}

            </Modal>

        </div>
    );
};


export default Prescriptions;