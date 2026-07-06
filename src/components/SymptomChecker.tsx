import React, { useState, useRef } from "react";
import { SymptomAnalysisResult, ImageAnalysisResult } from "../types";
import { Activity, AlertTriangle, ShieldCheck, Stethoscope, Sparkles, Upload, Eye, RefreshCw, AlertCircle, Trash2 } from "lucide-react";

const PRESET_CHIPS = [
  "High Fever",
  "Severe Headache",
  "Dry Cough",
  "Chest Pain",
  "Skin Rash",
  "Nausea",
  "Eye Irritation",
  "Dizziness",
  "Stomach Cramps",
  "Joint Stiffness"
];

export default function SymptomChecker() {
  const [textInput, setTextInput] = useState("");
  const [selectedChips, setSelectedChips] = useState<string[]>([]);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>("");
  const [siteOfProblem, setSiteOfProblem] = useState("Skin surface");
  const [isLoading, setIsLoading] = useState(false);
  
  const [textResult, setTextResult] = useState<SymptomAnalysisResult | null>(null);
  const [imageResult, setImageResult] = useState<ImageAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleToggleChip = (chip: string) => {
    if (selectedChips.includes(chip)) {
      setSelectedChips(selectedChips.filter((c) => c !== chip));
    } else {
      setSelectedChips([...selectedChips, chip]);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageMimeType(file.type);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        // Strip the data URL header for the server API
        const base64Data = base64.split(",")[1];
        setUploadedImage(base64Data);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClearImage = () => {
    setUploadedImage(null);
    setImageMimeType("");
    setImageResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAnalyze = async () => {
    setIsLoading(true);
    setError(null);
    setTextResult(null);
    setImageResult(null);

    try {
      if (uploadedImage) {
        // Run visual image diagnostics
        const response = await fetch("/api/gemini/image-analysis", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageBase64: uploadedImage,
            mimeType: imageMimeType,
            siteOfProblem
          }),
        });
        const data = await response.json();
        if (response.ok) {
          setImageResult(data);
        } else {
          setError(data.error || "Failed to analyze clinical image.");
        }
      } else {
        // Run text symptom diagnosis
        const response = await fetch("/api/gemini/symptoms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            symptoms: textInput,
            selectedChips
          }),
        });
        const data = await response.json();
        if (response.ok) {
          setTextResult(data);
        } else {
          setError(data.error || "Failed to analyze symptoms.");
        }
      }
    } catch (err: any) {
      setError(err.message || "A network error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const getUrgencyColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case "high":
        return "bg-red-50 text-red-700 border-red-200";
      case "medium":
        return "bg-orange-50 text-orange-700 border-orange-200";
      default:
        return "bg-blue-50 text-blue-700 border-blue-200";
    }
  };

  const getUrgencyIconColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case "high":
        return "text-red-500 animate-bounce";
      case "medium":
        return "text-orange-500";
      default:
        return "text-blue-500";
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto px-5 py-6" id="symptom_checker_container">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
          <Stethoscope size={18} />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-800">AI Symptom Checker</h2>
          <p className="text-[10px] text-slate-400 font-medium">Identify conditions & triage severity</p>
        </div>
      </div>

      {/* Input Form Card */}
      <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm space-y-4">
        {/* Toggle between Text and Image uploads */}
        <div>
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">1. Select or Enter Symptoms</label>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {PRESET_CHIPS.map((chip) => {
              const isSelected = selectedChips.includes(chip);
              return (
                <button
                  key={chip}
                  onClick={() => handleToggleChip(chip)}
                  disabled={!!uploadedImage}
                  className={`text-[11px] font-medium px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>

          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            disabled={!!uploadedImage}
            placeholder="Type your symptoms here in detail (e.g. Sharp chest pain radiating to my shoulder, dry cough for 3 days)..."
            className="w-full h-20 bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed resize-none"
          />
        </div>

        {/* Visual Symptom Section */}
        <div className="pt-3 border-t border-slate-100">
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Upload size={13} className="text-blue-500" /> Or Upload Skin/Wound/Eye Image
          </label>
          
          {!uploadedImage ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center bg-slate-50 hover:bg-blue-50/30 hover:border-blue-400 transition cursor-pointer"
            >
              <Upload className="text-slate-400 mb-2" size={24} />
              <span className="text-[11px] font-semibold text-slate-600">Click to Snap or Upload Image</span>
              <span className="text-[9px] text-slate-400 mt-0.5">Supports Skin Rashes, Irritated Eyes, Minor Wounds</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>
          ) : (
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 relative flex items-center gap-3">
              <img
                src={`data:${imageMimeType};base64,${uploadedImage}`}
                alt="Uploaded condition"
                className="w-12 h-12 object-cover rounded-lg border border-slate-200"
              />
              <div className="flex-1">
                <span className="text-xs font-semibold text-slate-700 block">Visual Symptom Attached</span>
                <select
                  value={siteOfProblem}
                  onChange={(e) => setSiteOfProblem(e.target.value)}
                  className="text-[10px] bg-white border border-slate-200 rounded px-1.5 py-0.5 mt-1 text-slate-600 focus:outline-none"
                >
                  <option value="Skin surface / rash">Skin surface / rash</option>
                  <option value="Minor wound / burn">Minor wound / burn</option>
                  <option value="Eye irritation / redness">Eye irritation / redness</option>
                </select>
              </div>
              <button
                onClick={handleClearImage}
                className="p-1.5 text-red-500 hover:bg-red-50 rounded-full transition absolute right-2 top-2"
                title="Remove image"
              >
                <Trash2 size={15} />
              </button>
            </div>
          )}
        </div>

        {/* Action Button */}
        <button
          onClick={handleAnalyze}
          disabled={isLoading || (!textInput && selectedChips.length === 0 && !uploadedImage)}
          className="w-full bg-blue-600 text-white rounded-xl py-2.5 text-xs font-semibold hover:bg-blue-700 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {isLoading ? (
            <>
              <RefreshCw size={14} className="animate-spin" />
              Synthesizing Diagnoses...
            </>
          ) : (
            <>
              <Sparkles size={14} />
              Analyze Symptoms with AI
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-100 text-red-700 rounded-xl text-xs flex items-start gap-2">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Results Section */}
      <div className="mt-4 space-y-4">
        {/* TEXT SYMPTOM RESULT */}
        {textResult && (
          <div className="space-y-3" id="symptom_results">
            {/* Urgency Box */}
            <div className={`p-3.5 rounded-xl border flex items-center justify-between shadow-sm ${getUrgencyColor(textResult.urgencyLevel)}`}>
              <div className="flex items-center gap-2.5">
                <AlertTriangle size={20} className={getUrgencyIconColor(textResult.urgencyLevel)} />
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider opacity-80 block">Urgency Level</span>
                  <span className="text-sm font-extrabold">{textResult.urgencyLevel} Care Required</span>
                </div>
              </div>
              <div className="text-[10px] font-bold px-2 py-0.5 rounded-full border bg-white border-current uppercase">
                {textResult.urgencyLevel === "High" ? "Urgent ER" : "Monitor"}
              </div>
            </div>

            {/* Diagnostics Cards */}
            <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Activity size={13} className="text-blue-500" /> Possible Diagnoses
              </h3>

              <div className="divide-y divide-slate-100">
                {textResult.diseaseSuggestions.map((disease, idx) => (
                  <div key={idx} className="py-2.5 first:pt-0 last:pb-0 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">{disease.name}</span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        disease.likelihood === "High" ? "bg-red-50 text-red-600" :
                        disease.likelihood === "Medium" ? "bg-orange-50 text-orange-600" : "bg-slate-50 text-slate-500"
                      }`}>
                        Likelihood: {disease.likelihood}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-relaxed">{disease.description}</p>
                    
                    {/* Precautions */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <span className="text-[9px] font-bold text-slate-400 uppercase block">Precautions</span>
                        <ul className="list-disc list-inside text-[9px] text-slate-600 mt-0.5 space-y-0.5">
                          {disease.precautions.map((prec, i) => <li key={i}>{prec}</li>)}
                        </ul>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold text-slate-400 uppercase block">OTC comfort care</span>
                        <ul className="list-disc list-inside text-[9px] text-slate-600 mt-0.5 space-y-0.5">
                          {disease.suggestedComfortMeasures.map((med, i) => <li key={i}>{med}</li>)}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Specialist & Referrals */}
            <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Stethoscope size={14} />
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase block">Recommended Specialist</span>
                  <span className="text-xs font-bold text-slate-800">{textResult.recommendedSpecialist}</span>
                </div>
              </div>

              <div className="bg-blue-50/50 rounded-lg p-2.5 border border-blue-50 text-[10px] text-blue-700 leading-relaxed">
                <span className="font-bold block mb-0.5">AI Navigator Prompt:</span>
                {textResult.advice}
              </div>
            </div>

            {/* Disclaimer */}
            <div className="p-3 bg-slate-100 rounded-xl border border-slate-200 text-[9px] text-slate-500 leading-relaxed flex items-start gap-1.5">
              <ShieldCheck size={14} className="text-slate-400 shrink-0 mt-0.5" />
              <span>{textResult.disclaimer}</span>
            </div>
          </div>
        )}

        {/* IMAGE DIAGNOSTICS RESULT */}
        {imageResult && (
          <div className="space-y-3" id="image_results">
            {/* Triage Alert */}
            <div className={`p-3.5 rounded-xl border flex items-center justify-between shadow-sm ${getUrgencyColor(imageResult.severityLevel)}`}>
              <div className="flex items-center gap-2.5">
                <AlertTriangle size={20} className={getUrgencyIconColor(imageResult.severityLevel)} />
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider opacity-80 block">Triage Severity</span>
                  <span className="text-sm font-extrabold">{imageResult.severityLevel} Concern</span>
                </div>
              </div>
              <div className="text-[10px] font-bold px-2 py-0.5 rounded-full border bg-white border-current uppercase">
                {imageResult.severityLevel}
              </div>
            </div>

            {/* Clinical visual details */}
            <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1">
                  <Eye size={13} className="text-blue-500" /> AI Visual Diagnostics
                </h3>
                <span className="text-[10px] bg-blue-50 text-blue-600 font-bold px-2 py-0.5 rounded-full border border-blue-100">
                  Match Likelihood: {imageResult.likelihood}
                </span>
              </div>

              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase block">Condition Detected</span>
                <span className="text-xs font-extrabold text-slate-800">{imageResult.conditionDetected}</span>
              </div>

              <p className="text-[10px] text-slate-500 leading-relaxed pt-1 border-t border-slate-50">{imageResult.description}</p>
              
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Recommended Precautions & First Aid</span>
                <ul className="list-disc list-inside text-[10px] text-slate-600 space-y-1">
                  {imageResult.precautions.map((prec, i) => <li key={i}>{prec}</li>)}
                </ul>
              </div>
            </div>

            {/* Recommendations referrals */}
            <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase block">Clinical Specialist Referral</span>
                  <span className="text-xs font-bold text-slate-800">{imageResult.recommendedSpecialist}</span>
                </div>
                <div className="text-right">
                  <span className="text-[9px] font-bold text-slate-400 uppercase block">Map Tag filter</span>
                  <span className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-100 font-bold px-2 py-0.5 rounded-full block">
                    {imageResult.hospitalsToSearch}
                  </span>
                </div>
              </div>
            </div>

            {/* Disclaimer */}
            <div className="p-3 bg-slate-100 rounded-xl border border-slate-200 text-[9px] text-slate-500 leading-relaxed flex items-start gap-1.5">
              <ShieldCheck size={14} className="text-slate-400 shrink-0 mt-0.5" />
              <span>{imageResult.disclaimer}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
