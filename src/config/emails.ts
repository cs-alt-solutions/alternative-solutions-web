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
  SIGNATURE_TITLE: 'Alternative Solutions',
};

export const EMAIL_COPY = {
  // 1. THE INTAKE PIPELINE
  STOREFRONT_CONFIRMATION: {
    HEADER: 'Application Received',
    TITLE_START: 'Hey ',
    BODY_START: "Thanks for reaching out! I've received your application for ",
    BODY_END: " and I'm stoked you decided to connect.",

    RECEIPT_TITLE: 'Rules of Engagement (Confirmed)',
    PLEDGE_TITLE: 'A Quick Heads-Up',
    PLEDGE_BODY:
      "Just a quick reminder of how things work around here: Alternative Solutions is an active, hands-on tech lab—if anything ever looks a little dusty, I jump on it right away. Once we lock in your build, your founding rate stays locked in, and because I cap how many builds I take on at once so every site gets real attention, you're officially in the priority queue.",

    NEXT_TITLE: 'What happens next?',
    NEXT_BODY:
      "The exact moment a build slot opens up on my desk, I will pull your file, review your details, and reach out with the next steps to get your working draft started. Hang tight, and I'll talk to you soon.",

    ...STANDARD_SIGNATURE,
  },

  ADMIN_INTAKE: {
    SUBJECT: 'New Application: {businessName}',
    HEADER_TITLE: 'NEW LEAD ALERT',
    MILESTONE_PREFIX: 'Application #',
    MILESTONE_LEAD_IN: 'is in the books!',
    GREETING: 'Sweet! A new application just dropped.',
    BODY: 'Here is everything they sent over. Review their details below before jumping in to start the discovery phase.',
    FOOTER_NOTE: 'Alternative Solutions Internal Update',
    SECTIONS: {
      IDENTITY: 'The Details',
      PRIORITY_WARNING: 'Priority Queue Fast-Track Requested ($1 Upgrade)',
    },
    LABELS: {
      BUSINESS_NAME: 'Business Name:',
      CONTACT: 'Point of Contact:',
      EMAIL: 'Email Routing:',
      PHONE: 'Phone Number:',
      TIER: 'Requested Tier:',
      DOMAIN: 'Existing Domain:',
      SOCIALS: 'Digital Footprint & Socials:',
      SOCIALS_EMPTY: 'None provided',
    },
  },

  // 2. THE ACCESS PIPELINE
  MAGIC_LINK: {
    HEADER: 'Secure Login',
    SUBHEADER: 'Alternative Solutions',
    TITLE: 'Your secure login link is ready.',
    GREETING: 'Hey there,',
    INTRO: 'You requested a secure link to jump back into your workspace.',
    BODY: "I don't do clunky passwords around here. Just click the button below to instantly log in, and let's get back to building.",
    SECURITY_NOTE:
      "If you didn't request this link, you can safely ignore this email—your workspace remains locked and secure.",
    CTA_BUTTON: 'Log In',
    ...STANDARD_SIGNATURE,
  },

  PORTAL_INVITE: {
    HEADER: 'Workspace Ready',
    SUBHEADER: 'The Hub',
    TITLE: 'Your client workspace is live.',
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
    TITLE: 'Your digital storefront preview is ready.',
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
    ADMIN_EYEBROW: 'Staging Review',
    CLIENT_EYEBROW: 'Review Summary',
    STATUS_APPROVED: 'Approved',
    STATUS_CHANGES: 'Tweaks Requested',
    STATUS_LOGGED: 'Tweaks Logged',
    ADMIN_APPROVED_TITLE: 'signed off.',
    ADMIN_CHANGES_TITLE: 'requested tweaks.',
    CLIENT_APPROVED_TITLE: 'Your review is locked in.',
    CLIENT_CHANGES_TITLE: 'We logged your tweak list.',
    ADMIN_INTRO_SUFFIX:
      'just wrapped their live staging walkthrough for {businessName}. Here is the section-by-section breakdown:',
    CLIENT_INTRO_PREFIX: 'Hey ',
    CLIENT_INTRO_SUFFIX:
      ', thanks for walking through {businessName}! Here is a quick copy of what you submitted:',
    CHECKLIST_TITLE: 'Walkthrough Checklist',
    SECTION_APPROVED_LABEL: 'Approved',
    SECTION_TWEAK_LABEL: 'Tweak noted',
    NEXT_STEP_ADMIN: 'Next Step',
    NEXT_STEP_CLIENT: 'What Happens Next',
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
    TITLE: 'Your hosting setup is ready.',
    GREETING: 'Hey',
    BODY: 'As requested, here is the secure link to set up your monthly hosting subscription. Once this is activated, I will flip the switch and route your domain to the live server!',
    CTA_BUTTON: 'Set Up Hosting',
    ...STANDARD_SIGNATURE,
  },

  SUBSCRIPTION_ACTIVATION: {
    HEADER: 'Green Light',
    SUBHEADER: 'Hosting Setup',
    TITLE: "Let's get your hosting set up.",
    GREETING: 'Hey',
    BODY_START: 'Great news—I have everything for ',
    BODY_END: ' completely dialed in and ready for your hosting setup.',
    DETAILS_TITLE: 'The Details',
    PLAN_LABEL: 'Selected Plan:',
    PRICE_LABEL: 'Subscription:',
    NEXT_STEPS_TITLE: 'What happens next?',
    NEXT_STEPS_BODY:
      "Just click the button below to lock in your secure hosting subscription. The second your payment clears, I get a ping on my end, and I'll flip the switch to put your site live. Let's get this thing out there.",
    CTA_BUTTON: 'Set Up Hosting',
    ...STANDARD_SIGNATURE,
  },

  // 5. CASH PASS OFFER EMAIL (Heads-Up + Link to Interactive Pass Card)
  CASH_PASS_OFFER: {
    HEADER: 'Cash Pass',
    SUBHEADER: 'No Auto-Pay',
    HEADLINE: 'Cash pass options—keep it simple.',
    GREETING: 'Hey',
    INTRO_START: 'Since you asked about doing cash instead of automatic card pulls for ',
    INTRO_END:
      ", I put together a simple cash pass option for you. Nothing happens just from opening this email—click below to check out the pass card, pick whichever length feels easiest, and jump right into your portal.",
    TIERS_LABEL: 'Available Passes',
    TIERS_TERM_SUFFIX: '-Month Pass',
    TIERS_FOOTER_NOTE:
      'Nothing locks in just from clicking—you can review the details and pick what fits best on the next screen.',
    HOW_IT_WORKS_TITLE: 'Quick look at how it works:',
    RULES: [
      'Pick your pass on the next screen: Once you confirm your pass on the card, your portal unlocks right away so we can start building and you can drop photos whenever.',
      '7 days to link up: We have 7 days to meet up for cash (or use Cash App / Venmo / Zelle). Need an extra couple days? Just text or reply—we just wrap payment before going live.',
      "Zero auto-drafts & easy renewals: No card on file. I'll send a 14-day heads-up when your pass is ending, with a 7-day grace window.",
    ],
    ALTERNATES_TITLE: 'Or jump straight to another pass option:',
    CTA_BUTTON: 'View Cash Pass Options & Details',
    ...STANDARD_SIGNATURE,
  },

  CASH_PASS_REMINDER: {
    GREETING: 'Hey',
    SUMMARY_TITLE: 'Pass Summary',
    PLAN_PREFIX: 'Plan:',
    TERM_LABEL: 'Cash Pass',
    AMOUNT_PREFIX: 'Amount:',
    AMOUNT_SUFFIX: 'upfront',
    MEETUP_DATE_LABEL: 'Handoff Window Ends:',
    RENEWAL_DATE_LABEL: 'Paid Through:',
    MEETUP_HEADER: 'Quick Check-In',
    MEETUP_SUBHEADER: 'Cash Handoff',
    MEETUP_TITLE: 'Let’s find a quick time to hand off your pass.',
    MEETUP_BODY_START: 'Just checking in—our 7-day handoff window for ',
    MEETUP_BODY_END:
      ' is wrapping up. Reply here or shoot me a text so we can link up for cash (or settle via Cash App / Venmo).',
    MEETUP_EXTENSION_NOTE:
      'No stress if life got busy—if you need a few extra days, just let me know. We just get payment wrapped up before pushing the site live.',
    RENEWAL_HEADER: 'Heads-Up',
    RENEWAL_SUBHEADER: 'Cash Pass Renewal',
    RENEWAL_TITLE: 'Your pass is coming up soon.',
    RENEWAL_BODY_START: 'Quick heads-up that your pass for ',
    RENEWAL_BODY_END:
      ' is coming due. Since nothing auto-drafts, just let me know which length you want next (3, 6, or 12 months) and we will keep things rolling.',
    RENEWAL_GRACE_NOTE:
      'There is always a 7-day grace window after your end date before anything pauses.',
    CTA_BUTTON: 'Open Your Portal',
    ...STANDARD_SIGNATURE,
  },

  CASH_PASS_RECEIPT: {
    HEADER: 'All Set',
    SUBHEADER: 'Cash Pass Active',
    HEADLINE: 'Got you locked in.',
    RECEIPT_TITLE: 'Receipt Details',
    PASS_LABEL: 'Pass:',
    PASS_SUFFIX: 'Cash Pass',
    AMOUNT_LABEL: 'Amount Received:',
    ACTIVE_THROUGH_LABEL: 'Active Through:',
    GREETING: 'Hey',
    BODY_START: 'Just letting you know I logged your cash pass payment for ',
    BODY_END: '. Nothing auto-drafts and no card is stored on file.',
    CTA_BUTTON: 'Open Your Portal',
    ...STANDARD_SIGNATURE,
  },

  // RE-ENGAGEMENT & ASSET NUDGES
  FOLLOW_UP: {
    HEADER: 'Build Status',
    SUBHEADER: 'Queue Check-In',
    TITLE: 'Still want to build this?',
    DIVIDER_TEXT: '— or —',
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
    TITLE: 'Waiting on your assets.',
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