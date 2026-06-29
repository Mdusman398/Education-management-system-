import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast, Toaster } from "react-hot-toast";
import {
    useSubmitStep1Mutation,
    useSubmitStep2Mutation,
    useSubmitStep3Mutation,
    useGetOnboardingStatusQuery
} from "../../../features/onboarding/onboardingApi";

// Step Components
import EmploymentApplication from "./EmploymentApplication";
import EmploymentHistory from "./EmploymentHistory";
import BackgroundVerification from "./BackgroundVerification";
import LoadingScreen from "../../../components/common/LoadingScreen";
import ApplicationStatusCard from "../../../components/common/ApplicationStatusCard";
import FormOne from "./FormOne";
import FormTwo from "./FormTwo";

const MultiStepApplication = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);

    // RTK Query Hooks
    const { data: statusData, isLoading: statusLoading } = useGetOnboardingStatusQuery();
    const [submitStep1] = useSubmitStep1Mutation();
    const [submitStep2] = useSubmitStep2Mutation();
    const [submitStep3] = useSubmitStep3Mutation();
    const [submitting, setSubmitting] = useState(false);

    // Core Form State (Full Schema Mapping)
    const [formData, setFormData] = useState({
        photo: "",
        positionApplied: "",
        name: "",
        cnic: "",
        cnicExpiry: "",
        personalInfo: {
            fatherName: "",
            motherName: "",
            nationality: "Pakistan",
            religion: "",
            maritalStatus: "",
            gender: "",
            dateOfBirth: "",
            bloodGroup: "",
            motherTongue: "",
            caste: "",
            chronicDisease: ""
        },
        contactInfo: {
            presentAddress: "",
            postalAddress: "",
            mobile: "",
            personalNumber: "",
            emergencyNumber: "",
            email: "",
            passportNumber: ""
        },
        academicBackground: [
            { level: "Matric", majorSubject: "", institute: "", grade: "", passingYear: "" },
            { level: "Intermediate", majorSubject: "", institute: "", grade: "", passingYear: "" },
            { level: "Graduation", majorSubject: "", institute: "", grade: "", passingYear: "" },
            { level: "Masters", majorSubject: "", institute: "", grade: "", passingYear: "" }
        ],
        islamicEducation: [{ degree: "", subject: "", institute: "", grade: "", year: "" }],
        certifications: [{ title: "", subject: "", duration: "", institute: "", year: "" }],
        totalExperience: "",
        jobHistory: [{ company: "", designation: "", from: "", to: "", grossSalary: "" }],
        presentSalary: { grossSalary: "", otherBenefits: "" },
        expectedSalary: { expectedAmount: "", noticePeriod: "" },
        familyDetails: [{ name: "", relation: "", age: "", education: "", occupation: "" }],
        references: [
            { name: "", designation: "", organization: "", mobile: "", email: "" },
            { name: "", designation: "", organization: "", mobile: "", email: "" }
        ],
        saylaniReference: { name: "", relation: "", department: "", jobDuration: "", mobile: "" },
        healthInfo: { hasDisease: false, details: "", policeCase: false, addiction: false },
        organizationalInfo: { province: "", zone: "", kabina: "", division: "", halqa: "", nearestMasjid: "" },
        qna: { mureed: false, mureedName: "", organizationAssociation: false, organizationDetails: "", knowAboutSaylani: "", reasonToJoin: "" },
        backgroundReferences: {
            imamMasjid: { name: "", mosque: "", contact: "" },
            otherReference: { name: "", relation: "", contact: "" }
        }
    });

    // Status check is now handled automatically by useGetOnboardingStatusQuery hook

    const updateFormData = (newData) => {
        setFormData(prev => ({ ...prev, ...newData }));
    };

    const handleNext = () => {
        if (step < 5) {
            setStep(prev => prev + 1);
            window.scrollTo(0, 0);
        }
    };

    const handleBack = () => {
        if (step > 1) {
            setStep(prev => prev - 1);
            window.scrollTo(0, 0);
        }
    };

    const submitAllForms = async () => {
        setSubmitting(true);
        const tid = toast.loading("Finalizing your professional application...");
        try {
            // Aapke existing mutations
            await submitStep1(formData).unwrap();
            await submitStep2(formData).unwrap();
            await submitStep3(formData).unwrap();

            // Success Logic
            setSubmittedData(formData); // Data save karlo display ke liye
            setIsSubmitted(true);        // View change karne ke liye

            toast.success("Application Submitted Successfully!", { id: tid });
        } catch (error) {
            toast.error(error?.data?.message || "Submission failed", { id: tid });
        } finally {
            setSubmitting(false);
        }
    };

    if (statusLoading) {
        return <LoadingScreen variant="contained" text="Loading Application Context..." />;
    }

    if (statusData?.data?.application) {
        return (
            <div className="min-h-screen bg-border-soft pb-20 pt-12">
                <ApplicationStatusCard data={statusData.data} />
            </div>
        );
    }

    const renderStep = () => {
        const commonProps = { formData, updateFormData, onNext: handleNext, onBack: handleBack };

        switch (step) {
            case 1: return <EmploymentApplication {...commonProps} />;
            case 2: return <EmploymentHistory {...commonProps} />;
            case 3: return <BackgroundVerification {...commonProps} />;
            case 4: return <FormOne {...commonProps} />;
            case 5: return <FormTwo {...commonProps} onSubmit={submitAllForms} loading={submitting} />;
            default: return <EmploymentApplication {...commonProps} />;
        }
    };

    return (
        <div className="min-h-screen bg-background pb-12 font-outfit">
            {/* <Toaster position="top-right" reverseOrder={false} /> */}
            <div className="max-w-4xl mx-auto pt-6 px-4 no-print">
                <div className="flex items-center justify-between gap-2 overflow-x-auto pb-4 no-scrollbar">
                    {["Application", "History", "Verification", "Iqrar Nama", "Ahad Nama"].map((label, idx) => (
                        <div key={label} className="flex items-center gap-2 shrink-0">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold border-2 transition-all ${step > idx + 1 ? "bg-primary border-primary text-white" :
                                    step === idx + 1 ? "border-primary text-primary bg-white shadow-sm" :
                                        "border-border text-text-light bg-white"
                                }`}>
                                {step > idx + 1 ? "✓" : idx + 1}
                            </div>
                            <span className={`text-[10px] font-black uppercase tracking-widest ${step === idx + 1 ? "text-primary" : "text-text-muted"}`}>
                                {label}
                            </span>
                            {idx < 4 && <div className={`w-6 h-px ${step > idx + 1 ? "bg-primary/20" : "bg-border-soft"}`} />}
                        </div>
                    ))}
                </div>
            </div>
            <div className="max-w-full flex justify-center px-4">
                {renderStep()}
            </div>
        </div>
    );
};

export default MultiStepApplication;

