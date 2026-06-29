import React from "react";
import { toast } from "react-hot-toast";
import "./PrintableForms.css";
import educationLogo from '../../../assets/images/edu sphere.png';

const BackgroundVerification = ({ formData, updateFormData, onNext, onBack }) => {

  const handleNested = (field, sub, val) => {
    updateFormData({ [field]: { ...formData[field], [sub]: val } });
  };

  const handleRef = (type, sub, val) => {
    updateFormData({
        backgroundReferences: {
            ...formData.backgroundReferences,
            [type]: { ...formData.backgroundReferences[type], [sub]: val }
        }
    });
  };

  const handlePhone = (type, e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 11) value = value.slice(0, 11);
    let formatted = value;
    if (value.length > 4) formatted = `${value.slice(0, 4)}-${value.slice(4)}`;
    handleRef(type, "contact", formatted);
  };

  const validate = () => {
    if (!formData.organizationalInfo.province) { toast.error("Province/Zone is required"); return false; }
    if (!formData.organizationalInfo.nearestMasjid) { toast.error("Nearest Masjid address is required"); return false; }
    if (!formData.qna.reasonToJoin) { toast.error("Reason to join is required"); return false; }
    if (!formData.backgroundReferences.imamMasjid.name || !formData.backgroundReferences.imamMasjid.contact) {
        toast.error("Imam of Masjid reference is mandatory"); return false;
    }
    return true;
  };

  return (
    <div className="printable-form-v2">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="text-[10px] font-bold text-gray-400">Ref: SWIT-IHR-FAF-11</div>
        <div className="text-center flex-1">
          <img src={educationLogo} alt="EduSphere Logo" className="h-11 mx-auto" />
          <h1 className="text-2xl font-black mt-2 tracking-tight">BACKGROUND VERIFICATION FORM</h1>
          <p className="urdu-text text-md font-bold -mt-2">تصدیق نامہ</p>
        </div>
        <div className="text-[10px] font-bold text-right text-gray-400">Rev.0, 09-06-2021</div>
      </div>

      {/* SECT & RELIGIOUS */}
      <div className="form-section-header"><span>RELIGIOUS ORIENTATION / مذہبی رجحان</span></div>
      <div className="grid-container!">
         <div className="grid-row h-10">
            <div className="grid-cell label w-1/4">Sect / مسلک:</div>
            <div className="grid-cell value flex-1 flex justify-around px-4">
               {["Sunni", "Shia", "Other"].map(s => (
                  <label key={s} className="flex gap-2 items-center cursor-pointer">
                    <input type="radio" checked={formData.personalInfo.sect === s} onChange={() => updateFormData({ personalInfo: { ...formData.personalInfo, sect: s } })} className="radio-custom" />
                    <span className="font-bold text-xs">{s}</span>
                  </label>
               ))}
            </div>
         </div>
         <div className="grid-row h-10">
            <div className="grid-cell label w-1/4">Are you Mureed? / بیعت:</div>
            <div className="grid-cell value w-1/4 border-r border-black flex justify-around px-2">
               <label className="flex gap-1 items-center"><input type="radio" checked={formData.qna.mureed} onChange={() => handleNested("qna", "mureed", true)} className="radio-custom" /><span>Yes</span></label>
               <label className="flex gap-1 items-center"><input type="radio" checked={!formData.qna.mureed} onChange={() => handleNested("qna", "mureed", false)} className="radio-custom" /><span>No</span></label>
            </div>
            <div className="grid-cell label w-[15%] text-[10px]">Piri-Mureedi Name:</div>
            <div className="grid-cell value flex-1"><input className="form-input" value={formData.qna.mureedName} onChange={e => handleNested("qna", "mureedName", e.target.value)} placeholder="Name of Pir" /></div>
         </div>
      </div>

      {/* HEALTH & LEGAL */}
      <div className="form-section-header mt-6"><span>HEALTH & LEGAL STATUS / صحت اور قانونی حیثیت</span></div>
      <div className="grid grid-cols-2 border border-black border-t-0 bg-gray-50/20">
         {[
           { label: "Chronic Disease / پراٹی بیماری", field: "hasDisease" },
           { label: "Police Record / تھانہ ریکارڈ", field: "policeCase" },
           { label: "Addiction / نشہ", field: "addiction" },
           { label: "Org association / تنظیم", field: "organizationAssociation" }
         ].map((item, idx) => (
           <div key={idx} className="p-2 border-b border-r border-black flex justify-between items-center px-4">
              <span className="text-[10px] font-bold uppercase">{item.label}</span>
              <div className="flex gap-4">
                 <label className="flex gap-1 items-center"><input type="radio" checked={item.field === 'organizationAssociation' ? formData.qna[item.field] : formData.healthInfo[item.field]} onChange={() => item.field === 'organizationAssociation' ? handleNested("qna", item.field, true) : handleNested("healthInfo", item.field, true)} className="radio-custom" /><span>Yes</span></label>
                 <label className="flex gap-1 items-center"><input type="radio" checked={item.field === 'organizationAssociation' ? !formData.qna[item.field] : !formData.healthInfo[item.field]} onChange={() => item.field === 'organizationAssociation' ? handleNested("qna", item.field, false) : handleNested("healthInfo", item.field, false)} className="radio-custom" /><span>No</span></label>
              </div>
           </div>
         ))}
      </div>

      {/* ORGANIZATIONAL INFO */}
      <div className="form-section-header mt-6"><span>ORGANIZATIONAL INFO / تنظیمی معلومات</span></div>
      <div className="grid-container!">
         <div className="grid-row h-10">
            <div className="grid-cell label w-[20%] text-[10px]">Province / Zone:</div>
            <div className="grid-cell value w-[30%] border-r border-black"><input className="form-input" value={formData.organizationalInfo.province} onChange={e => handleNested("organizationalInfo", "province", e.target.value)} /></div>
            <div className="grid-cell label w-[20%] text-[10px]">Kabina / Halqa:</div>
            <div className="grid-cell value flex-1"><input className="form-input" value={formData.organizationalInfo.kabina} onChange={e => handleNested("organizationalInfo", "kabina", e.target.value)} /></div>
         </div>
         <div className="grid-row min-h-12!">
            <div className="grid-cell label w-[20%] text-[10px]">Address of Nearest Masjid:</div>
            <div className="grid-cell value flex-1">
                <textarea className="form-input pt-1" value={formData.organizationalInfo.nearestMasjid} onChange={e => handleNested("organizationalInfo", "nearestMasjid", e.target.value)} placeholder="Full physical address of mosque you pray at"></textarea>
            </div>
         </div>
      </div>

      {/* QnA - REASON TO JOIN */}
      <div className="form-section-header mt-6"><span>PURPOSE OF JOINING / شمولیت کا مقصد</span></div>
      <div className="border border-black border-t-0 p-3 min-h-[100px]">
          <textarea 
            className="form-input w-full h-full text-xs font-bold leading-relaxed! text-primary" 
            value={formData.qna.reasonToJoin} 
            onChange={(e) => handleNested("qna", "reasonToJoin", e.target.value)}
            placeholder="Briefly describe why you want to serve in Saylani Welfare..."
          />
      </div>

      {/* PRE-VERIFICATION REFERENCES */}
      <div className="form-section-header mt-6"><span>VERIFICATION REFERENCES / تصدیق کیلئے حوالہ جات</span></div>
      <div className="grid-container!">
         <div className="grid-row h-10 bg-gray-50"><div className="grid-cell w-full font-bold! text-[10px] uppercase">Reference 1: Imam of Masjid (Mandatory)</div></div>
         <div className="grid-row h-10">
            <div className="grid-cell label w-1/4 text-[10px]">Name:</div>
            <div className="grid-cell value w-1/4 border-r border-black"><input className="form-input" value={formData.backgroundReferences.imamMasjid.name} onChange={e => handleRef("imamMasjid", "name", e.target.value)} /></div>
            <div className="grid-cell label w-[15%] text-[10px]">Masjid Name:</div>
            <div className="grid-cell value flex-1 border-r border-black"><input className="form-input" value={formData.backgroundReferences.imamMasjid.mosque} onChange={e => handleRef("imamMasjid", "mosque", e.target.value)} /></div>
            <div className="grid-cell label w-[10%] text-[10px]">Contact:</div>
            <div className="grid-cell value w-[15%]"><input className="form-input" value={formData.backgroundReferences.imamMasjid.contact} onChange={e => handlePhone("imamMasjid", e)} placeholder="03xx-xxxxxxx" /></div>
         </div>
         
         <div className="grid-row h-10 bg-gray-50"><div className="grid-cell w-full font-bold! text-[10px] uppercase">Reference 2: Other Official/Personal</div></div>
         <div className="grid-row h-10">
            <div className="grid-cell label w-1/4 text-[10px]">Name / Relation:</div>
            <div className="grid-cell value w-1/2 border-r border-black"><input className="form-input" value={formData.backgroundReferences.otherReference.name} onChange={e => handleRef("otherReference", "name", e.target.value)} placeholder="Full Name & Relation" /></div>
            <div className="grid-cell label w-[10%] text-[10px]">Contact:</div>
            <div className="grid-cell value flex-1"><input className="form-input" value={formData.backgroundReferences.otherReference.contact} onChange={e => handlePhone("otherReference", e)} placeholder="03xx-xxxxxxx" /></div>
         </div>
      </div>

      {/* ACTION */}
      <div className="mt-8 flex justify-between no-print items-center mb-10">
        <button onClick={onBack} className="text-gray-400 hover:text-gray-600 font-bold transition-all">← Back to Experience</button>
        <button onClick={() => validate() && onNext()} className="btn-primary">
            Confirm & Save Verification Page 3 →
        </button>
      </div>

      <div className="form-footer flex justify-center mt-2">
          <span className="font-bold text-gray-300 font-mono text-[9px] uppercase">Form Page 3 of 5</span>
      </div>
    </div>
  );
};

export default BackgroundVerification;
