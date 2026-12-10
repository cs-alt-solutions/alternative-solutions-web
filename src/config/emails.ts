/* src/config/emails.ts */

export const EMAIL_ASSETS = {
  LOGO_URL: 'https://alternativesolutions.io/logo.png',
};

export const BRAND_CLASSES = {
  ACCENT_BORDER: 'border-b-2 border-cyan-400',
  QUOTE_BLOCK: 'bg-zinc-950 border-l-4 border-cyan-400 p-6 rounded-r-xl',
  BUTTON:
    'bg-cyan-400 hover:bg-cyan-300 text-black font-black uppercase tracking-widest py-4 px-8 rounded-xl',
  TEXT_MUTED: 'text-zinc-500 text-xs text-center',
};

const STANDARD_SIGNATURE = {
  SIGN_OFF: 'Talk soon,',
  NAME: 'Courtney Sulenski',
  TITLE: 'Alternative Solutions',
};

export const EMAIL_COPY = {
  // 1. THE INTAKE PIPELINE
  STOREFRONT_CONFIRMATION: {
    HEADER: 'Application Received',
    TITLE_START: 'Hey ',
    BODY_START: "Thanks for reaching out! I've received your application for ",
    BODY_END: " and I'm stoked you decided to connect.",

    RECEIPT_TITLE: 'Rules of Engagement (Confirmed)',
    PLEDGE_TITLE: 'What You Acknowledged',
    PLEDGE_BODY:
      'Just to recap what you agreed to on the application: Alternative Solutions is an active tech lab, meaning you might occasionally see some digital dust, but I fix things immediately. Once your draft is approved, your legacy rate is locked in forever. Finally, to ensure absolute quality, I strictly cap my active builds—which means your application is currently sitting in the priority wait queue.',

    NEXT_TITLE: 'What happens next?',
    NEXT_BODY:
      "The exact moment a build slot opens up on my desk, I will pull your file, review your details, and reach out with the next steps to get your working draft started. Hang tight, and I'll talk to you soon.",

    ...STANDARD_SIGNATURE,
  },

  ADMIN_INTAKE: {
    SUBJECT: '🚨 New Application: {businessName}',
    HEADER_TITLE: 'NEW LEAD ALERT',
    GREETING: 'Sweet! A new application just dropped.',
    BODY: 'Here is everything they sent over. Review their details below before jumping in to start the discovery phase.',
    SECTIONS: {
      IDENTITY: 'The Details',
      PRIORITY_WARNING: '⚠️ Priority Queue Fast-Track Requested ($1 Upgrade)',
    },
    LABELS: {
      BUSINESS_NAME: 'Business Name:',
      CONTACT: 'Point of Contact:',
      EMAIL: 'Email Routing:',
      PHONE: 'Phone Number:',
      TIER: 'Requested Tier:',
      DOMAIN: 'Existing Domain:',
      SOCIALS: 'Digital Footprint & Socials:',
    },
  },

  // 2. THE ACCESS PIPELINE
  MAGIC_LINK: {
    HEADER: 'Secure Login',
    SUBHEADER: 'Alternative Solutions',
    GREETING: 'Hey there,',
    INTRO: 'You requested a secure link to jump back into your workspace.',
    BODY: "I don't do clunky passwords around here. Just click the button below to instantly log in, and let's get back to building.",
    CTA_BUTTON: 'Log In',
    ...STANDARD_SIGNATURE,
  },

  PORTAL_INVITE: {
    HEADER: 'Workspace Ready',
    SUBHEADER: 'The Hub',
    GREETING: 'Hey',
    INTRO_START: 'The wait is over! Your ',
    INTRO_MID: " workspace is officially live. I've got your ",
    INTRO_END: ' access all set up, and I am super pumped to finally get this into your hands.',
    USE_SPACE_TITLE: 'How to use your space:',
    USE_SPACE_BODY:
      'Consider this my direct pipeline to you. You can securely drop files, mess around with live drafts, and watch your site come to life in real-time. No more losing things in endless email threads.',
    HEADS_UP_TITLE: 'A quick heads-up:',
    HEADS_UP_BODY:
      "Your workspace is fully functional, but I'm actively in the trenches building and pushing updates. You might notice a little digital dust or a clunky button here and there. If the system gets sassy, just let me know!",
    CTA_TEXT: "Grab a coffee and let's build something awesome.",
    CTA_BUTTON: 'Enter Your Workspace',
    ...STANDARD_SIGNATURE,
  },

  // 3. THE REVIEW & DEPLOYMENT PIPELINE
  STAGING_REVIEW: {
    HEADER: 'Build Progress',
    SUBHEADER: 'Client Verification',
    GREETING: 'Hey',
    BODY_1:
      "Here is where your storefront stands right now. I think it's coming together great—take a quick scroll through on your phone and computer so we can dial in any tweaks or clear it for launch.",
    INSTRUCTIONS_TITLE: 'How the live review works:',
    INSTRUCTIONS_INTRO:
      'There is a quick review widget tucked in the bottom-right corner of your preview link.',
    INSTRUCTION_1_TITLE: '1. Walk through each section',
    INSTRUCTION_1_BODY:
      'Check your colors, wording, galleries, and contact routing. Drop a note directly on any section if you want something adjusted.',
    INSTRUCTION_2_TITLE: '2. Still adding photos or details?',
    INSTRUCTION_2_BODY:
      'Approve the layout and choose Content Assembly—you can drop final photos or edits into your Client Portal whenever you are ready.',
    INSTRUCTION_3_TITLE: '3. Love it as-is?',
    INSTRUCTION_3_BODY:
      'Choose Ready to Go Live on the final step and we will flip the switch straight into Live Production.',
    CTA_BUTTON: 'Review Your Storefront',
    ...STANDARD_SIGNATURE,
  },

  STAGING_RECEIPT: {
    CLIENT_APPROVED:
      'Thank you for completing your live review! Your sign-off is locked in—jump into your Client Portal anytime to drop final photos or manage updates.',
    CLIENT_CHANGES:
      'Thank you for completing your live review! I have logged your requested tweaks below and moved your build back to my desk. Once applied, I will send a fresh link for your final look.',
    ADMIN_APPROVED:
      'Client verified their staging build! Check the Timeline Ledger to see if they moved into Content Assembly or cleared it straight for Live Production.',
    ADMIN_CHANGES:
      'Client requested adjustments—status moved back to Core Architecture (In Your Court) so your Canvas is unlocked and ready to edit.',
    ...STANDARD_SIGNATURE,
  },

  // 4. THE MANUAL FALLBACK & ACTIVATION PIPELINE
  MANUAL_CHECKOUT: {
    HEADER: 'Almost Live',
    SUBHEADER: 'Subscription Setup',
    GREETING: 'Hey',
    BODY: 'As requested, here is the secure link to set up your monthly hosting subscription. Once this is activated, I will flip the switch and route your domain to the live server!',
    CTA_BUTTON: 'Set Up Hosting',
    ...STANDARD_SIGNATURE,
  },

  SUBSCRIPTION_ACTIVATION: {
    HEADER: 'Green Light',
    SUBHEADER: 'Ready To Launch',
    GREETING: 'Hey',
    BODY_START: 'Great news—I have everything for ',
    BODY_END: ' completely dialed in and ready to go live.',
    DETAILS_TITLE: 'The Details',
    PLAN_LABEL: 'Selected Plan:',
    PRICE_LABEL: 'Subscription:',
    NEXT_STEPS_TITLE: 'What happens next?',
    NEXT_STEPS_BODY:
      "Just click the button below to lock in your secure hosting subscription. The second your payment clears, I get a ping on my end, and I'll flip the switch to put your site live. Let's get this thing out there.",
    CTA_BUTTON: 'Activate & Go Live',
    ...STANDARD_SIGNATURE,
  },

  // 5. PREPAID CASH PASS PIPELINE (Zero Auto-Pay)
  CASH_PASS_OFFER: {
    HEADER: 'Cash Pass Option',
    SUBHEADER: 'Zero Auto-Pay',
    HEADLINE: "Let's skip the monthly auto-pull.",
    GREETING: 'Hey',
    INTRO_START: 'Per our conversation, I switched ',
    INTRO_END:
      ' over to a Prepaid Cash Pass instead of a monthly card auto-draft. No cards on file, no surprise pulls—just pick the pass that works best for you below.',
    HOW_IT_WORKS_TITLE: 'How the Cash Pass works:',
    RULES: [
      'Instant Portal Unlock: Clicking your pass below unlocks your private Client Portal right away so you can drop photos and we can start building today.',
      '7-Day Cash Handoff Window: Once you pick a pass, we have 7 days to meet up for cash (or settle via Cash App / Venmo / Zelle). Need a couple extra days? Just reply and let me know—we just need payment squared away before we push the site live.',
      'Easy Renewals: I will send you a heads-up 14 days before your pass runs out, with a 7-day grace window before the site temporarily pauses into Maintenance Mode.',
    ],
    ALTERNATES_TITLE: 'Prefer a different length?',
    CTA_PREFIX: 'Accept & Enter Portal:',
    ...STANDARD_SIGNATURE,
  },

  CASH_PASS_REMINDER: {
    MEETUP_HEADER: 'Quick Check-In',
    MEETUP_SUBHEADER: '7-Day Handoff Window',
    MEETUP_TITLE: "Let's get your Cash Pass squared away.",
    MEETUP_BODY_START: 'Just a quick heads-up—the 7-day handoff window for ',
    MEETUP_BODY_END:
      ' is wrapping up. Reply to this email or shoot me a text so we can set up a quick handoff (or settle via Cash App / Venmo).',
    MEETUP_EXTENSION_NOTE:
      'Life happens—if you need an extension on the window, just reply with a quick note and we can push the date back. I just need your pass settled before we flip the site live.',
    RENEWAL_HEADER: 'Renewal Heads-Up',
    RENEWAL_SUBHEADER: 'Prepaid Cash Pass',
    RENEWAL_TITLE: 'Your Cash Pass is coming up for renewal.',
    RENEWAL_BODY_START: 'Quick reminder that your prepaid hosting pass for ',
    RENEWAL_BODY_END:
      ' is coming due soon. Since nothing auto-drafts on your account, just reply with which pass length you want next (3, 6, or 12 months) and we will get it locked in.',
    RENEWAL_GRACE_NOTE:
      'Every pass includes a 7-day grace window after the expiration date before the site temporarily shifts into Maintenance Mode.',
    CTA_BUTTON: 'Open Your Portal',
    ...STANDARD_SIGNATURE,
  },

  CASH_PASS_RECEIPT: {
    HEADER: 'Payment Logged',
    SUBHEADER: 'Cash Pass Active',
    HEADLINE: 'You are all squared away.',
    GREETING: 'Hey',
    BODY_START: 'Just confirming I logged your Cash Pass payment for ',
    BODY_END: '. No card is stored on file and nothing will auto-draft.',
    CTA_BUTTON: 'Open Your Portal',
    ...STANDARD_SIGNATURE,
  },

  // RE-ENGAGEMENT & ASSET NUDGES
  FOLLOW_UP: {
    HEADER: 'Build Status',
    SUBHEADER: 'Queue Check-In',
    GREETING: 'Hey',
    BODY_1:
      "I noticed your build application has been sitting in the 'Awaiting Payment' queue for a bit. My active drafting table is pretty packed right now, so I do routine sweeps to clear out inactive files and make room for the next founder on the waitlist.",
    BODY_2:
      'I wanted to check in personally before I archive your project: Are you still wanting to lock in your setup and get this built?',
    BTN_YES: 'Yes, Start My Build',
    BTN_NO: 'No, Archive My File',
    ...STANDARD_SIGNATURE,
  },

  ASSET_REMINDER: {
    HEADER: 'Action Required',
    SUBHEADER: 'Asset Collection',
    GREETING: 'Hey',
    BODY_1:
      "Just touching base! I'm actively putting your site together, but I'm currently paused waiting on a few final assets from your end.",
    BODY_2:
      "Whenever you have a minute, just drop those files directly into your secure Media Vault. The second they are uploaded, I'll resume the build and get this pushed live.",
    CTA_BUTTON: 'Open Media Vault',
    ...STANDARD_SIGNATURE,
  },

  INVITE_SUBJECT: 'Access Granted: Secure Workspace',
};