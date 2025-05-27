import React, { useEffect, useState } from 'react';
import { DialogBody } from '@material-tailwind/react';
import { Toaster, toast } from 'react-hot-toast';
import Papa from 'papaparse';
import { toastConfig } from '../../utils/toastConfig';
import { bulkStudentPayment } from '../../api/bulkPaymentApi';

const BulkStudentPayments = () => {
    const [isUploading, setIsUploading] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [selectedFileName, setSelectedFileName] = useState("");
    const [previewData, setPreviewData] = useState([]);
    const [showUploadBox, setShowUploadBox] = useState(true);
    const [errorMessageBox, setErrorMessageBox] = useState([]);
    const [successMessageBox, setSuccessMessageBox] = useState([])
    const [duplicatePaymentIds, setDuplicatePaymentIds] = useState(new Set());

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setSelectedFile(file);
        setSelectedFileName(file?.name || "");
        setPreviewData([]);
        setDuplicatePaymentIds(new Set());

        if (file && file.type === 'text/csv') {
            Papa.parse(file, {
                header: true,
                skipEmptyLines: true,
                complete: function (results) {
                    setPreviewData(results.data);
                    const paymentIds = results.data
                        .filter(row => row.paymentId !== null && row.paymentId !== undefined && row.paymentId !== "")
                        .map(row => row.paymentId);
                    const duplicates = paymentIds.filter((paymentId, index) => paymentIds.indexOf(paymentId) !== index);
                    setDuplicatePaymentIds(new Set(duplicates));
                },
            });
        } else {
            toast.error("Only CSV files can be previewed.");
        }
    };

    const toggleUploadBox = () => {
        setShowUploadBox(prev => !prev);
    }

    useEffect(() => {
        if (previewData.length > 0) {
            setShowUploadBox(false);
            setSuccessMessageBox([]);
            setErrorMessageBox([]);
        }
    }, [previewData]);

    const handleBulkSubmit = async () => {
        if (!selectedFile) {
            toast.error("No file found", toastConfig.error)
            return;
        };

        const formData = new FormData();
        formData.append("file", selectedFile);
        setIsUploading(true);

        try {
            const response = await bulkStudentPayment(formData);
            setSuccessMessageBox(response.message);
            setPreviewData([]);
            setShowUploadBox(true);
            setSelectedFileName("");
            setSelectedFile(null);
        } catch (error) {
            const errorMessage =
                error.response?.data?.message || "Something went wrong";
            setErrorMessageBox(errorMessage);
            setPreviewData([]);
            setShowUploadBox(true);
            setSelectedFileName("");
            setSelectedFile(null);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <>
            <Toaster position="bottom-right" reverseOrder={false} />
            <DialogBody className='p-3'>
                <div className={`w-full ${showUploadBox ? '' : 'flex justify-center'}`}>
                    <button
                        onClick={toggleUploadBox}
                        disabled={isUploading}
                        className={`mb-4 px-5 py-3 rounded-lg text-sm font-semibold transition-all duration-300 flex items-center gap-2
                        ${isUploading ? 'bg-gray-400 cursor-not-allowed' : 'bg-black text-white hover:bg-gray-800'}
                        shadow-md hover:shadow-lg`}>
                        <svg
                            className={`w-4 h-4 transition-transform duration-300 ${showUploadBox ? 'rotate-180' : 'rotate-0'}`}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                        {showUploadBox ? "Hide Upload Box" : "Show Upload Box"}
                    </button>
                </div>

                {showUploadBox && (
                    <div className="grid gap-12 max-w-lg mx-auto">
                        <div htmlFor="uploadFile1" className="bg-gray-100 text-center px-4 rounded w-full h-80 flex flex-col items-center justify-center cursor-pointer border-2 border-black border-dashed"
                        >
                            <div className="py-6">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="w-10 mb-3 fill-gray-600 inline-block"
                                    viewBox="0 0 32 32"
                                >
                                    <path d="M23.75 11.044a7.99 7.99 0 0 0-15.5-.009A8 8 0 0 0 9 27h3a1 1 0 0 0 0-2H9a6 6 0 0 1-.035-12 1.038 1.038 0 0 0 1.1-.854 5.991 5.991 0 0 1 11.862 0A1.08 1.08 0 0 0 23 13a6 6 0 0 1 0 12h-3a1 1 0 0 0 0 2h3a8 8 0 0 0 .75-15.956z" />
                                    <path d="M20.293 19.707a1 1 0 0 0 1.414-1.414l-5-5a1 1 0 0 0-1.414 0l-5 5a1 1 0 0 0 1.414 1.414L15 16.414V29a1 1 0 0 0 2 0V16.414z" />
                                </svg>
                                <h4 className="text-base font-semibold text-black">
                                    Drag and drop files here
                                </h4>
                            </div>

                            <hr className="w-full border-gray-400 my-2" />

                            <div className="py-6">
                                <input
                                    type="file"
                                    id="uploadFile1"
                                    className="hidden"
                                    accept=".csv"
                                    disabled={isUploading}
                                    onChange={handleFileChange}
                                />
                                <label
                                    htmlFor="uploadFile1"
                                    className="block px-6 py-2.5 rounded text-white text-sm tracking-wider cursor-pointer font-semibold border-none outline-none bg-black hover:bg-gray-700"
                                >
                                    Browse Files
                                </label>

                                {selectedFileName && (
                                    <>
                                        <p className="text-sm text-slate-600 mt-2 font-medium">
                                            Selected File: <span className="text-black">{selectedFileName}</span>
                                        </p>
                                        <button
                                            onClick={handleBulkSubmit}
                                            disabled={isUploading || previewData.length === 0}
                                            className={`mt-4 px-6 py-2.5 rounded text-white text-sm font-semibold transition 
                                                    ${isUploading || previewData.length === 0
                                                    ? "bg-gray-400 cursor-not-allowed"
                                                    : "bg-black hover:bg-gray-700"
                                                }`}
                                        >
                                            {isUploading || previewData.length === 0 ? (
                                                <span className="flex items-center gap-2">
                                                    <svg
                                                        className="animate-spin h-4 w-4 text-white"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                    >
                                                        <circle
                                                            className="opacity-25"
                                                            cx="12"
                                                            cy="12"
                                                            r="10"
                                                            stroke="currentColor"
                                                            strokeWidth="4"
                                                        />
                                                        <path
                                                            className="opacity-75"
                                                            fill="currentColor"
                                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                                        />
                                                    </svg>
                                                    {isUploading ? "Adding..." : "Loading..."}
                                                </span>
                                            ) : "Add Payment"}
                                        </button>
                                    </>
                                )}
                                <p className="text-xs text-slate-500 mt-4">
                                    .CSV only allowed.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {previewData.length > 0 && (
                    <>
                        {!showUploadBox && (
                            <div className="flex justify-center items-center justify-between">
                                <p className="text-md text-slate-600 font-bold">
                                    Total payments count: <span className="text-black">{previewData.length}</span>
                                </p>
                                <button
                                    onClick={handleBulkSubmit}
                                    disabled={isUploading || previewData.length === 0}
                                    className={`px-6 py-2.5 rounded text-white text-sm font-semibold transition 
                                    ${isUploading || previewData.length === 0
                                            ? "bg-gray-400 cursor-not-allowed"
                                            : "bg-black hover:bg-gray-700"
                                        }`}
                                >
                                    {isUploading || previewData.length === 0 ? (
                                        <span className="flex items-center gap-2">
                                            <svg
                                                className="animate-spin h-4 w-4 text-white"
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                            >
                                                <circle
                                                    className="opacity-25"
                                                    cx="12"
                                                    cy="12"
                                                    r="10"
                                                    stroke="currentColor"
                                                    strokeWidth="4"
                                                />
                                                <path
                                                    className="opacity-75"
                                                    fill="currentColor"
                                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                                />
                                            </svg>
                                            {isUploading ? "Adding..." : "Loading..."}
                                        </span>
                                    ) : "Add Payment"
                                    }
                                </button>
                            </div>
                        )}

                        <div className="mt-2 max-h-[500px] overflow-y-scroll border-1 rounded bg-white text-sm">
                            <table className="min-w-full table-auto border-collapse">
                                <thead className="bg-gray-100 sticky top-0">
                                    <tr>
                                        {Object.keys(previewData[0]).map((header, index) =>
                                            index === 5 ? null : (
                                                <th key={index} className="border px-3 py-2 text-left font-semibold text-center align-middle">
                                                    {header}
                                                </th>
                                            )
                                        )}
                                    </tr>
                                </thead>
                                <tbody>
                                    {previewData.slice(0, 100).map((row, rowIndex) => (
                                        <tr key={rowIndex} className="even:bg-gray-50">
                                            {Object.entries(row).map(([key, value], colIndex) => (
                                                <td
                                                    key={colIndex}
                                                    className={`border px-3 py-1 text-xs text-center align-middle ${colIndex === 4 || colIndex === 5 ? 'block whitespace-normal' : ''}`}
                                                >
                                                    {value === null || value === undefined || value === "" ? (
                                                        <span className="text-red-500 font-bold">❌</span>
                                                    ) : key === 'paymentId' && duplicatePaymentIds.has(value) ? (
                                                        <span className="text-red-500 line-through decoration-red-500 decoration-2">
                                                            {value}
                                                        </span>
                                                    ) : (
                                                        value
                                                    )}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {previewData.length > 100 && (
                            <p className="text-xs text-black-700 p-2">Showing first 100 rows</p>
                        )}
                        {duplicatePaymentIds.size > 0 && (
                                <div className="p-2 bg-yellow-50 border-t border-yellow-200">
                                    <p className="text-xs text-yellow-800">
                                        ⚠️ Found {duplicatePaymentIds.size} duplicate payment ID(s). Please remove duplicates before submitting.
                                    </p>
                                </div>
                            )}
                    </>
                )}

                {errorMessageBox.length > 0 && (
                    // Show error message
                    <div className="flex justify-center items-center mt-4">
                        <div className="flex items-center bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg w-[80%] shadow-sm">
                            <svg className="w-5 h-5 mr-3 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M8.257 3.099c.764-1.36 2.722-1.36 3.486 0l6.518 11.614c.75 1.337-.213 3.037-1.742 3.037H3.481c-1.53 0-2.492-1.7-1.742-3.037L8.257 3.1zM11 14a1 1 0 1 0-2 0 1 1 0 0 0 2 0zm-1-2a1 1 0 0 0 1-1V9a1 1 0 1 0-2 0v2a1 1 0 0 0 1 1z" />
                            </svg>
                            <p className="text-sm font-normal">{errorMessageBox}</p>
                        </div>
                    </div>
                )}

                {successMessageBox.length > 0 && (
                    // Show success message
                    <div className="flex justify-center items-center mt-4">
                        <div className="flex items-center bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg w-auto shadow-sm">
                            <svg className="w-5 h-5 mr-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm3.707-9.707a1 1 0 0 0-1.414-1.414L9 10.586 7.707 9.293a1 1 0 1 0-1.414 1.414l2 2a1 1 0 0 0 1.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            <p className="text-sm font-semibold">{successMessageBox}</p>
                        </div>
                    </div>
                )}

            </DialogBody>
        </>
    );
};

export default BulkStudentPayments;
