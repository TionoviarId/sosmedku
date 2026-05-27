import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import SettingsClient from "@/components/dashboard/SettingsClient"

export default async function SettingsPage() {
  const session = await auth()
  const userId = session!.user!.id as string

  const [socialAccounts, teamMembers] = await Promise.all([
    prisma.socialAccount.findMany({ where: { userId } }),
    prisma.teamMember.findMany({ where: { userId } }),
  ])

  return (
    <SettingsClient
      user={session!.user as any}
      socialAccounts={socialAccounts as any}
      teamMembers={teamMembers as any}
    />
  )
}
