"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
    FileText,
    Download,
    Table,
    Sparkles,
    BarChart2,
    AlertCircle,
    Building2
} from "lucide-react";
import { motion } from "framer-motion";
import { reportsAPI } from "@/lib/api";
import { toast } from "react-hot-toast";
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import styles from "./reports.module.css";

const colors = ["var(--color-indigo)", "var(--color-blue)", "var(--color-rose)", "var(--color-amber)", "var(--color-emerald)"];

export default function ReportsPage() {
    const [summary, setSummary] = useState<any[]>([]);
    const [details, setDetails] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [aiInsights, setAiInsights] = useState<string[]>([]);
    const [aiLoading, setAiLoading] = useState(false);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [summaryRes, detailsRes] = await Promise.all([
                reportsAPI.getSummary(),
                reportsAPI.getDetails()
            ]);

            if (summaryRes.success) setSummary(summaryRes.data);
            if (detailsRes.success) setDetails(detailsRes.data);
        } catch (error) {
            console.error("Fetch reports error:", error);
            toast.error("रिपोर्ट लोड करताना त्रुटी आली.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const runAIAnalysis = async () => {
        setAiLoading(true);
        setAiInsights([]);
        try {
            const res = await reportsAPI.getAIAnalysis();
            if (res.success && res.insights?.length > 0) {
                setAiInsights(res.insights);
            } else {
                toast.error("विश्लेषणासाठी पुरेसा डेटा नाही.");
            }
        } catch {
            toast.error("AI विश्लेषण अयशस्वी झाले.");
        } finally {
            setAiLoading(false);
        }
    };

    const exportToExcel = () => {
        if (details.length === 0) {
            toast.error("एक्सपोर्ट करण्यासाठी डेटा नाही.");
            return;
        }
        const ws = XLSX.utils.json_to_sheet(details);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Reports");
        XLSX.writeFile(wb, "Data_Entry_Report.xlsx");
        toast.success("Excel फाईल डाउनलोड झाली!");
    };

    const exportToPDF = () => {
        if (details.length === 0) {
            toast.error("एक्सपोर्ट करण्यासाठी डेटा नाही.");
            return;
        }
        const doc = new jsPDF();
        doc.text("Data Entry Report", 14, 15);

        const tableColumn = ["ID", "Name", "Mobile", "District", "Date"];
        const tableRows = details.map(item => [
            item.id,
            item.name,
            item.mobile,
            item.district,
            new Date(item.created_at).toLocaleDateString()
        ]);

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 20,
        });

        doc.save("Data_Entry_Report.pdf");
        toast.success("PDF फाईल डाउनलोड झाली!");
    };

    return (
        <div className="fade-in">
            <header className={styles.header}>
                <div className={styles.titleSection}>
                    <h1>रिपोर्ट्स</h1>
                    <p className={styles.subtitle}>प्रशासकीय विश्लेषण आणि आकडेवारी</p>
                </div>
                <div className={styles.actionButtons}>
                    <button className={styles.btn} onClick={exportToPDF} disabled={loading}>
                        <Download size={18} /> PDF
                    </button>
                    <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={exportToExcel} disabled={loading}>
                        <Table size={18} /> EXCEL
                    </button>
                </div>
            </header>

            {loading ? (
                <div style={{ textAlign: "center", padding: "40px" }}>लोड होत आहे...</div>
            ) : (
                <>
                    <div className={styles.reportGrid}>
                        {summary.length === 0 ? (
                            <div className={styles.reportCard} style={{ gridColumn: "1 / -1", textAlign: "center" }}>
                                <AlertCircle size={48} style={{ margin: "0 auto 16px", color: "var(--text-dim)" }} />
                                <span>कोणताही डेटा उपलब्ध नाही.</span>
                            </div>
                        ) : (
                            summary.map((report, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: i * 0.1 }}
                                    className={styles.reportCard}
                                    style={{ borderTop: `4px solid ${colors[i % colors.length]}` }}
                                >
                                    <Building2 className={styles.cardIcon} size={80} style={{ color: colors[i % colors.length] }} />
                                    <span className={styles.cardTitle}>{report.district} कार्यालय</span>
                                    <span className={styles.cardValue} style={{ color: colors[i % colors.length] }}>{report.value}</span>
                                    <span className={styles.cardFooter}>एकूण सेवा प्राप्त लाभार्थी</span>
                                </motion.div>
                            ))
                        )}
                    </div>

                    <div style={{ marginTop: "40px" }}>
                        <h2 style={{ marginBottom: "20px", fontSize: "1.5rem", fontWeight: 700 }}>तपशीलवार रिपोर्ट</h2>
                        <div style={{ background: "white", borderRadius: "12px", border: "1px solid var(--border-light)", overflow: "hidden" }}>
                            <table style={{ width: "100%", borderCollapse: "collapse" }}>
                                <thead style={{ background: "#f8fafc", borderBottom: "1px solid var(--border-light)" }}>
                                    <tr>
                                        <th style={{ padding: "16px", textAlign: "left" }}>नाव</th>
                                        <th style={{ padding: "16px", textAlign: "left" }}>मोबाईल</th>
                                        <th style={{ padding: "16px", textAlign: "left" }}>जिल्हा</th>
                                        <th style={{ padding: "16px", textAlign: "left" }}>तारीख</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {details.slice(0, 10).map((row, i) => (
                                        <tr key={i} style={{ borderBottom: "1px solid var(--border-light)" }}>
                                            <td style={{ padding: "16px" }}>{row.name}</td>
                                            <td style={{ padding: "16px" }}>{row.mobile}</td>
                                            <td style={{ padding: "16px" }}>{row.district}</td>
                                            <td style={{ padding: "16px" }}>{new Date(row.created_at).toLocaleDateString("mr-IN")}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {details.length > 10 && (
                                <div style={{ padding: "16px", textAlign: "center", background: "#f8fafc", borderTop: "1px solid var(--border-light)", fontSize: "0.9rem", color: "var(--text-dim)" }}>
                                    आणखी {details.length - 10} नोंदी एक्सपोर्ट फाईलमध्ये उपलब्ध आहेत.
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}

            <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={styles.aiSection}
                style={{ marginTop: "40px" }}
            >
                <div className={styles.aiHeader}>
                    <Sparkles size={28} className={styles.sparkleIcon} />
                    <span>स्मार्ट विश्लेषण (AI Insights)</span>
                </div>
                <div className={styles.aiContentWrapper}>
                    <p className={styles.aiContent}>
                        तुमच्या डेटावर आधारित तालुका-निहाय व सेवा-निहाय विश्लेषण करा आणि भविष्यातील नियोजनासाठी महत्त्वाचे कल जाणून घ्या.
                    </p>
                    <button className="premium-btn" onClick={runAIAnalysis} disabled={aiLoading}>
                        <Sparkles size={18} />
                        <span>{aiLoading ? "विश्लेषण सुरू आहे..." : "AI विश्लेषण सुरू करा"}</span>
                    </button>
                </div>

                {/* AI Results */}
                {aiLoading && (
                    <div style={{ textAlign: "center", padding: "24px", color: "#8b5cf6", fontSize: 15 }}>
                        <BarChart2 size={28} style={{ margin: "0 auto 8px", animation: "spin 1.2s linear infinite" }} />
                        डेटाचे विश्लेषण करत आहे...
                    </div>
                )}

                {!aiLoading && aiInsights.length > 0 && (
                    <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 12 }}>
                        {aiInsights.map((insight, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.08 }}
                                style={{
                                    background: "#f5f3ff",
                                    border: "1px solid #ddd6fe",
                                    borderRadius: 10,
                                    padding: "14px 18px",
                                    fontSize: 14,
                                    lineHeight: 1.7,
                                    color: "#3b197c",
                                    fontWeight: 500,
                                }}
                            >
                                {insight}
                            </motion.div>
                        ))}
                    </div>
                )}
            </motion.section>
        </div>
    );
}
