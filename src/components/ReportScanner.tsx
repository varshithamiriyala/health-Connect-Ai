import React, { useState, useRef } from "react";
import { LabReportAnalysisResult } from "../types";
import { FileText, Sparkles, Shield, AlertTriangle, CheckCircle, RefreshCw, Upload, Plus, Trash2, Microscope } from "lucide-react";

// Pre-packaged base64 placeholders or texts for instant demonstration testing
const MOCK_REPORTS_SAMPLES = [
  {
    name: "Complete Blood Count (CBC) - High WBC / Low Iron",
    siteName: "Metro Diagnostics Labs",
    data: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", // Minimal 1px base64 png
    biomarkers: "Biomarker results: Hemoglobin: 10.5 g/dL (Low, normal 12-16). WBC Count: 14.2 x10^3/uL (High, normal 4.5-11). Platelets: 250 x10^3/uL (Normal)."
  },
  {
    name: "Metabolic Panel - High Blood Sugar",
    siteName: "City General Hospital Lab",
    data: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
    biomarkers: "Biomarker results: Fasting Glucose: 165 mg/dL (Abnormal High, normal 70-100). Creatinine: 0.9 mg/dL (Normal). Sodium: 139 mEq/L (Normal)."
  }
];

export default function ReportScanner() {
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState("image/jpeg");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<LabReportAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageMimeType(file.type);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        const base64Data = base64.split(",")[1];
        setImageBase64(base64Data);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectSample = (sample: typeof MOCK_REPORTS_SAMPLES[0]) => {
    setImageBase64(sample.data);
    setImageMimeType("image/png");
    // Trigger auto-scan
    triggerScan(sample.data, "image/png", sample.biomarkers);
  };

  const triggerScan = async (base64: string, mime: string, extraBiomarkers?: string) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // Direct call to our secure full-stack backend scanning proxy
      const response = await fetch("/api/gemini/scan-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType: mime,
          promptContext: extraBiomarkers
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setResult(data);
      } else {
        setError(data.error || "Failed to scan report. Please try a clearer document.");
      }
    } catch (err: any) {
      setError(err.message || "A networking error occurred during OCR scanning.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleScanClick = () => {
    if (imageBase64) {
      triggerScan(imageBase64, imageMimeType);
    }
  };

  const handleClear = () => {
    setImageBase64(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto px-5 py-6" id="report_scanner_container">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
          <Microscope size={18} />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-800">AI Report Scanner</h2>
          <p className="text-[10px] text-slate-400 font-medium">Explain blood tests & medical sheets</p>
        </div>
      </div>

      {/* Upload Box Card */}
      <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm space-y-4">
        {!imageBase64 ? (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-200 rounded-xl p-5 flex flex-col items-center justify-center bg-slate-50 hover:bg-blue-50/30 hover:border-blue-400 transition cursor-pointer"
          >
            <FileText className="text-slate-400 mb-2" size={28} />
            <span className="text-xs font-semibold text-slate-700">Drop Lab Report Photo/PDF</span>
            <span className="text-[10px] text-slate-400 mt-1">Supports blood work, metabolic panels, or prescription receipts</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>
        ) : (
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center font-bold">
                Doc
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-700 block">Lab Report Ready</span>
                <span className="text-[9px] text-slate-400 block uppercase">Photo scanned</span>
              </div>
            </div>
            <div className="flex gap-1.5">
              <button
                onClick={handleScanClick}
                disabled={isLoading}
                className="text-xs bg-blue-600 text-white font-bold px-3 py-1.5 rounded-lg hover:bg-blue-700 transition"
              >
                Start AI Scan
              </button>
              <button
                onClick={handleClear}
                className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg border border-slate-200"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        )}

        {/* Demo Samples Trigger */}
        <div>
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Instant Demo Tests</span>
          <div className="space-y-2">
            {MOCK_REPORTS_SAMPLES.map((sample, idx) => (
              <button
                key={idx}
                onClick={() => handleSelectSample(sample)}
                disabled={isLoading}
                className="w-full text-left bg-slate-50 hover:bg-blue-50/50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-600 font-medium transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Plus size={14} className="text-blue-500 shrink-0" />
                <span className="truncate">{sample.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {isLoading && (
        <div className="my-6 flex flex-col items-center justify-center text-center py-4 bg-white rounded-xl border border-slate-100 shadow-sm">
          <RefreshCw size={24} className="text-blue-600 animate-spin mb-2" />
          <h4 className="text-xs font-bold text-slate-800">Processing Document via OCR Engine</h4>
          <p className="text-[10px] text-slate-400 mt-1 max-w-[80%] mx-auto leading-relaxed">
            Gemini is reading biomarkers, evaluating normal range indices, and writing your translation.
          </p>
        </div>
      )}

      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-100 text-red-700 rounded-xl text-xs flex items-start gap-2">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Structured Scan Result Displays */}
      {result && (
        <div className="mt-4 space-y-4 animate-fadeIn" id="scan_results">
          {/* Summary Box */}
          <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm space-y-2">
            <div className="flex items-center justify-between border-b border-slate-50 pb-2">
              <span className="text-xs font-bold text-slate-800">Clinical Overview Report</span>
              <span className="text-[10px] text-slate-400 font-bold">Patient: {result.patientName}</span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">{result.summary}</p>
          </div>

          {/* Biomarkers Table */}
          <div className="bg-white rounded-xl overflow-hidden border border-slate-100 shadow-sm">
            <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Metrics Explanations</span>
              <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded-full uppercase">
                Translated to English
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {result.parameters.map((param, index) => {
                const isAbnormal = param.status.toLowerCase().includes("abnormal");
                return (
                  <div key={index} className="p-3 space-y-1.5 hover:bg-slate-50/50 transition">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-xs font-bold text-slate-800">{param.name}</span>
                        <p className="text-[10px] text-slate-500 font-medium">Reference Interval: {param.referenceRange}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-black text-slate-800 block">{param.value}</span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded mt-1 inline-block uppercase ${
                          isAbnormal ? "bg-red-50 text-red-600 border border-red-100" : "bg-emerald-50 text-emerald-600"
                        }`}>
                          {param.status}
                        </span>
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-normal bg-slate-50 rounded p-1.5 border border-slate-100/50 italic">
                      "{param.explanation}"
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Abnormal Highlighting Warning */}
          {result.abnormalFindingsHighlight && (
            <div className="p-3.5 bg-red-50 text-red-700 border border-red-100 rounded-xl flex items-start gap-2.5 shadow-sm">
              <AlertTriangle size={18} className="shrink-0 mt-0.5 text-red-500" />
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-90 block">Abnormal Alerts</span>
                <p className="text-[11px] font-semibold leading-relaxed mt-0.5">{result.abnormalFindingsHighlight}</p>
              </div>
            </div>
          )}

          {/* specialist referral & Precautions */}
          <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm space-y-3">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Clinical Guidance Referrals</h4>
            <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100 text-xs text-slate-700 space-y-1">
              <span className="text-[10px] text-slate-400 font-bold block">Recommended Clinic Specialty</span>
              <span className="font-extrabold text-blue-600">{result.recommendedSpecialist}</span>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 font-bold block">Initial precautions:</span>
              <ul className="list-disc list-inside text-[10px] text-slate-600 space-y-1">
                {result.precautions.map((prec, i) => <li key={i}>{prec}</li>)}
              </ul>
            </div>
          </div>

          {/* Liability Disclaimer */}
          <div className="p-3 bg-slate-100 rounded-xl border border-slate-200 text-[9px] text-slate-500 leading-relaxed flex items-start gap-1.5">
            <CheckCircle size={14} className="text-slate-400 shrink-0 mt-0.5" />
            <span>{result.disclaimer}</span>
          </div>
        </div>
      )}
    </div>
  );
}
