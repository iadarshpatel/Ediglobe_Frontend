import config from "../../config.js";
import axios from "axios";

export const bulkStudentPayment = async (formData) => {
    const token = localStorage.getItem("Access Token");
    const response = await axios.post(`${config.hostedUrl}/payment/bulkUploadStudentPayments`, 
        formData,
        {
            headers:
            {
                "Content-Type": "multipart/form-data",
                Authorization: token
            }
        });
    return response.data;
};

export const bulkPostPaymentUpdate = async (formData) => {
    const token = localStorage.getItem("Access Token");
    const response = await axios.post(`${config.hostedUrl}/payment/bulkUploadPostSales`, 
        formData,
        {
            headers:
            {
                "Content-Type": "multipart/form-data",
                Authorization: token
            }
        });
    return response.data;
};