import axiosInstance from "../Interceptor/AxiosInterceptor";

const addStock = async (data: any) => {
  const response = await axiosInstance.post(
    "/pharmacy/inventory/add",
    data
  );
  return response.data;
};

const getStock = async (id: any) => {
  const response = await axiosInstance.get(
    `/pharmacy/inventory/get/${id}`
  );
  return response.data;
};

const getAllStocks = async () => {
  const response = await axiosInstance.get(
    "/pharmacy/inventory/getAll"
  );
  return response.data;
};

const updateStock = async (data: any) => {
  const response = await axiosInstance.put(
    "/pharmacy/inventory/update",
    data
  );
  return response.data;
};

export {
  addStock,
  getStock,
  getAllStocks,
  updateStock,
};