import React, { createContext, useState, useContext, ReactNode } from "react";
import type { Course } from "../api/types.courses";
import type { Brochure } from "../api/types.brochures";
import type { Coupon } from "../api/types.coupons";
import type { User } from "../api/types.users";
import type { Payment } from "../api/types.payments";

interface AppContextType {
  courses: Course[] | null;
  setCourses: (courses: Course[]) => void;
  clearCourses: () => void;
  brochures: Brochure[] | null;
  setBrochures: (brochures: Brochure[]) => void;
  clearBrochures: () => void;
  coupons: Coupon[] | null;
  setCoupons: (coupons: Coupon[]) => void;
  clearCoupons: () => void;
  users: User[] | null;
  setUsers: (users: User[]) => void;
  clearUsers: () => void;
  payments: Payment[] | null;
  setPayments: (payments: Payment[]) => void;
  clearPayments: () => void;
  isCoursesLoading: boolean;
  setIsCoursesLoading: (loading: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [brochures, setBrochures] = useState<Brochure[] | null>(null);
  const [coupons, setCoupons] = useState<Coupon[] | null>(null);
  const [users, setUsers] = useState<User[] | null>(null);
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [isCoursesLoading, setIsCoursesLoading] = useState(false);

  const value: AppContextType = {
    courses,
    setCourses,
    clearCourses: () => setCourses(null),
    brochures,
    setBrochures,
    clearBrochures: () => setBrochures(null),
    coupons,
    setCoupons,
    clearCoupons: () => setCoupons(null),
    users,
    setUsers,
    clearUsers: () => setUsers(null),
    payments,
    setPayments,
    clearPayments: () => setPayments(null),
    isCoursesLoading,
    setIsCoursesLoading,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppState must be used within an AppProvider");
  }
  return context;
}
