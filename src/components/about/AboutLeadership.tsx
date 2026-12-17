import React from 'react'
import Image from 'next/image'
import {FiLinkedin} from 'react-icons/fi'

const img = (id: string) =>
  `https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/${id}`

type Person = { name: string; role: string; linkedin: string; image: string }

const people: Person[] = [
  {
    name: 'Nankhonde Kasonde van-den Broek',
    role: 'Chief Executive Officer',
    linkedin: 'https://www.linkedin.com/in/nankhondevandenbroek/',
    image: img('nankhonde-kasonde-van-den-broek'),
  },
  {
    name: 'Davison Kapakyulu',
    role: 'General Manager',
    linkedin: 'https://www.linkedin.com/in/davison-kapakyulu-3b65a621/',
    image: img('davison-kapakyulu'),
  },
  {
    name: 'Blessed Katsuro',
    role: 'Brand and Marketing ROI Lead',
    linkedin: 'https://www.linkedin.com/in/blessed-t-k-6aa547104/',
    image: img('blessed-katsuro'),
  },
  {
    name: 'Dinah Thole',
    role: 'Customer Experience',
    linkedin: 'https://www.linkedin.com/in/dinah-thole-58168a246/',
    image: img('dinah-thole'),
  },
  {
    name: 'Doreen Malavanu',
    role: 'Business Psychology & HR Product Development Lead',
    linkedin: 'https://www.linkedin.com/in/doreen-malavanu-865a631a7/',
    image: img('doreen-malavanu'),
  },
  {
    name: 'Emmanuel Fungaloko',
    role: 'Head of Client Delievery and Projects',
    linkedin: 'https://www.linkedin.com/in/ef98/',
    image: img('emmanuel-fungaloko'),
  },
  {
    name: 'Sumile Mwale',
    role: 'Head of Sales',
    linkedin: 'https://www.linkedin.com/in/sumilie-chisanga-6a0a1145/',
    image: img('sumile-mwale'),
  },
  {
    name: 'Taidah Kaonga',
    role: 'Customer Service Associate',
    linkedin: 'https://www.linkedin.com/in/taida-kaonga-993015109/',
    image: img('taidah-kaonga'),
  },
  {
    name: 'Taizya Kabwe',
    role: 'Operations Associate',
    linkedin: 'https://www.linkedin.com/in/taizya-phiri-1b5a93159/',
    image: img('taizya-kabwe'),
  },
]

export default function AboutLeadership() {
  return (
    <section
      style={{backgroundColor: 'rgb(250, 248, 246)'}}
      className="md:py-20 py-14 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-12">
          <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
            Our Leadership
          </span>
          <h2 className="text-3xl md:text-[2.8rem] font-bold text-gray-700 mt-3 mb-5 font-MonaSans leading-tight">
            The People Behind Zanga
          </h2>
          <p className="text-gray-500 text-[16px] md:text-lg font-Montserrat leading-relaxed">
            Zanga brings together expertise across leadership, behavioural assessment, organisational
            development, workforce intelligence, technology and research.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {people.map((person, i) => (
            <div key={i}>
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 mb-5">
                <Image
                  src={person.image}
                  alt={person.name}
                  fill
                  sizes="(min-width: 640px) 50vw, 100vw"
                  className="object-cover object-top"
                />
              </div>
              <h3 className="text-xl font-bold text-gray-900 font-MonaSans">{person.name}</h3>
              <p className="text-terracotta text-sm font-semibold font-Montserrat mt-1">{person.role}</p>
              <a
                href={person.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${person.name} on LinkedIn`}
                className="inline-flex items-center justify-center w-9 h-9 mt-3 rounded-full border border-gray-200 text-gray-500 hover:text-white hover:bg-[#0A66C2] hover:border-[#0A66C2] transition-colors"
              >
                <FiLinkedin size={16} aria-hidden="true"/>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
