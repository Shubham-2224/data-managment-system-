"use client";

import React, { useEffect, useState } from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
} from "recharts";
import { motion } from "framer-motion";
import styles from "./dashboard.module.css";
import { dashboardAPI } from "@/lib/api";

// ─── Types ────────────────────────────────────────────────────────────────────

interface DashboardData {
    totalEntries: number;
    todayEntries: number;
    urbanEntries: number;
    ruralEntries: number;
    districtBreakdown: { district: string; count: number }[];
    serviceBreakdown: { service: string; count: number }[];
    talukaBreakdown: { taluka: string; count: number }[];
}

const PIE_COLORS = [
    "#8b5cf6", "#3b82f6", "#10b981", "#f59e0b",
    "#ef4444", "#ec4899", "#06b6d4", "#84cc16",
    "#f97316", "#a855f7", "#14b8a6", "#eab308",
];

// ─── Skeleton Card ────────────────────────────────────────────────────────────

function SkeletonCard() {
    return (
        <div className={styles.statCard} style={{ borderTop: "4px solid #e2e8f0" }}>
            <div style={{ background: "#e2e8f0", height: 14, width: "60%", borderRadius: 6, marginBottom: 12 }} />
            <div style={{ background: "#e2e8f0", height: 28, width: "40%", borderRadius: 6 }} />
        </div>
    );
}

// ─── Skeleton Chart ───────────────────────────────────────────────────────────

function SkeletonChart({ height = 350 }: { height?: number }) {
    return (
        <div style={{ height, display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", gap: 8, flexDirection: "column" }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", border: "3px solid #e2e8f0", borderTopColor: "#8b5cf6", animation: "spin 1s linear infinite" }} />
            <span style={{ fontSize: 13 }}>लोड होत आहे...</span>
        </div>
    );
}

// ─── Custom Tooltip for Bar Chart ────────────────────────────────────────────

const CustomBarTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: "10px 14px", boxShadow: "0 8px 20px rgba(0,0,0,0.08)" }}>
                <p style={{ fontWeight: 700, color: "#334155", marginBottom: 4, fontSize: 13 }}>{label}</p>
                <p style={{ color: "#8b5cf6", fontWeight: 600, fontSize: 15 }}>{payload[0].value.toLocaleString("mr-IN")} <span style={{ fontSize: 11, color: "#94a3b8" }}>नोंदणी</span></p>
            </div>
        );
    }
    return null;
};

// ─── Dashboard Page ───────────────────────────────────────────────────────────

