import React, { useState, useEffect } from 'react';
import { UserPlus, CheckCircle2 } from 'lucide-react';
import Modal from '../../../components/common/Modal';
import Input from '../../../components/common/Input';
import Button from '../../../components/common/Button';
import { useRegisterMutation } from '../../../features/auth/authServiceApi';
import { toast } from 'react-hot-toast';

const AddTeacherModal = ({ isOpen, onClose, onAdd }) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        qualification: '',
        subject: '',
        salary: '',
        joiningDate: ''
    });

    const [register, { isLoading: isRegistering }] = useRegisterMutation();

    useEffect(() => {
        if (isOpen) {
            setFormData({
                name: '',
                email: '',
                phone: '',
                qualification: '',
                subject: '',
                salary: '',
                joiningDate: ''
            });
        }
    }, [isOpen]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name.trim()) return toast.error('Teacher name is required');
        if (!formData.email.trim()) return toast.error('Email is required');

        try {
            await register({
                ...formData,
                salary: formData.salary ? Number(formData.salary) : undefined,
                role: 'teacher'
            }).unwrap();
            toast.success('Teacher account created successfully!');
            if (onAdd) onAdd();
            onClose();
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to create teacher account');
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Add New Teacher"
            icon={<UserPlus size={22} />}
        >
            <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Input
                        label="Full Name"
                        required
                        placeholder="e.g. Dr. Sarah Jenkins"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                    <Input
                        label="Email Address"
                        required
                        type="email"
                        placeholder="sarah.j@school.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Input
                        label="Qualification"
                        required
                        placeholder="e.g. M.Sc. Mathematics"
                        value={formData.qualification}
                        onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                    />
                    <Input
                        label="Subject Specialization"
                        required
                        placeholder="e.g. Mathematics"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Input
                        label="Salary (Monthly)"
                        type="number"
                        placeholder="e.g. 5000"
                        value={formData.salary}
                        onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                    />
                    <Input
                        label="Joining Date"
                        type="date"
                        required
                        value={formData.joiningDate}
                        onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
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
                </div>

                <div className="flex items-start gap-2 text-[11px] text-[var(--color-text-muted)] font-medium bg-[var(--color-surface-alt)] rounded-lg p-3">
                    <CheckCircle2 size={14} className="text-[var(--color-primary)] shrink-0 mt-0.5" />
                    Each teacher will receive a welcome email with their login credentials and a unique secure password.
                </div>

                <div className="flex gap-3 pt-6 border-t border-slate-100">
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
                        {isRegistering ? 'Registering...' : 'Register Teacher'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

export default AddTeacherModal;
