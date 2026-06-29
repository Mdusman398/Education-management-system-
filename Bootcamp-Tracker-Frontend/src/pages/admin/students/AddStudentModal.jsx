import React, { useState, useEffect } from 'react';
import { UserPlus, CheckCircle2 } from 'lucide-react';
import Modal from '../../../components/common/Modal';
import Input from '../../../components/common/Input';
import Select from '../../../components/common/Select';
import Button from '../../../components/common/Button';
import { useGetClassesQuery } from '../../../features/api/schoolApi';
import { useRegisterMutation } from '../../../features/auth/authServiceApi';
import { toast } from 'react-hot-toast';

const AddStudentModal = ({ isOpen, onClose }) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        fatherName: '',
        admissionNumber: '',
        classId: '',
        sectionId: '',
        gender: '',
        dateOfBirth: '',
        phone: '',
        address: ''
    });

    const { data: classesResponse } = useGetClassesQuery();
    const classesList = classesResponse?.data || [];

    const [register, { isLoading: isRegistering }] = useRegisterMutation();

    useEffect(() => {
        if (isOpen) {
            setFormData({
                name: '',
                email: '',
                fatherName: '',
                admissionNumber: '',
                classId: '',
                sectionId: '',
                gender: '',
                dateOfBirth: '',
                phone: '',
                address: ''
            });
        }
    }, [isOpen]);

    // Find sections for selected class
    const selectedClass = classesList.find(c => c._id === formData.classId);
    const sections = selectedClass?.sections || [];

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.name.trim()) return toast.error('Full name is required');
        if (!formData.email.trim()) return toast.error('Email is required');
        if (!formData.classId) return toast.error('Class selection is required');
        if (!formData.sectionId) return toast.error('Section selection is required');

        try {
            await register({ 
                ...formData, 
                role: 'student' 
            }).unwrap();
            toast.success('Student registered successfully!');
            onClose();
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to register student');
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Register New Student"
            icon={<UserPlus size={22} />}
        >
            <form className="p-6 space-y-5 max-h-[80vh] overflow-y-auto" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Input
                        label="Full Name"
                        autoFocus
                        placeholder="e.g. Alex Rivera"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                    <Input
                        label="Email Address"
                        type="email"
                        placeholder="alex.r@example.com"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Input
                        label="Father's Name"
                        placeholder="e.g. John Rivera"
                        required
                        value={formData.fatherName}
                        onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                    />
                    <Input
                        label="Admission Number"
                        placeholder="e.g. ADM-2026-0001"
                        required
                        value={formData.admissionNumber}
                        onChange={(e) => setFormData({ ...formData, admissionNumber: e.target.value })}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Select
                        label="Class"
                        placeholder="Select Class"
                        required
                        value={formData.classId}
                        onChange={(e) => setFormData({ ...formData, classId: e.target.value, sectionId: '' })}
                        options={classesList.map(c => ({ value: c._id, label: c.name }))}
                    />
                    <Select
                        label="Section"
                        placeholder={formData.classId ? "Select Section" : "Select Class First"}
                        required
                        disabled={!formData.classId}
                        value={formData.sectionId}
                        onChange={(e) => setFormData({ ...formData, sectionId: e.target.value })}
                        options={sections.map(s => ({ value: s, label: `Section ${s}` }))}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Select
                        label="Gender"
                        placeholder="Select Gender"
                        required
                        value={formData.gender}
                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                        options={[
                            { value: 'male', label: 'Male' },
                            { value: 'female', label: 'Female' },
                            { value: 'other', label: 'Other' }
                        ]}
                    />
                    <Input
                        label="Date of Birth"
                        type="date"
                        required
                        value={formData.dateOfBirth}
                        onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                    />
                </div>

                <div className="grid grid-cols-1 gap-5">
                    <Input
                        label="Phone Number"
                        type="tel"
                        placeholder="e.g. +1234567890"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                    <Input
                        label="Address"
                        placeholder="e.g. 123 Main St, New York, NY"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    />
                </div>

                <div className="flex items-start gap-2 text-[11px] text-[var(--color-text-muted)] font-medium bg-[var(--color-surface-alt)] rounded-lg p-3">
                    <CheckCircle2 size={14} className="text-[var(--color-primary)] shrink-0 mt-0.5" />
                    Each student will receive a welcome email with their login credentials and a unique secure password.
                </div>

                <div className="flex gap-3 pt-6 border-t border-[var(--color-border)] mt-6">
                    <Button
                        variant="secondary"
                        onClick={onClose}
                        className="flex-1"
                        disabled={isRegistering}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        type="submit"
                        className="flex-1"
                        disabled={isRegistering}
                    >
                        {isRegistering ? 'Registering...' : 'Register Student'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

export default AddStudentModal;
