import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Rocket, Zap, Settings, LifeBuoy, FileText } from 'lucide-react';
import { Release, statusIcons } from '@/lib/releaseService';
import { Separator } from '@/components/ui/separator';
interface ReleaseSidebarProps {
  releases: Release[];
  isLoading: boolean;
}
// Memoize the component to prevent unnecessary re-renders that could cause hook issues.
export const ReleaseSidebar = React.memo(function ReleaseSidebar({ releases, isLoading }: ReleaseSidebarProps) {
  // useLocation must be called inside a component that is a descendant of <Router>
  // The error suggests it was being called in a context where the router was not available.
  // By ensuring AppLayout, which uses this component, is always inside the RouterProvider,
  // this hook call will be safe.
  const location = useLocation();
  const currentReleaseId = location.pathname.split('/')[2];
  // Mock user role for RBAC demo
  const userRole = localStorage.getItem('userRole') || 'developer';
  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-1">
          <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-[#F38020] to-[#667EEA] flex items-center justify-center">
            <Rocket className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-semibold">RMCopilot</span>
        </div>
      </SidebarHeader>
      <SidebarContent className="flex flex-col">
        <div className="p-2">
          <Button className="w-full bg-[#F38020] hover:bg-[#D76718]">
            <Zap className="mr-2 h-4 w-4" /> New Release
          </Button>
        </div>
        <SidebarGroup>
          <SidebarGroupLabel>Releases</SidebarGroupLabel>
          <SidebarMenu className="flex-1">
            {isLoading ?
              Array.from({ length: 4 }).map((_, i) =>
                <SidebarMenuItem key={i} className="h-10 bg-muted/50 animate-pulse rounded-md" />
              ) :
              releases.map((release) => {
                const Icon = statusIcons[release.status] || Rocket;
                return (
                  <SidebarMenuItem key={release.id}>
                    <SidebarMenuButton
                      asChild
                      isActive={currentReleaseId === release.id}
                      className="justify-between"
                    >
                      <Link to={`/release/${release.id}`}>
                        <div className="flex items-center gap-2 truncate">
                          <Icon className="w-4 h-4" />
                          <span className="truncate">{release.name}</span>
                        </div>
                        <Badge
                          variant={release.status === 'Blocked' || release.status === 'Emergency' ? 'destructive' : 'secondary'}
                          className="capitalize"
                        >
                          {release.status}
                        </Badge>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })
            }
          </SidebarMenu>
        </SidebarGroup>
        <div className="mt-auto">
          <Separator className="my-2" />
          <SidebarMenu>
            {(userRole === 'admin' || userRole === 'auditor') && (
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={location.pathname === '/audit'}>
                  <Link to="/audit"><FileText className="w-4 h-4" /> <span>Audit & Reports</span></Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )}
            {userRole === 'admin' && (
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={location.pathname === '/settings'}>
                  <Link to="/settings"><Settings className="w-4 h-4" /> <span>Settings</span></Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )}
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <a href="#"><LifeBuoy className="w-4 h-4" /> <span>Support</span></a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </SidebarContent>
      <SidebarFooter>
        <div className="px-2 text-xs text-muted-foreground">
          Built with ���️ at Cloudflare
        </div>
      </SidebarFooter>
    </Sidebar>
  );
});