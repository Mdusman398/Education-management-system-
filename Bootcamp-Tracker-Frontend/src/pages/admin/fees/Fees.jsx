import React, { useState, useEffect } from 'react';
import { Plus, CreditCard, DollarSign, AlertCircle, CheckCircle, Trash2, Calendar } from 'lucide-react';
import { 
    useGetClassesQuery, 
    useGetStudentsQuery, 
    useGetFeesQuery, 
    useCreateFeeMutation, 
    useUpdateFeeMutation, 
    useDeleteFeeMutation 
} from '../../../features/api/schoolApi';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import AnimatedPage from '../../../components/common/AnimatedPage';
import LoadingScreen from '../../../components/common/LoadingScreen';
import Button from '../../../components/common/Button';
import Modal from '../../../components/common/Modal';
import Input from '../../../components/common/Input';
import Select from '../../../components/common/Select';
import DeleteConfirmationModal from '../../../components/common/DeleteConfirmationModal';
import toast from 'react-hot-toast';

export default function Fees() {
    const [selectedClass, setSelectedClass] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isCollectModalOpen, setIsCollectModalOpen] = useState(false);
    const [selectedFee, setSelectedFee] = useState(null);
    
    // Delete Confirmation State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [feeToDelete, setFeeToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Form states
    const [formData, setFormData] = useState({
        studentId: '',
        feeType: 'monthly',
        amount: '',
        paidAmount: '0',
        status: 'unpaid',
        month: new Date().toLocaleString('default', { month: 'long' }),
        year: new Date().getFullYear().toString()
    });

    const [collectData, setCollectData] = useState({
        paidAmount: '',
        status: 'paid'
    });

    // Queries
    const { data: classesResponse, isLoading: isClassesLoading } = useGetClassesQuery();
    const { data: studentsResponse, isLoading: isStudentsLoading } = useGetStudentsQuery(selectedClass, {
        skip: !selectedClass
    });
    const { data: feesResponse, isLoading: isFeesLoading } = useGetFeesQuery(selectedClass, {
        skip: !selectedClass
    });

    const [createFee, { isLoading: isCreating }] = useCreateFeeMutation();
    const [updateFee, { isLoading: isUpdating }] = useUpdateFeeMutation();
    const [deleteFee] = useDeleteFeeMutation();

    const classes = classesResponse?.data || [];
    const students = studentsResponse?.data || [];
    const fees = feesResponse?.data || [];

    useEffect(() => {
        if (classes.length > 0 && !selectedClass) {
            setSelectedClass(classes[0]._id);
        }
    }, [classes]);

    useEffect(() => {
        if (students.length > 0 && !formData.studentId) {
            setFormData(prev => ({ ...prev, studentId: students[0]._id }));
        }
    }, [students]);

    const handleCreateFee = async (e) => {
        e.preventDefault();
        if (!formData.studentId || !formData.amount || !formData.month || !formData.year) {
            toast.error('Please fill in all fields');
            return;
        }

        try {
            await createFee({
                ...formData,
                classId: selectedClass,
                amount: Number(formData.amount),
                paidAmount: Number(formData.paidAmount)
            }).unwrap();
            toast.success('Fee record created successfully');
            setIsAddModalOpen(false);
            setFormData(prev => ({ ...prev, amount: '', paidAmount: '0', status: 'unpaid' }));
        } catch (err) {
            toast.error(err.data?.message || 'Failed to create fee record');
        }
    };

    const handleCollectPayment = async (e) => {
        e.preventDefault();
        if (!collectData.paidAmount) {
            toast.error('Please enter paid amount');
            return;
        }

        try {
            await updateFee({
                id: selectedFee._id,
                paidAmount: Number(collectData.paidAmount),
                status: collectData.status,
                paidDate: new Date()
            }).unwrap();
            toast.success('Payment status updated successfully');
            setIsCollectModalOpen(false);
            setSelectedFee(null);
        } catch (err) {
            toast.error(err.data?.message || 'Failed to update payment');
        }
    };

    const triggerDelete = (id) => {
        setFeeToDelete(id);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!feeToDelete) return;
        setIsDeleting(true);
        try {
            await deleteFee(feeToDelete).unwrap();
            toast.success('Fee record deleted successfully');
            setIsDeleteModalOpen(false);
            setFeeToDelete(null);
        } catch (err) {
            toast.error(err.data?.message || 'Failed to delete fee record');
        } finally {
            setIsDeleting(false);
        }
    };

    const openCollectModal = (fee) => {
        setSelectedFee(fee);
        setCollectData({
            paidAmount: fee.amount.toString(),
            status: 'paid'
        });
        setIsCollectModalOpen(true);
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'paid': return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100"><CheckCircle size={12} /> Paid</span>;
            case 'partially_paid': return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 text-amber-700 border border-amber-100"><AlertCircle size={12} /> Partial</span>;
            case 'unpaid':
            default: return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-50 text-rose-700 border border-rose-100"><AlertCircle size={12} /> Unpaid</span>;
        }
    };

    // Calculate metrics
    const totalAmount = fees.reduce((sum, f) => sum + f.amount, 0);
    const totalCollected = fees.reduce((sum, f) => sum + (f.paidAmount || 0), 0);
    const totalPending = totalAmount - totalCollected;

    return (
        <AnimatedPage>
            <div className="max-w-[1440px] mx-auto pb-10 px-4 md:px-8 mt-6">
                <Breadcrumbs />

                <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-[var(--color-text-main)]">Fees Management</h1>
                        <p className="text-sm text-[var(--color-text-muted)] mt-1">
                            Track student fees, collect payments, and review reports.
                        </p>
                    </div>
                    <Button 
                        variant="solid" 
                        icon={<Plus size={18} />} 
                        onClick={() => setIsAddModalOpen(true)}
                        disabled={!selectedClass}
                    >
                        Generate Fee invoice
                    </Button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white border border-[#e2e8f0] p-6 rounded-2xl shadow-sm flex items-center justify-between">
                        <div>
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Total Billed</span>
                            <span className="text-2xl font-extrabold text-slate-900 mt-1 block">${totalAmount.toLocaleString()}</span>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-slate-50 text-slate-500 flex items-center justify-center shrink-0">
                            <DollarSign size={24} />
                        </div>
                    </div>
                    <div className="bg-white border border-[#e2e8f0] p-6 rounded-2xl shadow-sm flex items-center justify-between">
                        <div>
                            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block">Total Collected</span>
                            <span className="text-2xl font-extrabold text-emerald-700 mt-1 block">${totalCollected.toLocaleString()}</span>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                            <CheckCircle size={24} />
                        </div>
                    </div>
                    <div className="bg-white border border-[#e2e8f0] p-6 rounded-2xl shadow-sm flex items-center justify-between">
                        <div>
                            <span className="text-xs font-bold text-rose-600 uppercase tracking-wider block">Total Pending</span>
                            <span className="text-2xl font-extrabold text-rose-700 mt-1 block">${totalPending.toLocaleString()}</span>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                            <AlertCircle size={24} />
                        </div>
                    </div>
                </div>

                {/* Filter Section */}
                <div className="bg-white border border-[#e2e8f0] rounded-2xl p-6 shadow-sm mb-8">
                    <div className="space-y-1">
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Filter by Class</label>
                        <select
                            className="w-full md:w-80 px-4 py-3 bg-white border border-[#e2e8f0] rounded-xl outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all font-medium text-sm text-[var(--color-text-main)] appearance-none"
                            value={selectedClass}
                            onChange={(e) => setSelectedClass(e.target.value)}
                            disabled={isClassesLoading}
                        >
                            {isClassesLoading ? (
                                <option>Loading classes...</option>
                            ) : classes.length > 0 ? (
                                classes.map(c => (
                                    <option key={c._id} value={c._id}>{c.name}</option>
                                ))
                            ) : (
                                <option>No classes found</option>
                            )}
                        </select>
                    </div>
                </div>

                {/* Fees Roster */}
                <div className="bg-white border border-[#e2e8f0] rounded-2xl shadow-sm overflow-hidden">
                    {isFeesLoading ? (
                        <div className="py-20">
                            <LoadingScreen variant="contained" text="Loading fee logs..." />
                        </div>
                    ) : fees.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-[#e2e8f0]">
                                        <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Student</th>
                                        <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Fee Type</th>
                                        <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Amount</th>
                                        <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Paid Amount</th>
                                        <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Month/Year</th>
                                        <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#e2e8f0] text-sm">
                                    {fees.map((fee) => (
                                        <tr key={fee._id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4 font-semibold text-[#0f172a]">
                                                {fee.studentId?.name || 'Unknown Student'}
                                                <span className="block text-xs font-medium text-slate-400 mt-0.5">
                                                    Adm No: {fee.studentId?.admissionNumber || 'N/A'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-slate-600 font-medium capitalize">
                                                {fee.feeType}
                                            </td>
                                            <td className="px-6 py-4 font-bold text-slate-900">
                                                ${fee.amount}
                                            </td>
                                            <td className="px-6 py-4 font-medium text-emerald-600">
                                                ${fee.paidAmount || 0}
                                            </td>
                                            <td className="px-6 py-4 text-slate-500">
                                                {fee.month} {fee.year}
                                            </td>
                                            <td className="px-6 py-4">
                                                {getStatusBadge(fee.status)}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => openCollectModal(fee)}
                                                        className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                                                    >
                                                        <CreditCard size={14} />
                                                        Collect
                                                    </button>
                                                    <button
                                                        onClick={() => triggerDelete(fee._id)}
                                                        className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-all"
                                                        title="Delete Record"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="py-20 text-center">
                            <CreditCard className="mx-auto text-slate-300 mb-3" size={48} />
                            <h3 className="text-base font-bold text-[#0f172a]">No fee logs found</h3>
                            <p className="text-sm text-slate-400 font-medium mt-1">Please select a class or generate a fee invoice.</p>
                        </div>
                    )}
                </div>

                {/* Add Fee Modal */}
                <Modal
                    isOpen={isAddModalOpen}
                    onClose={() => setIsAddModalOpen(false)}
                    title="Generate Student Invoice"
                    size="md"
                >
                    <form onSubmit={handleCreateFee} className="p-6 space-y-4">
                        {isStudentsLoading ? (
                            <div className="py-6"><LoadingScreen variant="contained" text="Loading roster..." /></div>
                        ) : students.length > 0 ? (
                            <>
                                <Select
                                    label="Select Student"
                                    value={formData.studentId}
                                    onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                                    options={students.map(s => ({ value: s._id, label: `${s.name} (${s.admissionNumber || 'N/A'})` }))}
                                    required
                                />

                                <Select
                                    label="Fee Type"
                                    value={formData.feeType}
                                    onChange={(e) => setFormData({ ...formData, feeType: e.target.value })}
                                    options={[
                                        { value: 'monthly', label: 'Monthly Tuition Fee' },
                                        { value: 'admission', label: 'Admission Fee' },
                                        { value: 'exam', label: 'Examination Fee' },
                                        { value: 'transport', label: 'Transport Fee' }
                                    ]}
                                    required
                                />

                                <div className="grid grid-cols-2 gap-4">
                                    <Input
                                        label="Billed Amount ($)"
                                        type="number"
                                        placeholder="500"
                                        value={formData.amount}
                                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                        required
                                    />
                                    <Input
                                        label="Paid Amount ($)"
                                        type="number"
                                        placeholder="0"
                                        value={formData.paidAmount}
                                        onChange={(e) => setFormData({ ...formData, paidAmount: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <Select
                                        label="Billing Month"
                                        value={formData.month}
                                        onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                                        options={[
                                            { value: 'January', label: 'January' },
                                            { value: 'February', label: 'February' },
                                            { value: 'March', label: 'March' },
                                            { value: 'April', label: 'April' },
                                            { value: 'May', label: 'May' },
                                            { value: 'June', label: 'June' },
                                            { value: 'July', label: 'July' },
                                            { value: 'August', label: 'August' },
                                            { value: 'September', label: 'September' },
                                            { value: 'October', label: 'October' },
                                            { value: 'November', label: 'November' },
                                            { value: 'December', label: 'December' }
                                        ]}
                                        required
                                    />
                                    <Input
                                        label="Billing Year"
                                        type="number"
                                        placeholder="2026"
                                        value={formData.year}
                                        onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                                        required
                                    />
                                </div>

                                <Select
                                    label="Status"
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    options={[
                                        { value: 'unpaid', label: 'Unpaid' },
                                        { value: 'partially_paid', label: 'Partially Paid' },
                                        { value: 'paid', label: 'Paid' }
                                    ]}
                                    required
                                />

                                <div className="flex items-center justify-end gap-3 pt-4 mt-6 border-t border-[var(--color-border)]">
                                    <Button variant="ghost" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
                                    <Button variant="solid" type="submit" disabled={isCreating}>Generate Invoice</Button>
                                </div>
                            </>
                        ) : (
                            <div className="py-6 text-center text-slate-400">
                                No students available in this class to bill.
                            </div>
                        )}
                    </form>
                </Modal>

                {/* Collect Fee Modal */}
                <Modal
                    isOpen={isCollectModalOpen}
                    onClose={() => setIsCollectModalOpen(false)}
                    title="Collect Payment"
                    size="sm"
                >
                    <form onSubmit={handleCollectPayment} className="p-6 space-y-4">
                        {selectedFee && (
                            <>
                                <div className="bg-slate-50 p-4 rounded-xl space-y-1 mb-4 text-xs font-bold text-slate-500 uppercase tracking-wide">
                                    <div className="flex justify-between"><span>Student:</span><span className="text-[#0f172a] capitalize">{selectedFee.studentId?.name}</span></div>
                                    <div className="flex justify-between"><span>Bill Amount:</span><span className="text-[#0f172a]">${selectedFee.amount}</span></div>
                                    <div className="flex justify-between"><span>Already Paid:</span><span className="text-[#0f172a]">${selectedFee.paidAmount || 0}</span></div>
                                </div>

                                <Input
                                    label="Amount Paid ($)"
                                    type="number"
                                    value={collectData.paidAmount}
                                    onChange={(e) => setCollectData({ ...collectData, paidAmount: e.target.value })}
                                    required
                                />

                                <Select
                                    label="Payment Status"
                                    value={collectData.status}
                                    onChange={(e) => setCollectData({ ...collectData, status: e.target.value })}
                                    options={[
                                        { value: 'paid', label: 'Paid (Fully Cleared)' },
                                        { value: 'partially_paid', label: 'Partially Paid' },
                                        { value: 'unpaid', label: 'Unpaid' }
                                    ]}
                                    required
                                />

                                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--color-border)]">
                                    <Button variant="ghost" onClick={() => setIsCollectModalOpen(false)}>Cancel</Button>
                                    <Button variant="solid" type="submit" disabled={isUpdating}>Save Transaction</Button>
                                </div>
                            </>
                        )}
                    </form>
                </Modal>

                {/* Delete Confirmation Modal */}
                <DeleteConfirmationModal
                    isOpen={isDeleteModalOpen}
                    onClose={() => {
                        setIsDeleteModalOpen(false);
                        setFeeToDelete(null);
                    }}
                    onConfirm={confirmDelete}
                    isDeleting={isDeleting}
                    title="Delete Fee Invoice"
                    message="Are you sure you want to delete this invoice? All transaction logging for this record will be cleared."
                />
            </div>
        </AnimatedPage>
    );
}
