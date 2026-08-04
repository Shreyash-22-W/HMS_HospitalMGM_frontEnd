import { ActionIcon, Button, Fieldset, NumberInput, Select, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconEdit, IconSearch } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { DataTable, DataTableFilterMeta } from "primereact/datatable";
import { Column } from "primereact/column";
import { FilterMatchMode } from "primereact/api";
import { AddMedicine,getAllMedicines,updateMedicine} from "../../../Service/MedicineService";
import { errorNotification, successNotification } from "../../../Utility/NotificationUtil";
import { medicinecategories, medicineTypes } from "../../../Data/DropdownData";



type Medicine = {
    id?: number;
    name: string;
    dosage: string;
    category: string;
    type: string;
    manufacturer?: string;
    unitPrice?: number;
    stock?: number;
};

const Medicine = () => {
    const [loading, setLoading] = useState(false);
    const [edit, setEdit] = useState(false);
    const [medicines, setMedicines] = useState<Medicine[]>([]);
    const [globalFilterValue, setGlobalFilterValue] = useState("");
    const [filters, setFilters] = useState<DataTableFilterMeta>({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
    });

    const form = useForm({
        initialValues: {
            id: undefined as number | undefined,
            name: "",
            dosage: "",
            category: "",
            type: "",
            manufacturer: "",
            unitPrice: 0,
            stock: 0,
        },
        validate: {
            name: (value: string) => (!value ? "Medicine name is required" : null),
            dosage: (value: string) => (!value ? "Dosage is required" : null),
            category: (value: string) => (!value ? "Category is required" : null),
            type: (value: string) => (!value ? "Type is required" : null),
        },
    });

    // Fetch all medicines
    // NOTE: getAllMedicines() already resolves to response.data internally
    // (see MedicineService.tsx), so the resolved value here IS the array —
    // do not read `.data` off it again.
    const fetchData = async () => {
        try {
            setLoading(true);
            const response = await getAllMedicines();
            setMedicines(response || []);
        } catch (error: any) {
            errorNotification(error?.response?.data?.errorMessage || "Failed to fetch medicines");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Handle edit
    const onEdit = (rowData: Medicine) => {
        setEdit(true);
        form.setValues({
            id: rowData.id,
            name: rowData.name,
            dosage: rowData.dosage,
            category: rowData.category || "",
            type: rowData.type,
            manufacturer: rowData.manufacturer || "",
            unitPrice: rowData.unitPrice || 0,
            stock: rowData.stock || 0,
        });
    };

    // Handle form submission
    const handleSubmit = async (values: any) => {
        setLoading(true);
        try {
            const method = values.id ? updateMedicine : AddMedicine;
            await method(values);

            successNotification(
                `Medicine ${values.id ? "updated" : "added"} successfully`
            );

            setEdit(false);
            form.reset();
            fetchData(); // Refresh the list
        } catch (error: any) {
            errorNotification(
                error?.response?.data?.errorMessage ||
                `Failed to ${values.id ? "update" : "add"} medicine`
            );
        } finally {
            setLoading(false);
        }
    };

    // Handle global filter
    const onGlobalFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setGlobalFilterValue(value);
        setFilters((prev) => ({
            ...prev,
            global: { ...prev.global, value: value },
        }));
    };

    // Action buttons template
    const actionBodyTemplate = (rowData: Medicine) => {
        return (
            <div className="flex gap-2 justify-center">
                <ActionIcon color="blue" onClick={() => onEdit(rowData)}>
                    <IconEdit size={16} />
                </ActionIcon>
            </div>
        );
    };

    // Header template
    const renderHeader = () => {
        return (
            <div className="flex flex-wrap gap-2 justify-between items-center">
                <Button
                    variant="filled"
                    onClick={() => {
                        form.reset();
                        setEdit(true);
                    }}
                >
                    Add Medicine
                </Button>
                <TextInput
                    leftSection={<IconSearch size={16} />}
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
            {!edit ? (
                <DataTable
                    value={medicines}
                    header={renderHeader()}
                    filters={filters}
                    loading={loading}
                    paginator
                    rows={10}
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    emptyMessage="No medicines found"
                    globalFilterFields={["name", "dosage", "category", "type", "manufacturer"]}
                >
                    <Column field="name" header="Medicine" sortable />
                    <Column field="dosage" header="Dosage" sortable />
                    <Column field="category" header="Category" sortable />
                    <Column field="type" header="Type" sortable />
                    <Column field="manufacturer" header="Manufacturer" sortable />
                    <Column field="stock" header="Stock" sortable />
                    <Column
                        field="unitPrice"
                        header="Unit Price (₹)"
                        sortable
                        body={(rowData) => `₹${rowData.unitPrice?.toFixed(2) || "0.00"}`}
                    />
                    <Column
                        header="Actions"
                        headerStyle={{ textAlign: "center" }}
                        bodyStyle={{ textAlign: "center", overflow: "visible" }}
                        body={actionBodyTemplate}
                    />
                </DataTable>
            ) : (
                <form onSubmit={form.onSubmit(handleSubmit)} className="grid gap-5">
                    <Fieldset
                        className="grid gap-4 grid-cols-2"
                        legend={
                            <span className="text-lg font-medium text-primary-500">
                                Medicine Information
                            </span>
                        }
                        radius="md"
                    >
                        <TextInput
                            {...form.getInputProps("name")}
                            label="Medicine"
                            placeholder="Enter medicine name"
                            withAsterisk
                            required
                        />
                        <TextInput
                            {...form.getInputProps("dosage")}
                            label="Dosage"
                            placeholder="Enter dosage (e.g., 50mg, 100mg)"
                            withAsterisk
                            required
                        />
                        <Select
                            {...form.getInputProps("category")}
                            label="Category"
                            placeholder="Select category"
                            data={medicinecategories}
                            withAsterisk
                            required
                        />
                        <Select
                            {...form.getInputProps("type")}
                            label="Type"
                            placeholder="Select type"
                            data={medicineTypes}
                            withAsterisk
                            required
                        />
                        <TextInput
                            {...form.getInputProps("manufacturer")}
                            label="Manufacturer"
                            placeholder="Enter manufacturer"
                        />
                        <NumberInput
                            {...form.getInputProps("unitPrice")}
                            min={0}
                            clampBehavior="strict"
                            label="Unit Price"
                            placeholder="Enter unit price"
                            prefix="₹"
                        />
                        <NumberInput
                            {...form.getInputProps("stock")}
                            min={0}
                            clampBehavior="strict"
                            label="Stock"
                            placeholder="Enter stock quantity"
                        />
                    </Fieldset>
                    <div className="flex items-center gap-5 justify-center">
                        <Button
                            loading={loading}
                            type="submit"
                            className="w-full"
                            variant="filled"
                            color="primary"
                        >
                            {form.values.id ? "Update" : "Add"} Medicine
                        </Button>
                        <Button
                            loading={loading}
                            onClick={() => {
                                setEdit(false);
                                form.reset();
                            }}
                            variant="filled"
                            color="red"
                        >
                            Cancel
                        </Button>
                    </div>
                </form>
            )}
        </div>
    );
};

export default Medicine;