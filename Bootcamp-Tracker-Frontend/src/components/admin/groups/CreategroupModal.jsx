import { useState, useRef, useEffect } from "react";
import { X, Camera, ChevronDown, Plus, Loader2 } from "lucide-react";
import { getAllBootcamps, getAllDomains, createGroupChat } from "../../../api/chatApi";
import { useSelector } from "react-redux";

export default function CreateGroupModal({ onClose, onSuccess }) {
  const [groupName,        setGroupName]        = useState("");
  const [description,      setDescription]      = useState("");
  const [imagePreview,     setImagePreview]     = useState(null);
  const [imageFile,        setImageFile]        = useState(null);
  const [bootcamps,        setBootcamps]        = useState([]);
  const [allDomains,       setAllDomains]       = useState([]);
  const [filteredDomains,  setFilteredDomains]  = useState([]);
  const [selectedBootcamp, setSelectedBootcamp] = useState("");
  const [selectedDomain,   setSelectedDomain]   = useState("");
  const [loadingData,      setLoadingData]      = useState(true);
  const [submitting,       setSubmitting]       = useState(false);
  const [error,            setError]            = useState(null);

  const currentUser  = useSelector((state) => state.auth.user);
  const fileInputRef = useRef(null);
  const MAX_DESC     = 150;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoadingData(true);
        const [bootcampRes, domainRes] = await Promise.all([
          getAllBootcamps(),
          getAllDomains(),
        ]);
        setBootcamps(bootcampRes.data || []);
        setAllDomains(domainRes.data  || []);
      } catch (err) {
        setError("Bootcamps aur domains load nahi ho sake.");
      } finally {
        setLoadingData(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (!selectedBootcamp) {
      setFilteredDomains([]);
      setSelectedDomain("");
      return;
    }
    const filtered = allDomains.filter(
      (d) => d.bootcamp?.toString() === selectedBootcamp
    );
    setFilteredDomains(filtered);
    setSelectedDomain("");
  }, [selectedBootcamp, allDomains]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Image 5MB se badi nahi honi chahiye.");
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!groupName.trim())  { setError("Group name required hai.");  return; }
    if (!selectedBootcamp)  { setError("Bootcamp select karo.");     return; }
    if (!selectedDomain)    { setError("Domain select karo.");       return; }

    try {
      setSubmitting(true);

      const formData = new FormData();
      formData.append("groupName",        groupName.trim());
      formData.append("participantIds",   JSON.stringify([currentUser._id]));
      formData.append("groupDescription", description);
      formData.append("bootcampId",       selectedBootcamp);
      formData.append("domainId",         selectedDomain);
      if (imageFile) formData.append("groupAvatar", imageFile);

      const res = await createGroupChat(formData);

      // bootcamp/domain strings mein convert karo
      const chat = res.chat;
      onSuccess({
        ...chat,
        bootcamp: chat.bootcamp?.name || chat.bootcamp || "—",
        domain:   chat.domain?.name   || chat.domain   || "—",
      });

      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Group create nahi ho saka.");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedBootcampObj = bootcamps.find((b) => b._id === selectedBootcamp);

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-6 relative ring-1 ring-black/5 max-h-[90vh] overflow-y-auto">

        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">Create New Group</h2>
            <p className="text-xs text-gray-400 mt-0.5">Fill in the details to create a new group</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        {loadingData && (
          <div className="flex items-center justify-center py-12 gap-2 text-gray-400">
            <Loader2 size={18} className="animate-spin" />
            <span className="text-sm">Loading...</span>
          </div>
        )}

        {!loadingData && (
          <form onSubmit={handleSubmit} className="space-y-5">

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-xs rounded-xl px-4 py-3">
                {error}
              </div>
            )}

            {/* Image */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Group Photo
              </label>
              <div className="flex items-center justify-center">
                <div
                  onClick={() => fileInputRef.current.click()}
                  className="w-24 h-24 bg-gray-50 border-2 border-dashed border-gray-300 rounded-full flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100 hover:border-blue-500 transition-all group relative"
                >
                  {imagePreview ? (
                    <>
                      <img src={imagePreview} alt="Group" className="w-full h-full rounded-full object-cover" />
                      <div className="absolute inset-0 rounded-full bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Camera size={18} className="text-white" />
                      </div>
                    </>
                  ) : (
                    <>
                      <Camera size={22} className="text-gray-400 group-hover:text-blue-600 transition-colors" />
                      <span className="text-[10px] font-medium text-gray-400 mt-1 group-hover:text-blue-600 transition-colors">
                        Upload Photo
                      </span>
                    </>
                  )}
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
              </div>
              <p className="text-center text-[10px] text-gray-400">JPG, PNG, WebP — max 5MB</p>
            </div>

            {/* Group Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">
                Group Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="e.g. MERN Stack Ninjas"
                className="w-full bg-gray-100 border-none rounded-xl px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              />
            </div>

            {/* Bootcamp */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">
                Bootcamp <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <select
                  value={selectedBootcamp}
                  onChange={(e) => setSelectedBootcamp(e.target.value)}
                  className="w-full bg-gray-100 border-none rounded-xl px-4 py-3 text-sm text-gray-800 appearance-none outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all cursor-pointer"
                >
                  <option value="">Select bootcamp...</option>
                  {bootcamps.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name}{b.status === "active" ? " ✓" : b.status === "completed" ? " (Completed)" : ""}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400" />
              </div>
              {selectedBootcampObj && (
                <p className="text-[11px] text-gray-400 ml-1">
                  {selectedBootcampObj.studentCount ?? 0} students · {filteredDomains.length} domain{filteredDomains.length !== 1 ? "s" : ""}
                </p>
              )}
            </div>

            {/* Domain */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">
                Domain <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <select
                  value={selectedDomain}
                  onChange={(e) => setSelectedDomain(e.target.value)}
                  disabled={!selectedBootcamp || filteredDomains.length === 0}
                  className="w-full bg-gray-100 border-none rounded-xl px-4 py-3 text-sm text-gray-800 appearance-none outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="">
                    {!selectedBootcamp
                      ? "Select a bootcamp first..."
                      : filteredDomains.length === 0
                      ? "No domains for this bootcamp"
                      : "Select domain..."}
                  </option>
                  {filteredDomains.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name}{d.type ? ` · ${d.type}` : ""}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400" />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">
                Description
              </label>
              <div className="relative">
                <textarea
                  value={description}
                  onChange={(e) => {
                    if (e.target.value.length <= MAX_DESC) setDescription(e.target.value);
                  }}
                  placeholder="Group ka purpose briefly likhein..."
                  rows={3}
                  className="w-full bg-gray-100 border-none rounded-xl px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all resize-none"
                />
                <span className="absolute bottom-3 right-3 text-[10px] font-bold text-gray-400 bg-white/70 px-1.5 py-0.5 rounded-md">
                  {description.length} / {MAX_DESC}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
              <button type="button" onClick={onClose} className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-colors">
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-br from-blue-600 to-blue-700 text-white flex items-center gap-2 shadow-lg shadow-blue-200 hover:-translate-y-0.5 active:scale-95 transition-all disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                {submitting ? <><Loader2 size={16} className="animate-spin" /> Creating...</> : <><Plus size={16} /> Create Group</>}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}