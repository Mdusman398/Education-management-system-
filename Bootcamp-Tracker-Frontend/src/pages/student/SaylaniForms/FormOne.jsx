import React, { useRef, useState } from "react";
import educationLogo from '../../../assets/images/edu sphere.png';

const IqrarNama = ({ formData, updateFormData, onNext, onBack }) => {
  const signatureRef = useRef(null);
  const thumbRef     = useRef(null);
  const leftThumbRef = useRef(null);
  
  const [isDrawing, setIsDrawing]       = useState(false);
  const [activeCanvas, setActiveCanvas] = useState(null);

  const startDrawing = (e, ref) => {
    const canvas = ref.current;
    const ctx    = canvas.getContext("2d");
    const rect   = canvas.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setActiveCanvas(ref);
  };

  const draw = (e) => {
    if (!isDrawing || !activeCanvas) return;
    const canvas = activeCanvas.current;
    const ctx    = canvas.getContext("2d");
    const rect   = canvas.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
    ctx.lineWidth   = 2;
    ctx.lineCap     = "round";     
    ctx.strokeStyle = "#1a1a1a";  
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    setActiveCanvas(null);
  };

  const clearCanvas = (ref) => {
    if (!ref?.current) return;
    const canvas = ref.current;
    const ctx    = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const policies = [
    "اصول وضوابط کی پالیسی",
    "ضابطہ اخلاق کی پالیسی",
    'کارڈ "نظم وضبط" کی پالیسی',
    "ادارے میں اندر کسی قسم کی لڑائی جھگڑے اور گالی گلوچ سے پرہیز کریں۔",
    "ڈیوٹی پر آنے کے لئے دیئے گئے شیڈول کے مطابق 15 منٹ پہلے پہنچنا اور جب بھی ڈیوٹی ہو تو دعا میں لازمی شرکت کرنا۔",
    "اپنے ٹارگٹ ، ڈیوٹی شیڈول ، اور دیگر معلومات کے لئے اپنے سپروائزر یا ہیڈ سے رابطہ کرنا۔",
    "اگر کسی بھی وجہ یا وجوہات کی بنا پر ملازمت چھوڑنی ہو تو ہیومن ریسورس ڈیپارٹمنٹ میں تحریری اطلاع دینا ضروری ہوگا ۔ بصورت دیگر واجبات ادا نہیں کیے جائیں گے۔",
    "اگر کسی ایمرجنسی صورتحال میں چھٹی مطلوب ہو تو ہیومن ریسورس ڈیپارٹمنٹ کو موبائل فون کر کے بتائیں۔",
    "ادارے میں ہر قسم کی صفائی ستھرائی کا مکمل خیال رکھنا۔",
    "اپنے سینئرز کے تمام احکامات پر پوری طرح عمل کروں گا۔",
  ];

  return (
    <div className="printable-form-v2 iqrar-wrapper" dir="rtl">
      <style>{`
        .iqrar-wrapper { font-family: 'Noto Nastaliq Urdu', serif; line-height: 2; font-size: 14px; }
        .fill-line { display: inline-block; border-bottom: 1.5px solid #333; min-width: 120px; margin: 0 4px; vertical-align: bottom; padding: 0 4px; }
        .fill-line input { border: none; outline: none; background: transparent; width: 100%; font-family: 'Noto Nastaliq Urdu', serif; font-size: 13px; text-align: right; font-weight: 700; color: #1111d4; }
        .policies-table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        .policies-table td { border: 1.5px solid #000; padding: 6px 12px; text-align: right; }
        .sig-canvas-wrap { position: relative; border: 1.5px solid #555; border-radius: 4px; background: #fafafa; }
        .sig-canvas-wrap canvas { display: block; width: 100%; height: 80px; cursor: crosshair; touch-action: none; }
        .clear-btn { position: absolute; top: 4px; left: 6px; font-size: 10px; background: #e74c3c; color: white; border: none; padding: 2px 6px; cursor: pointer; border-radius: 3px; }
      `}</style>

      <div className="flex justify-between items-center mb-4 px-2">
        <img src={educationLogo} alt="EduSphere Logo" className="h-10" />
        <div className="!text-xl font-black text-gray-800">سیلانی ویلفیئر انٹرنیشنل ٹرسٹ</div>
      </div>

      <div className="text-center text-2xl font-bold mb-4 bg-gray-50 py-1 border-y border-black">اقرار نامہ</div>

      <div className="intro-text px-4 text-justify">
        میں{" "}
        <span className="fill-line" style={{ minWidth: 160 }}>
          <input value={formData.name} onChange={e => updateFormData({ name: e.target.value })} placeholder="نام" />
        </span>{" "}
        ولدیت{" "}
        <span className="fill-line" style={{ minWidth: 150 }}>
          <input value={formData.personalInfo.fatherName} onChange={e => updateFormData({ personalInfo: { ...formData.personalInfo, fatherName: e.target.value } })} placeholder="ولدیت" />
        </span>{" "}
        ادارے کا کوڈ نمبر{" "}
        <span className="fill-line" style={{ minWidth: 100 }}>
          <input placeholder="کوڈ نمبر" />
        </span>{" "}
        اور{" "}
        <span className="fill-line" style={{ minWidth: 140 }}>
          <input placeholder="ڈیپارٹمنٹ" />
        </span>{" "}
        ڈیپارٹمنٹ میں بحیثیت{" "}
        <span className="fill-line" style={{ minWidth: 140 }}>
          <input value={formData.positionApplied} onChange={e => updateFormData({ positionApplied: e.target.value })} placeholder="حیثیت" />
        </span>{" "}
        کے کام کرتا ہوں اور تمام دی گئی ہدایات کو اچھی طرح سے سمجھ گیا ہوں۔ اور ان میں بتائی گئی تمام شرائط، جرمانے وغیرہ پر پختگی سے پابندی کروں گا۔
      </div>

      <table className="policies-table">
        <tbody>
          {policies.map((p, i) => (
            <tr key={i}>
              <td className="w-10 text-center !font-bold bg-gray-50">{i + 1}</td>
              <td className="text-sm font-semibold text-gray-700">{p}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="signature-section mt-6 px-2">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: "دستخط", ref: signatureRef },
            { label: "سیدھے ہاتھ کا انگوٹھا", ref: thumbRef },
            { label: "الٹے ہاتھ کا انگوٹھا", ref: leftThumbRef }
          ].map((item, idx) => (
            <div key={idx} className="flex flex-col">
              <div className="text-xs font-bold mb-1 text-primary border-b border-primary/10">{item.label}</div>
              <div className="sig-canvas-wrap">
                <canvas
                  ref={item.ref}
                  width={200}
                  height={80}
                  onMouseDown={e => startDrawing(e, item.ref)}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={e => startDrawing(e, item.ref)}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                />
                <button className="clear-btn no-print" onClick={() => clearCanvas(item.ref)}>صاف</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 flex justify-between no-print items-center px-2">
          <button onClick={onBack} className="text-gray-400 font-bold hover:text-gray-600 transition-all">← Back</button>
          <div className="bg-black text-white px-4 py-1 rounded-full text-[10px] font-bold">صفحہ 4 / 5</div>
          <button onClick={onNext} className="btn-primary">Next Step →</button>
      </div>
    </div>
  );
};

export default IqrarNama;