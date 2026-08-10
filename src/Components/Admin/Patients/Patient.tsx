import { useEffect, useState } from "react";
import { Modal, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { getAllPatients } from "../../../Service/PatientProfileService";
import PatientCard from "./PatientCard";
import Prescriptions from "../../Doctor/Appointment/Presciptions";

const Patient = () => {
    const [patients, setPatients] = useState<any[]>([]);
    const [selectedPatient, setSelectedPatient] = useState<any>(null);
    const [opened, { open, close }] = useDisclosure(false);

    useEffect(() => {
        getAllPatients().then((data) => {
            console.log(data);
            setPatients(data);
        }).catch((error) => {
            console.log(error);
        })
    }, [])

    const handleCardClick = (patient: any) => {
        setSelectedPatient(patient);
        open();
    };

    return (
        <div>
            <div className="text-xl text-primary-500 font-semibold mb-5">Patients</div>
            <div className="grid lg:grid-cols-4 md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-5">
                {
                    patients.map((patient) => (
                        <PatientCard key={patient.id} {...patient} onClick={() => handleCardClick(patient)} />
                    ))
                }
            </div>

            <Modal
                opened={opened}
                onClose={close}
                size="xl"
                centered
                title={<div className="text-xl font-semibold text-primary-500">{selectedPatient?.name || "Patient"} - Prescriptions</div>}
            >
                {selectedPatient && (
                    <Prescriptions appointment={{ patientId: selectedPatient.id }} />
                )}
            </Modal>
        </div>
    )
}

export default Patient