export default function DashboardPage() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [role, setRole] = useState<string>("");

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setLoading(true);
                const response = await dashboardAPI.getStats();
                if (response.success) {
                    setData(response.data);
                    setRole(response.role);
                } else {
                    setError("डेटा लोड करण्यात अयशस्वी.");
                }
            } catch {
                setError("सर्व्हर कनेक्शन अयशस्वी. कृपया पुन्हा प्रयत्न करा.");
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    // ── Stats cards ─────────────────────────────────────────────────────
    const stats = data
        ? [
            { label: "एकूण लाभार्थी", value: data.totalEntries.toLocaleString("mr-IN"), color: "var(--color-violet)" },
            { label: "आजची नोंदणी", value: data.todayEntries.toLocaleString("mr-IN"), color: "var(--color-blue)" },
            { label: "शहरी विभाग", value: data.urbanEntries.toLocaleString("mr-IN"), color: "var(--color-emerald)" },
            { label: "ग्रामीण विभाग", value: data.ruralEntries.toLocaleString("mr-IN"), color: "var(--color-rose)" },
        ]
        : [];

    // ── Pie chart: service breakdown ─────────────────────────────────────
    const svcTotal = data?.serviceBreakdown.reduce((sum, s) => sum + s.count, 0) ?? 0;
    const pieServiceData = data?.serviceBreakdown.map((s, i) => ({
        name: s.service,
        value: s.count,
        percentage: svcTotal > 0 ? ((s.count / svcTotal) * 100).toFixed(1) : "0",
        color: PIE_COLORS[i % PIE_COLORS.length],
    })) ?? [];

    // ── Bar chart: taluka breakdown ──────────────────────────────────────
    const talukaBarData = data?.talukaBreakdown.map((t) => ({
        name: t.taluka,
        value: t.count,
    })) ?? [];

    // ── Today date in Marathi ────────────────────────────────────────────
    const today = new Date().toLocaleDateString("mr-IN", {
        weekday: "long", year: "numeric", month: "long", day: "numeric",
    });

    return (
        <div className="fade-in">
            {/* ── Header ───────────────────────────────────────────────── */}
            <header className={styles.header}>
                <div className={styles.titleSection}>
                    <h1>डॅशबोर्ड</h1>
                    <p>
                        चंद्रकांत दादांचे कार्यालय - डेटा मॅनेजमेंट पोर्टल
                        {role && (
                            <span style={{
                                marginLeft: 10, fontSize: 11,
                                background: role === "superadmin" ? "#8b5cf6" : "#3b82f6",
                                color: "#fff", borderRadius: 99, padding: "2px 10px",
                                fontWeight: 600, letterSpacing: "0.5px", textTransform: "uppercase",
                            }}>
                                {role === "superadmin" ? "Super Admin" : "Admin"}
                            </span>
                        )}
                    </p>
                </div>
                <div className={styles.dateBadge}>{today}</div>
            </header>

            {/* ── Error Banner ──────────────────────────────────────────── */}
            {error && (
                <div style={{
                    background: "#fff1f2", border: "1px solid #fecdd3", borderRadius: 12,
                    padding: "12px 20px", color: "#e11d48", fontWeight: 600,
                    marginBottom: 20, fontSize: 14,
                }}>
                    ⚠️ {error}
                </div>
            )}

            {/* ── Stats Cards ───────────────────────────────────────────── */}
            <section className={styles.statsGrid}>
                {loading
                    ? [0, 1, 2, 3].map((i) => <SkeletonCard key={i} />)
                    : stats.map((stat, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className={styles.statCard}
                            style={{ borderTop: `4px solid ${stat.color}` }}
                        >
                            <span className={styles.statLabel}>{stat.label}</span>
                            <span className={styles.statValue} style={{ color: stat.color }}>
                                {stat.value}
                            </span>
                        </motion.div>
                    ))}
            </section>

            {/* ── Charts Row ────────────────────────────────────────────── */}
            <div className={styles.chartsGrid}>

                {/* ── Pie Chart: Service Analysis ──────────────────────── */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={styles.chartCard}
                >
                    <div className={styles.chartHeader}>
                        <h2 className={styles.chartTitle}>सेवा आणि मुख्य वर्गवारी</h2>
                        <span className={styles.chartSubtitle}>SERVICE ANALYSIS</span>
                    </div>
                    <div style={{ height: 380 }}>
                        {loading ? (
                            <SkeletonChart height={380} />
                        ) : pieServiceData.length === 0 ? (
                            <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", fontSize: 14 }}>
                                कोणताही सेवा डेटा उपलब्ध नाही
                            </div>
                        ) : (
                            <>
                                <ResponsiveContainer width="100%" height="60%">
                                    <PieChart>
                                        <Pie
                                            data={pieServiceData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={55}
                                            outerRadius={85}
                                            paddingAngle={4}
                                            dataKey="value"
                                            stroke="none"
                                            label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(1)}%`}
                                            labelLine={{ stroke: "#cbd5e1", strokeWidth: 1 }}
                                        >
                                            {pieServiceData.map((entry, index) => (
                                                <Cell key={`svc-cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            formatter={(val, _name, props: any) => [
                                                `${((val as number) ?? 0).toLocaleString("mr-IN")} नोंदणी (${props.payload.percentage}%)`,
                                                props.payload.name
                                            ]}
                                            contentStyle={{
                                                backgroundColor: "#fff", borderRadius: 10,
                                                border: "1px solid #e2e8f0",
                                                boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
                                            }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>

                                {/* Legend grid */}
                                <div style={{
                                    display: "grid",
                                    gridTemplateColumns: pieServiceData.length > 4 ? "1fr 1fr" : "1fr",
                                    gap: "6px",
                                    marginTop: "10px",
                                    maxHeight: 145,
                                    overflowY: "auto",
                                    paddingRight: 4,
                                }}>
                                    {pieServiceData.map((item) => (
                                        <div
                                            key={item.name}
                                            style={{
                                                display: "flex", alignItems: "center", gap: "8px",
                                                padding: "6px 10px", background: "#f8fafc",
                                                borderRadius: "8px", border: "1px solid #e2e8f0",
                                            }}
                                        >
                                            <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: item.color, flexShrink: 0 }} />
                                            <span style={{ fontSize: "12px", color: "#334155", fontWeight: 600, flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                                {item.name}
                                            </span>
                                            <span style={{ fontSize: "11px", color: "#8b5cf6", fontWeight: 700, flexShrink: 0 }}>
                                                {item.percentage}%
                                            </span>
                                            <span style={{ fontSize: "11px", color: "#94a3b8", flexShrink: 0 }}>
                                                ({item.value.toLocaleString("mr-IN")})
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </motion.div>

                {/* ── Bar Chart: Taluka Analysis ───────────────────────── */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={styles.chartCard}
                >
                    <div className={styles.chartHeader}>
                        <h2 className={styles.chartTitle}>तालुका निहाय टक्केवारी</h2>
                        <span className={styles.chartSubtitle}>TALUKA ANALYSIS</span>
                    </div>
                    <div style={{ height: 380 }}>
                        {loading ? (
                            <SkeletonChart height={380} />
                        ) : talukaBarData.length === 0 ? (
                            <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", fontSize: 14 }}>
                                कोणताही तालुका डेटा उपलब्ध नाही
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={talukaBarData}
                                    layout="vertical"
                                    margin={{ top: 0, right: 24, left: 8, bottom: 0 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                                    <XAxis
                                        type="number"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: "#64748b", fontSize: 11 }}
                                    />
                                    <YAxis
                                        type="category"
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        width={120}
                                        tick={{ fill: "#334155", fontSize: 11, fontWeight: 600 }}
                                    />
                                    <Tooltip content={<CustomBarTooltip />} cursor={{ fill: "#f8fafc" }} />
                                    <Bar
                                        dataKey="value"
                                        radius={[0, 4, 4, 0]}
                                        barSize={18}
                                    >
                                        {talukaBarData.map((_, index) => (
                                            <Cell
                                                key={`taluka-bar-${index}`}
                                                fill={PIE_COLORS[index % PIE_COLORS.length]}
                                            />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </motion.div>

            </div>
        </div>
    );
}
