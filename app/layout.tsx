"use client";

import "./globals.css";
import { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  useEffect(() => {
    AOS.init({
      duration: 900,
      once: true,
    });
  }, []);

  return (
    <html lang="en">
      <head>
        <title>StemPass | Smart Check-In. Seamless Seating.</title>
        <meta
          name="description"
          content="StemPass helps event organizers manage events, attendees, QR check-in, smart tag-shell registration, and seat assignment from one operations console."
        />
      </head>
      <body className="font-dm-sans antialiased">{children}</body>
    </html>
  );
}
