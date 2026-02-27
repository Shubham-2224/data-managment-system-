"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, Shield, User as UserIcon, X, MapPin, ShieldOff, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./users.module.css";
import api, { authAPI, usersAPI } from "@/lib/api";

const DEFAULT_CITIES = [
    "पुणे (कोथरुड)", "सांगली", "कोल्हापूर", "सातारा", "सोलापूर",
    "मुंबई", "ठाणे", "नाशिक", "नागपूर", "छत्रपती संभाजीनगर"
];

export default function UserManagementPage() {
    const [users, setUsers] = useState<any[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [cities, setCities] = useState(DEFAULT_CITIES);
    const [isAddingPlace, setIsAddingPlace] = useState(false);
    const [newPlace, setNewPlace] = useState("");
    const [loading, setLoading] = useState(true);

    const [formData, setFormData] = useState({
        username: "",
        password: "",
        role: "admin",
        working_place: DEFAULT_CITIES[0]
    });

    const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);
    const [authChecked, setAuthChecked] = useState(false);
    const router = useRouter();

    useEffect(() => {
        checkUserAuth();
    }, []);

    // Fetch users only after we know the role is superadmin
    useEffect(() => {
        if (authChecked && currentUserRole === "superadmin") {
            fetchUsers();
        } else if (authChecked && currentUserRole !== "superadmin") {
            router.replace("/dashboard");
        }
    }, [authChecked, currentUserRole]);

    const checkUserAuth = async () => {
        try {
            const data = await authAPI.checkAuth();
            if (data.success && data.user) {
                setCurrentUserRole(data.user.role);
            } else {
                router.replace("/dashboard");
            }
        } catch (error) {
            console.error("Auth check failed", error);
            router.replace("/dashboard");
        } finally {
            setAuthChecked(true);
        }
    };

    const fetchUsers = async () => {
        try {
            const res = await api.get("/users");
            if (res.data.success) {
                setUsers(res.data.data);
            }
        } catch (error) {
            console.error("Failed to fetch users", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await api.post("/users", formData);
            if (res.data.success) {
                setIsModalOpen(false);
                fetchUsers();
                setFormData({ username: "", password: "", role: "admin", working_place: cities[0] });
            }
        } catch (error: any) {
            alert(error.response?.data?.message || "Error creating user");
        }
    };

    const handleAddPlace = () => {
        if (newPlace.trim()) {
            setCities([...cities, newPlace.trim()]);
            setFormData({ ...formData, working_place: newPlace.trim() });
            setNewPlace("");
            setIsAddingPlace(false);
        }
    };

    const handleToggleStatus = async (userId: number, currentActive: number) => {
        const newStatus = currentActive === 1 ? 0 : 1;
        const action = newStatus === 0 ? "ब्लॉक" : "सक्रिय";
        if (!confirm(`तुम्हाला हा युजर ${action} करायचा आहे का?`)) return;
        try {
            const result = await usersAPI.toggleUserStatus(userId, newStatus);
            if (result.success) {
                fetchUsers();
            }
        } catch (error: any) {
            alert(error.response?.data?.message || "Error toggling user status");
        }
    };

    // Don't render anything until auth is confirmed
    if (!authChecked || currentUserRole !== "superadmin") return null;

    return (
        <div className="fade-in">
            <header className={styles.header}>
                <div className={styles.titleSection}>
                    <h1>युजर मॅनेजमेंट</h1>
                    <p>प्रणालीच्या अधिकृत कर्मचाऱ्यांचे व्यवस्थापन</p>
                </div>
                <div className={styles.dateBadge}>
                    मंगळवार, १७ फेब्रुवारी, २०२६
                </div>
            </header>

            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className={styles.userCard}
            >
                <div className={styles.cardHeader}>
                    <h2 className={styles.cardTitle}>कर्मचारी यादी</h2>
                    {currentUserRole === "superadmin" && (
                        <button className="premium-btn" onClick={() => setIsModalOpen(true)}>
                            <Plus size={18} />
                            <span>नवीन कर्मचारी</span>
                        </button>
                    )}
                </div>

                <div className={styles.tableContainer}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>नाव (युजरनेम)</th>
                                <th>भूमिका</th>
                                <th>कार्यस्थळ</th>
                                <th>स्टेटस</th>
                                <th>क्रिया</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={5} style={{ textAlign: 'center' }}>लोड होत आहे...</td></tr>
                            ) : users.length === 0 ? (
                                <tr><td colSpan={5} style={{ textAlign: 'center' }}>कोणतेही कर्मचारी सापडले नाहीत.</td></tr>
                            ) : users.map((user, index) => (
                                <motion.tr
                                    key={user.id || index}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                >
                                    <td>
                                        <div className={styles.userInfo}>
                                            <div className={styles.avatarIcon} style={{ backgroundColor: "#3b82f615", color: "#3b82f6" }}>
                                                <UserIcon size={16} />
                                            </div>
                                            <span className={styles.userNameText}>{user.username}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={styles.roleBadge} style={{ backgroundColor: "#f43f5e10", color: "#f43f5e", borderColor: "#f43f5e30" }}>
                                            <Shield size={12} style={{ marginRight: 6 }} />
                                            {user.role}
                                        </span>
                                    </td>
                                    <td>
                                        <div className={styles.userInfo}>
                                            <MapPin size={14} color="var(--text-dim)" />
                                            <span className={styles.statusLabel}>{user.working_place}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div className={styles.statusWrapper}>
                                            <div className={user.is_active === 1 ? styles.statusDot : styles.statusDotBlocked}></div>
                                            <span className={user.is_active === 1 ? styles.statusLabel : styles.statusLabelBlocked}>
                                                {user.is_active === 1 ? "सक्रीय" : "ब्लॉक"}
                                            </span>
                                        </div>
                                    </td>
                                    <td>
                                        {user.role !== "superadmin" && (
                                            <button
                                                className={user.is_active === 1 ? styles.blockBtn : styles.activateBtn}
                                                onClick={() => handleToggleStatus(user.id, user.is_active)}
                                            >
                                                {user.is_active === 1 ? (
                                                    <><ShieldOff size={14} /> ब्लॉक करा</>
                                                ) : (
                                                    <><ShieldCheck size={14} /> सक्रिय करा</>
                                                )}
                                            </button>
                                        )}
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>

            <AnimatePresence>
                {isModalOpen && (
                    <div className={styles.modalOverlay}>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 20 }}
                            className={styles.modalContent}
                        >
                            <div className={styles.modalHeader}>
                                <h2 className={styles.modalTitle}>नवीन कर्मचारी जोडा</h2>
                                <button className={styles.closeBtn} onClick={() => setIsModalOpen(false)}>
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div className={styles.formGroup}>
                                    <label>युजरनेम</label>
                                    <input
                                        type="text"
                                        className={styles.input}
                                        required
                                        value={formData.username}
                                        onChange={e => setFormData({ ...formData, username: e.target.value })}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>पासवर्ड</label>
                                    <input
                                        type="password"
                                        className={styles.input}
                                        required
                                        value={formData.password}
                                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>भूमिका</label>
                                    <select
                                        className={styles.select}
                                        value={formData.role}
                                        onChange={e => setFormData({ ...formData, role: e.target.value })}
                                    >
                                        <option value="admin">Admin</option>
                                        <option value="superadmin">Super Admin</option>
                                    </select>
                                </div>
                                <div className={styles.formGroup}>
                                    <label>काम करण्याचे ठिकाण</label>
                                    {!isAddingPlace ? (
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <select
                                                className={styles.select}
                                                value={formData.working_place}
                                                onChange={e => setFormData({ ...formData, working_place: e.target.value })}
                                            >
                                                {cities.map(city => (
                                                    <option key={city} value={city}>{city}</option>
                                                ))}
                                            </select>
                                            <button
                                                type="button"
                                                className={styles.addPlaceBtn}
                                                onClick={() => setIsAddingPlace(true)}
                                            >
                                                +
                                            </button>
                                        </div>
                                    ) : (
                                        <div className={styles.newPlaceInput}>
                                            <input
                                                type="text"
                                                className={styles.input}
                                                placeholder="ठिकाणाचे नाव"
                                                value={newPlace}
                                                onChange={e => setNewPlace(e.target.value)}
                                                autoFocus
                                            />
                                            <button
                                                type="button"
                                                className={styles.addPlaceBtn}
                                                onClick={handleAddPlace}
                                            >
                                                जोडा
                                            </button>
                                            <button
                                                type="button"
                                                className={styles.cancelBtn}
                                                style={{ padding: '8px' }}
                                                onClick={() => setIsAddingPlace(false)}
                                            >
                                                रद्द
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div className={styles.modalFooter}>
                                    <button type="button" className={styles.cancelBtn} onClick={() => setIsModalOpen(false)}>रद्द करा</button>
                                    <button type="submit" className={styles.submitBtn}>जतन करा</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

