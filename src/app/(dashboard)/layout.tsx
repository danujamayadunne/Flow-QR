'use client'

import { AppSidebar } from "@/components/sidebar"
import { SiteHeader } from "@/components/sidebar/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { usePathname } from "next/navigation"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    
    const getPageTitle = () => {
        switch (pathname) {
            case "/past-qr":
                return "Past QR Codes"
            case "/qr":
                return "Create QR Code"
            default:
                return "Dashboard"
        }
    }

    return (
        <SidebarProvider>
            <AppSidebar variant="inset" />
            <SidebarInset>
                <SiteHeader title={getPageTitle()} />
                <div className="flex flex-1 flex-col">
                    <div className="@container/main flex flex-1 flex-col gap-2">
                        {children}
                    </div>
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
