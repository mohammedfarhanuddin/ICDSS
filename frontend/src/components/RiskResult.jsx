import React, { useRef } from 'react';
import { AlertTriangle, CheckCircle, Download, RotateCcw } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export default function RiskResult({ result, xaiData, doctorName, patient, onReset }) {
  const reportRef = useRef();
  const isHighRisk = result.risk_probability >= 50;

  const handleDownloadPDF = async () => {
    const element = reportRef.current;
    const canvas = await html2canvas(element, { scale: 2 });
    const data = canvas.toDataURL('image/png');
    
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProperties = pdf.getImageProperties(data);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProperties.height * pdfWidth) / imgProperties.width;
    
    pdf.addImage(data, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save('CardioCare_Assessment_Report.pdf');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div ref={reportRef} className="bg-white rounded-xl shadow-sm p-8 border border-slate-100 relative">
        
        {/* PDF Header - Only visible when downloaded or clearly part of the report */}
        <div className="flex justify-between items-start mb-8 pb-6 border-b border-slate-100">
          <div>
            <h1 className="text-2xl font-black text-indigo-600 tracking-tight">
              {localStorage.getItem('clinicName') || "CardioCare Clinic"}
            </h1>
            <p className="text-sm text-slate-500 font-medium mt-1">Intelligent Clinical Decision Support System</p>
          </div>
          <div className="text-right text-sm">
            <p className="text-slate-700 font-bold mb-1">Attending: {doctorName}</p>
            <p className="text-slate-600">Patient: {patient?.name || "Unknown"}</p>
            <p className="text-slate-500 mt-2 text-xs">Date: {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        <div className="text-center mb-10">
          <div className={`inline-flex items-center justify-center p-4 rounded-full mb-4 ${isHighRisk ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
            {isHighRisk ? <AlertTriangle size={48} /> : <CheckCircle size={48} />}
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">
            {isHighRisk ? 'High Risk Detected' : 'Low Risk Detected'}
          </h2>
          <p className="text-slate-500">Model Confidence: {result.risk_probability}%</p>
          
          <div className="w-full bg-slate-100 rounded-full h-4 mt-6 overflow-hidden">
            <div 
              className={`h-4 rounded-full transition-all duration-1000 ${isHighRisk ? 'bg-red-500' : 'bg-emerald-500'}`}
              style={{ width: `${result.risk_probability}%` }}
            ></div>
          </div>
        </div>

        <hr className="border-slate-100 my-8" />

        <div>
          <h3 className="text-xl font-semibold text-slate-800 mb-4">Clinical Factor Analysis (XAI)</h3>
          <p className="text-sm text-slate-500 mb-6">
            The following factors had the most significant impact on this patient's assessment.
          </p>

          <div className="space-y-4">
            {xaiData.map((factor, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-slate-700 font-medium w-1/3">{factor.feature}</span>
                <div className="w-1/2 flex items-center">
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${factor.type === 'danger' ? 'bg-red-400' : 'bg-emerald-400'}`}
                      style={{ width: factor.impact.replace('+', '').replace('-', '') }}
                    ></div>
                  </div>
                </div>
                <span className={`w-16 text-right font-bold ${factor.type === 'danger' ? 'text-red-600' : 'text-emerald-600'}`}>
                  {factor.impact}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
        <button onClick={handleDownloadPDF} className="flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-sm">
          <Download size={20} /> Download PDF Report
        </button>
        <button onClick={onReset} className="flex items-center justify-center gap-2 px-6 py-3 bg-white text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors font-medium">
          <RotateCcw size={20} /> New Assessment
        </button>
      </div>
    </div>
  );
}