import { useEffect, useState } from 'react';
import { Button, Card, Dialog, DialogFooter, DialogHeader, Typography } from '@material-tailwind/react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from "react-redux";
import { fetchEmployeesDetails } from '../../redux/slice/employeeSlice'
import { MdEmail } from "react-icons/md";
import { FaUserCheck, FaSquarePhone, FaRegCalendarCheck } from "react-icons/fa6";
import { BiSolidSelectMultiple } from "react-icons/bi";
import { MdOutlineError } from "react-icons/md";
import { Hourglass } from 'react-loader-spinner';
import { TicketIcon } from '@heroicons/react/24/solid';
import { toastConfig } from '../../utils/toastConfig';
import { Toaster, toast } from 'react-hot-toast';
import { Link } from "react-router-dom";
import BulkStudentPayments from './bulkStudentPayments';
import BulkPostPaymentUpdate from './bulkPostPaymentUpdates';
import { addSinglePayment, checkPaymentStatus } from '../../api/bulkPaymentApi';

const SinglePayment = () => {
    const [paymentId, setPaymentId] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [bulkPaymentSize, setBulkPaymentSize] = useState(false);
    const [postPaymentSize, setPostPaymentSize] = useState(false);
    const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
    const [selectedEmployeeName, setSelectedEmployeeName] = useState('');

    const handleOpenForBulkPayment = (value) => setBulkPaymentSize(value);
    const handleOpenForPostPayment = (value) => setPostPaymentSize(value);

    const { allSelectedEmployee } = useSelector((state) => state.allEmployees);

    const allDetails = useSelector(state => state.employeesDetails);

    const { Employee_Id, Employee_Name } = allDetails.data || {};

    const dispatch = useDispatch();
    const { register, handleSubmit, setValue, reset, formState: { errors, isSubmitting } } = useForm();

    const [employeeDetails, setEmployeeDetails] = useState({
        Employee_Id: '',
        Employee_Name: ''
    });

    const handlePaymentIdChange = (e) => {
        setPaymentId(e.target.value);
        setIsLoading(false);
    };
    const openBulkImportDialog = () => {
        handleOpenForBulkPayment("xxl");
    }
    const openBulkPostPayment = () => {
        handleOpenForPostPayment("xxl");
    }
    const CheckPaymentIdStatus = async () => {
        try {
            if (!paymentId || paymentId.trim() === "") {
                toast.error("PaymentId is invalid or blank", toastConfig.error);
                return;
            }
            setIsLoading(true);
            const response = await checkPaymentStatus(paymentId);
            if (response && response.success === true) {
                toast.success("Payment Already Added", toastConfig.success);
                setPaymentId("");
            } else {
                toast.error("No data found.", toastConfig.error);
                setPaymentId("");
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message;
            toast.error(errorMessage, toastConfig.error);
        } finally {
            setIsLoading(false);
        }
    }
    const formatDateTime = () => {
        const date = new Date();
        const todayDate = date.toLocaleDateString("en-US", { day: 'numeric', month: 'short', year: 'numeric' }) + ' ' + date.toLocaleDateString("en-US", { weekday: 'long' });
        return todayDate;
    };

    useEffect(() => {
        dispatch(fetchEmployeesDetails());
    }, [dispatch]);

    useEffect(() => {
        if (Employee_Id && Employee_Name) {
            setEmployeeDetails({ Employee_Id, Employee_Name });
            setValue("Employee_Id", Employee_Id);
            setValue("Employee_Name", Employee_Name);
        }
    }, [Employee_Id, Employee_Name, setValue]);

    const onSubmit = async (data) => {
        const amountPending = data.amountPitched - data.amountPaid;
        if (data.amountPaid > data.amountPitched) {
            toast.error("Amount paid cannot be greater than amount pitched", toastConfig.error);
            return;
        }
        const employeeDetails = {
            Employee_Id: data.employeeId,
            Employee_Name: data.employeeName
        };

        const paymentDetails = {
            studentName: data.studentName,
            studentEmail: data.studentPersonalEmail,
            studentPhone: data.studentPhone,
            studentWhatsAppNumber: data.studentWhatsAppNumber,
            paymentId: data.paymentId,
            amountPitched: data.amountPitched,
            amountPaid: data.amountPaid,
            domainOpted: data.domainOpted,
            paymentDate: data.PaymentDate
        };

        const postPaymentDetails = {
            amountPending: amountPending,
            lastDate: data.lastDate,
            paymentStatus: data.paymentStatus
        };
        const dataWithDate = {
            employeeDetails,
            paymentDetails,
            postPaymentDetails,
        };
        try {
            const response = await addSinglePayment(dataWithDate);
            toast.success(response.message, toastConfig.success);
            reset();
            setSelectedEmployeeId('');
            setSelectedEmployeeName('');
        } catch (error) {
            if (error.response?.status === 409) {
                toast.error("This payment already exists. Please check the payment ID.", toastConfig.error);
            } else {
                const errorMessage = error.response?.data?.error || 'Failed to update payment data';
                toast.error(errorMessage, toastConfig.error);
            }
        }
    };

    const handleEmployeeName = (e) => {
        const selectedName = e.target.value;
        const selectedEmployee = allSelectedEmployee.find(emp => emp.Employee_Name === selectedName);
        setSelectedEmployeeId(selectedEmployee?.Employee_Id || '');
        setSelectedEmployeeName(selectedEmployee?.Employee_Name || '')
        setValue("employeeId", selectedEmployee?.Employee_Id || '');
        setValue("employeeName", selectedEmployee?.Employee_Name);
    }

    const employeeEmojis = {
        "Sales": "💼",
        "Admin": "⚙️",
        "Post Sales": "👨‍💻",
        "Employee": "👨‍💻",
        "Human Resource": "👥"
    };
    return (
        <>
            <div className="flex w-full h-full mt-1 opacity-1">
                <Card className="h-full w-full mx-2 opacity-1 bg-custom shadow-none">
                    <Toaster position="bottom-right" reverseOrder={false} />
                    <div className="w-full flex flex-col sm:flex-row gap-2 mt-1 pt-3 z-10 px-4 rounded-border bg-transparent">
                        <div className="w-full sm:w-1/2 mb-3">
                            <Typography variant="md" color="blue-gray" className="font-bold">
                                Check your Payment Status:
                            </Typography>
                            <div className="relative flex flex-col gap-2 md:flex-row items-center w-full">
                                <div className="relative w-full">
                                    <FaUserCheck className="absolute left-3 top-1/2 transform -translate-y-1/2 h-7 w-7 p-1 rounded-lg text-black" />
                                    <input
                                        type="text"
                                        placeholder="Enter student paymentId"
                                        value={paymentId}
                                        onChange={handlePaymentIdChange}
                                        className="w-full py-2.5 pl-10 pr-3 bg-transparent placeholder:text-slate-400 text-slate-600 text-sm border border-gray-400 rounded-md transition duration-300 ease focus:outline-none focus:border-black-400 hover:border-black-300 shadow-sm focus:shadow-lg focus:shadow-gray-400"
                                    />
                                </div>
                                <Button
                                    className="w-full md:w-auto bg-black text-white rounded-lg"
                                    type="button"
                                    onClick={CheckPaymentIdStatus}>
                                    {isLoading ? (
                                        <Hourglass
                                            visible={true}
                                            height="20"
                                            width="16"
                                            ariaLabel="hourglass-loading"
                                            colors={["white"]}
                                        />
                                    ) : (
                                        "Check"
                                    )}
                                </Button>
                            </div>
                            <Typography variant="small" className="font-normal text-black opacity-80 mt-2">
                                <b style={{ color: "red", fontWeight: "bold", backgroundColor: "white" }}>Note:</b>
                                <span> Check the presence of <mark>payment ID</mark> into Database.</span>
                            </Typography>
                        </div>
                        <div className="w-full sm:w-1/2 mb-3  flex items-center">
                            <div className="relative p-3 flex flex-col justify-evenly gap-2 md:flex-row items-center w-full">
                                <Button
                                    className="w-full md:w-auto bg-black text-white rounded-lg"
                                    type="button"
                                    onClick={openBulkImportDialog}>
                                    Add Bulk Payment
                                </Button>
                                <Button
                                    className="w-full md:w-auto bg-black text-white rounded-lg"
                                    type="button"
                                    onClick={openBulkPostPayment}>
                                    Update PostSales
                                </Button>
                            </div>
                        </div>
                        <Dialog
                            open={bulkPaymentSize === "xxl"}
                            size={bulkPaymentSize}
                            handler={handleOpenForBulkPayment}
                            className="h-3/4 overflow-y-auto m-2">
                            <DialogHeader className="text-center sm:text-left">
                                <h1 className="flex">
                                    Bulk Upload Payment
                                </h1>
                                <div className="absolute right-4">
                                    <Button className="bg-red-600 w-auto py-4 px-4 hover:bg-red-200" onClick={() => handleOpenForBulkPayment(null)}>
                                        <span>Cancel</span>
                                    </Button>
                                </div>
                            </DialogHeader>
                            <hr className="w-full border-gray-400 my-2" />
                            <BulkStudentPayments />
                            <DialogFooter>
                                <Typography variant="sm" className="font-normal text-black opacity-80">
                                    <b style={{ color: "red", fontWeight: "bold", backgroundColor: "white" }}>Note: </b>
                                    This importer will import the following fields:
                                    <span className="text-black-600 italic">
                                        Employee_Id, studentName, studentEmail, studentPhone, studentWhatsAppNumber, paymentId, amountPitched, amountPaid, domainOpted, paymentDate, lastDate, paymentStatus
                                        <Link
                                            to="/sample-data"
                                            className="text-blue-900 font-bold underline ml-1"
                                        >
                                            Sample data
                                        </Link>
                                    </span>
                                </Typography>
                            </DialogFooter>
                        </Dialog>
                        <Dialog
                            open={postPaymentSize === "xxl"}
                            size={postPaymentSize}
                            handler={handleOpenForPostPayment}
                            className="h-3/4 overflow-y-auto m-2">
                            <DialogHeader className="text-center sm:text-left">
                                <h1 className="flex">
                                    Upload Post Payment
                                </h1>
                                <div className="absolute right-4">
                                    <Button className="bg-red-600 w-auto py-4 px-4 hover:bg-red-200" onClick={() => handleOpenForPostPayment(null)}>
                                        <span>Cancel</span>
                                    </Button>
                                </div>
                            </DialogHeader>
                            <hr className="w-full border-gray-400 my-2" />
                            <BulkPostPaymentUpdate />
                            <DialogFooter>
                                <Typography variant="sm" className="font-normal text-black opacity-80">
                                    <b style={{ color: "red", fontWeight: "bold", backgroundColor: "white" }}>Note: </b>
                                    This importer will import the following fields:
                                    <span className="text-black-600 italic">
                                        Employee_Id, studentName, studentEmail, studentPhone, studentWhatsAppNumber, paymentId, amountPitched, amountPaid, domainOpted, paymentDate, lastDate, paymentStatus
                                        <Link
                                            to="/sample-data"
                                            className="text-blue-900 font-bold underline ml-1"
                                        >
                                            Sample data
                                        </Link>
                                    </span>
                                </Typography>
                            </DialogFooter>
                        </Dialog>
                    </div>

                    {/* Add Payment Form */}
                    <div className="mt-1 pt-3 pb-4 z-10 px-4 rounded-border bg-transparent">
                        <form
                            onSubmit={handleSubmit(onSubmit)}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <div>
                                    <label htmlFor="text">
                                        <Typography
                                            variant="medium"
                                            color="blue-gray"
                                            className="block font-medium mb-1">
                                            Employee Name:
                                        </Typography>
                                    </label>
                                    <div className="relative">
                                        <select
                                            {...register("employeeName", { required: true })}
                                            className="w-full py-2.5 pr-3 border rounded-md border-dashed border-gray-600 bg-white text-gray-900 ring-4 ring-transparent placeholder:text-gray-500 placeholder:opacity-100 focus:border-gray-500 focus:ring-gray-900/10"
                                            disabled={isSubmitting}
                                            value={selectedEmployeeName}
                                            onChange={handleEmployeeName}
                                        >
                                            <option value="">👤Choose Employee</option>
                                            {allSelectedEmployee?.map((employee, index) => (
                                                <option
                                                    key={index}
                                                    value={employee.Employee_Name}
                                                    className="hover:bg-gray-100 cursor-pointer"
                                                >
                                                    {employeeEmojis[employee.Role] || "👤"} {employee.Employee_Name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    {errors.employeeName && (
                                        <p className="text-red-500 text-xs mt-2 flex align-middle gap-1">
                                            <MdOutlineError className="w-4 h-4" />Name is required
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label htmlFor="text">
                                        <Typography
                                            variant="medium"
                                            color="blue-gray"
                                            className="block font-medium mb-1">
                                            Employee Id:
                                        </Typography>
                                    </label>
                                    <div className="relative">
                                        <FaUserCheck className="absolute left-2 top-1/2 transform -translate-y-1/2 h-7 w-7 p-1 rounded-lg text-black" />
                                        <input
                                            type="text"
                                            placeholder='Enter Employee Id'
                                            {...register("employeeId", { required: true, minLength: 3, maxLength: 30 })}
                                            className="w-full py-2 pl-10 pr-3 border rounded-md border-dashed border-gray-600 bg-white text-gray-900 ring-4 ring-transparent placeholder:text-gray-500 placeholder:opacity-100 focus:border-gray-500 focus:ring-gray-900/10"
                                            disabled={isSubmitting}
                                            autoComplete="off"
                                            value={selectedEmployeeId}
                                        />
                                    </div>
                                    {errors.employeeId && (
                                        <p className="text-red-500 text-xs mt-2 flex align-middle gap-1">
                                            <MdOutlineError className="w-4 h-4" /> Employee Id is required
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="text">
                                        <Typography
                                            variant="medium"
                                            color="blue-gray"
                                            className="block font-medium mb-1">
                                            Student Name:
                                        </Typography>
                                    </label>
                                    <div className="relative">
                                        <TicketIcon className="absolute left-2 top-1/2 transform -translate-y-1/2 h-7 w-7 p-1 rounded-lg text-black" />
                                        <input
                                            placeholder='Enter Student name'
                                            type="tel"
                                            {...register("studentName", { required: true, minLength: 3, maxLength: 30 })}
                                            className="w-full py-2 pl-10 pr-3 border rounded-md border-dashed border-gray-600 bg-white text-gray-900 ring-4 ring-transparent placeholder:text-gray-500 placeholder:opacity-100 focus:border-gray-500 focus:ring-gray-900/10"
                                            disabled={isSubmitting}
                                            autocomplete="off"
                                        />
                                    </div>
                                    {errors.studentName && (
                                        <p className="text-red-500 text-xs mt-2 flex align-middle gap-1">
                                            <MdOutlineError className="w-4 h-4" />Student name is required
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label htmlFor="text">
                                        <Typography
                                            variant="medium"
                                            color="blue-gray"
                                            className="block font-medium mb-1">
                                            Student Email:
                                        </Typography>
                                    </label>
                                    <div className="relative">
                                        <MdEmail className="absolute left-2 top-1/2 transform -translate-y-1/2 h-7 w-7 p-1 rounded-lg bg-blue-gray-10 text-black" />
                                        <input
                                            placeholder='Enter Student Email'
                                            type="email"
                                            {...register("studentPersonalEmail", {
                                                required: true,
                                                pattern: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/i,
                                            })}
                                            className="w-full py-2 pl-10 pr-3 border rounded-md border-dashed border-gray-600 bg-white text-gray-900 ring-4 ring-transparent placeholder:text-gray-500 placeholder:opacity-100 focus:border-red-500 focus:ring-gray-900/10"
                                            disabled={isSubmitting}
                                            autocomplete="off"
                                        />
                                    </div>
                                    {errors.studentPersonalEmail && (
                                        <p className="text-red-500 text-xs mt-2 flex align-middle gap-1">
                                            <MdOutlineError className="w-4 h-4" />The email is required and must match the one used during registration
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label htmlFor="text">
                                        <Typography
                                            variant="medium"
                                            color="blue-gray"
                                            className="block font-medium mb-1">
                                            Contact Number:
                                        </Typography>
                                    </label>
                                    <div className="relative">
                                        <FaSquarePhone className="absolute left-2 top-1/2 transform -translate-y-1/2 h-7 w-7 p-1 rounded-lg text-black" />
                                        <input
                                            placeholder='Enter Phone Number'
                                            type="tel"
                                            {...register("studentPhone", {
                                                required: true,
                                                pattern: /^[6-9]\d{9}$/,
                                            })}
                                            className="w-full py-2 pl-10 pr-3 border rounded-md border-dashed border-gray-600 bg-white text-gray-900 ring-4 ring-transparent placeholder:text-gray-500 placeholder:opacity-100 focus:border-red-500 focus:ring-gray-900/10"
                                            disabled={isSubmitting}
                                            autocomplete="off"
                                        />
                                    </div>
                                    {errors.studentPhone && (
                                        <p className="text-red-500 text-xs mt-2 flex align-middle gap-1">
                                            <MdOutlineError className="w-4 h-4" /> Phone number must start with 6-9 and be 10 digits
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label htmlFor="text">
                                        <Typography
                                            variant="medium"
                                            color="blue-gray"
                                            className="block font-medium mb-1">
                                            WhatsApp Number:
                                        </Typography>
                                    </label>
                                    <div className="relative">
                                        <FaSquarePhone className="absolute left-2 top-1/2 transform -translate-y-1/2 h-7 w-7 p-1 rounded-lg text-black" />
                                        <input
                                            placeholder='Enter WhatsApp Number'
                                            type="tel"
                                            {...register("studentWhatsAppNumber", {
                                                required: true,
                                                pattern: /^[6-9]\d{9}$/,
                                            })}
                                            className="w-full py-2 pl-10 pr-3 border rounded-md border-dashed border-gray-600 bg-white text-gray-900 ring-4 ring-transparent placeholder:text-gray-500 placeholder:opacity-100 focus:border-gray-500 focus:ring-gray-900/10"
                                            disabled={isSubmitting}
                                            autocomplete="off"
                                        />
                                    </div>
                                    {errors.studentWhatsAppNumber && (
                                        <p className="text-red-500 text-xs mt-2 flex align-middle gap-1">
                                            <MdOutlineError className="w-4 h-4" /> WhatsApp number must start with 6-9 and be 10 digits
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label htmlFor="text">
                                        <Typography
                                            variant="medium"
                                            color="blue-gray"
                                            className="block font-medium mb-1">
                                            Payment Date:
                                        </Typography>
                                    </label>
                                    <div className="relative">
                                        <FaRegCalendarCheck className="absolute left-2 top-1/2 transform -translate-y-1/2 h-7 w-7 p-1 rounded-lg text-black" />
                                        <input
                                            placeholder='Enter Payment Date'
                                            type="date"
                                            {...register("PaymentDate", { required: true })}
                                            className="w-full py-2 pl-10 pr-3 border rounded-md border-dashed border-gray-600 bg-white text-gray-900 ring-4 ring-transparent placeholder:text-gray-500 placeholder:opacity-100 focus:border-red-500 focus:ring-gray-900/10"
                                            disabled={isSubmitting}
                                            autocomplete="off"
                                        />
                                    </div>
                                    {errors.PaymentDate && (
                                        <p className="text-red-500 text-xs mt-2 flex align-middle gap-1">
                                            <MdOutlineError className="w-4 h-4" />Payment date is required
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label htmlFor="lastDate">
                                        <Typography
                                            variant="medium"
                                            color="blue-gray"
                                            className="block font-medium mb-1"
                                        >Pending Payment Date:
                                        </Typography>
                                    </label>
                                    <div className="relative">
                                        <FaRegCalendarCheck className="absolute left-2 top-1/2 transform -translate-y-1/2 h-7 w-7 p-1 rounded-lg text-black" />
                                        <input
                                            type="date"
                                            {...register("lastDate", { required: true })}
                                            className="w-full py-2 pl-10 pr-3 border rounded-md border-dashed border-gray-600 bg-white text-gray-900 ring-4 ring-transparent placeholder:text-gray-500 placeholder:opacity-100 focus:border-gray-500 focus:ring-gray-900/10"
                                            disabled={isSubmitting}
                                        />
                                    </div>
                                    {errors.lastDate && (
                                        <p className="text-red-500 text-xs mt-2 flex align-middle gap-1">
                                            <MdOutlineError className="w-4 h-4" />Last date is required
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label htmlFor="text">
                                        <Typography
                                            variant="medium"
                                            color="blue-gray"
                                            className="block font-medium mb-1">
                                            PaymentId:
                                        </Typography>
                                    </label>
                                    <div className="relative">
                                        <TicketIcon className="absolute left-2 top-1/2 transform -translate-y-1/2 h-7 w-7 p-1 rounded-lg text-black" />
                                        <input
                                            placeholder='Enter paymentId'
                                            type="tel"
                                            {...register("paymentId", { required: true, minLength: 10, maxLength: 40 })}
                                            className="w-full py-2 pl-10 pr-3 border rounded-md border-dashed border-gray-600 bg-white text-gray-900 ring-4 ring-transparent placeholder:text-gray-500 placeholder:opacity-100 focus:border-gray-500 focus:ring-gray-900/10"
                                            disabled={isSubmitting}
                                            autocomplete="off"
                                        />
                                    </div>
                                    {errors.paymentId && (
                                        <p className="text-red-500 text-xs mt-2 flex align-middle gap-1">
                                            <MdOutlineError className="w-4 h-4" />paymentId is required
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label htmlFor="text">
                                        <Typography
                                            variant="medium"
                                            color="blue-gray"
                                            className="block font-medium mb-1">
                                            Domain Opted:
                                        </Typography>
                                    </label>
                                    <div className="relative">
                                        <BiSolidSelectMultiple className="absolute left-2 top-1/2 transform -translate-y-1/2 h-7 w-7 p-1 rounded-lg text-black" />
                                        <select {...register("domainOpted", { required: true })} className="w-full py-2.5 pl-10 pr-3 border rounded-md border-dashed border-gray-600 bg-white text-gray-900 ring-4 ring-transparent placeholder:text-gray-500 placeholder:opacity-100 focus:border-gray-500 focus:ring-gray-900/10"
                                            disabled={isSubmitting}>
                                            <option value="">Choose Domain</option>
                                            <option value="Artificial Intelligence">Artificial Intelligence</option>
                                            <option value="Machine Learning">Machine Learning</option>
                                            <option value="Data Science">Data Science</option>
                                            <option value="Web Development">Web Development</option>
                                            <option value="JAVA">JAVA</option>
                                            <option value="Cyber Security">Cyber Security</option>
                                            <option value="Amazon Web Services">Amazon Web Services</option>
                                            <option value="Python">Python</option>
                                            <option value="Android Development">Android Development</option>
                                            <option value="Stock Marketing">Stock Marketing</option>
                                            <option value="Business Analytics">Business Analytics</option>
                                            <option value="Very Large Scale Integration">Very Large Scale Integration</option>
                                            <option value="NANO Science">NANO Science</option>
                                            <option value="Bio-informatics">Bio-informatics</option>
                                            <option value="Genetic Engineering">Genetic Engineering</option>
                                            <option value="IoT-Robotics">IoT-Robotics</option>
                                            <option value="Car Designing">Car Designing</option>
                                            <option value="AutoCAD">AutoCAD</option>
                                            <option value="Hybrid & Electric Vehicles">Hybrid & Electric Vehicles</option>
                                            <option value="Finance">Finance</option>
                                            <option value="Digital Marketing">Digital Marketing</option>
                                            <option value="Construction Planning">Construction Planning</option>
                                            <option value="Embedded Systems">Embedded Systems</option>
                                            <option value="Human Resources">Human Resources</option>
                                        </select>
                                    </div>
                                    {errors.domainOpted && (
                                        <p className="text-red-500 text-xs mt-2 flex align-middle gap-1">
                                            <MdOutlineError className="w-4 h-4" />Domain is required
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label htmlFor="text">
                                        <Typography
                                            variant="medium"
                                            color="blue-gray"
                                            className="block font-medium mb-1">
                                            Amount Pitched:
                                        </Typography>
                                    </label>
                                    <div className="relative">
                                        <BiSolidSelectMultiple className="absolute left-2 top-1/2 transform -translate-y-1/2 h-7 w-7 p-1 rounded-lg text-black" />
                                        <select {...register("amountPitched", { required: true })} className="w-full py-2.5 pl-10 pr-3 border rounded-md border-dashed border-gray-600 bg-white text-gray-900 ring-4 ring-transparent placeholder:text-gray-500 placeholder:opacity-100 focus:border-gray-500 focus:ring-gray-900/10"
                                            disabled={isSubmitting} >
                                            <option value="">Choose Amount</option>
                                            <option value="2000">2000</option>
                                            <option value="3000">3000</option>
                                            <option value="3500">3500</option>
                                            <option value="4000">4000</option>
                                            <option value="4500">4500</option>
                                            <option value="5000">5000</option>
                                            <option value="5500">5500</option>
                                            <option value="7000">7000</option>
                                            <option value="7500">7500</option>
                                        </select>
                                    </div>
                                    {errors.amountPitched && (
                                        <p className="text-red-500 text-xs mt-2 flex align-middle gap-1">
                                            <MdOutlineError className="w-4 h-4" />Amount is required
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label htmlFor="text">
                                        <Typography
                                            variant="medium"
                                            color="blue-gray"
                                            className="block font-medium mb-1">
                                            Amount Paid:
                                        </Typography>
                                    </label>
                                    <div className="relative">
                                        <BiSolidSelectMultiple className="absolute left-2 top-1/2 transform -translate-y-1/2 h-7 w-7 p-1 rounded-lg text-black" />
                                        <select {...register("amountPaid", { required: true })}
                                            className="w-full py-2.5 pl-10 pr-3 border rounded-md border-dashed border-gray-600 bg-white text-gray-900 ring-4 ring-transparent placeholder:text-gray-500 placeholder:opacity-100 focus:border-gray-500 focus:ring-gray-900/10"
                                            disabled={isSubmitting}
                                        >
                                            <option value="">Choose Amount Paid</option>
                                            <option value="1000">1000</option>
                                            <option value="1199">1199</option>
                                            <option value="1500">1500</option>
                                            <option value="2000">2000</option>
                                            <option value="3000">3000</option>
                                            <option value="3500">3500</option>
                                            <option value="4000">4000</option>
                                            <option value="4500">4500</option>
                                            <option value="5000">5000</option>
                                            <option value="5500">5500</option>
                                            <option value="7500">7500</option>
                                        </select>
                                    </div>
                                    {errors.amountPaid && (
                                        <p className="text-red-500 text-xs mt-2 flex align-middle gap-1">
                                            <MdOutlineError className="w-4 h-4" />Amount Paid is required
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label htmlFor="paymentStatus">
                                        <Typography
                                            variant="medium"
                                            color="blue-gray"
                                            className="block font-medium mb-1"
                                        >
                                            Payment Status:
                                        </Typography>
                                    </label>
                                    <div className="relative">
                                        <BiSolidSelectMultiple className="absolute left-2 top-1/2 transform -translate-y-1/2 h-7 w-7 p-1 rounded-lg text-black" />
                                        <select
                                            {...register("paymentStatus", { required: true })}
                                            className="w-full py-2.5 pl-10 pr-3 border rounded-md border-dashed border-gray-600 bg-white text-gray-900 ring-4 ring-transparent placeholder:text-gray-500 placeholder:opacity-100 focus:border-gray-500 focus:ring-gray-900/10"
                                            disabled={isSubmitting}
                                        >
                                            <option value="">Select Status</option>
                                            <option value="Paid">Paid</option>
                                            <option value="Not Interested">Not Interested</option>
                                            <option value="No Response">No Response</option>
                                            <option value="Refund">Refund</option>
                                            <option value="More Time Req.">More Time Req.</option>
                                            <option value="Wrong Pitch">Wrong Pitch</option>
                                            <option value="Partial Payment">Partial Payment</option>
                                            <option value="Spam">Spam</option>
                                            <option value="College Issue">College Issue</option>
                                            <option value="Demo">Demo</option>
                                            <option value="Will Update">Will Update</option>
                                            <option value="Other">Other</option>
                                            <option value="No Update">No Update</option>
                                        </select>
                                    </div>
                                    {errors.paymentStatus && (
                                        <p className="text-red-500 text-xs mt-2 flex align-middle gap-1">
                                            <MdOutlineError className="w-4 h-4" />Payment status is required
                                        </p>
                                    )}
                                </div>
                            </div>
                            <input type="submit" className={`bg-black text-white p-3 w-32 rounded-lg cursor-pointer ${isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                                }`} value={isSubmitting ? "Adding..." : "Add Payment"} />
                        </form>
                    </div>
                </Card>
            </div>
        </>
    )
}


export default SinglePayment
