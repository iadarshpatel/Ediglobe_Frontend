import axios from 'axios';
import { useEffect, useState } from 'react';
import config from "../../config.js";
import { fetchEmployeesDetails } from "../redux/slice/employeeSlice.js";
import { useDispatch, useSelector } from "react-redux";
import { setNotification } from "../redux/slice/notifications.js";

const NotificationApi = () => {
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const allDetails = useSelector(state => state.employeesDetails);
  const { Employee_Id, Department } = allDetails.data || {};
  const token = localStorage.getItem("Access Token");
  
  useEffect(() => {
    dispatch(fetchEmployeesDetails());
  }, [dispatch]);

  useEffect(() => {
    if (!Employee_Id || !Department){
      return;
    };
    const fetchPostAnnouncement = async () => {
      try {
        setLoading(true);
        const requestData = { Employee_Id, Department };
        const response = await axios.get(`${config.hostedUrl}/notification/getNotification`, {
          headers: {
            Authorization: token,
          },
          params: requestData,
        });
        dispatch(setNotification(response.data));
        setLoading(false);
      } catch (error) {
        console.error("Error fetching Announcement Data:", error);
        setLoading(false);
      }
    };
    fetchPostAnnouncement();
  }, [Employee_Id, Department, dispatch]);

  return null;
};

export default NotificationApi;
