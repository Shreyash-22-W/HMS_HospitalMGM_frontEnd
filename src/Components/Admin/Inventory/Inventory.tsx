import { useEffect, useState } from "react";
import {
  ActionIcon,
  Badge,
  Button,
  Fieldset,
  NumberInput,
  Select,
  TextInput,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { useForm } from "@mantine/form";
import { IconEdit, IconSearch } from "@tabler/icons-react";

import { DataTable, DataTableFilterMeta } from "primereact/datatable";
import { Column } from "primereact/column";
import {
  FilterMatchMode,
  FilterOperator,
} from "primereact/api";

import {
  addStock,
  getAllStocks,
  updateStock,
} from "../../../Service/InventoryService";

import { getAllMedicines } from "../../../Service/MedicineService";

import {
  errorNotification,
  successNotification,
} from "../../../Utility/NotificationUtil";

import { capitalizeFirstLetter } from "../../../Utility/OtherUtility";

interface StockForm {
  id: number | null;
  medicineId: string;
  batchNo: string;
  quantity: number;
  expiryDate: Date | null;
}

const Inventory = () => {
  // =========================================================
  // STATES
  // =========================================================

  const [data, setData] = useState<any[]>([]);

  const [medicines, setMedicines] = useState<any[]>([]);

  const [medicineMap, setMedicineMap] = useState<
    Record<string, any>
  >({});

  const [loading, setLoading] = useState(false);

  const [edit, setEdit] = useState(false);

  const [globalFilterValue, setGlobalFilterValue] = useState("");

  // =========================================================
  // TABLE FILTERS
  // =========================================================

  const [filters, setFilters] =
    useState<DataTableFilterMeta>({
      global: {
        value: null,
        matchMode: FilterMatchMode.CONTAINS,
      },

      medicineName: {
        operator: FilterOperator.AND,
        constraints: [
          {
            value: null,
            matchMode: FilterMatchMode.CONTAINS,
          },
        ],
      },

      batchNo: {
        operator: FilterOperator.AND,
        constraints: [
          {
            value: null,
            matchMode: FilterMatchMode.CONTAINS,
          },
        ],
      },

      initialQuantity: {
        operator: FilterOperator.AND,
        constraints: [
          {
            value: null,
            matchMode: FilterMatchMode.EQUALS,
          },
        ],
      },

      quantity: {
        operator: FilterOperator.AND,
        constraints: [
          {
            value: null,
            matchMode: FilterMatchMode.EQUALS,
          },
        ],
      },

      expiryDate: {
        operator: FilterOperator.AND,
        constraints: [
          {
            value: null,
            matchMode: FilterMatchMode.CONTAINS,
          },
        ],
      },

      status: {
        operator: FilterOperator.AND,
        constraints: [
          {
            value: null,
            matchMode: FilterMatchMode.CONTAINS,
          },
        ],
      },
    });

  // =========================================================
  // FORM
  // =========================================================

  const form = useForm<StockForm>({
    initialValues: {
      id: null,
      medicineId: "",
      batchNo: "",
      quantity: 0,
      expiryDate: null,
    },

    validate: {
      medicineId: (value) =>
        !value ? "Medicine is required" : null,

      batchNo: (value) =>
        !value ? "Batch No is required" : null,

      quantity: (value) =>
        value <= 0
          ? "Quantity must be greater than 0"
          : null,

      expiryDate: (value) =>
        !value ? "Expiry Date is required" : null,
    },
  });

  // =========================================================
  // GET ALL STOCK
  // =========================================================

  const fetchData = () => {
    setLoading(true);

    getAllStocks()
      .then((res: any) => {
        setData(res ?? []);
      })
      .catch((err: any) => {
        setData([]);

        errorNotification(
          err?.response?.data?.errorMessage ||
            "Failed to fetch inventory"
        );
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // =========================================================
  // GET ALL MEDICINES
  // =========================================================

  const fetchMedicines = () => {
    getAllMedicines()
      .then((res: any) => {
        const list = res ?? [];

        setMedicines(list);

        const map: Record<string, any> = {};

        list.forEach((medicine: any) => {
          map[String(medicine.id)] = medicine;
        });

        setMedicineMap(map);
      })
      .catch((err: any) => {
        setMedicines([]);

        setMedicineMap({});

        errorNotification(
          err?.response?.data?.errorMessage ||
            "Failed to fetch medicines"
        );
      });
  };

  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {
    fetchData();
    fetchMedicines();
  }, []);

  // =========================================================
  // GLOBAL SEARCH
  // =========================================================

  const onGlobalFilterChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;

    const updatedFilters = {
      ...filters,
    };

    (
      updatedFilters.global as any
    ).value = value;

    setFilters(updatedFilters);

    setGlobalFilterValue(value);
  };

  // =========================================================
  // CLEAR ALL FILTERS
  // =========================================================

  const clearFilters = () => {
    setGlobalFilterValue("");

    setFilters({
      global: {
        value: null,
        matchMode: FilterMatchMode.CONTAINS,
      },

      medicineName: {
        operator: FilterOperator.AND,
        constraints: [
          {
            value: null,
            matchMode: FilterMatchMode.CONTAINS,
          },
        ],
      },

      batchNo: {
        operator: FilterOperator.AND,
        constraints: [
          {
            value: null,
            matchMode: FilterMatchMode.CONTAINS,
          },
        ],
      },

      initialQuantity: {
        operator: FilterOperator.AND,
        constraints: [
          {
            value: null,
            matchMode: FilterMatchMode.EQUALS,
          },
        ],
      },

      quantity: {
        operator: FilterOperator.AND,
        constraints: [
          {
            value: null,
            matchMode: FilterMatchMode.EQUALS,
          },
        ],
      },

      expiryDate: {
        operator: FilterOperator.AND,
        constraints: [
          {
            value: null,
            matchMode: FilterMatchMode.CONTAINS,
          },
        ],
      },

      status: {
        operator: FilterOperator.AND,
        constraints: [
          {
            value: null,
            matchMode: FilterMatchMode.CONTAINS,
          },
        ],
      },
    });
  };

  // =========================================================
  // SUBMIT FORM
  // =========================================================

  const handleSubmit = (values: StockForm) => {
    const isUpdate = !!values.id;

    const method = isUpdate ? updateStock : addStock;

    setLoading(true);

    method(values)
      .then(() => {
        successNotification(
          `Stock ${
            isUpdate ? "updated" : "added"
          } successfully`
        );

        form.reset();

        setEdit(false);

        fetchData();
      })
      .catch((err: any) => {
        errorNotification(
          err?.response?.data?.errorMessage ||
            `Failed to ${
              isUpdate ? "update" : "add"
            } stock`
        );
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // =========================================================
  // CANCEL
  // =========================================================

  const cancel = () => {
    form.reset();

    setEdit(false);
  };

  // =========================================================
  // STATUS
  // =========================================================

  const statusBody = (rowData: any) => {
    const isExpired =
      rowData.status === "EXPIRED";

    return (
      <Badge color={isExpired ? "red" : "green"}>
        {isExpired ? "EXPIRED" : "ACTIVE"}
      </Badge>
    );
  };

  // =========================================================
  // EDIT STOCK
  // =========================================================

  const actionBodyTemplate = (rowData: any) => (
    <ActionIcon
      variant="filled"
      color="teal"
      onClick={() => {
        form.setValues({
          id: rowData.id,

          medicineId: String(
            rowData.medicineId
          ),

          batchNo: rowData.batchNo,

          quantity:
            rowData.initialQuantity,

          expiryDate: rowData.expiryDate
            ? new Date(rowData.expiryDate)
            : null,
        });

        setEdit(true);
      }}
    >
      <IconEdit size={16} />
    </ActionIcon>
  );

  // =========================================================
  // TABLE HEADER
  // =========================================================

  const renderHeader = () => (
    <div className="flex flex-wrap gap-3 justify-between items-center">
      <div className="flex gap-3">
        <Button
          variant="filled"
          color="teal"
          onClick={() => {
            form.reset();
            setEdit(true);
          }}
        >
          Add Stock
        </Button>

        <Button
          variant="outline"
          color="red"
          onClick={clearFilters}
        >
          Clear Filters
        </Button>
      </div>

      <TextInput
        leftSection={<IconSearch size={16} />}
        fw={500}
        value={globalFilterValue}
        onChange={onGlobalFilterChange}
        placeholder="Keyword Search"
      />
    </div>
  );

  // =========================================================
  // MEDICINE SELECT DATA
  // =========================================================

  const medicineSelectData =
    (medicines ?? []).map((medicine: any) => ({
      value: String(medicine.id),

      label: capitalizeFirstLetter(
        medicine.name
      ),

      manufacturer:
        medicine.manufacturer,

      dosage: medicine.dosage,
    }));

  // =========================================================
  // ADD / UPDATE STOCK FORM
  // =========================================================

  if (edit) {
    return (
      <Fieldset legend="Medicine Information">
        <form
          onSubmit={form.onSubmit(
            handleSubmit
          )}
        >
          <div className="grid grid-cols-2 gap-4">

            {/* =================================================
                MEDICINE
            ================================================= */}

            <Select
              label="Medicine"
              placeholder="Select medicine"
              withAsterisk
              searchable
              data={medicineSelectData}

              renderOption={({ option }) => {
                const medicine =
                  option as any;

                return (
                  <div className="flex flex-col py-1">

                    {/* Medicine Name */}
                    <span className="font-medium text-base">
                      {medicine.label}
                    </span>

                    {/* Manufacturer • Dosage */}
                    <span className="text-sm text-gray-500">
                      {medicine.manufacturer ||
                        "-"}
                      {" • "}
                      {medicine.dosage || "-"}
                    </span>

                  </div>
                );
              }}

              {...form.getInputProps(
                "medicineId"
              )}
            />

            {/* =================================================
                MANUFACTURER
            ================================================= */}

            <TextInput
              label="Manufacturer"
              placeholder="Manufacturer"
              value={
                medicineMap[
                  String(
                    form.values
                      .medicineId
                  )
                ]?.manufacturer || ""
              }
              readOnly
            />

            {/* =================================================
                DOSAGE
            ================================================= */}

            <TextInput
              label="Dosage"
              placeholder="Dosage"
              value={
                medicineMap[
                  String(
                    form.values
                      .medicineId
                  )
                ]?.dosage || ""
              }
              readOnly
            />

            {/* =================================================
                BATCH NO
            ================================================= */}

            <TextInput
              label="Batch No."
              placeholder="Enter batch number"
              withAsterisk
              {...form.getInputProps(
                "batchNo"
              )}
            />

            {/* =================================================
                QUANTITY
            ================================================= */}

            <NumberInput
              label="Quantity"
              placeholder="Enter quantity"
              min={0}
              withAsterisk
              {...form.getInputProps(
                "quantity"
              )}
            />

            {/* =================================================
                EXPIRY DATE
            ================================================= */}

            <DateInput
              label="Expiry Date"
              placeholder="Enter expiry date"
              withAsterisk
              {...form.getInputProps(
                "expiryDate"
              )}
            />
          </div>

          {/* ===================================================
              BUTTONS
          =================================================== */}

          <div className="flex items-center justify-center gap-5 mt-6">

            <Button
              loading={loading}
              type="submit"
              className="w-full"
              variant="filled"
              color="teal"
            >
              {form.values.id
                ? "Update Stock"
                : "Add Stock"}
            </Button>

            <Button
              loading={loading}
              type="button"
              onClick={cancel}
              variant="filled"
              color="red"
            >
              Cancel
            </Button>

          </div>
        </form>
      </Fieldset>
    );
  }

  // =========================================================
  // INVENTORY TABLE
  // =========================================================

  return (
    <DataTable
      value={data}
      loading={loading}
      filters={filters}
      onFilter={(e) => {
        setFilters(e.filters);
      }}
      filterDisplay="menu"
      paginator
      rows={10}
      rowsPerPageOptions={[
        10,
        25,
        50,
      ]}
      dataKey="id"
      header={renderHeader()}
      globalFilterFields={[
        "medicineName",
        "manufacturer",
        "dosage",
        "batchNo",
        "initialQuantity",
        "quantity",
        "expiryDate",
        "status",
      ]}
      emptyMessage="No stock found."
      paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
      currentPageReportTemplate="Showing {first} to {last} of {totalRecords} entries"
    >

      {/* =====================================================
          MEDICINE
      ===================================================== */}

      <Column
        field="medicineName"
        header="Medicine"
        filter
        filterField="medicineName"
        filterPlaceholder="Search medicine"
        filterMatchMode={
          FilterMatchMode.CONTAINS
        }
        body={(rowData) => {
          const medicine =
            medicineMap[
              String(
                rowData.medicineId
              )
            ];

          return (
            <div className="flex flex-col">

              <span className="font-medium">
                {capitalizeFirstLetter(
                  medicine?.name ||
                    rowData.medicineName ||
                    ""
                )}
              </span>

              <span className="text-xs text-gray-600">
                Manufacturer:{" "}
                {medicine?.manufacturer ||
                  rowData.manufacturer ||
                  "-"}
              </span>

              <span className="text-xs text-gray-500">
                Dosage:{" "}
                {medicine?.dosage ||
                  rowData.dosage ||
                  "-"}
              </span>

            </div>
          );
        }}
      />

      {/* =====================================================
          BATCH NO
      ===================================================== */}

      <Column
        field="batchNo"
        header="Batch No."
        filter
        filterPlaceholder="Search batch"
        filterMatchMode={
          FilterMatchMode.CONTAINS
        }
      />

      {/* =====================================================
          QUANTITY
      ===================================================== */}

      <Column
        field="initialQuantity"
        header="Quantity"
        filter
        dataType="numeric"
        filterMatchMode={
          FilterMatchMode.EQUALS
        }
      />

      {/* =====================================================
          REMAINING QUANTITY
      ===================================================== */}

      <Column
        field="quantity"
        header="Remaining Quantity"
        filter
        dataType="numeric"
        filterMatchMode={
          FilterMatchMode.EQUALS
        }
      />

      {/* =====================================================
          EXPIRY DATE
      ===================================================== */}

      <Column
        field="expiryDate"
        header="Expiry Date"
        filter
        filterPlaceholder="YYYY-MM-DD"
        filterMatchMode={
          FilterMatchMode.CONTAINS
        }
      />

      {/* =====================================================
          STATUS
      ===================================================== */}

      <Column
        field="status"
        header="Status"
        filter
        filterPlaceholder="ACTIVE / EXPIRED"
        filterMatchMode={
          FilterMatchMode.CONTAINS
        }
        body={statusBody}
      />

      {/* =====================================================
          ACTION
      ===================================================== */}

      <Column
        header="Action"
        body={actionBodyTemplate}
      />

    </DataTable>
  );
};

export default Inventory;