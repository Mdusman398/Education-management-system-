import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import educationLogo from '../../../assets/images/edu sphere.png';
import { BASE_URL } from "../../utils/constants";

const AhadNama = () => {
  const signatureRef = useRef(null);

  const [signatureImage, setSignatureImage] = useState(null);
  const [isDrawing,    setIsDrawing]    = useState(false);
  const [activeCanvas, setActiveCanvas] = useState(null);
  const [isSubmitted,  setIsSubmitted]  = useState(false);
  const [isLoading,    setIsLoading]    = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({ name: "", fatherName: "", date: "" });

  const navigate = useNavigate();

  // On mount — check Form One is done, then load saved Form Two data
  useEffect(() => {
    const load = async () => {
      // Block access if Form One not completed
      if (sessionStorage.getItem("saylaniFormOneCompleted") !== "true") {
        navigate("/student/forms/form-one", { replace: true });
        return;
      }

      try {
        const res  = await fetch(`${BASE_URL}/saylaniForms/ahad-nama`, {
          method: 'GET',
          credentials: 'include',
        });
        const json = await res.json();

        if (json.success && json.data) {
          const d = json.data;
          setFormData({
            name       : d.name       || "",
            fatherName : d.fatherName || "",
            date       : d.date       || "",
          });
          if (d.signature)  setSignatureImage(d.signature);
          if (d.isSubmitted) setIsSubmitted(true);
        }
      } catch (err) {
        console.error("Failed to load form:", err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [navigate]);

  const startDrawing = (e, ref) => {
    if (isSubmitted) return;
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
    ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.strokeStyle = "#1a1a1a";
    ctx.lineTo(x, y); ctx.stroke();
  };

  const stopDrawing = () => { setIsDrawing(false); setActiveCanvas(null); };

  const clearCanvas = (ref, setImage) => {
    if (isSubmitted) return;
    setImage(null);
    if (ref?.current) ref.current.getContext("2d").clearRect(0, 0, ref.current.width, ref.current.height);
  };

  const handleImageUpload = (e, setImage) => {
    if (isSubmitted) return;
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const getCanvasBase64 = (ref) => ref?.current ? ref.current.toDataURL("image/png") : "";

  const handleSubmit = async () => {
    const { name, fatherName, date } = formData;
    const signatureData = signatureImage || getCanvasBase64(signatureRef);
    
    if (!name || !fatherName || !date) {
      alert("تمام خانے پُر کریں");
      return;
    }
    
    if (!signatureData || signatureData === "data:,") {
      alert("دستخط ضروری ہے");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${BASE_URL}/saylaniForms/ahad-nama`, {
        method  : "POST",
        credentials: 'include',
        headers : {
          "Content-Type" : "application/json",
        },
        body: JSON.stringify({
          name, fatherName, date,
          signature: signatureImage || getCanvasBase64(signatureRef),
        }),
      });

      const json = await res.json();
      if (json.success) {
        setIsSubmitted(true);
        navigate("/student/forms");
      } else {
        alert(json.message || "Submission failed");
      }
    } catch (err) {
      alert("Server error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <div style={{ textAlign: "center", padding: 60 }}>Loading...</div>;

  return (
    <div className="ahad-wrapper" dir="rtl">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;600;700&display=swap');
        .ahad-wrapper, .ahad-wrapper * { box-sizing: border-box; margin: 0; padding: 0; }
        .ahad-wrapper { font-family: 'Noto Nastaliq Urdu', serif; background: #fff; max-width: 800px; margin: 30px auto; padding: 50px 60px; border: 1px solid #ccc; box-shadow: 0 4px 30px rgba(0,0,0,0.12); color: #1a1a1a; line-height: 2.4; font-size: 15px; }
        .locked-banner { background: #d1fae5; border: 1.5px solid #6ee7b7; border-radius: 8px; padding: 10px 18px; margin-bottom: 20px; text-align: center; color: #065f46; font-weight: 600; font-size: 14px; }
        .logo-row { display: flex; justify-content: flex-end; margin-bottom: 6px; }
        .logo-image { height: 48px; width: auto; }
        .org-name { text-align: center; font-size: 18px; font-weight: 700; margin-bottom: 8px; }
        .doc-title { text-align: center; font-size: 19px; font-weight: 700; margin-bottom: 8px; }
        .doc-title::before { content: "☆ "; color: #8B6914; }
        .doc-title::after  { content: " ☆"; color: #8B6914; }
        .hadith-line { text-align: center; font-size: 16px; font-weight: 600; margin-bottom: 20px; }
        .hadith-line::before { content: "﴿ "; color: #8B6914; }
        .hadith-line::after  { content: " ﴾ ـ [الحدیث]"; color: #555; font-size: 13px; }
        .body-text { text-align: justify; margin-bottom: 24px; }
        .fill-line { display: inline-block; border-bottom: 1.5px solid #333; min-width: 140px; margin: 0 4px; vertical-align: bottom; padding: 0 4px; }
        .fill-line input { border: none; outline: none; background: transparent; width: 100%; font-family: 'Noto Nastaliq Urdu', serif; font-size: 14px; text-align: right; color: #1a1a1a; }
        .fill-line input:disabled { color: #333; cursor: default; }
        .bottom-row { display: flex; justify-content: space-between; align-items: flex-end; gap: 30px; margin-top: 30px; flex-wrap: wrap; }
        .date-block { flex: 1; min-width: 150px; }
        .date-label { font-weight: 600; margin-bottom: 6px; font-size: 14px; }
        .date-input { border: none; border-bottom: 1.5px solid #333; outline: none; width: 100%; font-family: 'Noto Nastaliq Urdu', serif; font-size: 14px; background: transparent; padding: 4px 0; text-align: right; color: #1a1a1a; }
        .date-input:disabled { cursor: default; color: #333; }
        .sig-block { flex: 1; min-width: 180px; }
        .sig-label { font-weight: 600; margin-bottom: 6px; font-size: 14px; }
        .sig-canvas-wrap { position: relative; border: 1.5px solid #555; border-radius: 4px; background: #fafafa; }
        .sig-canvas-wrap canvas { display: block; width: 100%; height: 90px; cursor: crosshair; touch-action: none; }
        .sig-canvas-wrap canvas.locked { pointer-events: none; cursor: default; }
        .sig-canvas-wrap img.uploaded-image { display: block; width: 100%; height: 90px; object-fit: contain; }
        .clear-btn { position: absolute; top: 4px; left: 6px; font-size: 10px; background: #e74c3c; color: white; border: none; border-radius: 3px; padding: 2px 6px; cursor: pointer; font-family: 'Noto Nastaliq Urdu', serif; }
        .upload-btn { position: absolute; top: 4px; right: 6px; font-size: 10px; background: #047481; color: white; border: none; border-radius: 3px; padding: 2px 6px; cursor: pointer; font-family: 'Noto Nastaliq Urdu', serif; }
        .page-num-row { text-align: center; margin-top: 20px; }
        .page-num { font-weight: 700; font-size: 14px; background: #1a1a1a; color: white; display: inline-block; padding: 3px 16px; border-radius: 3px; }
        .submit-btn { display: block; margin: 16px auto 0; padding: 10px 32px; background: #1a5276; color: white; border: none; border-radius: 6px; font-size: 15px; cursor: pointer; font-family: 'Noto Nastaliq Urdu', serif; }
        .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        @media print { .submit-btn, .clear-btn, .upload-btn, .locked-banner { display: none !important; } }
      `}</style>

      <div className="logo-row"><img src={educationLogo} alt="Saylani" className="logo-image" /></div>
      <div className="org-name">سیلانی ویلفیئر انٹرنیشنل ٹرسٹ</div>
      <div className="doc-title">سیلانی ویلفیئر کے ساتھ وفاداری کا عہد نامہ</div>
      <div className="hadith-line">اس کا کوئی دین نہیں ، جس کا کوئی عہد نہیں</div>

      {isSubmitted && <div className="locked-banner">✓ یہ فارم جمع ہو چکا ہے — اب تبدیلی ممکن نہیں</div>}

      <div className="body-text">
        میں{" "}
        <span className="fill-line" style={{ minWidth: 180 }}>
          <input disabled={isSubmitted} value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="نام لکھیں" />
        </span>{" "}
        بن{" "}
        <span className="fill-line" style={{ minWidth: 160 }}>
          <input disabled={isSubmitted} value={formData.fatherName} onChange={e => setFormData({ ...formData, fatherName: e.target.value })} placeholder="والد کا نام" />
        </span>{" "}
        یہ عہد کرتا ہوں کہ سیلانی ویلفیئر انٹرنیشنل ٹرسٹ کا ہمیشہ وفادار رہوں گا۔ اور اس ادارے میں خدمات کو صرف نوکری نہیں بلکہ آقا کریم ﷺ کی دکھیاری امت کی خدمت سمجھوں گا۔ اس ادارے کی ترقی و ترقی کے لئے اپنی صلاحیتوں کو حتی الامکان بروئے کارلاؤں گا، ادارے کی ضرورت اور آقا کریم ﷺ کی دکھیاری امت کی ہر پریشانی و مصیبت کے وقت مقررہ اوقات کے علاوہ بھی ہمہ وقت خدمات دینے کے لئے "فی سبیل اللہ" تیار رہوں گا۔ آپ کو ادارے کا صرف ملازم نہیں بلکہ دباز سمجھوں گا۔ اس ادارے کے نقصان کو اپنا نقصان سمجھوں گا اگر پانی یا روٹی یا سالن ضائع ہور ہا ہے یا بجلی کا ضیاع ہور رہا ہے یا کوئی اور سامان عدم تو جہی کی وجہ سے ضائع ہور رہا ہے تو حدیث پاک کے اس فرمان کہ "برائی کو ہاتھ سے روکو" پر عمل کرتے ہوئے اپنی طاقت بھر اس نقصان کو روکنے کی کوشش کروں گا۔ اور اگر خود نہ روک پایا تو اپنے ذمہ داروں کو اس کی اطلاع دوں گا، اور کسی کی ادارے کو نقصان پہنچانے والی حرکت کی پردہ پوشی نہیں کروں گا، اللہ عزوجل اپنے حبیب کریم علیہ الصلوات والتسلیم کے وسیلہ سے مجھے اس عہد پر پورا اترنے کی توفیق عطا فرمائے (آمین)۔
      </div>

      <div className="bottom-row">
        <div className="date-block">
          <div className="date-label">تاریخ</div>
          <input type="date" className="date-input" disabled={isSubmitted} value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} />
        </div>

        <div className="sig-block">
          <div className="sig-label">دستخط</div>
          <div className="sig-canvas-wrap">
            {signatureImage ? (
              <img src={signatureImage} alt="signature" className="uploaded-image" />
            ) : (
              <canvas
                ref={signatureRef} width={300} height={90}
                className={isSubmitted ? "locked" : ""}
                onMouseDown={e => startDrawing(e, signatureRef)} onMouseMove={draw}
                onMouseUp={stopDrawing} onMouseLeave={stopDrawing}
                onTouchStart={e => startDrawing(e, signatureRef)} onTouchMove={draw} onTouchEnd={stopDrawing}
              />
            )}
            {!isSubmitted && (
              <>
                <input id="ahad-sig-upload" type="file" accept="image/*" onChange={e => handleImageUpload(e, setSignatureImage)} hidden />
                <label htmlFor="ahad-sig-upload" className="upload-btn">Upload</label>
                <button className="clear-btn" onClick={() => clearCanvas(signatureRef, setSignatureImage)}>صاف</button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="page-num-row"><span className="page-num">صفحہ 3</span></div>

      {!isSubmitted && (
        <button className="submit-btn" onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? "جمع ہو رہا ہے..." : "فارم جمع کریں"}
        </button>
      )}
    </div>
  );
};

export default AhadNama;