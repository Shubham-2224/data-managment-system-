"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Plus, Clock, User, Trash2, CheckCircle2, Calendar, X, Search, ChevronLeft, ChevronRight, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { tasksAPI, usersAPI } from "@/lib/api";
import { toast } from "react-hot-toast";
import styles from "./tasks.module.css";

const priorityColors: Record<string, string> = {
    HIGH: "var(--color-rose)",
    MEDIUM: "var(--color-amber)",
    LOW: "var(--color-emerald)"
};

const priorityLabels: Record<string, string> = {
    HIGH: "उच्च (High)",
    MEDIUM: "मध्यम (Medium)",
    LOW: "कमी (Low)"
};

const statusLabels: Record<string, string> = {
    Pending: "प्रलंबित",
    InProgress: "सुरू आहे",
    Completed: "पूर्ण झाले"
};

export default function TasksPage() {
    const [tasks, setTasks] = useState<any[]>([]);
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [filters, setFilters] = useState({
        status: "",
        priority: "",
        search: "",
        page: 1,
        limit: 10
    });
    const [pagination, setPagination] = useState({
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0
    });

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        assigned_to: "",
        priority: "MEDIUM",
        status: "Pending",
        due_date: "",
        hours: ""
    });

    const fetchTasks = useCallback(async () => {
        setLoading(true);
        try {
            const response = await tasksAPI.getTasks(filters);
            if (response.success) {
                setTasks(response.data);
                setPagination(response.pagination);
            }
        } catch (error) {
            console.error("Fetch tasks error:", error);
            toast.error("टास्क लोड करताना त्रुटी आली.");
        } finally {
            setLoading(false);
        }
    }, [filters]);

    const fetchUsers = async () => {
        try {
            const response = await usersAPI.getUsers();
            if (response.success) {
                setUsers(response.data);
            }
        } catch (error) {
            console.error("Fetch users error:", error);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title) {
            toast.error("कृपया टास्कचे नाव प्रविष्ट करा.");
            return;
        }

        try {
            const response = await tasksAPI.createTask(formData);
            if (response.success) {
                toast.success("टास्क यशस्वीरित्या सेव्ह झाला!");
                setShowForm(false);
                setFormData({
                    title: "",
                    description: "",
                    assigned_to: "",
                    priority: "MEDIUM",
                    status: "Pending",
                    due_date: "",
                    hours: ""
                });
                fetchTasks();
            }
        } catch (error) {
            toast.error("टास्क सेव्ह करताना त्रुटी आली.");
        }
    };

    const handleStatusChange = async (id: number, newStatus: string) => {
        try {
            const task = tasks.find(t => t.id === id);
            const response = await tasksAPI.updateTask(id, { ...task, status: newStatus });
            if (response.success) {
                toast.success("स्टेटस अपडेट झाला!");
                fetchTasks();
            }
        } catch (error) {
            toast.error("स्टेटस अपडेट करताना त्रुटी आली.");
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("तुम्हाला खात्री आहे की तुम्हाला हा टास्क डिलीट करायचा आहे?")) return;
        try {
            const response = await tasksAPI.deleteTask(id);
            if (response.success) {
                toast.success("टास्क डिलीट झाला!");
                fetchTasks();
            }
        } catch (error) {
            toast.error("टास्क डिलीट करताना त्रुटी आली.");
        }
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return "-";
        return new Date(dateString).toLocaleDateString('mr-IN');
    };

    return (
        <div className="fade-in">
            <header className={styles.header}>
                <div className={styles.title}>
                    <h1>टास्क मॅनेजमेंट</h1>
                    <p>दैनिक कार्य आणि नियोजनाचा आढावा</p>
                </div>
                <div style={{ display: "flex", gap: "12px" }}>
                    <button
                        className="premium-btn"
                        onClick={() => setShowForm(!showForm)}
                    >
                        {showForm ? <X size={18} /> : <Plus size={18} />}
                        <span>{showForm ? "बंद करा" : "नवीन टास्क"}</span>
                    </button>
                </div>
            </header>

            {/* Filters Section */}
            <div className={styles.filterSection} style={{ marginBottom: "24px", display: "flex", gap: "16px", flexWrap: "wrap", alignItems: "center" }}>
                <div className={styles.inputGroup} style={{ flex: 1, minWidth: "200px" }}>
                    <div style={{ position: "relative" }}>
                        <Search size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-dim)" }} />
                        <input
                            type="text"
                            className={styles.input}
                            placeholder="सर्च करा..."
                            style={{ paddingLeft: "40px", width: "100%" }}
                            value={filters.search}
                            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value, page: 1 }))}
                        />
                    </div>
                </div>
                <select
                    className={styles.input}
                    style={{ width: "auto" }}
                    value={filters.status}
                    onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value, page: 1 }))}
                >
                    <option value="">सर्व स्टेटस</option>
                    <option value="Pending">प्रलंबित</option>
                    <option value="InProgress">सुरू आहे</option>
                    <option value="Completed">पूर्ण झाले</option>
                </select>
                <select
                    className={styles.input}
                    style={{ width: "auto" }}
                    value={filters.priority}
                    onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value, page: 1 }))}
                >
                    <option value="">सर्व प्राधान्य</option>
                    <option value="HIGH">उच्च (High)</option>
                    <option value="MEDIUM">मध्यम (Medium)</option>
                    <option value="LOW">कमी (Low)</option>
                </select>
            </div>

            <AnimatePresence>
                {showForm && (
                    <motion.div
                        initial={{ opacity: 0, height: 0, overflow: "hidden" }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className={styles.taskForm}
                    >
                        <form onSubmit={handleSave} className={styles.formGrid}>
                            <div className={styles.inputGroup}>
                                <label className={styles.label}>टास्कचे नाव</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    className={styles.input}
                                    placeholder="उदा. आरोग्य शिबिर नियोजन"
                                />
                            </div>
                            <div className={styles.inputGroup}>
                                <label className={styles.label}>अधिकारी</label>
                                <select
                                    name="assigned_to"
                                    value={formData.assigned_to}
                                    onChange={handleInputChange}
                                    className={styles.input}
                                >
                                    <option value="">--- निवडा ---</option>
                                    {users.map(user => (
                                        <option key={user.id} value={user.id}>{user.username}</option>
                                    ))}
                                </select>
                            </div>
                            <div className={styles.inputGroup}>
                                <label className={styles.label}>प्राधान्य</label>
                                <select
                                    name="priority"
                                    value={formData.priority}
                                    onChange={handleInputChange}
                                    className={styles.input}
                                >
                                    <option value="MEDIUM">मध्यम (Medium)</option>
                                    <option value="HIGH">उच्च (High)</option>
                                    <option value="LOW">कमी (Low)</option>
                                </select>
                            </div>
                            <div className={styles.inputGroup}>
                                <label className={styles.label}>वेळ (Hrs)</label>
                                <input
                                    type="number"
                                    name="hours"
                                    value={formData.hours}
                                    onChange={handleInputChange}
                                    className={styles.input}
                                    placeholder="१"
                                />
                            </div>
                            <div className={styles.inputGroup}>
                                <label className={styles.label}>तारीख</label>
                                <input
                                    type="date"
                                    name="due_date"
                                    value={formData.due_date}
                                    onChange={handleInputChange}
                                    className={styles.input}
                                />
                            </div>
                            <button type="submit" className="premium-btn" style={{ padding: "12px", height: "46px", marginTop: "auto" }}>सेव्ह</button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className={styles.taskList}>
                {loading ? (
                    <div style={{ textAlign: "center", padding: "40px", color: "var(--text-secondary)" }}>लोड होत आहे...</div>
                ) : tasks.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "60px", background: "#f8fafc", borderRadius: "16px", border: "2px dashed var(--border-light)" }}>
                        <AlertCircle size={48} style={{ margin: "0 auto 16px", color: "var(--text-dim)" }} />
                        <h3 style={{ color: "var(--text-secondary)" }}>कोणतेही टास्क सापडले नाहीत.</h3>
                    </div>
                ) : (
                    tasks.map((task, i) => (
                        <motion.div
                            key={task.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className={styles.taskItem}
                            style={{ borderLeft: `4px solid ${priorityColors[task.priority]}` }}
                        >
                            <div className={styles.taskInfo}>
                                <div className={styles.taskIcon} style={{ color: priorityColors[task.priority], backgroundColor: `${priorityColors[task.priority]}15` }}>
                                    {task.status === "Completed" ? <CheckCircle2 size={24} /> : <Clock size={24} />}
                                </div>
                                <div className={styles.taskDetails}>
                                    <h3>{task.title}</h3>
                                    <div className={styles.taskMeta}>
                                        <div className={styles.metaItem}><Calendar size={14} /> {formatDate(task.due_date)}</div>
                                        <div className={styles.metaItem}><Clock size={14} /> {task.hours || 0} तास</div>
                                        <div className={styles.metaItem}><User size={14} /> {task.assignee_name || "Unassigned"}</div>
                                        <span className={styles.priorityBadge} style={{ backgroundColor: `${priorityColors[task.priority]}15`, color: priorityColors[task.priority] }}>
                                            {priorityLabels[task.priority]}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className={styles.statusSection}>
                                <select
                                    className={styles.statusSelect}
                                    value={task.status}
                                    onChange={(e) => handleStatusChange(task.id, e.target.value)}
                                >
                                    <option value="Pending">प्रलंबित</option>
                                    <option value="InProgress">सुरू आहे</option>
                                    <option value="Completed">पूर्ण झाले</option>
                                </select>
                                <button className={styles.deleteBtn} onClick={() => handleDelete(task.id)}>
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        </motion.div>
                    ))
                )}
            </div>

            {/* Pagination */}
            {!loading && pagination.totalPages > 1 && (
                <div style={{ marginTop: "32px", display: "flex", justifyContent: "center", alignItems: "center", gap: "20px" }}>
                    <button
                        className={styles.navBtn}
                        disabled={filters.page === 1}
                        onClick={() => setFilters(p => ({ ...p, page: p.page - 1 }))}
                        style={{ display: "flex", alignItems: "center", gap: "8px", background: "white", border: "1px solid var(--border-light)", padding: "8px 16px", borderRadius: "8px", cursor: filters.page === 1 ? "not-allowed" : "pointer" }}
                    >
                        <ChevronLeft size={18} /> मागे
                    </button>
                    <span style={{ fontWeight: 700, color: "var(--text-secondary)" }}>
                        पान {filters.page} / {pagination.totalPages}
                    </span>
                    <button
                        className={styles.navBtn}
                        disabled={filters.page === pagination.totalPages}
                        onClick={() => setFilters(p => ({ ...p, page: p.page + 1 }))}
                        style={{ display: "flex", alignItems: "center", gap: "8px", background: "white", border: "1px solid var(--border-light)", padding: "8px 16px", borderRadius: "8px", cursor: filters.page === pagination.totalPages ? "not-allowed" : "pointer" }}
                    >
                        पुढील <ChevronRight size={18} />
                    </button>
                </div>
            )}
        </div>
    );
}
