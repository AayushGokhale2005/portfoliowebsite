import { profile } from './portfolio-data'

export const siteUrl = 'https://aayushgokhale.vercel.app/'
export const title = `${profile.name} | Software Engineering Portfolio`
export const description =
  'Aayush Gokhale is a computer science student at Rutgers University. Explore his software projects, research and playable games on a Windows XP-style desktop.'
export const preview = {
  url: new URL('aayush-gokhale-portfolio.jpg', siteUrl).href,
  width: 1200,
  height: 630,
  type: 'image/jpeg',
  alt: 'Aayush Gokhale’s software engineering portfolio with the Mesa Rush motorcycle game on a retro desktop',
}

export const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': siteUrl + '#website',
      name: profile.name,
      url: siteUrl,
    },
    {
      '@type': 'ProfilePage',
      '@id': siteUrl + '#profile',
      url: siteUrl,
      name: title,
      description,
      isPartOf: { '@id': siteUrl + '#website' },
      mainEntity: {
        '@type': 'Person',
        '@id': siteUrl + '#aayush-gokhale',
        name: profile.name,
        url: siteUrl,
        affiliation: { '@type': 'CollegeOrUniversity', name: profile.education.school },
        sameAs: [profile.github, profile.linkedin, profile.url],
      },
    },
  ],
}
