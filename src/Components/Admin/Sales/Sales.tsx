import { useEffect, useState } from "react";

import {
  ActionIcon,
  Badge,
  Button,
  Fieldset,
  Modal,
  NumberInput,
  Select,
  TextInput,
} from "@mantine/core";

import { useForm } from "@mantine/form";

import {
  IconEye,
  IconPlus,
  IconSearch,
  IconTrash,
} from "@tabler/icons-react";

import {
  DataTable,
  DataTableFilterMeta,
} from "primereact/datatable";

import { Column } from "primereact/column";

import { FilterMatchMode } from "primereact/api";

import { getAllMedicines } from "../../../Service/MedicineService";

import {
  AddSale,
  getAllSales,
  getSale,
  getAllSaleItems,
} from "../../../Service/SalesService";

import { getAllStocks } from "../../../Service/InventoryService";

import {
  errorNotification,
  successNotification,
} from "../../../Utility/NotificationUtil";

import {
  capitalizeFirstLetter,
} from "../../../Utility/OtherUtility";

// ======================================================
// INTERFACES
// ======================================================

interface SaleItem {
  medicineId: string;
  quantity: number;
}

interface SaleForm {
  id: number | null;
  buyerName: string;
  contactNumber: string;
  saleItems: SaleItem[];
}

interface Sale {
  id: number;
  buyerName: string;
  contactNumber: string;
  totalAmount: number;
  saleDate: string;
}

interface SaleDetailItem {
  id?: number;
  medicineId?: number | string;
  medicineName?: string;
  medicine?: any;
  quantity?: number;
  unitPrice?: number;
  price?: number;
  totalPrice?: number;
  amount?: number;
}

// ======================================================
// HELPER FUNCTIONS
// ======================================================

const getResponseData = (response: any): any => {
  if (response?.data?.data !== undefined) {
    return response.data.data;
  }

  if (response?.data !== undefined) {
    return response.data;
  }

  return response;
};

const getFirstValue = (
  object: any,
  keys: string[],
  defaultValue: any = ""
) => {
  for (const key of keys) {
    const value = object?.[key];

    if (
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
      return value;
    }
  }

  return defaultValue;
};

// ======================================================
// COMPONENT
// ======================================================

