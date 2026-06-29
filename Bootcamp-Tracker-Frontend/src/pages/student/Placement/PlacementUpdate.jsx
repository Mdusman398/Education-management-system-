import React, { useState, useEffect } from "react";
import {
    Building2,
    Briefcase,
    DollarSign,
    MapPin,
    Calendar,
    Link,
    Upload,
    CheckCircle2,
    PlusCircle,
    ArrowRight,
    Loader2
} from "lucide-react";
import {
    useGetPlacementStatusQuery,
    useSubmitPlacementMutation
} from "../../../features/placement/placementApi";
import { toast, Toaster } from "react-hot-toast";
import LoadingScreen from "../../../components/common/LoadingScreen";
import PlacementStatusCard from "../../../components/common/PlacementStatusCard";

const PlacementUpdate = () => {
    const { data: statusData, isLoading: loading } = useGetPlacementStatusQuery();
    const [submitPlacement] = useSubmitPlacementMutation();
    const [submitting, setSubmitting] = useState(false);
    const [offerLetter, setOfferLetter] = useState(null);
    const [preview, setPreview] = useState(null);

    const [form, setForm] = useState({
        companyName: "",
        jobTitle: "",
        salary: "",
        location: "",
        joiningDate: "",
        jobSource: "",
    });

    const placement = statusData?.data;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                return toast.error("File size must be less than 2MB");
            }
            if (!file.type.includes("pdf") && !file.type.includes("image")) {
                return toast.error("Only PDF or Images are allowed");
            }
            setOfferLetter(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    // PlacementUpdate.jsx ke handleSubmit mein ye tabdeeli karein:

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (!form.companyName || !offerLetter) {
            return toast.error("Company Name and Offer Letter are required!");
        }

        const data = new FormData();
        // Saari text fields append karein
        data.append("companyName", form.companyName);
        data.append("jobTitle", form.jobTitle);
        data.append("salary", form.salary);
        data.append("location", form.location);
        data.append("joiningDate", form.joiningDate);
        data.append("jobSource", form.jobSource);

        data.append("offerLetter", offerLetter);

        setSubmitting(true);
        try {
            await submitPlacement(data).unwrap();
            toast.success("Professional achievement recorded!");
        } catch (error) {
            toast.error(error?.data?.message || "Submission failed");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <LoadingScreen variant="contained" text="Loading placement details..." />;
    }

    if (placement) {
        return <PlacementStatusCard placement={placement} />;
    }

    return (
        <div className="max-w-4xl mx-auto p-4 animate-in fade-in duration-700 font-outfit pb-12">
            <Toaster position="top-right" />

            <div className="bg-white rounded-3xl border border-border shadow-xl overflow-hidden">
                <div className="bg-primary p-8 text-white relative overflow-hidden">
                    <div className="relative z-10">
                        <h1 className="text-3xl font-black mb-1 tracking-tight">PLACEMENT UPDATE</h1>
                        <p className="text-white/80 font-bold tracking-widest uppercase text-[10px]">Share your professional progress with SMIT</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-text-light px-1 flex items-center gap-2">
                                <Building2 className="w-3.5 h-3.5" /> Company Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                required
                                name="companyName"
                                value={form.companyName}
                                onChange={handleChange}
                                placeholder="Enter Full Company Name"
                                className="w-full h-12 bg-surface-alt border border-border rounded-xl px-4 font-bold text-text-main focus:border-primary focus:bg-white outline-none transition-all placeholder:text-text-light text-sm"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-text-light px-1 flex items-center gap-2">
                                <Briefcase className="w-3.5 h-3.5" /> Job Title <span className="text-red-500">*</span>
                            </label>
                            <input
                                required
                                name="jobTitle"
                                value={form.jobTitle}
                                onChange={handleChange}
                                placeholder="e.g. Frontend Developer"
                                className="w-full h-12 bg-surface-alt border border-border rounded-xl px-4 font-bold text-text-main focus:border-primary focus:bg-white outline-none transition-all placeholder:text-text-light text-sm"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-text-light px-1 flex items-center gap-2">
                                <DollarSign className="w-3.5 h-3.5" /> Gross Salary (PKR) <span className="text-red-500">*</span>
                            </label>
                            <input
                                required
                                type="number"
                                name="salary"
                                value={form.salary}
                                onChange={handleChange}
                                placeholder="e.g. 150000"
                                className="w-full h-12 bg-surface-alt border border-border rounded-xl px-4 font-bold text-text-main focus:border-primary focus:bg-white outline-none transition-all placeholder:text-text-light text-sm"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-text-light px-1 flex items-center gap-2">
                                <Calendar className="w-3.5 h-3.5" /> Joining Date <span className="text-red-500">*</span>
                            </label>
                            <input
                                required
                                type="date"
                                name="joiningDate"
                                value={form.joiningDate}
                                onChange={handleChange}
                                className="w-full h-12 bg-surface-alt border border-border rounded-xl px-4 font-bold text-text-main focus:border-primary focus:bg-white outline-none transition-all uppercase text-[10px]"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-text-light px-1 flex items-center gap-2">
                                <MapPin className="w-3.5 h-3.5" /> Work Location <span className="text-red-500">*</span>
                            </label>
                            <input
                                required
                                name="location"
                                value={form.location}
                                onChange={handleChange}
                                placeholder="City / Area"
                                className="w-full h-12 bg-surface-alt border border-border rounded-xl px-4 font-bold text-text-main focus:border-primary focus:bg-white outline-none transition-all placeholder:text-text-light text-sm"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-text-light px-1 flex items-center gap-2">
                                <Link className="w-3.5 h-3.5" /> Job Source
                            </label>
                            <select
                                name="jobSource"
                                value={form.jobSource}
                                onChange={handleChange}
                                className="w-full h-12 bg-surface-alt border border-border rounded-xl px-4 font-bold text-text-main focus:border-primary focus:bg-white outline-none transition-all text-sm"
                            >
                                <option value="">Select how you found this job</option>
                                <option value="Saylani Placement">Saylani Placement Office</option>
                                <option value="LinkedIn">LinkedIn</option>
                                <option value="Referral">Friend / Referral</option>
                                <option value="Direct">Direct Apply</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-4">  
                        <label className="text-[11px] font-black uppercase tracking-widest text-gray-400 px-1 flex items-center gap-2">
                            <Upload className="w-4 h-4" /> Offer Letter Verification <span className="text-red-500">*</span>
                        </label>
                        <div className="flex flex-col md:flex-row gap-6">
                            <div className="relative border-4 border-dashed border-gray-100 rounded-4xl p-8 flex-1 flex flex-col items-center justify-center text-center hover:bg-emerald-50/20 hover:border-emerald-200 transition-all cursor-pointer group">
                                <input
                                    type="file"
                                    onChange={handleFileChange}
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                    accept=".pdf,image/*"
                                />
                                <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-white group-hover:scale-110 transition-all duration-500">
                                    <PlusCircle className="w-8 h-8 text-gray-400 group-hover:text-emerald-500" />
                                </div>
                                <p className="text-sm font-black text-gray-700 uppercase tracking-widest">Click or Drop File</p>
                                <p className="text-[10px] text-gray-400 font-bold uppercase mt-1 italic tracking-tight">Only PDF / JPG / PNG (Max 2MB)</p>
                            </div>

                            {offerLetter && (
                                <div className="w-full md:w-64 bg-emerald-50 border-2 border-emerald-100 rounded-4xl p-6 flex flex-col items-center justify-center animate-in zoom-in-95 duration-300">
                                    <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center mb-4 text-emerald-600">
                                        <CheckCircle2 className="w-6 h-6" />
                                    </div>
                                    <p className="text-[11px] font-black text-emerald-700 text-center uppercase tracking-widest truncate max-w-full">
                                        {offerLetter.name}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => { setOfferLetter(null); setPreview(null); }}
                                        className="text-[10px] font-bold text-emerald-600 hover:text-red-500 mt-2 uppercase tracking-widest underline decoration-2 underline-offset-4"
                                    >
                                        Remove File
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="pt-6 flex justify-end">
                        <button
                            type="submit"
                            disabled={submitting}
                            className={`group h-12 px-10 bg-primary hover:bg-primary-soft rounded-xl flex items-center gap-3 text-white font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20 transition-all active:scale-95 ${submitting ? "opacity-75 cursor-wait" : ""}`}
                        >
                            {submitting ? "Submitting..." : "Submit Record"}
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-500" />
                        </button>
                    </div>
                </form>

                <div className="bg-gray-50/50 p-6 border-t-2 border-gray-100 flex justify-center items-center gap-2">
                    <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-0 flex items-center gap-2 italic">
                        Verification System Integrated with Placement API v2.1
                    </p>
                </div>
            </div>
        </div>
    );
};

export default PlacementUpdate;
