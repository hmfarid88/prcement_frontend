'use client'
import React, { useState, useEffect, useRef } from "react";
import { FcPrint } from "react-icons/fc";
import { useReactToPrint } from 'react-to-print';
import { useRouter, useSearchParams } from "next/navigation";
import ExcelExport from "@/app/components/ExcellGeneration";
import CurrentMonthYear from "@/app/components/CurrentMonthYear";
import { IoSearch } from "react-icons/io5";
import { toast } from "react-toastify";

type Product = {
    date: string;
    productName: string;
    productQty: number;
    purchasePrice: number;
    productValue: number;
    payment: number;
    commission: number;
    note: string;
};


const Page = () => {

    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
    const router = useRouter();
    const searchParams = useSearchParams();
    const supplierName = searchParams.get('supplierName');
    const username = searchParams.get('username');

    const contentToPrint = useRef(null);
    const handlePrint = useReactToPrint({
        content: () => contentToPrint.current,
    });
    const [filterCriteria, setFilterCriteria] = useState('');
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
    const [allProducts, setAllProducts] = useState<Product[]>([]);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [maxDate, setMaxDate] = useState('');

    useEffect(() => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const formattedDate = `${year}-${month}-${day}`;
        setMaxDate(formattedDate);
    }, []);

    const handleSubmit = (e: any) => {
        e.preventDefault();
        if (!startDate || !endDate) {
            toast.warning("Start date and end date required !");
            return;
        }
        // Use the dynamic routePath for navigation
        router.push(`/datewise-supplier-details?username=${encodeURIComponent(username ?? "")}&supplierName=${encodeURIComponent(supplierName ?? "")}&startDate=${startDate}&endDate=${endDate}`);
        setStartDate("");
        setEndDate("");
    };

    useEffect(() => {
        fetch(`${apiBaseUrl}/supplierBalance/supplier-details?supplierName=${encodeURIComponent(supplierName ?? "")}&username=${encodeURIComponent(username ?? "")}`)
            .then(response => response.json())
            .then(data => {
                setAllProducts(data);
                setFilteredProducts(data);
            })
            .catch(error => console.error('Error fetching products:', error));
    }, [apiBaseUrl, username, supplierName]);


    useEffect(() => {
        const filtered = allProducts.filter(product =>
            (product?.date.toLowerCase().includes(filterCriteria.toLowerCase()) || '') ||
            (product?.productName.toLowerCase().includes(filterCriteria.toLowerCase()) || '')
        );
        setFilteredProducts(filtered);
    }, [filterCriteria, allProducts]);

    const handleFilterChange = (e: any) => {
        setFilterCriteria(e.target.value);
    };
    const totalQty = filteredProducts.reduce((sum, p) => sum + (p.productQty || 0), 0);
    const totalValue = filteredProducts.reduce((sum, p) => sum + (p.productValue || 0), 0);
    const totalPayment = filteredProducts.reduce((sum, p) => sum + (p.payment || 0), 0);
    const totalCommission = filteredProducts.reduce((sum, p) => sum + (p.commission || 0), 0);

    let cumulativeBalance = 0;
    return (
        <div className="container-2xl">
            <div className="flex flex-col w-full min-h-[calc(100vh-228px)] p-4 items-center justify-center">
                <div className="flex p-2">
                    <div className='flex flex-col md:flex-row w-full gap-3'>
                        <label className="form-control w-full max-w-xs">
                            <div className="label">
                                <span className="label-text-alt">START DATE</span>
                            </div>
                            <input
                                type="date"
                                name="date"
                                onChange={(e: any) => setStartDate(e.target.value)}
                                max={maxDate}
                                value={startDate}
                                className="input input-bordered"
                            />
                        </label>
                        <label className="form-control w-full max-w-xs">
                            <div className="label">
                                <span className="label-text-alt">END DATE</span>
                            </div>
                            <input
                                type="date"
                                name="date"
                                onChange={(e: any) => setEndDate(e.target.value)}
                                max={maxDate}
                                value={endDate}
                                className="input input-bordered"
                            />
                        </label>
                        <label className="form-control w-full max-w-xs">
                            <div className="label">
                                <span className="label-text-alt">SEARCH</span>
                            </div>
                            <button onClick={handleSubmit} className='btn btn-success'><IoSearch size={30} /></button>
                        </label>
                    </div>
                </div>
                <div className="flex w-full justify-between pl-5 pr-5 pt-1">
                    <label className="input input-bordered flex max-w-xs  items-center gap-2">
                        <input type="text" value={filterCriteria} onChange={handleFilterChange} className="grow" placeholder="Search" />
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="h-4 w-4 opacity-70">
                            <path fillRule="evenodd" d="M9.965 11.026a5 5 0 1 1 1.06-1.06l2.755 2.754a.75.75 0 1 1-1.06 1.06l-2.755-2.754ZM10.5 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z" clipRule="evenodd" />
                        </svg>
                    </label>
                    <div className="flex gap-2">
                        <ExcelExport tableRef={contentToPrint} fileName="details_supplier_report" />
                        <button onClick={handlePrint} className='btn btn-ghost btn-square'><FcPrint size={36} /></button>
                    </div>
                </div>
                <div className="flex w-full justify-center">
                    <div className="overflow-x-auto">
                        <div ref={contentToPrint} className="flex-1 p-5">
                            <div className="flex justify-center">
                                <img src="/img/crowncement-logo.png" alt="Logo" className="m-4" />
                            </div>
                            <div className="flex w-full justify-center items-center">
                                <img src="/img/logo.png" alt="Logo" className="w-16 h-20 mr-3" />
                                <div className="text-center">
                                    <h2 className="text-2xl font-bold">P.R CEMENT CENTER</h2>
                                    <p className="text-sm">Char Sayedpur, Narayanganj - 1400</p>
                                    <p className="text-sm">Phone: 01675-336060 | Email: prcementcenter@gmail.com</p>
                                </div>
                            </div>
                            <div className="flex flex-col items-center pb-5"><h4 className="font-bold">SUPPLIER LEDGER</h4>
                                <h4 className="font-bold capitalize">Supplier : {supplierName}</h4>
                                <h4><CurrentMonthYear /></h4>
                            </div>
                            <table className="table table-xs md:table-sm table-pin-rows table-zebra">
                                <thead className="sticky top-16 bg-base-100">
                                    <tr>
                                        <th>SN</th>
                                        <th>DATE</th>
                                        <th>PRODUCT / PAYMENT NAME</th>
                                        <th>PRODUCT QTY</th>
                                        <th>PRODUCT RATE</th>
                                        <th>PRODUCT VALUE</th>
                                        <th>PAYMENT</th>
                                        <th>COMMISSION</th>
                                        <th>BALANCE</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredProducts?.map((product, index) => {
                                        const currentBalance = product.productValue - product.payment - product.commission;
                                        cumulativeBalance += currentBalance;

                                        return (
                                            <tr key={index}>
                                                <td>{index + 1}</td>
                                                <td>{product?.date ?? '-'}</td>
                                                <td>{product?.productName ?? '-'}</td>
                                                <td>{Number((product?.productQty ?? 0).toFixed(2)).toLocaleString('en-IN')}</td>
                                                <td>{Number((product?.purchasePrice ?? 0).toFixed(2)).toLocaleString('en-IN')}</td>
                                                <td>{Number((product?.productValue ?? 0).toFixed(2)).toLocaleString('en-IN')}</td>
                                                <td>{Number((product?.payment ?? 0).toFixed(2)).toLocaleString('en-IN')}</td>
                                                <td>{Number((product?.commission ?? 0).toFixed(2)).toLocaleString('en-IN')}</td>
                                                <td>{Number((cumulativeBalance ?? 0).toFixed(2)).toLocaleString('en-IN')}</td>

                                            </tr>
                                        );
                                    })}
                                </tbody>
                                <tfoot>
                                    <tr className="font-bold bg-base-200">
                                        <td colSpan={3}>TOTAL</td>
                                        <td>{Number((totalQty ?? 0).toFixed(2)).toLocaleString('en-IN')}</td>
                                        <td></td>
                                        <td>{Number((totalValue ?? 0).toFixed(2)).toLocaleString('en-IN')}</td>
                                        <td>{Number((totalPayment ?? 0).toFixed(2)).toLocaleString('en-IN')}</td>
                                        <td>{Number((totalCommission ?? 0).toFixed(2)).toLocaleString('en-IN')}</td>
                                        <td></td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    )
}

export default Page