"use client";

import * as React from "react";
import { BookingDialog } from "./booking-dialog";

type BookingContextValue = {
  openBooking: () => void;
};

const BookingContext = React.createContext<BookingContextValue | null>(null);

export function useBooking() {
  const ctx = React.useContext(BookingContext);
  if (!ctx) throw new Error("useBooking must be used inside BookingProvider");
  return ctx;
}

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const value = React.useMemo(() => ({ openBooking: () => setOpen(true) }), []);

  return (
    <BookingContext.Provider value={value}>
      {children}
      <BookingDialog open={open} onOpenChange={setOpen} />
    </BookingContext.Provider>
  );
}
