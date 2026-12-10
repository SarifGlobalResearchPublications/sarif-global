"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { FloatingActions } from "@/components/common/FloatingActions";
import { JoinModalProvider } from "@/components/common/JoinModalProvider";
import { PageTransitionLoader } from "@/components/common/PageTransitionLoader";
import { SmoothScrollProvider } from "@/components/common/SmoothScrollProvider";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import type { AnnouncementMenuItem, WebsiteSettingsRecord } from "@/types/cms";

export function PublicSiteChrome({
  children,
  settings,
  announcements = [],
}: {
  children: ReactNode;
  settings?: WebsiteSettingsRecord | null;
  announcements?: AnnouncementMenuItem[];
}) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <SmoothScrollProvider>
      <JoinModalProvider>
        <Header announcements={announcements} />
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
