import config from "../../config.js";
import axios from "axios";

export const fetchAttendanceByEmployeeId = async (Employee_Id) => {
    const token = localStorage.getItem("Access Token");
    const response = await axios.get(`${config.hostedUrl}/attendance/punches/${Employee_Id}`, {
        headers: {
            Authorization: token,
        }
    });
    return response;
}

export const clockIn = async (clockInlog) => {
    const token = localStorage.getItem("Access Token");
    const response = await axios.post(`${config.hostedUrl}/attendance/punches`, clockInlog, {
        headers: {
            Authorization: token,
        }
    });
    return response;
};

export const clockOut = async (newLog) => {
    const token = localStorage.getItem("Access Token");
    const response = await axios.post(`${config.hostedUrl}/attendance/punches`, newLog, {
        headers: {
            Authorization: token,
        }
    });
    return response;
};