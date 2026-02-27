"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileEdit,
  CheckSquare,
  BarChart3,
  Users,
  LogOut,
  ChevronRight,
  X
} from "lucide-react";
import styles from "./Sidebar.module.css";
import { authAPI } from "@/lib/api";

const navItems = [
  { name: "डॅशबोर्ड", icon: LayoutDashboard, href: "/dashboard" },
  { name: "डेटा एन्ट्री", icon: FileEdit, href: "/dashboard/entry" },
  { name: "टास्क मॅनेजमेंट", icon: CheckSquare, href: "/dashboard/tasks" },
  { name: "रिपोर्ट्स", icon: BarChart3, href: "/dashboard/reports" },
  { name: "युजर मॅनेजमेंट", icon: Users, href: "/dashboard/users" },
];

export default function Sidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const [user, setUser] = useState<{ username: string; role: string } | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await authAPI.checkAuth();
        if (data.success && data.user) {
          setUser(data.user);
        }
      } catch (error) {
        console.error("Failed to fetch user in sidebar", error);
      }
    };
    fetchUser();
  }, []);

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logoContainer}>
        <div className={styles.logoTitleGroup}>
          <div className={styles.logoTitle}>DADA OFFICE</div>
          <div className={styles.logoSubtitle}>ADMIN PORTAL</div>
        </div>
        {onClose && (
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={20} />
          </button>
        )}
      </div>

      <nav className={styles.nav}>
        {navItems
          .filter((item) => item.href !== "/dashboard/users" || user?.role === "superadmin")
          .map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navItem} ${isActive ? styles.activeNavItem : ""}`}
                onClick={onClose}
              >
                <item.icon className={styles.navIcon} size={20} />
                <span>{item.name}</span>
                {isActive && <ChevronRight size={14} className={styles.activeArrow} />}
              </Link>
            );
          })}
      </nav>

      <div className={styles.footer}>
        <div className={styles.userSection}>
          <div className={styles.avatar}>{user?.username?.charAt(0).toUpperCase() || "A"}</div>
          <div className={styles.userInfo}>
            <span className={styles.userName}>{user?.username || "लोड होत आहे..."}</span>
            <span className={styles.userRole}>{user?.role || "..."}</span>
          </div>
        </div>
        <Link href="/login" className={styles.logoutBtn}>
          <LogOut size={16} />
          <span>लॉगआउट</span>
        </Link>
      </div>
    </aside>
  );
}
