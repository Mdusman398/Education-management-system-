import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import educationLogo from '../../../assets/images/edu sphere.png';
import { BASE_URL } from "../../utils/constants";

const IqrarNama = () => {
  const signatureRef = useRef(null);
  const thumbRef     = useRef(null);
  const leftThumbRef = useRef(null);

  const [signatureImage, setSignatureImage] = useState(null);
  const [thumbImage,     setThumbImage]     = useState(null);
  const [leftThumbImage, setLeftThumbImage] = useState(null);

  const [isDrawing,    setIsDrawing]    = useState(false);
  const [activeCanvas, setActiveCanvas] = useState(null);
<<<<<<< HEAD
  const [isSubmitted,  setIsSubmitted]  = useState(false);
  const [isLoading,    setIsLoading]    = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "", wallidyat: "", codeNumber: "", department: "", haisiyat: "",
=======
  const [formData, setFormData]         = useState({
    name       : "",
    wallidyat  : "",
    adara      : "",
    codeNumber : "",
    haisiyat   : "",  
    department : "",
>>>>>>> e8fdf3e11573ddf37b7bf21572ca315e60d8a28d
  });

  const navigate = useNavigate();

<<<<<<< HEAD
  // On mount — fetch saved form data from backend
  useEffect(() => {
    const load = async () => {
      try {
        const res  = await fetch(`${BASE_URL}/saylaniForms/iqrar-nama`, {
          method: 'GET',
          credentials: 'include',
        });
        const json = await res.json();

        if (json.success && json.data) {
          const d = json.data;
          setFormData({
            name       : d.name       || "",
            wallidyat  : d.wallidyat  || "",
            codeNumber : d.codeNumber || "",
            department : d.department || "",
            haisiyat   : d.haisiyat   || "",
          });
          if (d.signature)  setSignatureImage(d.signature);
          if (d.rightThumb) setThumbImage(d.rightThumb);
          if (d.leftThumb)  setLeftThumbImage(d.leftThumb);
          if (d.isSubmitted) setIsSubmitted(true);
        }
      } catch (err) {
        console.error("Failed to load form:", err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

=======

  
>>>>>>> e8fdf3e11573ddf37b7bf21572ca315e60d8a28d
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
    ctx.lineWidth   = 2;
    ctx.lineCap     = "round";
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineTo(x, y);
    ctx.stroke();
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

  // Convert canvas drawing to base64 PNG string for storage
  const getCanvasBase64 = (ref) => ref?.current ? ref.current.toDataURL("image/png") : "";

  const handleSubmit = async () => {
    const { name, wallidyat, codeNumber, department, haisiyat } = formData;
    const signatureData = signatureImage || getCanvasBase64(signatureRef);
    
    if (!name || !wallidyat || !codeNumber || !department || !haisiyat) {
      alert("تمام خانے پُر کریں");
      return;
    }
    
    if (!signatureData || signatureData === "data:,") {
      alert("دستخط ضروری ہے");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${BASE_URL}/saylaniForms/iqrar-nama`, {
        method  : "POST",
        credentials: 'include',
        headers : {
          "Content-Type" : "application/json",
        },
        body: JSON.stringify({
          name, wallidyat, codeNumber, department, haisiyat,
          signature  : signatureImage  || getCanvasBase64(signatureRef),
          rightThumb : thumbImage      || getCanvasBase64(thumbRef),
          leftThumb  : leftThumbImage  || getCanvasBase64(leftThumbRef),
        }),
      });

      const json = await res.json();
      if (json.success) {
        setIsSubmitted(true);
        sessionStorage.setItem("saylaniFormOneCompleted", "true");
        navigate("/student/forms/form-two");
      } else {
        alert(json.message || "Submission failed");
      }
    } catch (err) {
      alert("Server error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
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

  if (isLoading) return <div style={{ textAlign: "center", padding: 60 }}>Loading...</div>;

  return (
    <div className="iqrar-wrapper" dir="rtl">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;600;700&display=swap');
        .iqrar-wrapper, .iqrar-wrapper * { box-sizing: border-box; margin: 0; padding: 0; }
        .iqrar-wrapper { font-family: 'Noto Nastaliq Urdu', serif; background: #fff; max-width: 800px; margin: 30px auto; padding: 50px 60px; border: 1px solid #ccc; box-shadow: 0 4px 30px rgba(0,0,0,0.12); color: #1a1a1a; line-height: 2.2; font-size: 15px; }
        .locked-banner { background: #d1fae5; border: 1.5px solid #6ee7b7; border-radius: 8px; padding: 10px 18px; margin-bottom: 20px; text-align: center; color: #065f46; font-weight: 600; font-size: 14px; }
        .logo-row { display: flex; justify-content: flex-end; margin-bottom: 6px; }
        .logo-image { height: 48px; width: auto; }
        .org-name { text-align: center; font-size: 18px; font-weight: 700; margin-bottom: 6px; }
        .doc-title { text-align: center; font-size: 22px; font-weight: 700; margin-bottom: 20px; }
        .doc-title::before { content: "﴿ "; color: #8B6914; }
        .doc-title::after  { content: " ﴾"; color: #8B6914; }
        .intro-text { margin-bottom: 16px; text-align: justify; }
        .fill-line { display: inline-block; border-bottom: 1.5px solid #333; min-width: 120px; margin: 0 4px; vertical-align: bottom; padding: 0 4px; }
        .fill-line input { border: none; outline: none; background: transparent; width: 100%; font-family: 'Noto Nastaliq Urdu', serif; font-size: 14px; text-align: right; color: #1a1a1a; }
        .fill-line input:disabled { color: #333; cursor: default; }
        .policies-label { margin-bottom: 10px; font-weight: 600; }
        .policies-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; direction: rtl; }
        .policies-table td { border: 1.5px solid #555; padding: 8px 12px; text-align: right; vertical-align: top; line-height: 1.9; }
        .policies-table .num-cell { width: 44px; text-align: center; font-weight: 700; background: #f8f6f2; vertical-align: middle; }
        .closing-text { text-align: justify; margin-bottom: 30px; }
        .sig-row { display: flex; justify-content: space-between; gap: 30px; margin-bottom: 24px; flex-wrap: wrap; margin-top: 30px; }
        .sig-block { flex: 1; min-width: 180px; }
        .sig-label { font-weight: 600; margin-bottom: 6px; font-size: 14px; }
        .sig-canvas-wrap { position: relative; border: 1.5px solid #555; border-radius: 4px; background: #fafafa; }
        .sig-canvas-wrap canvas { display: block; width: 100%; height: 90px; cursor: crosshair; touch-action: none; }
        .sig-canvas-wrap canvas.locked { pointer-events: none; cursor: default; }
        .sig-canvas-wrap img.uploaded-image { display: block; width: 100%; height: 90px; object-fit: contain; }
        .clear-btn { position: absolute; top: 4px; left: 6px; font-size: 10px; background: #e74c3c; color: white; border: none; border-radius: 3px; padding: 2px 6px; cursor: pointer; font-family: 'Noto Nastaliq Urdu', serif; }
        .upload-btn { position: absolute; top: 4px; right: 6px; font-size: 10px; background: #1a5276; color: white; border: none; border-radius: 3px; padding: 2px 6px; cursor: pointer; font-family: 'Noto Nastaliq Urdu', serif; }
        .page-num-row { text-align: center; margin-top: 20px; }
        .page-num { font-weight: 700; font-size: 14px; background: #1a1a1a; color: white; display: inline-block; padding: 3px 16px; border-radius: 3px; }
        .submit-btn { display: block; margin: 16px auto 0; padding: 10px 32px; background: #0f766e; color: white; border: none; border-radius: 6px; font-size: 15px; cursor: pointer; font-family: 'Noto Nastaliq Urdu', serif; }
        .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        @media print { .submit-btn, .clear-btn, .upload-btn, .locked-banner { display: none !important; } }
      `}</style>

      <div className="logo-row"><img src={educationLogo} alt="Saylani" className="logo-image" /></div>
      <div className="org-name">سیلانی ویلفیئر انٹرنیشنل ٹرسٹ</div>
      <div className="doc-title">اقرار نامہ</div>

      {isSubmitted && <div className="locked-banner">✓ یہ فارم جمع ہو چکا ہے — اب تبدیلی ممکن نہیں</div>}

      <div className="intro-text">
        میں <span className="fill-line" style={{ minWidth: 140 }}><input disabled={isSubmitted} value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="نام" /></span>{" "}
        ولدیت <span className="fill-line" style={{ minWidth: 130 }}><input disabled={isSubmitted} value={formData.wallidyat} onChange={e => setFormData({ ...formData, wallidyat: e.target.value })} placeholder="ولدیت" /></span>{" "}
        ادارے کا کوڈ نمبر <span className="fill-line" style={{ minWidth: 110 }}><input disabled={isSubmitted} value={formData.codeNumber} onChange={e => setFormData({ ...formData, codeNumber: e.target.value })} placeholder="کوڈ نمبر" /></span>{" "}
        اور <span className="fill-line" style={{ minWidth: 160 }}><input disabled={isSubmitted} value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })} placeholder="ڈیپارٹمنٹ" /></span>{" "}
        ڈیپارٹمنٹ میں بحیثیت <span className="fill-line" style={{ minWidth: 140 }}><input disabled={isSubmitted} value={formData.haisiyat} onChange={e => setFormData({ ...formData, haisiyat: e.target.value })} placeholder="حیثیت" /></span>{" "}
        کے کام کرتا ہوں اور تمام دی گئی ہدایات کو اچھی طرح سے سمجھ گیا ہوں۔ اور ان میں بتائی گئی تمام شرائط، جرمانے وغیرہ پر پختگی سے پابندی کروں گا۔
      </div>

      <div className="policies-label">بتائی گئی تمام پالیسیاں مندرجہ ذیل ہیں۔</div>
      <table className="policies-table">
        <tbody>
          {policies.map((p, i) => (
            <tr key={i}><td className="num-cell">{i + 1}</td><td>{p}</td></tr>
          ))}
        </tbody>
      </table>

      <div className="closing-text">
        مزید براں یہ کہ میں کسی قسم کی غیر قانونی حرکات وغیرہ میں بھی شامل نہیں ہوں گا۔
        میں اوپر بتائی گئی تمام ہدایات پر پختگی سے عمل کروں گا اور اگر کسی قسم کی شکایات ادارے کو نقصان پہنچانے کی حد تک پہنچیں تو ادارہ سخت ایکشن کا حق محفوظ رکھتی ہے۔
      </div>

      <div className="sig-row">
        {[
          { label: "دستخط",               imgState: signatureImage,  setImg: setSignatureImage,  ref: signatureRef,  id: "sig-up"   },
          { label: "سیدھے ہاتھ کا انگوٹھا", imgState: thumbImage,      setImg: setThumbImage,      ref: thumbRef,      id: "thumb-up" },
          { label: "الٹے ہاتھ کا انگوٹھا",  imgState: leftThumbImage,  setImg: setLeftThumbImage,  ref: leftThumbRef,  id: "lthumb-up"},
        ].map(({ label, imgState, setImg, ref, id }) => (
          <div className="sig-block" key={id}>
            <div className="sig-label">{label}</div>
            <div className="sig-canvas-wrap">
              {imgState ? (
                <img src={imgState} alt={label} className="uploaded-image" />
              ) : (
                <canvas
                  ref={ref} width={300} height={90}
                  className={isSubmitted ? "locked" : ""}
                  onMouseDown={e => startDrawing(e, ref)} onMouseMove={draw}
                  onMouseUp={stopDrawing} onMouseLeave={stopDrawing}
                  onTouchStart={e => startDrawing(e, ref)} onTouchMove={draw} onTouchEnd={stopDrawing}
                />
              )}
              {!isSubmitted && (
                <>
                  <input id={id} type="file" accept="image/*" onChange={e => handleImageUpload(e, setImg)} hidden />
                  <label htmlFor={id} className="upload-btn">Upload</label>
                  <button className="clear-btn" onClick={() => clearCanvas(ref, setImg)}>صاف</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="page-num-row"><span className="page-num">صفحہ 4</span></div>

      {!isSubmitted && (
        <button className="submit-btn" onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? "جمع ہو رہا ہے..." : "فارم جمع کریں"}
        </button>
      )}
    </div>
  );
};

export default IqrarNama;