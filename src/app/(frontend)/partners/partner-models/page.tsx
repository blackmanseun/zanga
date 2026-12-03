import React from 'react'
import PartnerModelsHero from '@/components/partner-models/PartnerModelsHero'
import PartnerModelsPathways from '@/components/partner-models/PartnerModelsPathways'
import PartnerModelsBenefits from '@/components/partner-models/PartnerModelsBenefits'
import PartnerModelsProcess from '@/components/partner-models/PartnerModelsProcess'
import PartnerModelsCertification from '@/components/partner-models/PartnerModelsCertification'
import PartnerModelsCommercial from '@/components/partner-models/PartnerModelsCommercial'
import PartnerModelsWhyZanga from '@/components/partner-models/PartnerModelsWhyZanga'
import PartnerModelsTestimonials from '@/components/partner-models/PartnerModelsTestimonials'
import PartnerModelsFaq from '@/components/partner-models/PartnerModelsFaq'
import PartnerModelsCta from '@/components/partner-models/PartnerModelsCta'

export default function PartnerModelsPage() {
    return (
        <>
            <PartnerModelsHero/>
            <PartnerModelsPathways/>
            <PartnerModelsBenefits/>
            <PartnerModelsCertification/>
            <PartnerModelsProcess/>
            <PartnerModelsCommercial/>
            <PartnerModelsWhyZanga/>
            <PartnerModelsTestimonials/>
            <PartnerModelsFaq/>
            <PartnerModelsCta/>
        </>
    )
}
