"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { FloatingActions } from "@/components/common/FloatingActions";
import { JoinModalProvider } from "@/components/common/JoinModalProvider";
import { PageTransitionLoader } from "@/components/common/PageTransitionLoader";
import { SmoothScrollProvider } from "@/components/common/SmoothScrollProvider";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import type { WebsiteSettingsRecord } from "@/types/cms";

export function PublicSiteChrome({
  children,
  settings,
}: {
  children: ReactNode;
  settings?: WebsiteSettingsRecord | null;
}) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <SmoothScrollProvider>
      <JoinModalProvider>
        <Header />
        <div className="relative flex-1">
          {children}
          <PageTransitionLoader />
        </div>
        <Footer settings={settings} />
        <FloatingActions />
      </JoinModalProvider>
    </SmoothScrollProvider>
  );
}