const Sales = () => {
  // ==================================================
  // STATES
  // ==================================================

  const [data, setData] = useState<Sale[]>([]);

  const [medicines, setMedicines] = useState<any[]>([]);

  const [medicineMap, setMedicineMap] =
    useState<Record<string, any>>({});

  const [stockMap, setStockMap] =
    useState<Record<string, number>>({});

  const [loading, setLoading] = useState(false);

  const [edit, setEdit] = useState(false);

  const [globalFilterValue, setGlobalFilterValue] =
    useState("");

  const [filters, setFilters] =
    useState<DataTableFilterMeta>({
      global: {
        value: null,
        matchMode: FilterMatchMode.CONTAINS,
      },
    });

  // ==================================================
  // SALE DETAILS MODAL
  // ==================================================

  const [viewModalOpen, setViewModalOpen] =
    useState(false);

  const [selectedSale, setSelectedSale] =
    useState<Sale | null>(null);

  const [selectedSaleItems, setSelectedSaleItems] =
    useState<SaleDetailItem[]>([]);

  const [viewLoading, setViewLoading] =
    useState(false);

  // ==================================================
  // FORM
  // ==================================================

  const form = useForm<SaleForm>({
    initialValues: {
      id: null,

      buyerName: "",

      contactNumber: "",

      saleItems: [
        {
          medicineId: "",
          quantity: 0,
        },
      ],
    },

    validate: {
      buyerName: (value) =>
        !value
          ? "Buyer Name is required"
          : null,

      contactNumber: (value) =>
        !value
          ? "Contact Number is required"
          : null,

      saleItems: {
        medicineId: (value) =>
          !value
            ? "Medicine is required"
            : null,

        quantity: (value) =>
          value <= 0
            ? "Quantity must be positive"
            : null,
      },
    },
  });

  // ==================================================
  // NORMALIZE SALE
  // ==================================================

  const normalizeSale = (
    sale: any
  ): Sale => {
    const buyer =
      sale?.buyer ||
      sale?.customer ||
      sale?.patient ||
      {};

    const buyerName =
      getFirstValue(
        sale,
        [
          "buyerName",
          "customerName",
          "patientName",
          "buyer",
          "name",
        ],
        ""
      ) ||
      getFirstValue(
        buyer,
        [
          "name",
          "buyerName",
          "customerName",
          "patientName",
        ],
        "-"
      );

    const contactNumber =
      getFirstValue(
        sale,
        [
          "contactNumber",
          "contact",
          "phone",
          "phoneNumber",
          "mobile",
          "mobileNumber",
          "customerContact",
          "buyerContact",
        ],
        ""
      ) ||
      getFirstValue(
        buyer,
        [
          "contactNumber",
          "contact",
          "phone",
          "phoneNumber",
          "mobile",
          "mobileNumber",
        ],
        "-"
      );

    const totalAmount = Number(
      getFirstValue(
        sale,
        [
          "totalAmount",
          "total",
          "amount",
          "grandTotal",
          "totalPrice",
        ],
        0
      ) || 0
    );

    const saleDate =
      getFirstValue(
        sale,
        [
          "saleDate",
          "createdAt",
          "date",
          "soldDate",
        ],
        ""
      );

    return {
      id: Number(sale?.id ?? 0),

      buyerName:
        String(buyerName || "-"),

      contactNumber:
        String(contactNumber || "-"),

      totalAmount,

      saleDate:
        String(saleDate || ""),
    };
  };

  // ==================================================
  // FETCH SALES
  // ==================================================

  const fetchData = async () => {
    setLoading(true);

    try {
      const response = await getAllSales();

      console.log(
        "========== ALL SALES API =========="
      );

      console.log(response);

      const result = getResponseData(response);

      const salesArray =
        Array.isArray(result)
          ? result
          : [];

      console.log(
        "Sales array:",
        salesArray
      );

      /*
       * First normalize whatever getAllSales()
       * gives us.
       */
      let normalizedSales =
        salesArray.map(
          normalizeSale
        );

      /*
       * If contact/amount are missing,
       * load the individual sale.
       *
       * This keeps the changes ONLY inside
       * Sales.tsx.
       */
      normalizedSales =
        await Promise.all(
          normalizedSales.map(
            async (sale, index) => {
              try {
                const original =
                  salesArray[index];

                const needsDetails =
                  sale.contactNumber === "-" ||
                  sale.totalAmount === 0;

                if (
                  !needsDetails ||
                  !sale.id
                ) {
                  return sale;
                }

                const detailResponse =
                  await getSale(
                    sale.id
                  );

                const detail =
                  getResponseData(
                    detailResponse
                  );

                console.log(
                  `Sale ${sale.id} details:`,
                  detail
                );

                const detailedSale =
                  normalizeSale(
                    detail
                  );

                return {
                  ...sale,

                  buyerName:
                    detailedSale.buyerName !== "-"
                      ? detailedSale.buyerName
                      : sale.buyerName,

                  contactNumber:
                    detailedSale.contactNumber !== "-"
                      ? detailedSale.contactNumber
                      : sale.contactNumber,

                  totalAmount:
                    detailedSale.totalAmount > 0
                      ? detailedSale.totalAmount
                      : sale.totalAmount,

                  saleDate:
                    detailedSale.saleDate ||
                    sale.saleDate,
                };
              } catch (error) {
                console.error(
                  `Failed to load sale ${sale.id}`,
                  error
                );

                return sale;
              }
            }
          )
        );

      console.log(
        "FINAL SALES TABLE DATA:",
        normalizedSales
      );

      setData(
        normalizedSales
      );
    } catch (err: any) {
      console.error(
        "Sales fetch error:",
        err
      );

      setData([]);

      errorNotification(
        err?.response?.data?.errorMessage ||
        "Failed to fetch sales"
      );
    } finally {
      setLoading(false);
    }
  };

  // ==================================================
  // FETCH MEDICINES
  // ==================================================

  const fetchMedicines = () => {
    getAllMedicines()
      .then((res: any) => {
        console.log(
          "Medicine response:",
          res
        );

        const result =
          getResponseData(res);

        const list =
          Array.isArray(result)
            ? result
            : [];

        setMedicines(list);

        const map: Record<string, any> =
          {};

        list.forEach(
          (medicine: any) => {
            map[
              String(medicine.id)
            ] = medicine;
          }
        );

        setMedicineMap(map);
      })
      .catch((err: any) => {
        console.error(
          "Medicine fetch error:",
          err
        );

        setMedicines([]);

        setMedicineMap({});

        errorNotification(
          "Failed to fetch medicines"
        );
      });
  };

  // ==================================================
  // FETCH STOCK
  // ==================================================

  const fetchStocks = () => {
    getAllStocks()
      .then((res: any) => {
        console.log(
          "Stock response:",
          res
        );

        const result =
          getResponseData(res);

        const stocks =
          Array.isArray(result)
            ? result
            : [];

        const map: Record<string, number> =
          {};

        stocks.forEach(
          (stock: any) => {
            const medicineId =
              String(
                stock.medicineId ??
                stock.medicine?.id ??
                ""
              );

            const quantity =
              Number(
                stock.remainingQuantity ??
                stock.quantity ??
                0
              );

            if (
              !map[medicineId]
            ) {
              map[medicineId] = 0;
            }

            map[medicineId] +=
              quantity;
          }
        );

        console.log(
          "Stock map:",
          map
        );

        setStockMap(map);
      })
      .catch((err: any) => {
        console.error(
          "Stock fetch error:",
          err
        );

        setStockMap({});

        errorNotification(
          "Failed to fetch stock"
        );
      });
  };

  // ==================================================
  // INITIAL LOAD
  // ==================================================

  useEffect(() => {
    fetchData();

    fetchMedicines();

    fetchStocks();
  }, []);

  // ==================================================
  // SEARCH
  // ==================================================

  const onGlobalFilterChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value =
      e.target.value;

    const updatedFilters = {
      ...filters,
    };

    (
      updatedFilters.global as any
    ).value = value;

    setFilters(
      updatedFilters
    );

    setGlobalFilterValue(
      value
    );
  };

  // ==================================================
  // SUBMIT SALE
  // ==================================================
