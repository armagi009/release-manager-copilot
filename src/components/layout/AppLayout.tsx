import React, { useEffect, useState } from "react";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { ReleaseSidebar } from "@/components/ReleaseSidebar";
import { Release, releaseService } from "@/lib/releaseService";
type AppLayoutProps = {
  children: React.ReactNode;
  container?: boolean;
  className?: string;
  contentClassName?: string;
};
export function AppLayout({ children, container = false, className, contentClassName }: AppLayoutProps): JSX.Element {
  const [releases, setReleases] = useState<Release[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    async function loadReleases() {
      setIsLoading(true);
      const data = await releaseService.listReleases();
      setReleases(data);
      setIsLoading(false);
    }
    loadReleases();
  }, []);
  return (
    <SidebarProvider defaultOpen={true}>
      <ReleaseSidebar releases={releases} isLoading={isLoading} />
      <SidebarInset className={className}>
        <div className="absolute left-2 top-2 z-20 lg:hidden">
          <SidebarTrigger />
        </div>
        {container ? (
          <div className={"max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 lg:py-12" + (contentClassName ? ` ${contentClassName}` : "")}>{children}</div>
        ) : (
          children
        )}
      </SidebarInset>
    </SidebarProvider>
  );
}