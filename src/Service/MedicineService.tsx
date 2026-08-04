import axiosInstance from "../Interceptor/AxiosInterceptor";

const AddMedicine = async (data: any) => {
  return await axiosInstance
    .post("/pharmacy/medicines/add", data)
    .then((response: any) => response.data)
    .catch((error: any) => {
      throw error;
    });
};

const getMedicine = async (id: any) => {
  return axiosInstance
    .get(`/pharmacy/medicines/get/${id}`)
    .then((response: any) => response.data)
    .catch((error: any) => {
      throw error;
    });
};

const getAllMedicines = async () => {
  return axiosInstance
    .get("/pharmacy/medicines/getAll")   // capital A — was lowercase "getall"
    .then((response: any) => response.data)
    .catch((error: any) => {
      throw error;
    });
};

const updateMedicine = async (data: any) => {
  return axiosInstance
    .put("/pharmacy/medicines/update", data)
    .then((response: any) => response.data)
    .catch((error: any) => {
      throw error;
    });
};

export {
  AddMedicine,
  getMedicine,
  getAllMedicines,
  updateMedicine,
};