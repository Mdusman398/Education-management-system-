import React, { useRef, useState } from "react";
import { toast } from "react-hot-toast";
import educationLogo from '../../../assets/images/edu sphere.png';

const EmploymentApplication = ({ formData, updateFormData, onNext }) => {
  const fileInputRef = useRef(null);
  const [photoPreview, setPhotoPreview] = useState(formData.photo || "");
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    clearError(name);
    if (name.includes(".")) {
      const [parent, child] = name.split(".");
      updateFormData({ [parent]: { ...formData[parent], [child]: value } });
    } else {
      updateFormData({ [name]: value });
    }
  };

  const handleAlphaOnly = (e) => {
    const { name } = e.target;
    const cleaned = e.target.value.replace(/[^a-zA-Z\u0600-\u06FF\s'./-]/g, "");
    e.target.value = cleaned;
    clearError(name);
    if (name.includes(".")) {
      const [parent, child] = name.split(".");
      updateFormData({ [parent]: { ...formData[parent], [child]: cleaned } });
    } else {
      updateFormData({ [name]: cleaned });
    }
  };

  // ─── Only allow digits for year fields ─────────────────────────────────────
  const handleYearOnly = (table, index, field, value) => {
    const cleaned = value.replace(/\D/g, "").slice(0, 4);
    updateTable(table, index, field, cleaned);
  };

  // ─── CNIC masking: 00000-0000000-0 ─────────────────────────────────────────
  const handleCNIC = (e) => {
    let digits = e.target.value.replace(/\D/g, "").slice(0, 13);
    let formatted = digits;
    if (digits.length > 12)
      formatted = `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
    else if (digits.length > 5)
      formatted = `${digits.slice(0, 5)}-${digits.slice(5)}`;
    clearError("cnic");
    updateFormData({ cnic: formatted });
  };

  // ─── Phone masking: 03xx-xxxxxxx ───────────────────────────────────────────
  const handlePhone = (e) => {
    const fieldKey = e.target.name.split(".")[1]; // mobile / emergencyNumber
    let digits = e.target.value.replace(/\D/g, "").slice(0, 11);
    let formatted = digits.length > 4 ? `${digits.slice(0, 4)}-${digits.slice(4)}` : digits;
    clearError(`contactInfo.${fieldKey}`);
    updateFormData({ contactInfo: { ...formData.contactInfo, [fieldKey]: formatted } });
  };

  // ─── Photo upload ───────────────────────────────────────────────────────────
  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Only image files are allowed");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result);
      updateFormData({ photo: reader.result });
      clearError("photo");
    };
    reader.readAsDataURL(file);
  };

  // ─── Table update helper ────────────────────────────────────────────────────
  const updateTable = (table, index, field, value) => {
    const newList = [...formData[table]];
    newList[index] = { ...newList[index], [field]: value };
    updateFormData({ [table]: newList });
  };

  // ─── Error helpers ──────────────────────────────────────────────────────────
  const setError = (field, msg) =>
    setErrors((prev) => ({ ...prev, [field]: msg }));
  const clearError = (field) =>
    setErrors((prev) => { const n = { ...prev }; delete n[field]; return n; });
  const errClass = (field) => (errors[field] ? "border border-red-400 bg-red-50" : "");
  const ErrMsg = ({ field }) =>
    errors[field] ? (
      <span className="text-[9px] text-red-500 font-semibold block mt-0.5">
        {errors[field]}
      </span>
    ) : null;

  // ─── Validation ─────────────────────────────────────────────────────────────
  const validate = () => {
    const newErrors = {};

    if (!formData.photo)
      newErrors.photo = "Photo is required";

    if (!formData.positionApplied?.trim())
      newErrors.positionApplied = "Required";

    if (!formData.name?.trim())
      newErrors.name = "Required";
    else if (/\d/.test(formData.name))
      newErrors.name = "Numbers not allowed";

    if (!formData.cnic || formData.cnic.length < 15)
      newErrors.cnic = "Valid CNIC required (00000-0000000-0)";

    if (!formData.cnicExpiry)
      newErrors.cnicExpiry = "Required";

    if (!formData.personalInfo?.fatherName?.trim())
      newErrors["personalInfo.fatherName"] = "Required";
    else if (/\d/.test(formData.personalInfo.fatherName))
      newErrors["personalInfo.fatherName"] = "Numbers not allowed";

    if (!formData.personalInfo?.dateOfBirth)
      newErrors["personalInfo.dateOfBirth"] = "Required";

    if (!formData.personalInfo?.religion?.trim())
      newErrors["personalInfo.religion"] = "Required";
    else if (/\d/.test(formData.personalInfo.religion))
      newErrors["personalInfo.religion"] = "Numbers not allowed";

    if (!formData.personalInfo?.motherTongue?.trim())
      newErrors["personalInfo.motherTongue"] = "Required";
    else if (/\d/.test(formData.personalInfo.motherTongue))
      newErrors["personalInfo.motherTongue"] = "Numbers not allowed";

    if (!formData.personalInfo?.nationality?.trim())
      newErrors["personalInfo.nationality"] = "Required";

    if (!formData.personalInfo?.gender)
      newErrors["personalInfo.gender"] = "Select gender";

    if (!formData.personalInfo?.maritalStatus)
      newErrors["personalInfo.maritalStatus"] = "Select marital status";

    if (!formData.contactInfo?.presentAddress?.trim())
      newErrors["contactInfo.presentAddress"] = "Required";

    if (!formData.contactInfo?.mobile || formData.contactInfo.mobile.length < 12)
      newErrors["contactInfo.mobile"] = "Valid mobile required (03xx-xxxxxxx)";

    if (!formData.contactInfo?.email?.includes("@"))
      newErrors["contactInfo.email"] = "Valid email required";

    if (
      !formData.academicBackground?.[0]?.institute ||
      !formData.academicBackground?.[0]?.grade
    )
      newErrors["matric"] = "Matriculation institute and grade are mandatory";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      const firstKey = Object.keys(newErrors)[0];
      toast.error(Object.values(newErrors)[0]);
      // scroll to first error
      const el = document.querySelector(`[data-field="${firstKey}"]`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }

    setErrors({});
    return true;
  };

  // ─── JSX ────────────────────────────────────────────────────────────────────
  return (
    <div className="printable-form-v2">

      {/* ── Header ── */}
      <div className="flex justify-between items-start mb-4">
        <div className="text-[10px] font-bold text-gray-400">Ref: SWIT-IHR-FAF-03</div>
        <div className="text-center flex-1">
          <img src={educationLogo} alt="EduSphere Logo" className="h-12 mx-auto" />
          <h1 className="text-2xl font-black mt-2 tracking-tight">EMPLOYMENT APPLICATION FORM</h1>
          <p className="urdu-text text-md font-bold -mt-2">درخواست برائے ملازمت</p>
        </div>
        <div className="text-[10px] font-bold text-right text-gray-400">Rev.1, 16-10-2021</div>
      </div>

      {/* ── Position + Photo ── */}
      <div className="grid grid-cols-4 gap-4 mb-4">
        <div className="col-span-3">
          <div className="grid-container">
            <div className="h-14 grid-row">
              <div className="grid-cell label w-1/3 bilingual">
                <span>POSITION APPLIED FOR:</span>
                <span>منصب جس کیلئے درخواست دے رہے ہیں:</span>
              </div>
              <div className="grid-cell value flex-1 flex-col items-start" data-field="positionApplied">
                <input
                  name="positionApplied"
                  type="text"
                  className={`form-input text-lg uppercase ${errClass("positionApplied")}`}
                  value={formData.positionApplied}
                  onChange={handleAlphaOnly}
                  placeholder="e.g. SOFTWARE ENGINEER"
                  maxLength={80}
                />
                <ErrMsg field="positionApplied" />
              </div>
            </div>
          </div>
        </div>

        {/* Photo */}
        <div
          className={`flex justify-center rounded-lg overflow-hidden cursor-pointer ${
            errors.photo ? "border-red-400 bg-red-50" : "border-black/5"
          }`}
          data-field="photo"
          onClick={() => fileInputRef.current.click()}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handlePhotoUpload}
            className="hidden"
            accept="image/*"
          />
          <div className="photo-upload-label">
            {photoPreview ? (
              <img src={photoPreview} alt="Profile" />
            ) : (
              <>
                <span className="text-[10px] uppercase font-bold text-gray-400">Upload Photo</span>
                <span className="urdu-text text-gray-400 text-xs">تصویر</span>
                {errors.photo && (
                  <span className="text-[9px] text-red-500 font-semibold mt-1">{errors.photo}</span>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Personal Information ── */}
      <div className="form-section-header">
        <span>PERSONAL INFORMATION / ذاتی معلومات</span>
      </div>

      <div className="grid-container">

        {/* Full Name */}
        <div className="grid-row h-9" data-field="name">
          <div className="grid-cell label w-1/4 bilingual"><span>Full Name / نام:</span></div>
          <div className="grid-cell value flex-1 flex-col items-start">
            <input
              name="name"
              type="text"
              className={`form-input uppercase ${errClass("name")}`}
              value={formData.name}
              onChange={handleAlphaOnly}
              placeholder="ACCORDING TO MATRICULATION CERTIFICATE"
              maxLength={80}
            />
            <ErrMsg field="name" />
          </div>
        </div>

        {/* CNIC + Expiry */}
        <div className="grid-row h-9">
          <div className="grid-cell label w-1/4 bilingual">
            <span>CNIC # شناختی کارڈ نمبر:</span>
          </div>
          <div className="grid-cell value w-1/3 border-r border-black flex-col items-start" data-field="cnic">
            <input
              type="text"
              inputMode="numeric"
              className={`form-input font-mono tracking-widest text-center text-primary ${errClass("cnic")}`}
              value={formData.cnic}
              onChange={handleCNIC}
              placeholder="00000-0000000-0"
              maxLength={15}
            />
            <ErrMsg field="cnic" />
          </div>
          <div className="grid-cell label w-1/6 text-[10px] justify-center">Expiry / تاریخ:</div>
          <div className="grid-cell value flex-1 flex-col items-start" data-field="cnicExpiry">
            <input
              name="cnicExpiry"
              type="date"
              className={`form-input text-center ${errClass("cnicExpiry")}`}
              value={formData.cnicExpiry}
              onChange={handleChange}
            />
            <ErrMsg field="cnicExpiry" />
          </div>
        </div>

        {/* Father / Mother Name */}
        <div className="grid-row h-9">
          <div className="grid-cell label w-1/5 text-[10px]">Father's Name:</div>
          <div className="grid-cell value flex-1 border-r border-black flex-col items-start" data-field="personalInfo.fatherName">
            <input
              name="personalInfo.fatherName"
              type="text"
              className={`form-input ${errClass("personalInfo.fatherName")}`}
              value={formData.personalInfo.fatherName}
              onChange={handleAlphaOnly}
              maxLength={80}
            />
            <ErrMsg field="personalInfo.fatherName" />
          </div>
          <div className="grid-cell label w-1/5 text-[10px]">Mother's Name:</div>
          <div className="grid-cell value flex-1">
            <input
              name="personalInfo.motherName"
              type="text"
              className="form-input"
              value={formData.personalInfo.motherName}
              onChange={handleAlphaOnly}
              maxLength={80}
            />
          </div>
        </div>

        {/* Nationality / Religion / Caste */}
        <div className="grid-row h-9">
          <div className="grid-cell label w-[12%] text-[10px]">Nationality:</div>
          <div className="grid-cell value w-[18%] border-r border-black flex-col items-start" data-field="personalInfo.nationality">
            <input
              name="personalInfo.nationality"
              type="text"
              className={`form-input ${errClass("personalInfo.nationality")}`}
              value={formData.personalInfo.nationality}
              onChange={handleAlphaOnly}
              maxLength={30}
            />
            <ErrMsg field="personalInfo.nationality" />
          </div>
          <div className="grid-cell label w-[10%] text-[10px]">Religion:</div>
          <div className="grid-cell value w-[20%] border-r border-black flex-col items-start" data-field="personalInfo.religion">
            <input
              name="personalInfo.religion"
              type="text"
              className={`form-input ${errClass("personalInfo.religion")}`}
              value={formData.personalInfo.religion}
              onChange={handleAlphaOnly}
              maxLength={30}
            />
            <ErrMsg field="personalInfo.religion" />
          </div>
          <div className="grid-cell label w-[10%] text-[10px]">Caste / ذات:</div>
          <div className="grid-cell value flex-1">
            <select
              name="personalInfo.caste"
              className="form-input"
              value={formData.personalInfo.caste}
              onChange={handleChange}
            >
              <option value="">Select</option>
              <option value="Syed">Syed</option>
              <option value="Hashmi">Hashmi</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        {/* DOB / Blood Group / Gender */}
        <div className="grid-row h-9">
          <div className="grid-cell label w-[12%] text-[10px]">D.O.B:</div>
          <div className="grid-cell value w-[18%] border-r border-black flex-col items-start" data-field="personalInfo.dateOfBirth">
            <input
              name="personalInfo.dateOfBirth"
              type="date"
              className={`form-input ${errClass("personalInfo.dateOfBirth")}`}
              value={formData.personalInfo.dateOfBirth}
              onChange={handleChange}
            />
            <ErrMsg field="personalInfo.dateOfBirth" />
          </div>
          <div className="grid-cell label w-[10%] text-[10px]">Blood Grp:</div>
          <div className="grid-cell value w-[15%] border-r border-black">
            <select
              name="personalInfo.bloodGroup"
              className="form-input"
              value={formData.personalInfo.bloodGroup}
              onChange={handleChange}
            >
              <option value="">--</option>
              {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
          <div className="grid-cell label w-[12%] text-[10px]">Gender:</div>
          <div className="grid-cell value flex-1 flex justify-around px-2 flex-col" data-field="personalInfo.gender">
            <div className="flex justify-around w-full">
              {["Male", "Female"].map((g) => (
                <label key={g} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="personalInfo.gender"
                    value={g}
                    checked={formData.personalInfo.gender === g}
                    onChange={handleChange}
                    className="radio-custom"
                  />
                  <span className="text-[9px] uppercase">{g}</span>
                </label>
              ))}
            </div>
            <ErrMsg field="personalInfo.gender" />
          </div>
        </div>

        {/* Marital Status / Mother Tongue */}
        <div className="grid-row h-9">
          <div className="grid-cell label w-[15%] text-[10px]">Marital Status:</div>
          <div className="grid-cell value w-[30%] border-r border-black flex-col items-start" data-field="personalInfo.maritalStatus">
            <div className="flex justify-around w-full">
              {["Married", "Unmarried"].map((s) => (
                <label key={s} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="personalInfo.maritalStatus"
                    value={s}
                    checked={formData.personalInfo.maritalStatus === s}
                    onChange={handleChange}
                    className="radio-custom"
                  />
                  <span className="text-[9px] uppercase">{s}</span>
                </label>
              ))}
            </div>
            <ErrMsg field="personalInfo.maritalStatus" />
          </div>
          <div className="grid-cell label w-[15%] text-[10px]">Mother Tongue:</div>
          <div className="grid-cell value flex-1 flex-col items-start" data-field="personalInfo.motherTongue">
            <input
              name="personalInfo.motherTongue"
              type="text"
              className={`form-input ${errClass("personalInfo.motherTongue")}`}
              value={formData.personalInfo.motherTongue}
              onChange={handleAlphaOnly}
              maxLength={30}
            />
            <ErrMsg field="personalInfo.motherTongue" />
          </div>
        </div>

        {/* Present Address */}
        <div className="grid-row min-h-11">
          <div className="grid-cell label w-1/4 bilingual">
            <span>Present Address:</span>
            <span>موجودہ پتہ:</span>
          </div>
          <div className="grid-cell value flex-1 flex-col items-start" data-field="contactInfo.presentAddress">
            <textarea
              name="contactInfo.presentAddress"
              className={`form-input pt-1 !h-10 ${errClass("contactInfo.presentAddress")}`}
              value={formData.contactInfo.presentAddress}
              onChange={handleChange}
            />
            <ErrMsg field="contactInfo.presentAddress" />
          </div>
        </div>

        {/* Postal Address */}
        <div className="grid-row min-h-11">
          <div className="grid-cell label w-1/4 bilingual">
            <span>Postal Address:</span>
            <span>ڈاک کا پتہ:</span>
          </div>
          <div className="grid-cell value flex-1">
            <textarea
              name="contactInfo.postalAddress"
              className="form-input pt-1 !h-10"
              value={formData.contactInfo.postalAddress || ""}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Mobile / Emergency / Email */}
        <div className="grid-row h-9">
          <div className="grid-cell label w-[12%] text-[10px]">Mobile:</div>
          <div className="grid-cell value w-[22%] border-r border-black flex-col items-start" data-field="contactInfo.mobile">
            <input
              name="contactInfo.mobile"
              type="tel"
              inputMode="numeric"
              className={`form-input ${errClass("contactInfo.mobile")}`}
              value={formData.contactInfo.mobile}
              onChange={handlePhone}
              placeholder="03xx-xxxxxxx"
              maxLength={12}
            />
            <ErrMsg field="contactInfo.mobile" />
          </div>
          <div className="grid-cell label w-[13%] text-[10px]">Emergency #:</div>
          <div className="grid-cell value w-[22%] border-r border-black flex-col items-start" data-field="contactInfo.emergencyNumber">
            <input
              name="contactInfo.emergencyNumber"
              type="tel"
              inputMode="numeric"
              className={`form-input ${errClass("contactInfo.emergencyNumber")}`}
              value={formData.contactInfo.emergencyNumber}
              onChange={handlePhone}
              placeholder="03xx-xxxxxxx"
              maxLength={12}
            />
            <ErrMsg field="contactInfo.emergencyNumber" />
          </div>
          <div className="grid-cell label w-[8%] text-[10px]">Email:</div>
          <div className="grid-cell value flex-1 flex-col items-start" data-field="contactInfo.email">
            <input
              name="contactInfo.email"
              type="email"
              className={`form-input lowercase ${errClass("contactInfo.email")}`}
              value={formData.contactInfo.email}
              onChange={handleChange}
              placeholder="example@email.com"
            />
            <ErrMsg field="contactInfo.email" />
          </div>
        </div>

        {/* Passport / Chronic Disease */}
        <div className="grid-row h-9">
          <div className="grid-cell label w-[12%] text-[10px]">Passport #:</div>
          <div className="grid-cell value w-[22%] border-r border-black">
            <input
              name="contactInfo.passport"
              type="text"
              className="form-input uppercase font-mono"
              value={formData.contactInfo?.passport || ""}
              onChange={(e) => {
                const cleaned = e.target.value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 9);
                updateFormData({ contactInfo: { ...formData.contactInfo, passport: cleaned } });
              }}
              placeholder="AA1234567"
              maxLength={9}
            />
          </div>
          <div className="grid-cell label w-[15%] text-[10px]">Chronic Disease:</div>
          <div className="grid-cell value flex-1">
            <input
              name="personalInfo.chronicDisease"
              type="text"
              className="form-input uppercase"
              value={formData.personalInfo?.chronicDisease || ""}
              onChange={handleAlphaOnly}
              placeholder="N/A if none"
              maxLength={60}
            />
          </div>
        </div>
      </div>

      {/* ── Academic Background ── */}
      <div className="form-section-header mt-4">
        <span>ACADEMIC BACKGROUND / تعلیمی پس منظر</span>
      </div>
      <div className="table-responsive">
        <table className="form-table">
          <thead>
            <tr>
              <th>Level / تعلیمی درجہ</th>
              <th>Major Subject / مخصوص مضمون</th>
              <th>Institute / بورڈ / یونیورسٹی</th>
              <th>Grade / %age</th>
              <th>Passing Year / سال</th>
            </tr>
          </thead>
          <tbody>
            {formData.academicBackground.map((item, idx) => (
              <tr key={idx}>
                <td className="font-bold bg-gray-50 text-center text-[11px]">{item.level}</td>
                <td>
                  {/* Major Subject: text only */}
                  <input
                    type="text"
                    className="form-input"
                    value={item.majorSubject}
                    onChange={(e) => {
                      const cleaned = e.target.value.replace(/[^a-zA-Z\u0600-\u06FF\s'./-]/g, "");
                      updateTable("academicBackground", idx, "majorSubject", cleaned);
                    }}
                    maxLength={60}
                  />
                </td>
                <td>
                  {/* Institute: text only */}
                  <input
                    type="text"
                    className={`form-input ${idx === 0 ? errClass("matric") : ""}`}
                    value={item.institute}
                    onChange={(e) => {
                      updateTable("academicBackground", idx, "institute", e.target.value);
                      if (idx === 0) clearError("matric");
                    }}
                    maxLength={80}
                  />
                </td>
                <td>
                  {/* Grade: alphanumeric short (A+, 85%, etc.) */}
                  <input
                    type="text"
                    className={`form-input text-center ${idx === 0 ? errClass("matric") : ""}`}
                    value={item.grade}
                    onChange={(e) => {
                      const cleaned = e.target.value.replace(/[^a-zA-Z0-9.%+]/g, "").slice(0, 6);
                      updateTable("academicBackground", idx, "grade", cleaned);
                      if (idx === 0) clearError("matric");
                    }}
                    placeholder="A / 85%"
                    maxLength={6}
                  />
                </td>
                <td>
                  {/* Passing Year: digits only, 4 chars */}
                  <input
                    type="text"
                    inputMode="numeric"
                    className="form-input text-center"
                    value={item.passingYear}
                    onChange={(e) => handleYearOnly("academicBackground", idx, "passingYear", e.target.value)}
                    placeholder="YYYY"
                    maxLength={4}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {errors.matric && (
          <p className="text-[10px] text-red-500 font-semibold mt-1 ml-1">{errors.matric}</p>
        )}
      </div>

      {/* ── Islamic Education & Certifications ── */}
      <div className="grid grid-cols-2 gap-4 mt-4">

        {/* Islamic Education */}
        <div>
          <div className="form-section-header"><span>ISLAMIC EDUCATION / اسلامی تعلیم</span></div>
          <table className="form-table">
            <thead>
              <tr><th>Degree / سند</th><th>Institute / ادارہ</th><th>Year / سال</th></tr>
            </thead>
            <tbody>
              {formData.islamicEducation.map((item, idx) => (
                <tr key={idx}>
                  <td>
                    <input
                      type="text"
                      className="form-input"
                      value={item.degree}
                      onChange={(e) => {
                        const cleaned = e.target.value.replace(/[^a-zA-Z\u0600-\u06FF\s'./-]/g, "");
                        updateTable("islamicEducation", idx, "degree", cleaned);
                      }}
                      maxLength={60}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      className="form-input"
                      value={item.institute}
                      onChange={(e) => updateTable("islamicEducation", idx, "institute", e.target.value)}
                      maxLength={80}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      inputMode="numeric"
                      className="form-input text-center"
                      value={item.year}
                      onChange={(e) => handleYearOnly("islamicEducation", idx, "year", e.target.value)}
                      placeholder="YYYY"
                      maxLength={4}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Certifications */}
        <div>
          <div className="form-section-header"><span>CERTIFICATIONS / سرٹیفیکیٹس</span></div>
          <table className="form-table">
            <thead>
              <tr><th>Title / عنوان</th><th>Institute / ادارہ</th><th>Year / سال</th></tr>
            </thead>
            <tbody>
              {formData.certifications.map((item, idx) => (
                <tr key={idx}>
                  <td>
                    <input
                      type="text"
                      className="form-input"
                      value={item.title}
                      onChange={(e) => updateTable("certifications", idx, "title", e.target.value)}
                      maxLength={80}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      className="form-input"
                      value={item.institute}
                      onChange={(e) => updateTable("certifications", idx, "institute", e.target.value)}
                      maxLength={80}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      inputMode="numeric"
                      className="form-input text-center"
                      value={item.year}
                      onChange={(e) => handleYearOnly("certifications", idx, "year", e.target.value)}
                      placeholder="YYYY"
                      maxLength={4}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Submit ── */}
      <div className="mt-8 flex justify-end no-print">
        <button
          onClick={() => validate() && onNext()}
          className="btn-primary flex items-center gap-2"
        >
          Confirm & Save Page 1 <span className="text-xl">→</span>
        </button>
      </div>

      <div className="text-center mt-4 text-[10px] text-gray-300 font-bold uppercase tracking-[0.2em]">
        Form Page 1 of 5
      </div>
    </div>
  );
};

export default EmploymentApplication;