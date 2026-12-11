export type SiteTestimonial = {
  quote: string
  name: string
  role: string
}

/**
 * Genuine, attributable client/partner testimonials used across the public site
 * (deduped). Only real ones are included — the homepage "Adaeze Nwosu / Kwame
 * Mensah…" entries are illustrative demo personas and are deliberately left out.
 * Shown as the rotating panel on the admin auth screens (LoginPanel) and the
 * partner auth screens (PartnerAuthPanel).
 */
export const siteTestimonials: SiteTestimonial[] = [
  {
    quote:
      "We have found the tools to be informative, reliable, and eye-opening for our client managers and leaders. They have become more receptive to making a change in their leadership practice as a result of the increased awareness that the reports from the Zanga tools have created.",
    name: "Modupe Taylor-Pearce, PhD",
    role: "CEO, BCA Leadership",
  },
  {
    quote:
      "The impact of their programs and expertise has been profound. Of particular note is their Women in Leadership program, which has empowered our female leaders with the skills, confidence, and knowledge to excel in their roles.",
    name: "Kizito Nsarhaza, PhD",
    role: "Strategic Adviser, Management & Transformation, World Health Organization — Regional Office for Africa",
  },
  {
    quote:
      "What I value the most about the Zanga African Metrics assessment is the contextual grounded-ness and the valuing of the collective that aligns not just with the African value-systems of honouring the collective, but is relevant and applicable in any context that seeks to tap into collective wisdom.",
    name: "Dr Dumi Magadlela",
    role: "Executive & Team Coach, Certified Zanga Metrics Professional",
  },
  {
    quote:
      "The HR analytics (Heat Map) provided a visual representation of our leadership pipeline, highlighting talent gaps and succession readiness — instrumental in shaping our succession planning and leadership development strategies.",
    name: "Chileshe Chelemu Chisambo",
    role: "HR Operations Manager, Sanlam Life Insurance Zambia",
  },
  {
    quote:
      "The succession readiness HR analytic report was spot on. This was a major deliverable for us.",
    name: "HR Team",
    role: "FQM Kansanshi Mining Plc",
  },
  {
    quote:
      "Their services have supported personal effectiveness, effective communication, team engagement, management and leadership development and strategic alignment. The positive impact on our performance and working relationships internally and externally is evident.",
    name: "Mwamba Peni",
    role: "Interim Director General, Emoluments Commission of Zambia",
  },
  {
    quote:
      "The training emphasised the importance of emotional intelligence for leaders. Being self-aware, understanding one’s personality type, and leveraging it effectively to collaborate with individuals with different personalities is crucial.",
    name: "Acting Head of Human Resources",
    role: "Ecobank Zambia",
  },
  {
    quote:
      "The workplace competency assessment has helped me to identify areas that I need to work on as a leader. The training opened up new areas for me, such as building my resilience as a leader and coaching as an effective means of leading my team.",
    name: "Mphangela Nkonge",
    role: "Founder & CEO (Standard Chartered Women in Technology Incubator)",
  },
  {
    quote:
      "Becoming a Zanga Certified Coach has been a transformative experience. The tool has elevated my practice by enabling me to provide culturally resonant insights that guide my clients toward authentic, sustainable growth.",
    name: "Jedidah Karia",
    role: "Certified Zanga Coach",
  },
  {
    quote:
      "The Zanga African Metrics Leadership Journey assessment truly delivers on its promise. I love that my clients deepen their self-awareness and are equipped with practical steps to build and strengthen professional competencies whilst navigating both high-context and low-context cultures.",
    name: "Adeyanju Olomola",
    role: "Certified Zanga Coach",
  },
  {
    quote:
      "When I deployed Zanga tools in a training session, a number of the participants were surprised about how their cultural and religious beliefs have influenced how they lead. For the first time, I could give technical backing to this phenomenon, which made it difficult to dismiss.",
    name: "Mulalo Rambau",
    role: "Certified Zanga Coach",
  },
]
