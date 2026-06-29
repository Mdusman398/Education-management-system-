import React from "react";
import { toast } from "react-hot-toast";
import "./PrintableForms.css";

const EmploymentHistory = ({ formData, updateFormData, onNext, onBack }) => {

  const updateList = (field, index, subField, value) => {
    const list = [...formData[field]];
    list[index] = { ...list[index], [subField]: value };
    updateFormData({ [field]: list });
  };

  const addRow = (field, template) => {
    updateFormData({ [field]: [...formData[field], template] });
  };

  const removeRow = (field, index) => {
    if (formData[field].length > 1) {
      updateFormData({ [field]: formData[field].filter((_, i) => i !== index) });
    }
  };

  const handleMaskedChange = (field, subField, index, e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 11) value = value.slice(0, 11);
    let formatted = value;
    if (value.length > 4) formatted = `${value.slice(0, 4)}-${value.slice(4)}`;
    updateList(field, index, subField, formatted);
  };

  const validate = () => {
    // Check Job History first row
    if (formData.jobHistory[0].company && !formData.jobHistory[0].designation) {
        toast.error("Designation is required for the job history"); return false;
    }
    
    // Check Family Details
    if (formData.familyDetails.length > 0 && !formData.familyDetails[0].name) {
        toast.error("Please provide at least one family member or clear the row"); return false;
    }

    // Check References (at least one valid reference)
    if (!formData.references[0].name || !formData.references[0].mobile) {
        toast.error("At least one professional reference is mandatory"); return false;
    }
    
    return true;
  };

  return (
    <div className="printable-form-v2">
      {/* JOB HISTORY */}
      <div className="form-section-header">
        <span>EMPLOYMENT HISTORY (PRESENT/LAST FIRST) / ماضی کا تجربہ</span>
        <button onClick={() => addRow("jobHistory", { company: "", designation: "", from: "", to: "", grossSalary: "" })} className="bg-white text-black px-2 py-0 text-[10px] rounded font-bold hover:bg-gray-100 no-print">
          + ADD ROW
        </button>
      </div>

      <div className="table-responsive mt-1">
        <table className="form-table">
          <thead>
            <tr>
              <th className="w-[30%]">Organization/ادارہ</th>
              <th className="w-[15%]">Designation</th>
              <th className="w-[12%]">From</th>
              <th className="w-[12%]">To</th>
              <th className="w-[15%]">Gross Salary</th>
              <th className="w-[10%] no-print">Del</th>
            </tr>
          </thead>
          <tbody>
            {formData.jobHistory.map((job, idx) => (
              <tr key={idx}>
                <td><input className="form-input" value={job.company} onChange={e => updateList("jobHistory", idx, "company", e.target.value)} /></td>
                <td><input className="form-input" value={job.designation} onChange={e => updateList("jobHistory", idx, "designation", e.target.value)} /></td>
                <td><input type="date" className="form-input text-[9px]" value={job.from} onChange={e => updateList("jobHistory", idx, "from", e.target.value)} /></td>
                <td><input type="date" className="form-input text-[9px]" value={job.to} onChange={e => updateList("jobHistory", idx, "to", e.target.value)} /></td>
                <td><input className="form-input text-center" value={job.grossSalary} onChange={e => updateList("jobHistory", idx, "grossSalary", e.target.value)} /></td>
                <td className="no-print text-center"><button onClick={() => removeRow("jobHistory", idx)} className="text-red-500 font-bold">×</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* SALARY DETAILS */}
      <div className="grid grid-cols-2 gap-4 mt-4">
        <div>
           <div className="form-section-header"><span>PRESENT SALARY</span></div>
           <div className="grid-container!">
              <div className="grid-row h-9">
                 <div className="grid-cell label w-1/3 text-[10px]">Gross Salary:</div>
                 <div className="grid-cell value flex-1"><input className="form-input" value={formData.presentSalary?.grossSalary} onChange={e => updateFormData({ presentSalary: { ...formData.presentSalary, grossSalary: e.target.value } })} /></div>
              </div>
              <div className="grid-row h-9">
                 <div className="grid-cell label w-1/3 text-[10px]">Other Benefits:</div>
                 <div className="grid-cell value flex-1"><input className="form-input" value={formData.presentSalary?.otherBenefits} onChange={e => updateFormData({ presentSalary: { ...formData.presentSalary, otherBenefits: e.target.value } })} /></div>
              </div>
           </div>
        </div>
        <div>
           <div className="form-section-header"><span>EXPECTED SALARY</span></div>
           <div className="grid-container!">
              <div className="grid-row h-9">
                 <div className="grid-cell label w-1/3 text-[10px]">Expected Amount:</div>
                 <div className="grid-cell value flex-1"><input className="form-input font-bold text-primary" value={formData.expectedSalary?.expectedAmount} onChange={e => updateFormData({ expectedSalary: { ...formData.expectedSalary, expectedAmount: e.target.value } })} /></div>
              </div>
              <div className="grid-row h-9">
                 <div className="grid-cell label w-1/3 text-[10px]">Notice Period:</div>
                 <div className="grid-cell value flex-1"><input className="form-input" value={formData.expectedSalary?.noticePeriod} onChange={e => updateFormData({ expectedSalary: { ...formData.expectedSalary, noticePeriod: e.target.value } })} /></div>
              </div>
           </div>
        </div>
      </div>

      {/* FAMILY DETAILS */}
      <div className="form-section-header mt-8">
        <span>FAMILY CENSUS / اہل خانہ کی تفصیلات</span>
        <button onClick={() => addRow("familyDetails", { name: "", relation: "", age: "", education: "", occupation: "" })} className="bg-white text-black px-2 py-0 text-[10px] rounded font-bold hover:bg-gray-100 no-print">
          + ADD ROW
        </button>
      </div>

      <div className="table-responsive mt-1">
        <table className="form-table">
          <thead>
            <tr>
              <th className="w-[30%]">Name / نام</th>
              <th className="w-[15%]">Relation</th>
              <th className="w-[10%] text-center">Age</th>
              <th className="w-[20%]">Education</th>
              <th className="w-[20%]">Occupation / پیشہ</th>
              <th className="no-print w-[5%]">X</th>
            </tr>
          </thead>
          <tbody>
            {formData.familyDetails.map((f, idx) => (
              <tr key={idx}>
                <td><input className="form-input" value={f.name} onChange={e => updateList("familyDetails", idx, "name", e.target.value)} /></td>
                <td><input className="form-input" value={f.relation} onChange={e => updateList("familyDetails", idx, "relation", e.target.value)} /></td>
                <td><input className="form-input text-center" value={f.age} onChange={e => updateList("familyDetails", idx, "age", e.target.value)} /></td>
                <td><input className="form-input" value={f.education} onChange={e => updateList("familyDetails", idx, "education", e.target.value)} /></td>
                <td><input className="form-input" value={f.occupation} onChange={e => updateList("familyDetails", idx, "occupation", e.target.value)} /></td>
                <td className="no-print text-center"><button onClick={() => removeRow("familyDetails", idx)} className="text-red-500 font-bold">×</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* REFERENCES */}
      <div className="form-section-header mt-8"><span>REFERENCES (STRICTLY OTHER THAN RELATIVES) / حوالہ جات</span></div>
      <table className="form-table mt-1">
        <thead>
          <tr><th>Full Name</th><th>Designation</th><th>Organization</th><th>Mobile #</th></tr>
        </thead>
        <tbody>
          {formData.references.map((r, idx) => (
            <tr key={idx}>
              <td><input className="form-input" value={r.name} onChange={e => updateList("references", idx, "name", e.target.value)} placeholder="Full Name" /></td>
              <td><input className="form-input" value={r.designation} onChange={e => updateList("references", idx, "designation", e.target.value)} /></td>
              <td><input className="form-input" value={r.organization} onChange={e => updateList("references", idx, "organization", e.target.value)} /></td>
              <td><input className="form-input" value={r.mobile} onChange={e => handleMaskedChange("references", "mobile", idx, e)} placeholder="03xx-xxxxxxx" /></td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ACTION */}
      <div className="mt-8 flex justify-between no-print items-center">
        <button onClick={onBack} className="text-gray-400 hover:text-gray-600 font-bold transition-all">← Back to Application</button>
        <button onClick={() => validate() && onNext()} className="btn-primary">
            Confirm & Save Page 2 →
        </button>
      </div>

      <div className="text-center mt-4 text-[10px] text-gray-300 font-bold uppercase tracking-[0.2em]">Form Page 2 of 5</div>
    </div>
  );
};

export default EmploymentHistory;
