import React, { useState } from 'react'
import { Typography, List, ListItem, ListItemPrefix, Accordion, AccordionHeader, AccordionBody } from "@material-tailwind/react";
import { BanknotesIcon, ChevronDownIcon, ChevronRightIcon, PowerIcon } from "@heroicons/react/24/solid";
import { Link } from "react-router-dom";

const Employee = () => {
    const [open, setOpen] = useState(0);
    const handleOpen = (value) => setOpen(open === value ? 0 : value);

    return (
        <>
            {/* Payments Accordion */}
            <Accordion open={open === 1} icon={<ChevronDownIcon strokeWidth={2.5} className={`mx-auto h-4 w-4 transition-transform ${open === 1 ? "rotate-180" : ""}`} />}>
                <ListItem className="p-0">
                    <AccordionHeader onClick={() => handleOpen(1)} className={`border-b-0 p-3 ${open === 1 ? 'bg-blue-gray-50' : 'hover:bg-blue-gray-50'}`}>
                        <ListItemPrefix>
                            <BanknotesIcon className="h-5 w-5 text-black" />
                        </ListItemPrefix>
                        <Typography className="mr-auto font-normal">Payments</Typography>
                    </AccordionHeader>
                </ListItem>
                <AccordionBody className="py-1">
                    <List className="p-0">
                        <Link to="/CheckPayments">
                            <ListItem className="cursor-pointer">
                                <ListItemPrefix >
                                    <ChevronRightIcon strokeWidth={3} className="h-3 w-5" />
                                </ListItemPrefix>
                                Check Payment
                            </ListItem>
                        </Link>
                    </List>
                </AccordionBody>
            </Accordion>

        </>
    )
}

export default Employee
