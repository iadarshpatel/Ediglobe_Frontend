import config from "../../config.js";
import axios from "axios";
const token = localStorage.getItem("Access Token");

export const fetchBirthdays = async () => {
    const token = localStorage.getItem("Access Token");
    const response = await axios.get(`${config.hostedUrl}/employee/allemployees`, {headers: {
        Authorization: token
    }});
    return response.data;
};
