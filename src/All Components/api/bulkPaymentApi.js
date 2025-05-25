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

export const addSinglePayment = async (paymentData) => {
    const token = localStorage.getItem("Access Token");
    const response = await axios.post(`${config.hostedUrl}/payment/addpayment`, 
        paymentData,
        {
            headers: {
                Authorization: token,
                "Content-Type": "application/json",
            }
        });
    return response.data;
};

export const checkPaymentStatus = async (paymentId) => {
    const token = localStorage.getItem("Access Token");
    const response = await axios.get(`${config.hostedUrl}/payment/checkPaymentStatusById/${paymentId}`, {
        headers: {
            Authorization: token,
        }
    });
    return response.data;
};