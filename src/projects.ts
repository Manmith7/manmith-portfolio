export type Project = {
  name: string
  line: string        // one sentence a client understands
  points: string[]    // two or three facts
  stack: string
  image: string       // put screenshots in public/work, 1440 x 900 looks best
  second?: string     // optional smaller screenshot
  bg: string          // panel colour
  ink: string         // text colour on that panel
  live?: string       // leave out to hide the button
  code?: string       // leave out to hide the button
  concept?: boolean   // true for self-made concept work
}

// Add a project: copy a block, change the text, drop the screenshot in public/work.
// The page lays itself out for any number of projects.
export const projects: Project[] = [
  {
    name: 'Festoon',
    line: 'A live marketplace where people find event vendors, and an AI front desk that answers enquiries for them on WhatsApp.',
    points: ['Search by date, city and budget', 'Captures leads and books appointments', 'Live for Hyderabad and Bengaluru'],
    stack: 'Next.js, TypeScript, Express, PostgreSQL',
    image: '/work/festoon.jpg', bg: '#b3165b', ink: '#ffffff', live: 'https://thefestoon.com',
  },
  {
    name: 'Skyline Residences',
    line: 'A property launch site where buyers turn a 3D tower, open any floor and pick their home.',
    points: ['24 floors to open, home by home', 'Interactive floor plans and EMI calculator', 'Light changes from morning to night'],
    stack: 'React, TypeScript, Three.js, GSAP',
    image: '/work/skyline.jpg', second: '/work/skyline-floor.jpg', bg: '#f3b795', ink: '#2a1a17', concept: true,
    live: 'https://skyline-residences-five.vercel.app', code: 'https://github.com/Manmith7/skyline-residences',
  },
  {
    name: 'Plumline',
    line: 'Revenue analytics for subscription businesses, from the landing page to a dashboard that really works.',
    points: ['Every figure recalculates as you filter', 'Command menu, CSV export and dark theme', 'Charts built from scratch, no chart library'],
    stack: 'React, TypeScript, SVG',
    image: '/work/plumline.jpg', second: '/work/plumline-app.jpg', bg: '#3d0f33', ink: '#ffe9dc', concept: true,
    live: 'https://saas-dashboard-eight-iota.vercel.app', code: 'https://github.com/Manmith7/saas-dashboard',
  },
]
export const me = { email: 'manmithgopari7@gmail.com', github: 'https://github.com/manmith7', linkedin: 'https://www.linkedin.com/in/manmithgopari/' }
