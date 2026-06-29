import React, { useState, useEffect } from 'react';
import { Bold, Italic, List, Link, Image, Quote } from 'lucide-react';
import Modal from '../../../components/common/Modal';
import Button from '../../../components/common/Button';
import Input from '../../../components/common/Input';
import Select from '../../../components/common/Select';

const AnnouncementModal = ({ isOpen, onClose, onPost, announcement }) => {
    const [formData, setFormData] = useState({
        title: '',
        visibleTo: 'all',
        description: '',
    });

    useEffect(() => {
        if (announcement) {
            setFormData({
                title: announcement.title || '',
                visibleTo: announcement.visibleTo || 'all',
                description: announcement.description || '',
            });
        } else {
            setFormData({ title: '', visibleTo: 'all', description: '' });
        }
    }, [announcement, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.title || !formData.description) return;
        onPost(formData);
        onClose();
        setFormData({ title: '', visibleTo: 'all', description: '' });
    };

    const targetOptions = [
        { value: 'all', label: 'All Users (Everyone)' },
        { value: 'students', label: 'Students Only' },
        { value: 'teachers', label: 'Teachers Only' }
    ];

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={announcement ? "Edit Announcement" : "Post New Announcement"}
            size="md"
        >
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* Announcement Title */}
                <Input
                    label="Notice Title"
                    placeholder="e.g. Mid-Term Examination Schedule"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                />

                {/* Target Audience */}
                <Select
                    label="Target Audience"
                    value={formData.visibleTo}
                    onChange={(e) => setFormData({ ...formData, visibleTo: e.target.value })}
                    placeholder="Choose target audience"
                    options={targetOptions}
                />

                {/* Announcement Content */}
                <div className="space-y-2">
                    <label className="text-sm font-bold text-[var(--color-text-main)]">Notice Content</label>
                    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-[var(--color-primary)]/20 focus-within:border-[var(--color-primary)] transition-all">
                        {/* Toolbar */}
                        <div className="flex items-center gap-4 px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-surface-alt)]">
                            <button type="button" className="text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors"><Bold size={18} /></button>
                            <button type="button" className="text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors"><Italic size={18} /></button>
                            <button type="button" className="text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors"><List size={18} /></button>
                            <button type="button" className="text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors"><Link size={18} /></button>
                            <button type="button" className="text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors"><Image size={18} /></button>
                            <div className="w-px h-6 bg-[var(--color-border)]" />
                            <button type="button" className="text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors"><Quote size={18} /></button>
                        </div>
                        {/* Textarea */}
                        <textarea
                            placeholder="Write notice details here..."
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full bg-transparent px-4 py-3 text-sm min-h-[150px] focus:outline-none resize-none text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)]"
                            required
                        />
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 mt-6 border-t border-[var(--color-border)]">
                    <Button
                        variant="ghost"
                        onClick={onClose}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="solid"
                        type="submit"
                    >
                        {announcement ? "Update Notice" : "Post Notice"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

export default AnnouncementModal;
