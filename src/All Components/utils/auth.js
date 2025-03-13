import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setSelectedRole } from "../redux/slice/roles";

const useLogout = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const handleLogout = () => {
        localStorage.removeItem('Access Token');
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('loginTime');
        localStorage.removeItem('Role');
        dispatch(setSelectedRole(''));
        navigate('/Employeelogin', { replace: true });
    };

    return handleLogout;
};

export default useLogout;
