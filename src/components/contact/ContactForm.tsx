'use client'

import React from 'react'
import {HiArrowRight} from 'react-icons/hi2'
import {FormError, HoneypotField, SuccessMessage} from '@/components/modal/ModalFormFields'
import {submitContactEnquiry} from '@/forms/actions'
import {contactReasons} from '@/forms/options'
import {useFormSubmission} from '@/forms/useFormSubmission'

const labelClasses = 'block text-sm font-semibold text-gray-700 mb-1.5 font-Montserrat'
const inputClasses =
    'w-full bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 outline-none focus:ring-2 focus:ring-terracotta/20 border border-transparent focus:border-terracotta/30 transition font-Montserrat'

function Required() {
    return <span className="text-terracotta"> *</span>
}

export default function ContactForm() {
    const {submitted, error, pending, submit} = useFormSubmission(submitContactEnquiry)

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        submit(event.currentTarget)
    }

    if (submitted) {
        return <SuccessMessage title="Thank you for your message" message="We respond to all enquiries within 1 business day."/>
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="contact-first-name" className={labelClasses}>First Name<Required/></label>
                    <input id="contact-first-name" name="firstName" type="text" required autoComplete="given-name"
                           placeholder="Amara" className={inputClasses}/>
                </div>
                <div>
                    <label htmlFor="contact-last-name" className={labelClasses}>Last Name</label>
                    <input id="contact-last-name" name="lastName" type="text" autoComplete="family-name"
                           placeholder="Osei" className={inputClasses}/>
                </div>
            </div>
            <div>
                <label htmlFor="contact-email" className={labelClasses}>Work Email<Required/></label>
                <input id="contact-email" name="email" type="email" required autoComplete="email"
                       placeholder="amara@yourcompany.com" className={inputClasses}/>
            </div>
            <div>
                <label htmlFor="contact-organisation" className={labelClasses}>Organisation</label>
                <input id="contact-organisation" name="organisation" type="text" autoComplete="organization"
                       placeholder="Your Company Ltd" className={inputClasses}/>
            </div>
            <div>
                <label htmlFor="contact-reason" className={labelClasses}>Reason for Contact</label>
                <select id="contact-reason" name="reason" defaultValue=""
                        className={`${inputClasses} appearance-none cursor-pointer`}>
                    <option value="">Select a reason</option>
                    {contactReasons.map((reason) => (
                        <option key={reason} value={reason}>{reason}</option>
                    ))}
                </select>
            </div>
            <div>
                <label htmlFor="contact-message" className={labelClasses}>Message<Required/></label>
                <textarea id="contact-message" name="message" rows={5} required
                          placeholder="Tell us about your organisation's coaching needs or questions..."
                          className={`${inputClasses} resize-none`}/>
            </div>
            <HoneypotField/>
            <FormError message={error}/>
            <button
                type="submit"
                disabled={pending}
                className="flex items-center gap-3 bg-terracotta text-white font-semibold pl-2 pr-6 py-2 rounded-full hover:bg-terracotta/90 transition-colors font-Montserrat disabled:opacity-70 disabled:cursor-wait"
            >
                <span className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center shrink-0">
                    {pending ? (
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                    ) : (
                        <HiArrowRight className="text-white text-base" aria-hidden="true"/>
                    )}
                </span>
                {pending ? 'Sending…' : 'Send a Message'}
            </button>
        </form>
    )
}
