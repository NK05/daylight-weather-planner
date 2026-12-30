import "@fontsource-variable/dm-sans";
import "./globals.css";
import "./upgrade.css";
export const metadata = {
  title: "Daylight | Weather planner",
  description:
    "Compare hourly precipitation and wind across seven days and find a daylight window for outdoor plans.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
