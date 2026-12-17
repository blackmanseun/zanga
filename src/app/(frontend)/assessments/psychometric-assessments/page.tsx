import React from 'react'
import PsychometricAssessmentsHero from '@/components/psychometric-assessments/PsychometricAssessmentsHero'
import PsychometricAssessmentsClarity from '@/components/psychometric-assessments/PsychometricAssessmentsClarity'
import PsychometricAssessmentsInstrument from '@/components/psychometric-assessments/PsychometricAssessmentsInstrument'
import PsychometricAssessmentsGlance from '@/components/psychometric-assessments/PsychometricAssessmentsGlance'
import PsychometricAssessmentsAchieve from '@/components/psychometric-assessments/PsychometricAssessmentsAchieve'
import PsychometricAssessmentsApproach from '@/components/psychometric-assessments/PsychometricAssessmentsApproach'
import PsychometricAssessmentsContext from '@/components/psychometric-assessments/PsychometricAssessmentsContext'
import PsychometricAssessmentsAudiences from '@/components/psychometric-assessments/PsychometricAssessmentsAudiences'
import PsychometricAssessmentsMoments from '@/components/psychometric-assessments/PsychometricAssessmentsMoments'
import PsychometricAssessmentsWhatYouReceive
    from '@/components/psychometric-assessments/PsychometricAssessmentsWhatYouReceive'
import PsychometricAssessmentsFaq from '@/components/psychometric-assessments/PsychometricAssessmentsFaq'
import PsychometricAssessmentsCta from '@/components/psychometric-assessments/PsychometricAssessmentsCta'

export default function PsychometricAssessmentsPage() {
    return (
        <>
            <PsychometricAssessmentsHero/>
            <PsychometricAssessmentsClarity/>
            <PsychometricAssessmentsInstrument/>
            <PsychometricAssessmentsGlance/>
            <PsychometricAssessmentsAchieve/>
            <PsychometricAssessmentsApproach/>
            <PsychometricAssessmentsContext/>
            <PsychometricAssessmentsAudiences/>
            <PsychometricAssessmentsMoments/>
            <PsychometricAssessmentsWhatYouReceive/>
            <PsychometricAssessmentsFaq/>
            <PsychometricAssessmentsCta/>
        </>
    )
}
