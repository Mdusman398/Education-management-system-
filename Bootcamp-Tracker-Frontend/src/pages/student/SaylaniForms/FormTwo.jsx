import React, { useRef, useState } from "react";
import educationLogo from '../../../assets/images/edu sphere.png';

const AhadNama = ({ formData, updateFormData, onBack, onSubmit, loading }) => {
  const signatureRef = useRef(null);
  const [isDrawing, setIsDrawing]   = useState(false);

  const startDrawing = (e, ref) => {
    const canvas = ref.current;
    const ctx    = canvas.getContext("2d");
    const rect   = canvas.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    const canvas = signatureRef.current;
    const ctx    = canvas.getContext("2d");
    const rect   = canvas.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
    ctx.lineWidth   = 2;
    ctx.lineCap     = "round";
    ctx.strokeStyle = "#000";
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = signatureRef.current;
    const ctx    = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="printable-form-v2 ahad-wrapper" dir="rtl">
      <style>{`
        .ahad-wrapper { font-family: 'Noto Nastaliq Urdu', serif; line-height: 2; font-size: 14px; }
        .fill-line { display: inline-block; border-bottom: 2.5px solid #1111d4; min-width: 140px; margin: 0 4px; vertical-align: bottom; padding: 0 4px; }
        .fill-line input { border: none; outline: none; background: transparent; width: 100%; font-family: 'Noto Nastaliq Urdu', serif; font-size: 13.5px; text-align: right; font-weight: 800; color: #1111d4; }
        .sig-canvas-wrap { position: relative; border: 2px solid #cbd5e1; border-radius: 6px; background: #fafafa; }
        .sig-canvas-wrap canvas { display: block; width: 100%; height: 90px; cursor: crosshair; touch-action: none; }
        .clear-btn { position: absolute; top: 4px; left: 6px; font-size: 10px; background: #ef4444; color: white; border: none; padding: 2px 6px; cursor: pointer; border-radius: 4px; }
      `}</style>

      <div className="flex justify-between items-center mb-4 px-2">
        <img src={educationLogo} alt="EduSphere Logo" className="h-10" />
        <div className="!text-xl font-black text-gray-800">سیلانی ویلفیئر انٹرنیشنل ٹرسٹ</div>
      </div>

      <div className="text-center text-xl font-bold mb-1 tracking-tight">سیلانی ویلفیئر کے ساتھ وفاداری کا عہد نامہ</div>
      <div className="text-center text-sm font-semibold mb-4 text-primary italic border-b border-dashed border-primary/20 py-1">اس کا کوئی دین نہیں ، جس کا کوئی عہد نہیں</div>

      <div className="body-text text-justify px-4 leading-relaxed!">
        میں{" "}
        <span className="fill-line" style={{ minWidth: 180 }}>
          <input value={formData.name} onChange={e => updateFormData({ name: e.target.value })} placeholder="نام لکھیں" />
        </span>{" "}
        بن{" "}
        <span className="fill-line" style={{ minWidth: 160 }}>
          <input value={formData.personalInfo.fatherName} onChange={e => updateFormData({ personalInfo: { ...formData.personalInfo, fatherName: e.target.value } })} placeholder="والد کا نام" />
        </span>{" "}
        یہ عہد کرتا ہوں کہ سیلانی ویلفیئر انٹرنیشنل ٹرسٹ کا ہمیشہ وفادار رہوں گا۔ اور اس ادارے میں خدمات کو صرف نوکری نہیں بلکہ آقا کریم ﷺ کی دکھیاری امت کی خدمت سمجھوں گا۔ اس ادارے کی ترقی و ترقی کے لئے اپنی صلاحیتوں کو حتی الامکان بروئے کارلاؤں گا، ادارے کی ضرورت اور آقا کریم ﷺ کی دکھیاری امت کی ہر پریشانی و مصیبت کے وقت مقررہ اوقات کے علاوہ بھی ہمہ وقت خدمات دینے کے لئے "فی سبیل اللہ" تیار رہوں گا۔ آپ کو ادارے کا صرف ملازم نہیں بلکہ دعا کا حقدار سمجھوں گا۔ اس ادارے کے نقصان کو اپنا نقصان سمجھوں گا اگر پانی یا روٹی یا سالن ضائع ہور رہا ہے یا بجلی کا ضیاع ہور رہا ہے یا کوئی اور سامان عدم تو جہی کی وجہ سے ضائع ہور رہا ہے تو حدیث پاک کے اس فرمان کہ "برائی کو ہاتھ سے روکو" پر عمل کرتے ہوئے اپنی طاقت بھر اس نقصان کو روکنے کی کوشش کروں گا۔ اور اگر خود نہ روک پایا تو اپنے ذمہ داروں کو اس کی اطلاع دوں گا، اور کسی کی ادارے کو نقصان پہنچانے والی حرکت کی پردہ پوشی نہیں کروں گا، اللہ عزوجل اپنے حبیب کریم علیہ الصلوات والتسلیم کے وسیلہ سے مجھے اس عہد پر پورا اترنے کی توفیق عطا فرمائے (آمین)۔
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8 px-4">
        <div>
          <div className="text-xs font-bold mb-1 text-primary">تاریخ (DATE)</div>
          <input type="date" className="w-full border-b-2 border-primary outline-none p-2 font-bold text-center text-primary bg-primary/5" value={formData.submissionDate || ""} onChange={e => updateFormData({ submissionDate: e.target.value })} />
        </div>
        <div>
          <div className="text-xs font-bold mb-1 text-primary">دستخط (SIGNATURE)</div>
          <div className="sig-canvas-wrap">
            <canvas
              ref={signatureRef}
              width={300}
              height={90}
              onMouseDown={e => startDrawing(e, signatureRef)}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={e => startDrawing(e, signatureRef)}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
            />
            <button className="clear-btn no-print" onClick={clearCanvas}>صاف</button>
          </div>
        </div>
      </div>

      <div className="mt-12 flex justify-between no-print items-center px-4">
          <button onClick={onBack} disabled={loading} className="text-gray-400 font-bold hover:text-gray-600 transition-all flex items-center gap-2">← Back</button>
          <div className="bg-primary/5 text-primary px-6 py-1 rounded-full text-[10px] font-bold border border-primary/10">صفحہ 5 / 5</div>
          <button 
            onClick={onSubmit} 
            disabled={loading}
            className={`btn-primary !font-black px-16 shadow-xl ${loading ? "opacity-75" : ""}`}
          >
            {loading ? "سبمٹ ہو رہا ہے..." : "فارم جمع کریں (SUBMIT) ✓"}
          </button>
      </div>

      <div className="form-footer flex justify-center mt-6">
          <span className="text-gray-200 font-mono text-[9px] uppercase tracking-tighter">Final Submission System Built by team</span>
      </div>
    </div>
  );
};

export default AhadNama;