import type { Content } from '../types';

/**
 * English text. Every sentence comes from the approved design (reference/index.html),
 * except the FAQ item "What happens after I book?", added by the owner (draft).
 */
export const en: Content = {
  lang: 'en',
  meta: {
    title: 'Nutrition 360 Care',
    description:
      'Diet and nutrition care built around your health, your kitchen and your day. Consultations in Kerala, India, and online.',
  },
  nav: {
    label: 'Main',
    links: [
      { href: '#care', label: '360 care' },
      { href: '#services', label: 'Services' },
      { href: '#plans', label: 'Plans' },
      { href: '#questions', label: 'Questions' },
    ],
    book: 'Book a consultation',
    bookShort: 'Book',
    menu: 'Menu',
    close: 'Close menu',
    home: 'Nutrition 360 Care, back to top',
  },
  hero: {
    h1: 'Diet and nutrition care built around your health, your kitchen and your day.',
    book: 'Book a consultation',
    services: 'See services',
    states: [
      { w1: 'Eat', w2: 'Well', title: 'Real food first', text: 'Plans made from things you already buy and cook.', colour: 'berry' },
      { w1: 'Feel', w2: 'Light', title: 'Nothing extreme', text: 'Steady changes that leave room for rice, sadya and sweets.', colour: 'peach' },
      { w1: 'Stay', w2: 'Strong', title: 'Support that lasts', text: 'A dietitian who checks in and adjusts with you.', colour: 'violet' },
    ],
  },
  care: {
    title: 'Care, layer by layer',
    canvasLabel:
      'A glass jar filling with granola, yogurt, berries, honey and fresh strawberries, one layer for each stage of care',
    goTo: 'Go to stage',
    stages: [
      { title: 'Assess', text: 'The base. We learn your health history, habits, likes and daily timings.' },
      { title: 'Plan', text: 'A food plan you can cook at home, with portions and swaps written down.' },
      { title: 'Eat', text: 'Real meals start here, with ideas for busy days, travel and festivals.' },
      { title: 'Track', text: 'Short check-ins on energy, meals and measurements. No calorie policing.' },
      { title: 'Adjust', text: 'What isn’t working gets changed with you, not repeated.' },
      { title: 'Sustain', text: 'The habits stay when the plan ends. That is the full 360.' },
    ],
  },
  services: {
    heading: 'Six ways we can help',
    draftNote: 'Draft list for this preview. The dietitian will confirm the final six.',
    items: [
      { title: 'Weight management', text: 'Reach a weight that suits your body without giving up rice, or your social life.', formValue: 'Weight management', draft: true },
      { title: 'Lifestyle conditions', text: 'Food support for diabetes, blood pressure and cholesterol, alongside your doctor’s care.', formValue: 'Lifestyle condition', draft: true },
      { title: 'Women’s nutrition', text: 'PCOS, pregnancy, after birth and menopause. Plans that change as life does.', formValue: 'Women’s nutrition', draft: true },
      { title: 'Child and family nutrition', text: 'One kitchen, one set of meals, and everybody gets what they need. Fussy eaters included.', formValue: 'Child or family', draft: true },
      { title: 'Sports nutrition', text: 'What to eat for training days, match days and the rest days in between.', formValue: 'Sports nutrition', draft: true },
      { title: 'Companies and institutions', text: 'Talks, canteen reviews and staff programmes for offices, schools and hostels.', formValue: 'Company or institution', draft: true },
    ],
  },
  plans: {
    heading: 'Choose how much support you want',
    items: [
      { title: 'Single', text: 'One consultation and a written food plan. Good for a clear question or a fresh start.', link: 'Book single', formValue: 'Single consultation', draft: true },
      { title: 'Three months', text: 'A plan with regular follow-ups and changes as you go. Good for lasting habits.', link: 'Book three months', formValue: 'Three-month plan', draft: true },
      { title: 'Family', text: 'One shared approach for the whole house, with notes for each person.', link: 'Book family', formValue: 'Family plan', draft: true },
      { title: 'Group', text: 'Sessions and menu advice for offices, schools, clubs and hostels.', link: 'Book group', formValue: 'Group or company', draft: true },
    ],
    fees: 'Fees are shared on request.',
  },
  faq: {
    heading: 'Questions people ask first',
    items: [
      { q: 'Will I have to stop eating rice?', a: 'Not by default. Most plans start with the food you already eat, then adjust portions, timing and what goes with it.', open: true, draft: true },
      { q: 'What happens after I book?', a: 'We call or message you to fix a time. In the first consultation we talk about your health, reports, routine and the food you enjoy. Then you get a written food plan, and we check in and adjust it with you.', draft: true },
      { q: 'Can I consult online?', a: 'Yes. Choose a video or phone consultation when you book, wherever you live.', draft: true },
      { q: 'Do I need medical reports?', a: 'Recent reports help, especially for diabetes, blood pressure or cholesterol. You can still book without them.', draft: true },
      { q: 'Should I stop my medicines?', a: 'No. Never stop or change a medicine because of a food plan. Speak to your doctor about any change.', draft: true },
      { q: 'How soon will I see a change?', a: 'It depends on your health, your goal and your routine. We don’t promise fixed results or dates.', draft: true },
    ],
  },
  dietitian: {
    heading: 'Meet your dietitian',
    labels: { name: 'Name', qualification: 'Qualification', registration: 'Registration', experience: 'Experience' },
    photoMissing: 'Photo to be added',
    photoAlt: 'Photo of the dietitian',
  },
  forest: {
    heading: 'Start small. Grow well.',
    text: 'Good food works the way a forest does. Quietly, a little every day, until one morning everything is in bloom.',
    canvasLabel: 'A glass globe on a mossy forest floor at night. Flowers open and butterflies arrive as you scroll.',
  },
  booking: {
    heading: 'Book a consultation',
    intro: 'Send this short form and we will call or message you to fix a time.',
    name: 'Name',
    phone: 'Phone or WhatsApp',
    goal: 'What do you need help with?',
    goalOther: 'Not sure yet',
    plan: 'Plan',
    planDefault: 'Help me choose',
    mode: 'How would you like to talk?',
    modes: ['Video', 'Phone', 'In person'],
    consent: 'You may use these details to contact me about my enquiry.',
    submit: 'Book a consultation',
    sending: 'Sending…',
    errors: {
      name: 'Enter your name.',
      phone: 'Enter a phone number with at least 10 digits.',
      consent: 'Tick this box so we can contact you.',
    },
    thanks: 'Thank you. We will call or message you to fix a time.',
    whatsapp: 'Continue on WhatsApp',
    failed: 'Sorry, your enquiry was not sent. Your details are still in the form. Please try again, or contact us directly.',
    failedCall: 'Call us',
    failedWhatsapp: 'Message on WhatsApp',
    tooMany: 'Too many tries in a short time. Please wait a few minutes, or contact us directly.',
    trap: 'Leave this empty',
    whatsappText: 'Hello, I just sent a booking request on your website.\nName: {name}\nPhone: {phone}\nHelp with: {goal}\nPlan: {plan}\nTalk by: {mode}',
    page: {
      thanksTitle: 'Thank you',
      failedTitle: 'Not sent',
      fixTitle: 'Please check the form',
      back: 'Back to the website',
    },
    email: {
      subject: 'New booking request from {name}',
      intro: 'A new booking request came in through the website.',
      footer: 'Reply by calling or messaging this person. This enquiry is not stored anywhere else.',
    },
  },
  footer: {
    brandLine: 'Good nutrition, healthier tomorrow. Kerala, India, and online.',
    contact: 'Contact',
    follow: 'Follow',
    contactMissing: 'Phone, WhatsApp, email and hours to be added.',
    followMissing: 'Instagram, Facebook and YouTube links to be added.',
    disclaimer: 'Our advice supports your doctor’s treatment. It does not replace it. Results differ from person to person.',
    privacy: 'Privacy',
    terms: 'Terms',
    labels: {
      phone: 'Phone', whatsapp: 'WhatsApp', email: 'Email', hours: 'Hours', address: 'Clinic', map: 'Open in Google Maps',
      instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube',
    },
  },
  callBar: { call: 'Call', whatsapp: 'WhatsApp', book: 'Book' },
  missing: 'To be added',
};
