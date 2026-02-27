"use client";

import React, { useState } from "react";
import Sidebar from "@/components/Sidebar";
import { Menu } from "lucide-react";
import styles from "./layout.module.css";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className={styles.layout}>
            {/* Mobile Header Bar */}
            <div className={styles.mobileHeader}>
                <button
                    className={styles.menuBtn}
                    onClick={() => setIsSidebarOpen(true)}
                >
                    <Menu size={22} />
                </button>
                <div className={styles.headerTitle}>DADA OFFICE</div>
            </div>

            {/* Sidebar Overlay for Mobile */}
            {isSidebarOpen && (
                <div
                    className={styles.overlay}
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar Component */}
            <div className={`${styles.sidebarWrapper} ${isSidebarOpen ? styles.sidebarVisible : ''}`}>
                <Sidebar onClose={() => setIsSidebarOpen(false)} />
            </div>

            {/* Main Content Area */}
            <main className={styles.mainContent}>
                {children}
            </main>
        </div>
    );
}
