"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Image from "next/image";
import { Lock, User, ArrowRight } from "lucide-react";
import styles from "./login.module.css";
import { authAPI } from "@/lib/api";

export default function LoginPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const response = await authAPI.login({ username, password });

            if (response.success) {
                localStorage.setItem("token", response.token);
                localStorage.setItem("user", JSON.stringify(response.user));
                router.push("/dashboard");
            } else {
                setError(response.message || "Login failed. Please try again.");
                setLoading(false);
            }
        } catch (err: any) {
            setError(
                err.response?.data?.message || "Login failed. Please try again."
            );
            setLoading(false);
        }
    };


    return (
        <div className={styles.container}>
            {/* Left Side - Branding */}
            <div className={styles.leftPanel}>
                <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                    className={styles.brandSection}
                >
                    {/* <div className={styles.logoCircle}>
                        
                    </div> */}
                    <h1 className={styles.brandTitle}>DADA OFFICE</h1>
                    <p className={styles.brandTagline}>डेटा मॅनेजमेंट सिस्टीम</p>
                    <div className={styles.brandDivider}></div>
                    <p className={styles.brandDescription}>
                        आपल्या कार्यालयाच्या सर्व डेटाचे व्यवस्थापन एका ठिकाणी करा.
                        <br />सुरक्षित, जलद आणि सोपे.
                    </p>
                </motion.div>
            </div>

            {/* Right Side - Login Form */}
            <div className={styles.rightPanel}>
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className={styles.formCard}
                >
                    <div className={styles.formHeader}>
                        <h2 className={styles.formTitle}>लॉगिन करा</h2>
                        <p className={styles.formSubtitle}>आपल्या खात्यात प्रवेश करा</p>
                        <div style={{ marginTop: "1rem", padding: "0.75rem", backgroundColor: "#f0f9ff", borderRadius: "0.5rem", border: "1px solid #bae6fd" }}>
                            <p style={{ fontSize: "0.875rem", color: "#0369a1", textAlign: "center", marginBottom: "0.25rem", fontWeight: "600" }}>Login Credentials</p>
                            <p style={{ fontSize: "0.875rem", color: "#0369a1", textAlign: "center" }}>User: <strong>admin</strong> | Pass: <strong>123456</strong></p>
                        </div>
                    </div>

                    {error && (
                        <div style={{ padding: "0.75rem", backgroundColor: "#fef2f2", borderRadius: "0.5rem", border: "1px solid #fecaca", marginBottom: "0.5rem" }}>
                            <p style={{ fontSize: "0.875rem", color: "#dc2626", textAlign: "center" }}>{error}</p>
                        </div>
                    )}

                    <form className={styles.form} onSubmit={handleSubmit}>
                        <div className={styles.inputGroup}>
                            <label className={styles.label}>वापरकर्ता नाव</label>
                            <div className={styles.inputWrapper}>
                                <User size={18} className={styles.inputIcon} />
                                <input
                                    type="text"
                                    className={styles.input}
                                    placeholder="Username प्रविष्ट करा"
                                    required
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className={styles.inputGroup}>
                            <label className={styles.label}>पासवर्ड</label>
                            <div className={styles.inputWrapper}>
                                <Lock size={18} className={styles.inputIcon} />
                                <input
                                    type="password"
                                    className={styles.input}
                                    placeholder="••••••••"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        <button type="submit" className={styles.loginBtn} disabled={loading}>
                            {loading ? (
                                <div className={styles.loader}></div>
                            ) : (
                                <>
                                    <span>लॉगिन करा</span>
                                    <ArrowRight size={20} />
                                </>
                            )}
                        </button>
                    </form>

                    <div className={styles.footer}>
                        <button className={styles.forgotBtn}>पासवर्ड विसरलात?</button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
