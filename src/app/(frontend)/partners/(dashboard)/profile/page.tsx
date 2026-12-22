import React from 'react'
import { getDashboardPartner } from '@/partners/dashboardData'
import PartnerProfileForm, { type PartnerProfile } from '@/components/partners/PartnerProfileForm'
import PartnerAvatarUploader from '@/components/partners/PartnerAvatarUploader'
import PartnerPasswordForm from '@/components/partners/PartnerPasswordForm'
import GroupLogoUploader from '@/components/partners/GroupLogoUploader'

export const metadata = { title: 'Profile — Partner dashboard' }
export const dynamic = 'force-dynamic'

export default async function PartnerProfilePage() {
  const { partner } = await getDashboardPartner()
  const isGroup = partner.accountType === 'group'
  const avatarInitial = (partner.firstName || partner.email || '?').charAt(0).toUpperCase()

  const profile: PartnerProfile = {
    firstName: partner.firstName ?? '',
    lastName: partner.lastName ?? '',
    email: partner.email,
    phone: partner.phone ?? '',
    address: partner.address ?? '',
    city: partner.city ?? '',
    country: partner.country ?? '',
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-MonaSans text-2xl font-bold text-gray-800">Profile</h2>
        <p className="mt-1 font-Montserrat text-sm text-gray-500">
          Manage your details, {isGroup ? 'logo' : 'photo'} and password.
        </p>
      </div>

      {/* Photo (individuals) / logo (organizations) */}
      {isGroup ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
          <h3 className="font-MonaSans text-lg font-semibold text-gray-800">Your organization</h3>
          <p className="mb-5 font-Montserrat text-sm text-gray-500">
            {partner.organisationName || 'Your organization'} — add your logo here. Manage your
            coaches from the Coaches tab.
          </p>
          <GroupLogoUploader
            initialUrl={partner.logoUrl ?? ''}
            organisationName={partner.organisationName ?? partner.email}
          />
        </div>
      ) : (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
          <PartnerAvatarUploader
            initialUrl={partner.photoUrl ?? ''}
            fallbackInitial={avatarInitial}
          />
        </div>
      )}

      {/* Editable profile */}
      <PartnerProfileForm initial={profile} />

      {/* Password */}
      <PartnerPasswordForm />
    </div>
  )
}
