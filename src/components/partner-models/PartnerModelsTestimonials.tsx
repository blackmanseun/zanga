import React from 'react'
import HomeTestimonials, {type Testimonial} from '@/components/home/HomeTestimonials'

const testimonials: Testimonial[] = [
    {
        quote:
            'Becoming a Zanga Certified Coach has been a transformative experience. The Zanga African Metrics tool, anchored in the high-context culture framework, has truly resonated with me… The tool has elevated my practice by enabling me to provide culturally resonant insights that guide my clients toward authentic, sustainable growth.',
        name: 'Jedidah Karia',
        location: 'Certified Zanga Coach',
        initials: 'JK',
    },
]

export default function PartnerModelsTestimonials() {
    return <HomeTestimonials testimonials={testimonials} heading="What Zanga partnership" highlight="looks like"/>
}
