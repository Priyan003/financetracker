import { GlobalPulseBackground } from "@/components/ui/global-pulse-background"

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <GlobalPulseBackground />
      {children}
    </>
  )
}
