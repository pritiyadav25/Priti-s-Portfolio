// Single source of truth for recruiter-facing details.
// Update these values and every section (Hero, Hire Me panel, Contact) stays in sync.

export const profile = {
  name: 'Priti Yadav',
  title: 'Full Stack Developer',
  headline: 'MERN & Next.js Developer building production web apps',
  location: 'New Delhi, India',
  current: 'Full Stack Developer Intern @ Ebslon Infotech Pvt. Ltd.',
  education: 'B.Tech IT — GITM (AKTU)',

  // Hiring status shown to recruiters
  openToWork: true,
  openTo: ['Full Stack Developer', 'Frontend Developer (React / Next.js)', 'MERN Stack Developer'],
  employmentType: 'Full-time',
  workMode: 'On-site · Hybrid · Remote', // EDIT: remove what you don't want
  availability: 'Open to new opportunities', // EDIT: e.g. "Can join immediately" / "Notice: 30 days"

  topSkills: ['React.js', 'Next.js', 'Node.js', 'Express.js', 'MongoDB', 'MySQL', 'REST APIs', 'Java'],

  email: 'pritiyadavit25@gmail.com',
  phone: '+91-8882453789',
  whatsapp: '918882453789',
  linkedin: 'https://linkedin.com/in/priti-yadav-contactme/',
  github: 'https://github.com/pritiyadav25',
  leetcode: 'https://leetcode.com/u/pritiyadav25/',
  calendly: '', // EDIT: paste a Calendly / Cal.com link to show a "Schedule a call" button

  resumeUrl: '/resume.pdf',
  resumeFileName: 'Priti_Yadav_Resume.pdf',
};

export const recruiterMailto = (subject = 'Job Opportunity for Priti Yadav') =>
  `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    'Hi Priti,\n\nI came across your portfolio and would like to discuss a role:\n\nCompany:\nRole:\nLocation / Work mode:\n\nBest,\n'
  )}`;

export const whatsappLink = (text = 'Hi Priti, I came across your portfolio and would like to discuss an opportunity.') =>
  `https://wa.me/${profile.whatsapp}?text=${encodeURIComponent(text)}`;
