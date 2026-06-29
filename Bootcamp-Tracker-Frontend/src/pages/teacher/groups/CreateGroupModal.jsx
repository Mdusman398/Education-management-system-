import React, { useState } from "react";
import { X, Camera, Plus } from "lucide-react";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "../../../features/auth/authSelectors";
import { useGetAllBootcampsQuery } from "../../../features/bootcamp/bootcampApi";
import { useGetAllDomainsQuery } from "../../../features/domain/domainApi";

const CreateGroupModal = ({ isOpen, onClose, onSubmit, isLoading }) => {
  const currentUser = useSelector(selectCurrentUser);
  const { data: bootcampsData } = useGetAllBootcampsQuery(undefined, { skip: !isOpen });
  const { data: domainsData } = useGetAllDomainsQuery(undefined, { skip: !isOpen });

  const allBootcamps = bootcampsData?.bootcamps || bootcampsData?.data || [];
  const allDomains = domainsData?.domains || domainsData?.data || [];

  const teacherBootcamps = currentUser?.teacherBootcampIds?.map(id => id.toString?.() || id) || [];
  const teacherDomains = currentUser?.teacherDomainIds?.map(id => id.toString?.() || id) || [];

  const myBootcamps = currentUser?.role === 'teacher'
    ? allBootcamps.filter(b => teacherBootcamps.includes(b._id?.toString()))
    : allBootcamps;

  const myDomains = currentUser?.role === 'teacher'
    ? allDomains.filter(d => teacherDomains.includes(d._id?.toString()))
    : allDomains;

  const [formData, setFormData] = useState({
    groupName: "",
    bootcamp: "",
    domain: "",
    description: "",
    groupAvatar: null,
    avatarPreview: null
  });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        groupAvatar: file,
        avatarPreview: URL.createObjectURL(file)
      }));
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/25 backdrop-blur-sm">
      <div className="bg-white w-full max-w-sm rounded-3xl border border-[#e2e8f0] overflow-hidden shadow-premium font-outfit">
        <div className="p-6">

          {/* Header */}
          <div className="flex justify-between items-start mb-5">
            <div>
              <h2 className="text-lg font-extrabold text-[#0f172a] tracking-tight">Create New Group</h2>
              <p className="text-[11px] text-[#64748b] mt-0.5">Fill details to create a group</p>
            </div>
            <button
              onClick={onClose}
              type="button"
              className="w-7 h-7 flex items-center justify-center rounded-full bg-[#f8fafc] border border-[#e2e8f0] text-[#94a3b8] hover:bg-[#f1f5f9] transition-colors"
            >
              <X size={14} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Group Identity */}
            <div className="flex flex-col items-center py-3 border border-[#f1f5f9] bg-[#f8fafc] rounded-2xl">
              <p className="text-[9px] font-bold text-[#94a3b8] uppercase tracking-widest self-start px-3 mb-2">Group Identity</p>
              <label className="w-14 h-14 border-2 border-dashed border-[#e2e8f0] rounded-full flex flex-col items-center justify-center text-[#94a3b8] hover:border-[#1111d4] hover:text-[#1111d4] hover:bg-[rgba(17,17,212,0.05)] cursor-pointer transition-all overflow-hidden relative">
                {formData.avatarPreview ? (
                  <img src={formData.avatarPreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <>
                    <Camera size={18} />
                    <span className="text-[8px] font-bold mt-1">Photo</span>
                  </>
                )}
                <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
              </label>
            </div>

            {/* Fields */}
            <div className="space-y-3">
              <div>
                <label className="text-[9px] font-bold text-[#94a3b8] uppercase tracking-widest block mb-1">Group Name</label>
                <input
                  type="text"
                  name="groupName"
                  value={formData.groupName}
                  onChange={handleChange}
                  placeholder="e.g. MERN Stack Ninjas"
                  className="w-full bg-[#f8fafc] border border-[#f1f5f9] rounded-xl py-2 px-3 text-xs text-[#0f172a] placeholder:text-[#94a3b8] outline-none focus:border-[#1111d4] focus:ring-2 focus:ring-[rgba(17,17,212,0.1)] transition-all"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Bootcamp Dropdown */}
                <div>
                  <label className="text-[9px] font-bold text-[#94a3b8] uppercase tracking-widest block mb-1">Bootcamp</label>
                  <select
                    name="bootcamp"
                    value={formData.bootcamp}
                    onChange={handleChange}
                    className="w-full bg-[#f8fafc] border border-[#f1f5f9] rounded-xl py-2 px-3 text-xs text-[#0f172a] outline-none cursor-pointer focus:border-[#1111d4] transition-all"
                    required
                  >
                    <option value="" disabled>Select...</option>
                    {myBootcamps.map(b => (
                      <option key={b._id} value={b._id}>{b.name || b.title || b._id}</option>
                    ))}
                  </select>
                </div>

                {/* Domain Dropdown */}
                <div>
                  <label className="text-[9px] font-bold text-[#94a3b8] uppercase tracking-widest block mb-1">Domain</label>
                  <select
                    name="domain"
                    value={formData.domain}
                    onChange={handleChange}
                    className="w-full bg-[#f8fafc] border border-[#f1f5f9] rounded-xl py-2 px-3 text-xs text-[#0f172a] outline-none cursor-pointer focus:border-[#1111d4] transition-all"
                    required
                  >
                    <option value="" disabled>Select...</option>
                    {myDomains.map(d => (
                      <option key={d._id} value={d._id}>{d.name || d.title || d._id}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[9px] font-bold text-[#94a3b8] uppercase tracking-widest block mb-1">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Purpose of this group..."
                  rows={2}
                  maxLength={150}
                  className="w-full bg-[#f8fafc] border border-[#f1f5f9] rounded-xl py-2 px-3 text-xs text-[#0f172a] placeholder:text-[#94a3b8] outline-none resize-none focus:border-[#1111d4] focus:ring-2 focus:ring-[rgba(17,17,212,0.1)] transition-all"
                />
                <div className="text-right text-[10px] text-[#94a3b8]">{formData.description.length}/150</div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 text-xs font-bold text-[#64748b] bg-[#f8fafc] border border-[#e2e8f0] hover:bg-[#f1f5f9] rounded-xl transition-colors"
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-[#1111d4] hover:bg-[#3636e2] text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-premium disabled:opacity-50"
                disabled={isLoading}
              >
                {isLoading ? "Creating..." : <><Plus size={14} /> Create</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateGroupModal;