const handleSubmit = (values: SaleForm) => {
  for (const item of values.saleItems) {
    const availableStock =
      stockMap[item.medicineId] ?? 0;

    if (item.quantity > availableStock) {
      const medicine =
        medicineMap[item.medicineId];

      errorNotification(
        `Only ${availableStock} units of ${
          medicine?.name ?? "medicine"
        } are available`
      );

      return;
    }
  }

  setLoading(true);

  const payload = {
    prescriptionId: null,
    buyerName: values.buyerName,
    buyerContact: values.contactNumber,
    totalAmount: getTotalAmount(),
    saleItems: values.saleItems.map((item) => ({
      medicineId: Number(item.medicineId),
      quantity: Number(item.quantity),
    })),
  };

  console.log("SALE PAYLOAD =", payload);

  AddSale(payload)
    .then(() => {
      successNotification(
        "Medicine sold successfully"
      );

      form.reset();

      setEdit(false);

      fetchData();

      fetchStocks();
    })
    .catch((err: any) => {
      console.error(err);

      errorNotification(
        err?.response?.data?.errorMessage ??
          "Failed to sell medicine"
      );
    })
    .finally(() => {
      setLoading(false);
    });
};
  // ==================================================
  // CANCEL
  // ==================================================

  const cancel = () => {
    form.reset();

    setEdit(false);
  };

  // ==================================================
  // MEDICINE SELECT DATA
  // ==================================================

  const medicineSelectData =
    medicines.map(
      (medicine) => ({
        value:
          String(
            medicine.id
          ),

        label:
          capitalizeFirstLetter(
            medicine.name
          ),

        manufacturer:
          medicine.manufacturer,

        dosage:
          medicine.dosage,
      })
    );

  // ==================================================
  // MEDICINE DROPDOWN OPTION
  // ==================================================

  const renderMedicineOption = ({
    option,
    checked,
  }: any) => {
    return (
      <div
        className="
          w-full
          flex
          items-center
          justify-between
        "
      >
        <div
          className="
            flex
            flex-col
          "
        >
          <span
            className="
              font-medium
            "
          >
            {option.label}
          </span>

          <span
            className="
              text-xs
              text-gray-500
            "
          >
            {option.manufacturer}
            {" • "}
            {option.dosage}
          </span>
        </div>

        {checked && (
          <span
            className="
              text-teal-500
              font-bold
            "
          >
            ✓
          </span>
        )}
      </div>
    );
  };

  // ==================================================
  // GET STOCK
  // ==================================================

  const getMedicineStock = (
    medicineId: string
  ) => {
    return (
      stockMap[
        String(medicineId)
      ] ?? 0
    );
  };

  // ==================================================
  // GET ITEM TOTAL
  // ==================================================

  const getItemTotal = (
    item: SaleItem
  ) => {
    const medicine =
      medicineMap[
        String(
          item.medicineId
        )
      ];

    if (!medicine) {
      return 0;
    }

    return (
      Number(
        item.quantity ?? 0
      ) *
      Number(
        medicine.unitPrice ??
        medicine.price ??
        0
      )
    );
  };

  // ==================================================
  // GET TOTAL AMOUNT
  // ==================================================

  const getTotalAmount = () => {
    return form.values.saleItems.reduce(
      (
        total,
        item
      ) => {
        return (
          total +
          getItemTotal(
            item
          )
        );
      },
      0
    );
  };

  // ==================================================
  // FORMAT DATE
  // ==================================================

  const formatDate = (
    value: string
  ) => {
    if (!value) {
      return "-";
    }

    const date =
      new Date(value);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return value;
    }

    return date.toLocaleString(
      "en-IN",
      {
        day: "numeric",
        month: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
      }
    );
  };

  // ==================================================
  // VIEW SALE
  // ==================================================

  const viewSale = async (
    rowData: Sale
  ) => {
    setViewModalOpen(true);

    setViewLoading(true);

    setSelectedSale(
      rowData
    );

    setSelectedSaleItems([]);

    try {
      console.log(
        "Opening sale:",
        rowData
      );

      // -----------------------------------------------
      // GET SALE
      // -----------------------------------------------

      const saleResponse =
        await getSale(
          rowData.id
        );

      console.log(
        "GET SALE RESPONSE:",
        saleResponse
      );

      const saleData =
        getResponseData(
          saleResponse
        );

      const normalized =
        normalizeSale(
          saleData
        );

      /*
       * Keep table values if detail API
       * does not return them.
       */
      const finalSale: Sale = {
        id:
          normalized.id ||
          rowData.id,

        buyerName:
          normalized.buyerName !== "-"
            ? normalized.buyerName
            : rowData.buyerName,

        contactNumber:
          normalized.contactNumber !== "-"
            ? normalized.contactNumber
            : rowData.contactNumber,

        totalAmount:
          normalized.totalAmount > 0
            ? normalized.totalAmount
            : rowData.totalAmount,

        saleDate:
          normalized.saleDate ||
          rowData.saleDate,
      };

      setSelectedSale(
        finalSale
      );

      // -----------------------------------------------
      // GET SALE ITEMS
      // -----------------------------------------------

      const itemsResponse =
        await getAllSaleItems(
          rowData.id
        );

      console.log(
        "GET SALE ITEMS RESPONSE:",
        itemsResponse
      );

      const itemsData =
        getResponseData(
          itemsResponse
        );

      let items: SaleDetailItem[] =
        Array.isArray(itemsData)
          ? itemsData
          : [];

      /*
       * Some APIs return:
       *
       * {
       *   data: [...]
       * }
       *
       * or:
       *
       * {
       *   saleItems: [...]
       * }
       */
      if (
        !Array.isArray(items) &&
        Array.isArray(
          itemsData?.saleItems
        )
      ) {
        items =
          itemsData.saleItems;
      }

      setSelectedSaleItems(
        items
      );

      /*
       * If totalAmount was not returned
       * by the backend, calculate it from
       * sale items.
       */
      if (
        finalSale.totalAmount === 0 &&
        items.length > 0
      ) {
        const calculatedTotal =
          items.reduce(
            (
              total,
              item
            ) => {
              const quantity =
                Number(
                  item.quantity ??
                  0
                );

              const unitPrice =
                Number(
                  item.unitPrice ??
                  item.price ??
                  item.medicine?.unitPrice ??
                  item.medicine?.price ??
                  0
                );

              const itemTotal =
                Number(
                  item.totalPrice ??
                  item.amount ??
                  quantity *
                    unitPrice
                );

              return (
                total +
                itemTotal
              );
            },
            0
          );

        if (
          calculatedTotal > 0
        ) {
          setSelectedSale(
            {
              ...finalSale,
              totalAmount:
                calculatedTotal,
            }
          );
        }
      }
    } catch (error: any) {
      console.error(
        "View sale error:",
        error
      );

      errorNotification(
        error?.response?.data?.errorMessage ||
        "Failed to load sale details"
      );
    } finally {
      setViewLoading(false);
    }
  };

  // ==================================================
  // TABLE HEADER
  // ==================================================

  const renderHeader = () => (
    <div
      className="
        flex
        flex-wrap
        gap-2
        justify-between
        items-center
        w-full
      "
    >
      <Button
        variant="filled"
        color="teal"
        leftSection={
          <IconPlus
            size={16}
          />
        }
        onClick={() => {
          form.reset();

          setEdit(true);
        }}
      >
        Sell Medicine
      </Button>

      <TextInput
        leftSection={
          <IconSearch
            size={16}
          />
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

  // ==================================================
  // RETURN
  // ==================================================

  return (
    <div>
      {/* ==================================================
          SALES TABLE
      ================================================== */}

      {!edit ? (
        <DataTable
          value={data}
          loading={loading}
          filters={filters}
          globalFilterFields={[
            "buyerName",
            "contactNumber",
            "totalAmount",
            "saleDate",
          ]}
          header={
            renderHeader()
          }
          paginator
          rows={10}
          rowsPerPageOptions={[
            10,
            25,
            50,
          ]}
          paginatorTemplate="
            FirstPageLink
            PrevPageLink
            PageLinks
            NextPageLink
            LastPageLink
            CurrentPageReport
            RowsPerPageDropdown
          "
          currentPageReportTemplate="
            Showing {first} to {last}
            of {totalRecords} entries
          "
          emptyMessage="No sales found."
          stripedRows
        >
          {/* BUYER */}

          <Column
            field="buyerName"
            header="Buyer"
            sortable
            body={(rowData: Sale) =>
              rowData.buyerName || "-"
            }
          />

          {/* CONTACT */}

          <Column
            field="contactNumber"
            header="Contact"
            sortable
            body={(rowData: Sale) =>
              rowData.contactNumber || "-"
            }
          />

          {/* TOTAL AMOUNT */}

          <Column
            field="totalAmount"
            header="Total Amount"
            sortable
            body={(rowData: Sale) =>
              `₹${Number(
                rowData.totalAmount ?? 0
              ).toFixed(2)}`
            }
          />

          {/* SALE DATE */}

          <Column
            field="saleDate"
            header="Sale Date"
            sortable
            body={(rowData: Sale) =>
              formatDate(
                rowData.saleDate
              )
            }
          />

          {/* ACTION */}

          <Column
            header="Action"
            body={(rowData: Sale) => (
              <ActionIcon
                variant="filled"
                color="teal"
                onClick={() =>
                  viewSale(
                    rowData
                  )
                }
              >
                <IconEye
                  size={18}
                />
              </ActionIcon>
            )}
          />
        </DataTable>
      ) : (
        /* ==================================================
           SALE FORM
        ================================================== */

        <form
          onSubmit={form.onSubmit(
            handleSubmit
          )}
        >
          {/* ==================================================
              BUYER INFORMATION
          ================================================== */}

          <Fieldset
            legend={
              <span
                className="
                  text-lg
                  font-medium
                  text-primary-500
                "
              >
                Buyer information
              </span>
            }
            radius="md"
          >
            <div
              className="
                grid
                grid-cols-2
                gap-4
              "
            >
              <TextInput
                label="Buyer Name"
                placeholder="Enter buyer name"
                withAsterisk
                {...form.getInputProps(
                  "buyerName"
                )}
              />

              <TextInput
                label="Contact Number"
                placeholder="Enter contact number"
                withAsterisk
                {...form.getInputProps(
                  "contactNumber"
                )}
              />
            </div>
          </Fieldset>

          {/* ==================================================
              MEDICINE INFORMATION
          ================================================== */}

          <Fieldset
            className="mt-5"
            legend={
              <span
                className="
                  text-lg
                  font-medium
                  text-primary-500
                "
              >
                Medicine information
              </span>
            }
            radius="md"
          >
            {/* HEADERS */}

            <div
              className="
                grid
                grid-cols-6
                gap-4
                mb-2
                text-sm
                font-medium
                text-gray-600
              "
            >
              <div className="col-span-2">
                Medicine
              </div>

              <div>
                Quantity
              </div>

              <div>
                Stock
              </div>

              <div>
                Total
              </div>

              <div></div>
            </div>

            {/* ROWS */}

            <div className="grid gap-5">
              {form.values.saleItems.map(
                (
                  item,
                  index
                ) => {
                  const availableStock =
                    getMedicineStock(
                      item.medicineId
                    );

                  return (
                    <div
                      key={index}
                      className="
                        grid
                        grid-cols-6
                        gap-4
                        items-start
                      "
                    >
                      {/* MEDICINE */}

                      <div
                        className="
                          col-span-2
                        "
                      >
                        <Select
                          placeholder="Select medicine"
                          withAsterisk
                          searchable
                          data={medicineSelectData.filter(
                            (
                              medicine
                            ) => {
                              const selectedInOtherRows =
                                form.values.saleItems.some(
                                  (
                                    saleItem,
                                    saleIndex
                                  ) =>
                                    saleIndex !==
                                      index &&
                                    saleItem.medicineId ===
                                      medicine.value
                                );

                              return (
                                medicine.value ===
                                  item.medicineId ||
                                !selectedInOtherRows
                              );
                            }
                          )}
                          renderOption={
                            renderMedicineOption
                          }
                          {...form.getInputProps(
                            `saleItems.${index}.medicineId`
                          )}
                        />

                        {item.medicineId && (
                          <div
                            className="
                              mt-2
                              text-xs
                              text-gray-600
                            "
                          >
                            <span className="font-medium">
                              Manufacturer:
                            </span>{" "}
                            {
                              medicineMap[
                                item.medicineId
                              ]?.manufacturer ||
                              "-"
                            }

                            <span className="mx-2">
                              •
                            </span>

                            <span className="font-medium">
                              Dosage:
                            </span>{" "}
                            {
                              medicineMap[
                                item.medicineId
                              ]?.dosage ||
                              "-"
                            }
                          </div>
                        )}
                      </div>

                      {/* QUANTITY */}

                      <div>
                        <NumberInput
                          min={1}
                          max={
                            availableStock >
                            0
                              ? availableStock
                              : undefined
                          }
                          placeholder="Qty"
                          disabled={
                            !item.medicineId
                          }
                          withAsterisk
                          {...form.getInputProps(
                            `saleItems.${index}.quantity`
                          )}
                        />
                      </div>

                      {/* STOCK */}

                      <div
                        className="
                          flex
                          items-center
                          min-h-[36px]
                        "
                      >
                        {item.medicineId ? (
                          <Badge
                            color={
                              availableStock >
                              0
                                ? "green"
                                : "red"
                            }
                            size="lg"
                          >
                            {
                              availableStock
                            }
                          </Badge>
                        ) : (
                          <span className="text-gray-400">
                            -
                          </span>
                        )}
                      </div>

                      {/* TOTAL */}

                      <div
                        className="
                          flex
                          items-center
                          min-h-[36px]
                          font-medium
                        "
                      >
                        {item.medicineId
                          ? `₹${getItemTotal(
                              item
                            ).toFixed(2)}`
                          : "₹0.00"}
                      </div>

                      {/* DELETE */}

                      <div
                        className="
                          flex
                          justify-end
                          min-h-[36px]
                          items-center
                        "
                      >
                        <ActionIcon
                          color="red"
                          size="lg"
                          disabled={
                            form.values
                              .saleItems
                              .length ===
                            1
                          }
                          onClick={() =>
                            form.removeListItem(
                              "saleItems",
                              index
                            )
                          }
                        >
                          <IconTrash
                            size={18}
                          />
                        </ActionIcon>
                      </div>
                    </div>
                  );
                }
              )}
            </div>

            {/* ADD MORE */}

            <div
              className="
                flex
                justify-center
                mt-5
              "
            >
              <Button
                type="button"
                variant="outline"
                color="teal"
                leftSection={
                  <IconPlus
                    size={16}
                  />
                }
                onClick={() =>
                  form.insertListItem(
                    "saleItems",
                    {
                      medicineId:
                        "",
                      quantity:
                        0,
                    }
                  )
                }
              >
                Add more
              </Button>
            </div>
          </Fieldset>

          {/* TOTAL */}

          <div
            className="
              flex
              justify-end
              mt-5
            "
          >
            <div
              className="
                text-lg
                font-semibold
              "
            >
              Total Amount: ₹
              {getTotalAmount().toFixed(2)}
            </div>
          </div>

          {/* BUTTONS */}

          <div
            className="
              flex
              items-center
              justify-center
              gap-5
              mt-6
            "
          >
            <Button
              loading={loading}
              type="submit"
              color="teal"
            >
              Sell Medicine
            </Button>

            <Button
              loading={loading}
              type="button"
              color="red"
              onClick={cancel}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {/* ==================================================
          SALE DETAILS MODAL
      ================================================== */}

      <Modal
        opened={viewModalOpen}
        onClose={() =>
          setViewModalOpen(false)
        }
        title="Sale Details"
        size="lg"
        centered
      >
        {viewLoading ? (
          <div
            className="
              py-10
              text-center
              text-gray-500
            "
          >
            Loading sale details...
          </div>
        ) : selectedSale ? (
          <div>
            {/* BUYER DETAILS */}

            <div
              className="
                grid
                grid-cols-2
                gap-4
                mb-6
              "
            >
              <div>
                <div
                  className="
                    text-sm
                    text-gray-500
                  "
                >
                  Buyer
                </div>

                <div
                  className="
                    font-semibold
                    text-lg
                  "
                >
                  {
                    selectedSale.buyerName
                  }
                </div>
              </div>

              <div>
                <div
                  className="
                    text-sm
                    text-gray-500
                  "
                >
                  Contact
                </div>

                <div
                  className="
                    font-semibold
                    text-lg
                  "
                >
                  {
                    selectedSale.contactNumber
                  }
                </div>
              </div>

              <div>
                <div
                  className="
                    text-sm
                    text-gray-500
                  "
                >
                  Sale Date
                </div>

                <div
                  className="
                    font-semibold
                  "
                >
                  {formatDate(
                    selectedSale.saleDate
                  )}
                </div>
              </div>

              <div>
                <div
                  className="
                    text-sm
                    text-gray-500
                  "
                >
                  Total Amount
                </div>

                <div
                  className="
                    font-semibold
                    text-lg
                    text-teal-600
                  "
                >
                  ₹
                  {Number(
                    selectedSale.totalAmount ??
                      0
                  ).toFixed(2)}
                </div>
              </div>
            </div>

            {/* MEDICINES */}

            <div
              className="
                text-lg
                font-semibold
                mb-3
              "
            >
              Medicines
            </div>

            {selectedSaleItems.length ===
            0 ? (
              <div
                className="
                  py-5
                  text-center
                  text-gray-500
                "
              >
                No sale items found.
              </div>
            ) : (
              <div
                className="
                  border
                  rounded-md
                  overflow-hidden
                "
              >
                <table
                  className="
                    w-full
                    text-sm
                  "
                >
                  <thead
                    className="
                      bg-gray-50
                    "
                  >
                    <tr>
                      <th
                        className="
                          text-left
                          p-3
                        "
                      >
                        Medicine
                      </th>

                      <th
                        className="
                          text-center
                          p-3
                        "
                      >
                        Qty
                      </th>

                      <th
                        className="
                          text-right
                          p-3
                        "
                      >
                        Unit Price
                      </th>

                      <th
                        className="
                          text-right
                          p-3
                        "
                      >
                        Total
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {selectedSaleItems.map(
                      (
                        item,
                        index
                      ) => {
                        const medicine =
                          item.medicine ||
                          medicineMap[
                            String(
                              item.medicineId ??
                                ""
                            )
                          ];

                        const medicineName =
                          item.medicineName ||
                          medicine?.name ||
                          "-";

                        const quantity =
                          Number(
                            item.quantity ??
                              0
                          );

                        const unitPrice =
                          Number(
                            item.unitPrice ??
                              item.price ??
                              medicine?.unitPrice ??
                              medicine?.price ??
                              0
                          );

                        const itemTotal =
                          Number(
                            item.totalPrice ??
                              item.amount ??
                              quantity *
                                unitPrice
                          );

                        return (
                          <tr
                            key={
                              item.id ??
                              index
                            }
                            className="
                              border-t
                            "
                          >
                            <td
                              className="
                                p-3
                              "
                            >
                              <div
                                className="
                                  font-medium
                                "
                              >
                                {
                                  medicineName
                                }
                              </div>

                              {medicine && (
                                <div
                                  className="
                                    text-xs
                                    text-gray-500
                                  "
                                >
                                  {
                                    medicine.manufacturer
                                  }

                                  {" • "}

                                  {
                                    medicine.dosage
                                  }
                                </div>
                              )}
                            </td>

                            <td
                              className="
                                p-3
                                text-center
                              "
                            >
                              {
                                quantity
                              }
                            </td>

                            <td
                              className="
                                p-3
                                text-right
                              "
                            >
                              ₹
                              {unitPrice.toFixed(
                                2
                              )}
                            </td>

                            <td
                              className="
                                p-3
                                text-right
                                font-medium
                              "
                            >
                              ₹
                              {itemTotal.toFixed(
                                2
                              )}
                            </td>
                          </tr>
                        );
                      }
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* CLOSE */}

            <div
              className="
                flex
                justify-end
                mt-6
              "
            >
              <Button
                color="red"
                onClick={() =>
                  setViewModalOpen(
                    false
                  )
                }
              >
                Close
              </Button>
            </div>
          </div>
        ) : (
          <div>
            No sale selected.
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Sales;