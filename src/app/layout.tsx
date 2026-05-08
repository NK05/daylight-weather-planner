import type { Metadata } from "next";
import "weather-icons/css/weather-icons.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Weather App",
  description: "Current weather by city using Open-Meteo."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
