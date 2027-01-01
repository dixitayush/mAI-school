import "./globals.css";
import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "mAI-school — School management for modern institutes",
  description:
    "Attendance, fees, exams, and campus communication in one platform. Self-serve at ₹30/student/month or sales-led setup—each institute on its own subdomain with isolated data.",
};

/** Proper scaling and notch / home-indicator safe spacing on phones and tablets. */
export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#07100b",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.className} min-h-dvh antialiased`}
      >
        {children}
        <Toaster
          position="top-center"
          containerStyle={{
            top: "max(0.75rem, env(safe-area-inset-top))",
          }}
          toastOptions={{
            className: "max-w-[min(100vw-1.5rem,24rem)] text-sm",
            style: {
              marginBottom: "env(safe-area-inset-bottom)",
              background: "var(--bg-tertiary)",
              color: "var(--text-primary)",
              border: "1px solid var(--border-medium)",
            },
          }}
        />
      </body>
    </html>
  );
}
