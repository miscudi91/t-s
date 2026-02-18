import "./globals.css";
import { Open_Sans } from "next/font/google";

import Shell from "../components/Shell";
import { AppProviders } from "../components/AppProviders";

const openSans = Open_Sans({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
});

export const metadata = {
  title: "КиберНексус",
  description: "Премиальный агрегатор компьютерного оборудования",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={openSans.className}>
      <body className="bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
        <AppProviders>
          <Shell>{children}</Shell>
        </AppProviders>
      </body>
    </html>
  );
}
