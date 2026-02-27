"use client";

import React, { useState, useEffect } from "react";
import { authAPI, dataEntryAPI } from "@/lib/api";
import { toast } from "react-hot-toast";
import {
    Heart,
    FileText,
    Building2,
    Stethoscope,
    Flag,
    CheckCircle2,
    Book,
    Tag,
    Activity,
    HandHeart,
    ChevronRight,
    ChevronLeft,
    User as UserIcon,
    MapPin,
    LayoutGrid
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./entry.module.css";

const steps = [
    { id: 1, name: "वैयक्तिक माहिती", icon: UserIcon },
    { id: 2, name: "पत्ता आणि विभाग", icon: MapPin },
    { id: 3, name: "सेवा आणि वर्गवारी", icon: LayoutGrid },
];

// ─── Service category map ────────────────────────────────────────────────────
const SERVICE_CATEGORIES: Record<string, string[]> = {
    "सेवा": [
        "माफक दरात दवाखाना",
        "मोफत क्रीडा ग्रंथालय",
        "शालेय ग्रंथालय",
        "CPR दवाखाना",
        "CPR – 50% सवलत योजना",
        "मोफत भोजन वाटप",
        "अहिल्यादेवी मोफत शिवणकला वर्ग",
        "वस्ती विकास सेवा",
    ],
    "शासकीय योजना": [
        "आधार कार्ड",
        "रेशन कार्ड",
        "मुख्यमंत्री सहाय्यता मिशन",
        "आभा (ABHA) कार्ड",
    ],
    "प्रशासकीय": [
        "शिफारस पत्र",
        "नियुक्ती पत्र",
        "अन्य पत्रव्यवहार",
    ],
    "कॅम्प मोड": [
        "जनता दरबार",
        "आरोग्य शिबिर",
    ],
    "राजकीय": [
        "बैठका / मीटिंग",
        "मन की बात कार्यक्रम",
        "शिविर",
        "संघटनात्मक कार्यक्रम",
        "मंत्री / आमदार दौरा",
    ],
};

export default function EntryPage() {
    const [mounted, setMounted] = useState(false);
    const [activeStep, setActiveStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: "",
        mobile: "",
        epic_number: "",
        aadhar_number: "",
        department_type: "ग्रामीण",
        district: "पुणे (कोथरुड)",
        taluka: "",
        village: "",
    });

    const [selectedServices, setSelectedServices] = useState<{ main: string; sub: string }[]>([]);
    const [currentMain, setCurrentMain] = useState("सेवा");
    const [currentSub, setCurrentSub] = useState(SERVICE_CATEGORIES["सेवा"][0]);
    const [customSub, setCustomSub] = useState("");
    const [isCheckingEpic, setIsCheckingEpic] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return <div className={styles.container} />;

    const resetForm = () => {
        console.log("Resetting form...");

        // Reset form data to initial values
        setFormData({
            name: "",
            mobile: "",
            epic_number: "",
            aadhar_number: "",
            department_type: "ग्रामीण",
            district: "पुणे (कोथरुड)",
            taluka: "",
            village: "",
        });

        // Clear selected services
        setSelectedServices([]);

        // Reset other form states
        setCustomSub("");
        setCurrentMain("सेवा");
        setCurrentSub(SERVICE_CATEGORIES["सेवा"][0]);

        // Reset to first step
        setActiveStep(1);

        // Clear any loading states
        setIsCheckingEpic(false);
        setIsSubmitting(false);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleEpicCheck = async () => {
        if (!formData.epic_number) {
            toast.error("कृपया EPIC नंबर प्रविष्ट करा.");
            return;
        }

        setIsCheckingEpic(true);

        try {
            const response = await dataEntryAPI.checkEpic(formData.epic_number);

            if (response.success && response.data) {
                const data = response.data;
                setFormData({
                    name: data.name || "",
                    mobile: data.mobile || "",
                    epic_number: data.epic_number || "",
                    aadhar_number: data.aadhar_number || "",
                    department_type: data.department_type || "ग्रामीण",
                    district: data.district || "पुणे (कोथरुड)",
                    taluka: data.taluka || "",
                    village: data.village || "",
                });

                if (data.services) {
                    try {
                        const services = typeof data.services === 'string' ? JSON.parse(data.services) : data.services;
                        setSelectedServices(services);
                    } catch (e) {
                        console.error("Error parsing services:", e);
                    }
                }
                toast.success("माहिती यशस्वीरित्या प्राप्त झाली!");
            } else {
                toast("हा EPIC नंबर नवीन आहे.");
            }
        } catch (error: any) {
            if (error.response?.status === 404) {
                toast("हा EPIC नंबर नवीन आहे.");
            } else {
                toast.error("EPIC तपासताना त्रुटी आली.");
            }
        } finally {
            setIsCheckingEpic(false);
        }
    };

    const addService = () => {
        const subToUse = customSub || currentSub;
        if (!subToUse.trim()) {
            toast.error("कृपया उप-श्रेणी निवडा किंवा प्रविष्ट करा.");
            return;
        }

        const alreadyExists = selectedServices.some(s => s.main === currentMain && s.sub === subToUse);
        if (alreadyExists) {
            toast.error("ही सेवा आधीच निवडली आहे.");
            return;
        }

        setSelectedServices(prev => [...prev, { main: currentMain, sub: subToUse }]);
        setCustomSub(""); // Clear custom input after adding
        toast.success("सेवा जोडली गेली!");
    };

    const removeService = (index: number) => {
        setSelectedServices(prev => prev.filter((_, i) => i !== index));
    };

    const validateForm = () => {
        // Basic validation
        if (!formData.name.trim()) {
            toast.error("कृपया नाव प्रविष्ट करा.");
            setActiveStep(1);
            return false;
        }
        if (!formData.mobile.trim() || formData.mobile.length !== 10) {
            toast.error("कृपया वैध 10 अंकी मोबाईल नंबर प्रविष्ट करा.");
            setActiveStep(1);
            return false;
        }
        if (!formData.epic_number.trim()) {
            toast.error("कृपया EPIC नंबर प्रविष्ट करा.");
            setActiveStep(1);
            return false;
        }
        if (!formData.taluka.trim()) {
            toast.error("कृपया तालुका प्रविष्ट करा.");
            setActiveStep(2);
            return false;
        }
        if (!formData.village.trim()) {
            toast.error("कृपया गावाचे नाव प्रविष्ट करा.");
            setActiveStep(2);
            return false;
        }
        if (selectedServices.length === 0) {
            toast.error("कृपया किमान एक सेवा निवडा.");
            return false;
        }
        return true;
    };

    const handleSave = async () => {
        // Validate form before submission
        if (!validateForm()) {
            return;
        }

        console.log("Save initiated...", { formData, selectedServices });
        setIsSubmitting(true);

        try {
            const dataToSave = {
                ...formData,
                services: selectedServices
            };

            // Since your API returns response.data, the response here is already the data
            const response = await dataEntryAPI.saveEntry(dataToSave);
            console.log("Response received:", response);

            // Check if response indicates success
            // The response might have a success field or just be successful if no error was thrown
            if (response) {
                // Show success toast in English
                toast.success("Entry saved successfully!");

                // Reset the entire form
                resetForm();

                // Log success
                console.log("Form reset successfully after save");
            }
        } catch (error: any) {
            console.error("Save error:", error);

            // Check if it's actually a 201 success status
            // With axios, a 201 would not throw an error, but just in case
            if (error.response?.status === 201) {
                toast.success("Entry saved successfully!");
                resetForm();
            } else {
                // Display error message
                const errorMessage = error.response?.data?.message || error.message || "Error saving data.";
                toast.error(errorMessage);
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const nextStep = () => {
        // Add validation for each step
        if (activeStep === 1) {
            if (!formData.name.trim()) {
                toast.error("कृपया नाव प्रविष्ट करा.");
                return;
            }
            if (!formData.mobile.trim() || formData.mobile.length !== 10) {
                toast.error("कृपया वैध मोबाईल नंबर प्रविष्ट करा.");
                return;
            }
            if (!formData.epic_number.trim()) {
                toast.error("कृपया EPIC नंबर प्रविष्ट करा.");
                return;
            }
        }

        if (activeStep === 2) {
            if (!formData.taluka.trim()) {
                toast.error("कृपया तालुका प्रविष्ट करा.");
                return;
            }
            if (!formData.village.trim()) {
                toast.error("कृपया गावाचे नाव प्रविष्ट करा.");
                return;
            }
        }

        if (activeStep < 3) {
            setActiveStep(activeStep + 1);
        }
    };

    const prevStep = () => {
        if (activeStep > 1) {
            setActiveStep(activeStep - 1);
        }
    };

    // Handle only numeric input for mobile and aadhar
    const handleNumericInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const numericValue = value.replace(/[^0-9]/g, '');
        setFormData(prev => ({ ...prev, [name]: numericValue }));
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h1 className="fade-in">डेटा एन्ट्री</h1>
                <div className={styles.stepper}>
                    {steps.map((step) => (
                        <div
                            key={step.id}
                            className={`${styles.stepItem} ${activeStep === step.id ? styles.stepActive : ""} ${activeStep > step.id ? styles.stepCompleted : ""}`}
                            onClick={() => {
                                // Allow clicking on completed steps
                                if (step.id < activeStep) {
                                    setActiveStep(step.id);
                                }
                            }}
                            style={{ cursor: step.id < activeStep ? 'pointer' : 'default' }}
                        >
                            <div className={styles.stepCircle}>
                                {activeStep > step.id ? <CheckCircle2 size={16} /> : <step.icon size={16} />}
                            </div>
                            <span>{step.name}</span>
                            {step.id < 3 && <div className={styles.stepLine} />}
                        </div>
                    ))}
                </div>
            </header>

            <div className={styles.formCard}>
                <div className={styles.cardBody}>
                    <AnimatePresence mode="wait">
                        {activeStep === 1 && (
                            <motion.div
                                key="step1"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className={styles.stepContent}
                            >
                                <div className={styles.sectionTitle}>
                                    <div className={styles.sectionNumber}>1</div>
                                    <span>वैयक्तिक माहिती</span>
                                </div>
                                <div className={styles.grid}>
                                    <div className={styles.inputGroup}>
                                        <label className={styles.label}>
                                            EPIC नंबर (मतदार ओळखपत्र) <span style={{ color: 'red' }}>*</span>
                                        </label>
                                        <div className={styles.inputWithBtn}>
                                            <input
                                                type="text"
                                                name="epic_number"
                                                value={formData.epic_number}
                                                onChange={handleInputChange}
                                                className={styles.input}
                                                placeholder="मतदार ओळखपत्र क्रमांक"
                                                required
                                            />
                                            <button
                                                className={styles.checkBtn}
                                                onClick={handleEpicCheck}
                                                disabled={isCheckingEpic || !formData.epic_number}
                                                type="button"
                                            >
                                                {isCheckingEpic ? "तपासत आहे..." : "चेक करा"}
                                            </button>
                                        </div>
                                    </div>

                                    <div className={styles.inputGroup}>
                                        <label className={styles.label}>
                                            नाव <span style={{ color: 'red' }}>*</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            className={styles.input}
                                            placeholder="पूर्ण नाव प्रविष्ट करा"
                                            required
                                        />
                                    </div>
                                    <div className={styles.inputGroup}>
                                        <label className={styles.label}>
                                            मोबाईल नंबर <span style={{ color: 'red' }}>*</span>
                                        </label>
                                        <input
                                            type="tel"
                                            name="mobile"
                                            value={formData.mobile}
                                            onChange={handleNumericInput}
                                            className={styles.input}
                                            placeholder="10 अंकी मोबाईल नंबर"
                                            maxLength={10}
                                            required
                                        />
                                    </div>
                                    <div className={styles.inputGroup}>
                                        <label className={styles.label}>आधार नंबर</label>
                                        <input
                                            type="text"
                                            name="aadhar_number"
                                            value={formData.aadhar_number}
                                            onChange={handleNumericInput}
                                            className={styles.input}
                                            placeholder="12 अंकी आधार क्रमांक (वैकल्पिक)"
                                            maxLength={12}
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {activeStep === 2 && (
                            <motion.div
                                key="step2"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className={styles.stepContent}
                            >
                                <div className={styles.sectionTitle}>
                                    <div className={styles.sectionNumber}>2</div>
                                    <span>पत्ता आणि विभाग</span>
                                </div>

                                <div className={styles.inputGroup} style={{ marginBottom: "20px" }}>
                                    <label className={styles.label}>विभागाचा प्रकार</label>
                                    <div className={styles.toggleContainer}>
                                        <button
                                            className={`${styles.toggleBtn} ${formData.department_type === "शहरी" ? styles.toggleBtnActive : ""}`}
                                            onClick={() => setFormData(p => ({ ...p, department_type: "शहरी" }))}
                                            type="button"
                                        >
                                            शहरी
                                        </button>
                                        <button
                                            className={`${styles.toggleBtn} ${formData.department_type === "ग्रामीण" ? styles.toggleBtnActive : ""}`}
                                            onClick={() => setFormData(p => ({ ...p, department_type: "ग्रामीण" }))}
                                            type="button"
                                        >
                                            ग्रामीण
                                        </button>
                                    </div>
                                </div>

                                <div className={styles.grid}>
                                    <div className={styles.inputGroup}>
                                        <label className={styles.label}>जिल्हा</label>
                                        <select
                                            name="district"
                                            value={formData.district}
                                            onChange={handleInputChange}
                                            className={styles.input}
                                        >
                                            <option value="पुणे (कोथरुड)">पुणे (कोथरुड)</option>
                                            <option value="सांगली">सांगली</option>
                                            <option value="कोल्हापूर">कोल्हापूर</option>
                                            <option value="सातारा">सातारा</option>
                                            <option value="सोलापूर">सोलापूर</option>
                                        </select>
                                    </div>
                                    <div className={styles.inputGroup}>
                                        <label className={styles.label}>
                                            तालुका <span style={{ color: 'red' }}>*</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="taluka"
                                            value={formData.taluka}
                                            onChange={handleInputChange}
                                            className={styles.input}
                                            placeholder="तालुक्याचे नाव"
                                            required
                                        />
                                    </div>
                                    <div className={styles.inputGroup}>
                                        <label className={styles.label}>
                                            गावाचे नाव <span style={{ color: 'red' }}>*</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="village"
                                            value={formData.village}
                                            onChange={handleInputChange}
                                            className={styles.input}
                                            placeholder="गावाचे नाव"
                                            required
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {activeStep === 3 && (
                            <motion.div
                                key="step3"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className={styles.stepContent}
                            >
                                <div className={styles.sectionTitle}>
                                    <div className={styles.sectionNumber}>3</div>
                                    <span>सेवा आणि वर्गवारी</span>
                                </div>

                                <div className={styles.categoryLayout}>
                                    <div>
                                        <span className={styles.subTitle}>मुख्य श्रेणी</span>
                                        <div className={styles.buttonList}>
                                            {[
                                                { name: "सेवा", icon: HandHeart },
                                                { name: "शासकीय योजना", icon: FileText },
                                                { name: "प्रशासकीय", icon: Building2 },
                                                { name: "कॅम्प मोड", icon: Stethoscope },
                                                { name: "राजकीय", icon: Flag },
                                            ].map((cat) => (
                                                <button
                                                    key={cat.name}
                                                    onClick={() => {
                                                        setCurrentMain(cat.name);
                                                        setCurrentSub(SERVICE_CATEGORIES[cat.name]?.[0] ?? "");
                                                        setCustomSub("");
                                                    }}
                                                    className={`${styles.choiceBtn} ${currentMain === cat.name ? styles.choiceBtnActivePrimary : ""}`}
                                                    type="button"
                                                >
                                                    <div className={styles.iconWrapper}><cat.icon size={16} /></div>
                                                    <span style={{ fontSize: "0.85rem" }}>{cat.name}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <span className={styles.subTitle}>उप-श्रेणी निवडा</span>
                                        <div className={styles.buttonList}>
                                            {(SERVICE_CATEGORIES[currentMain] ?? []).map((subName) => (
                                                <button
                                                    key={subName}
                                                    onClick={() => {
                                                        setCurrentSub(subName);
                                                        setCustomSub("");
                                                    }}
                                                    className={`${styles.choiceBtn} ${currentSub === subName && !customSub ? styles.choiceBtnActiveSecondary : ""}`}
                                                    type="button"
                                                >
                                                    <span style={{ fontSize: "0.85rem" }}>{subName}</span>
                                                </button>
                                            ))}
                                            <div className={styles.addMoreSection}>
                                                <input
                                                    type="text"
                                                    placeholder="इतर श्रेणी प्रविष्ट करा"
                                                    className={styles.smallInput}
                                                    value={customSub}
                                                    onChange={(e) => {
                                                        setCustomSub(e.target.value);
                                                        if (e.target.value) setCurrentSub(""); // Clear preset when typing custom
                                                    }}
                                                    onKeyPress={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            addService();
                                                        }
                                                    }}
                                                />
                                                <button
                                                    className={styles.addBtn}
                                                    onClick={addService}
                                                    type="button"
                                                >
                                                    <LayoutGrid size={14} /> जोडा
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {selectedServices.length > 0 && (
                                    <div className={styles.selectedServices}>
                                        <span className={styles.subTitle}>निवडलेल्या सेवा: ({selectedServices.length})</span>
                                        <div className={styles.chipList}>
                                            {selectedServices.map((service, index) => (
                                                <motion.div
                                                    key={`${service.main}-${service.sub}-${index}`}
                                                    initial={{ opacity: 0, scale: 0.8 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0.8 }}
                                                    className={styles.chip}
                                                >
                                                    <span className={styles.chipText}>
                                                        <strong>{service.main}:</strong> {service.sub}
                                                    </span>
                                                    <button
                                                        className={styles.chipDelete}
                                                        onClick={() => removeService(index)}
                                                        type="button"
                                                        aria-label="Remove service"
                                                    >
                                                        ×
                                                    </button>
                                                </motion.div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {selectedServices.length === 0 && (
                                    <div style={{
                                        marginTop: '20px',
                                        padding: '12px',
                                        backgroundColor: '#fff3cd',
                                        borderRadius: '8px',
                                        border: '1px solid #ffeaa7',
                                        color: '#856404',
                                        fontSize: '14px',
                                        textAlign: 'center',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px'
                                    }}>
                                        <Flag size={16} />
                                        कृपया किमान एक सेवा निवडा
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <div className={styles.cardFooter}>
                    <button
                        className={styles.navBtn}
                        onClick={prevStep}
                        disabled={activeStep === 1}
                        type="button"
                        style={{
                            opacity: activeStep === 1 ? 0.5 : 1,
                            cursor: activeStep === 1 ? 'not-allowed' : 'pointer'
                        }}
                    >
                        <ChevronLeft size={18} /> मागे
                    </button>

                    <div style={{ display: "flex", gap: "16px" }}>
                        {activeStep < 3 ? (
                            <button
                                className="premium-btn"
                                onClick={nextStep}
                                type="button"
                            >
                                पुढील <ChevronRight size={18} />
                            </button>
                        ) : (
                            <button
                                className="premium-btn"
                                onClick={handleSave}
                                disabled={isSubmitting || selectedServices.length === 0}
                                type="button"
                                style={{
                                    opacity: isSubmitting || selectedServices.length === 0 ? 0.7 : 1,
                                    cursor: isSubmitting || selectedServices.length === 0 ? 'not-allowed' : 'pointer'
                                }}
                            >
                                {isSubmitting ? (
                                    <>
                                        <span
                                            className="spinner"
                                            style={{
                                                display: 'inline-block',
                                                width: '16px',
                                                height: '16px',
                                                border: '2px solid #ffffff',
                                                borderTopColor: 'transparent',
                                                borderRadius: '50%',
                                                animation: 'spin 0.6s linear infinite'
                                            }}
                                        />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 size={18} /> डेटा सेव्ह करा
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}