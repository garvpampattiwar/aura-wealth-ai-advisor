'use client';

import React, { useState } from 'react';
import {
  FileText,
  Download,
  Plus,
  Search,
  Eye,
  Trash2,
  X,
  CheckCircle2,
  Clock,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  PieChart,
  Filter,
  AlertTriangle
} from 'lucide-react';

interface ReportItem {
  id: string;
  name: string;
  type: 'Portfolio' | 'Risk' | 'Tax' | 'AI';
  generatedDate: string;
  format: 'PDF' | 'CSV';
  status: 'Ready' | 'Generating';
  period: string;
  size: string;
  dataSummary: {
    totalValue: string;
    returnRate: string;
    riskScore: string;
    notes: string;
  };
}

export const ReportsView: React.FC = () => {
  // Report state list
  const [reports, setReports] = useState<ReportItem[]>([
    {
      id: 'rep-1',
      name: 'Portfolio Performance Monthly Audit',
      type: 'Portfolio',
      generatedDate: 'Aug 27, 2026',
      format: 'PDF',
      status: 'Ready',
      period: 'Last 30 Days',
      size: '2.4 MB',
      dataSummary: {
        totalValue: '$325,480.00',
        returnRate: '+7.96% YTD',
        riskScore: '55/100 (Moderate)',
        notes: 'Equities weight at 48.5%. Recommended minor rebalance toward Fixed Income.'
      }
    },
    {
      id: 'rep-2',
      name: 'Q3 Risk Tolerance & Drawdown Report',
      type: 'Risk',
      generatedDate: 'Aug 20, 2026',
      format: 'PDF',
      status: 'Ready',
      period: 'Last 3 Months',
      size: '1.8 MB',
      dataSummary: {
        totalValue: '$325,480.00',
        returnRate: '+5.20% QTD',
        riskScore: '55/100 (Moderate)',
        notes: 'Max calculated drawdown limit holds at 18.5%. Portfolio risk calibrated.'
      }
    },
    {
      id: 'rep-3',
      name: 'AI Optimization & Rebalance Summary',
      type: 'AI',
      generatedDate: 'Aug 15, 2026',
      format: 'CSV',
      status: 'Ready',
      period: 'Last 30 Days',
      size: '850 KB',
      dataSummary: {
        totalValue: '$325,480.00',
        returnRate: '+7.96% YTD',
        riskScore: '98% Optimization Score',
        notes: 'Cost-basis tax lot efficiency achieved at 98.4% without tax drag.'
      }
    },
    {
      id: 'rep-4',
      name: 'Annual Tax Harvesting Statement',
      type: 'Tax',
      generatedDate: 'Aug 01, 2026',
      format: 'PDF',
      status: 'Ready',
      period: 'Last 12 Months',
      size: '3.1 MB',
      dataSummary: {
        totalValue: '$325,480.00',
        returnRate: '+7.96% YTD',
        riskScore: 'Tax Loss Offset: $1,420',
        notes: 'Harvested losses utilized to offset short-term capital gains tax liabilities.'
      }
    }
  ]);

  // Controls & Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'All' | 'Portfolio' | 'Risk' | 'Tax' | 'AI'>('All');
  const [viewReportModal, setViewReportModal] = useState<ReportItem | null>(null);
  const [deleteConfirmModal, setDeleteConfirmModal] = useState<ReportItem | null>(null);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);

  // New Report Form state
  const [newReportType, setNewReportType] = useState<'Portfolio' | 'Risk' | 'Tax' | 'AI'>('Portfolio');
  const [newReportPeriod, setNewReportPeriod] = useState('Last 30 Days');
  const [newReportFormat, setNewReportFormat] = useState<'PDF' | 'CSV'>('PDF');
  const [isGenerating, setIsGenerating] = useState(false);

  // Filtered reports
  const filteredReports = reports.filter((r) => {
    const matchesCategory = activeFilter === 'All' || r.type === activeFilter;
    const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Action: Generate Report
  const handleGenerateReport = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const newId = `rep-${Date.now()}`;
      const newReport: ReportItem = {
        id: newId,
        name: `${newReportType} ${newReportPeriod} Custom Report`,
        type: newReportType,
        generatedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
        format: newReportFormat,
        status: 'Ready',
        period: newReportPeriod,
        size: newReportFormat === 'PDF' ? '2.1 MB' : '620 KB',
        dataSummary: {
          totalValue: '$325,480.00',
          returnRate: '+7.96% YTD',
          riskScore: 'Calibrated Strategy',
          notes: `Custom generated ${newReportType.toLowerCase()} analysis covering ${newReportPeriod.toLowerCase()}.`
        }
      };

      setReports([newReport, ...reports]);
      setIsGenerating(false);
      setIsGenerateModalOpen(false);
    }, 1200);
  };

  // Action: Download File
  const handleDownload = (report: ReportItem) => {
    const content = `=================================================\nAURA WEALTH // OFFICIAL REPORT PREVIEW\n=================================================\nReport Title: ${report.name}\nReport Type: ${report.type}\nGenerated Date: ${report.generatedDate}\nPeriod: ${report.period}\nFormat: ${report.format}\n\nPORTFOLIO METRICS:\n-------------------------------------------------\nTotal Portfolio Value: ${report.dataSummary.totalValue}\nPerformance Return: ${report.dataSummary.returnRate}\nRisk Profile Rating: ${report.dataSummary.riskScore}\n\nADVISORY NOTES:\n${report.dataSummary.notes}\n\n=================================================\n© 2026 Aura Wealth Technologies LLC. All rights reserved.\n`;
    
    const blob = new Blob([content], { type: report.format === 'CSV' ? 'text/csv' : 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.name.replace(/\s+/g, '_')}.${report.format.toLowerCase()}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Action: Delete Report
  const handleDeleteReport = (id: string) => {
    setReports(reports.filter((r) => r.id !== id));
    setDeleteConfirmModal(null);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 font-heading flex items-center gap-2">
            <FileText className="w-5 h-5 text-violet-600" /> Reports Dashboard
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Analyze, generate, and export your wealth reports
          </p>
        </div>

        <button
          onClick={() => setIsGenerateModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold text-xs shadow-md shadow-violet-500/20 transition cursor-pointer active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Generate New Report</span>
        </button>
      </div>

      {/* 4 Report Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: 'Portfolio Report', type: 'Portfolio', desc: 'Latest asset allocation & net performance', icon: PieChart, date: 'Aug 27, 2026' },
          { title: 'Risk Report', type: 'Risk', desc: 'Drawdown tolerance & market score', icon: ShieldCheck, date: 'Aug 20, 2026' },
          { title: 'AI Optimization Report', type: 'AI', desc: 'Tax lot efficiency & rebalance history', icon: Sparkles, date: 'Aug 15, 2026' },
          { title: 'Tax Summary', type: 'Tax', desc: 'Capital gains write-offs & tax loss logs', icon: FileText, date: 'Aug 01, 2026' }
        ].map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between hover:shadow-md transition">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                    Ready
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900">{card.title}</h4>
                <p className="text-xs text-slate-500 mt-1">{card.desc}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-medium">Last: {card.date}</span>
                <button
                  onClick={() => setIsGenerateModalOpen(true)}
                  className="text-xs font-bold text-violet-700 hover:text-violet-900 cursor-pointer"
                >
                  Generate →
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        {/* Controls Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-extrabold text-slate-900 font-heading">Report Archive</h3>
            <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2.5 py-0.5 rounded-full">
              {filteredReports.length} Available
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Search Box */}
            <div className="relative w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search reports by name..."
                className="w-full bg-slate-100 text-xs font-medium text-slate-800 placeholder-slate-400 pl-8 pr-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-violet-500"
              />
            </div>

            {/* Category Filter Chips */}
            {(['All', 'Portfolio', 'Risk', 'Tax', 'AI'] as const).map((chip) => (
              <button
                key={chip}
                onClick={() => setActiveFilter(chip)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border ${
                  activeFilter === chip
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                }`}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Report List Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead>
              <tr className="border-b border-slate-200/80 text-slate-400 uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4 font-bold">Report Title</th>
                <th className="py-3 px-4 font-bold">Type</th>
                <th className="py-3 px-4 font-bold">Generated</th>
                <th className="py-3 px-4 font-bold">Format</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredReports.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400 text-xs">
                    No reports found.
                  </td>
                </tr>
              ) : (
                filteredReports.map((report) => (
                  <tr key={report.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4 font-bold text-slate-900 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-violet-600 flex-shrink-0" />
                      <span>{report.name}</span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-600">
                      <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 text-[11px]">
                        {report.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 font-medium">{report.generatedDate}</td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-violet-50 text-violet-700 border border-violet-200">
                        {report.format}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" /> Ready
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* View Action */}
                        <button
                          onClick={() => setViewReportModal(report)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] transition cursor-pointer flex items-center gap-1"
                          title="View Preview"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>

                        {/* Download Action */}
                        <button
                          onClick={() => handleDownload(report)}
                          className="px-2.5 py-1.5 rounded-lg bg-violet-50 hover:bg-violet-100 text-violet-700 font-bold text-[11px] border border-violet-200 transition cursor-pointer flex items-center gap-1"
                          title="Download Report File"
                        >
                          <Download className="w-3.5 h-3.5" /> Export
                        </button>

                        {/* Delete Action */}
                        <button
                          onClick={() => setDeleteConfirmModal(report)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          title="Delete Report"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 1. REPORT PREVIEW MODAL */}
      {viewReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 w-full max-w-lg font-sans animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                  A
                </div>
                <span className="font-heading font-extrabold text-sm text-slate-900">AURA WEALTH EXECUTIVE REPORT</span>
              </div>
              <button
                onClick={() => setViewReportModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="my-4 space-y-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 font-heading">{viewReportModal.name}</h3>
                <span className="text-xs text-slate-400">Generated on {viewReportModal.generatedDate} • Format: {viewReportModal.format}</span>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between"><span className="text-slate-500">Portfolio Total Value:</span><strong className="text-slate-900">{viewReportModal.dataSummary.totalValue}</strong></div>
                <div className="flex justify-between"><span className="text-slate-500">Compounded Net Return:</span><strong className="text-emerald-600 font-bold">{viewReportModal.dataSummary.returnRate}</strong></div>
                <div className="flex justify-between"><span className="text-slate-500">Risk Assessment Score:</span><strong className="text-slate-900">{viewReportModal.dataSummary.riskScore}</strong></div>
              </div>

              <div className="p-4 rounded-xl bg-violet-50/60 border border-violet-100 text-xs leading-relaxed text-slate-800">
                <strong className="text-violet-700 block mb-1">AI Advisory Commentary:</strong>
                "{viewReportModal.dataSummary.notes}"
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => handleDownload(viewReportModal)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download {viewReportModal.format}
              </button>

              <button
                onClick={() => setViewReportModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. GENERATE NEW REPORT MODAL */}
      {isGenerateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 w-full max-w-md font-sans animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-slate-900 font-heading">Generate New Report</h3>
              <button
                onClick={() => setIsGenerateModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="my-4 space-y-4 text-xs font-sans">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Report Category</label>
                <select
                  value={newReportType}
                  onChange={(e: any) => setNewReportType(e.target.value)}
                  className="w-full bg-slate-100 text-slate-900 font-bold p-2.5 rounded-xl border border-slate-200 outline-none"
                >
                  <option value="Portfolio">Portfolio Performance</option>
                  <option value="Risk">Risk Assessment</option>
                  <option value="AI">AI Optimization</option>
                  <option value="Tax">Tax Summary</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Reporting Period</label>
                <select
                  value={newReportPeriod}
                  onChange={(e) => setNewReportPeriod(e.target.value)}
                  className="w-full bg-slate-100 text-slate-900 font-bold p-2.5 rounded-xl border border-slate-200 outline-none"
                >
                  <option value="Last 30 Days">Last 30 Days</option>
                  <option value="Last 3 Months">Last 3 Months</option>
                  <option value="Last 6 Months">Last 6 Months</option>
                  <option value="Last 12 Months">Last 12 Months</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Export Format</label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setNewReportFormat('PDF')}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      newReportFormat === 'PDF' ? 'bg-violet-600 text-white border-violet-600' : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    PDF Document
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewReportFormat('CSV')}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      newReportFormat === 'CSV' ? 'bg-violet-600 text-white border-violet-600' : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    CSV Data Spreadsheet
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                onClick={() => setIsGenerateModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleGenerateReport}
                disabled={isGenerating}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-bold shadow-md transition cursor-pointer flex items-center gap-2 disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <Sparkles className="w-3.5 h-3.5 animate-spin" /> Compiling Report...
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" /> Generate Report
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. DELETE CONFIRMATION MODAL */}
      {deleteConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 w-full max-w-sm font-sans animate-in fade-in zoom-in-95 duration-200 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900 font-heading">Delete Report</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Are you sure you want to delete <strong>"{deleteConfirmModal.name}"</strong>? This action cannot be undone.
            </p>

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-center gap-3">
              <button
                onClick={() => setDeleteConfirmModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteReport(deleteConfirmModal.id)}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
