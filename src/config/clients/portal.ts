/* src/config/clients/portal.ts */

export const PORTAL_COPY = {
  header: {
    signOut: "SIGN OUT",
    signingOut: "SIGNING OUT...",
    returnToHq: "Return to HQ",
    updateProfile: "Update Profile",
    billingPlans: "Billing & Plans",
    alertsTitle: "System Alerts",
    inboxZero: "Inbox Zero.",
    viewThread: "View Thread",
  },
  sidebar: {
    title: "PORTAL",
    switchWorkspace: "Switch Workspace",
  },
  nav: {
    dashboard: "Dashboard",
    storefront: "Live Storefront",
    vault: "Media Vault",
    network: "Share & Grow",
    tools: "Business Tools",
    billing: "Billing & Plans",
    support: "Support Desk",
  },
  trafficCop: {
    loading: "Authenticating Workspace...",
    adminBadge: "Admin Override • All Active Workspaces",
    selectTitle: "Select Your Workspace",
    selectSubtitle: "Choose a workspace below to jump in.",
    adminSubtitle: "Select any storefront to inspect its client portal.",
    connectLabel: "Open Workspace",
    emptyTitle: "No Active Workspaces",
    emptyBody:
      "Your email is signed in, but we don't see an active storefront attached to it yet. If you just applied or arranged a Cash Pass, hang tight while Courtney activates your workspace—or reach out anytime.",
    returnHome: "Return Home",
  },
  dashboard: {
    eyebrow: "Powered by Alternative Solutions",
    welcomeTitle: "Welcome back",
    welcomeSubtitle: "Everything you need to run and grow your storefront—all in one place.",
    visitLiveSite: "View Live Site",
    editStorefront: "Edit Storefront",
    workspaceStatusTitle: "Workspace Status",
    projectStatusLabel: "Project Status",
    webAddressLabel: "Web Address",
    activePlanLabel: "Active Plan",
    pendingSetup: "Pending Setup",
    copyLink: "Copy",
    copiedLink: "Copied",
    supportDeskTitle: "Support Desk",
    viewAll: "View All",
    inboxZero: "Inbox Zero",
    inboxZeroCta: "Need something? Send a note",
    ticketInReview: "In Review",
    ticketResolved: "Resolved",
    dispatchTitle: "Platform Dispatch",
    dispatchLatest: "Latest",
    dispatchFeed: "Feed",
    dispatchEmpty: "All systems nominal.",
    subdomainNote: "Custom .com available on Pro",
    messages: {
      welcome: {
        id: 'msg-1',
        sender: "Courtney",
        time: "Just now",
        body: "Hey, I am so pumped you're here. Poke around your Live Storefront, drop photos into the Media Vault, and hit me up in Support if you need anything!",
      },
      returning: {
        id: 'msg-2',
        sender: "Courtney",
        time: "Just now",
        body: "Hey, nothing new today! Just wanted to say hi and see how it's going. Let me know if you need anything!",
      },
    },
  },
  helpGuide: {
    title: "Quick Tour",
    subtitle: "Where everything lives",
    intro:
      "Here is a quick breakdown of where everything lives in your workspace. If you can't find something, just hit me up in the Support Desk!",
    sections: [
      {
        id: "storefront",
        title: "Live Storefront",
        desc: "Preview your live site side-by-side and update your text, hours, services, or menu items whenever you need.",
      },
      {
        id: "vault",
        title: "Media Vault",
        desc: "Drop high-res photos, logos, and documents into your shared vault so we have everything organized in one place.",
      },
      {
        id: "network",
        title: "Share & Grow",
        desc: "Download your permanent scan-tracked QR sticker for cards and flyers, plus upcoming referral perks.",
      },
      {
        id: "tools",
        title: "Business Tools",
        desc: "Check your live website visitors, see where people found you, and unlock new add-on tools as your business grows.",
      },
      {
        id: "billing",
        title: "Billing & Plans",
        desc: "View your active plan, check renewal dates or Cash Pass status, connect a custom domain, and download receipts.",
      },
      {
        id: "support",
        title: "Support Desk",
        desc: "Got a question, spotted a glitch, or want to plan an upgrade? Drop a message here straight to Courtney's inbox.",
      },
    ],
  },
  vault: {
    title: "Media Vault",
    subtitle: "Raw Assets & Documents",
    retentionNotice:
      "Just a heads up: this vault is a shared staging area for us to pass files back and forth, not where your live website images are hosted! Drop your raw photos here, and I'll wire them up to your live storefront on my end. Unused raw files are purged after 30 days.",
    uploadBtn: "Upload Files",
    dragDrop: "Drag & Drop",
    emptyState: "No raw files in the vault.",
  },
  storefront: {
    title: "Content Manager",
    subtitle: "Live Database Sync",
    vibeCheckTitle: "Looking for a bigger change?",
    vibeCheckBody:
      "This editor handles day-to-day text, hours, and service updates. If you want to restructure your layout, add new pages, or shift the design aesthetic, drop me a note in Support and we'll map it out.",
    unlockConfirm:
      "Hold up! You are unlocking the live editor. Anything you publish here updates your live website immediately. Ready to dive in?",
    unlockedNotice:
      "Live Editor Unlocked. Published changes go straight to your live storefront.",
    desktopTitle: "Desktop Recommended",
    desktopBody: "The side-by-side live preview works best on a larger screen.",
  },
  billing: {
    title: "Billing & Plans",
    subtitle: "Hosting, Passes & Custom Domain",
    stripeManageTitle: "Manage Subscription & Billing",
    stripeManageBody:
      "Securely update your card, upgrade your plan, download tax receipts, or manage your subscription through our billing portal.",
    stripeManageNotice: "Upgrades and changes take effect immediately.",
    cashPassTitle: "Prepaid Cash Pass",
    cashPassBadge: "Cash Pass • No Auto-Pay",
    barterTitle: "Partner Trade Agreement",
    barterBadge: "Trade Partner • No Auto-Pay",
    cashPassBody:
      "Your hosting is covered upfront with zero automatic drafts. When you're ready to renew or upgrade to Pro for a custom domain, tap the button below and we'll settle up.",
    barterBody:
      "Your hosting is covered under an active trade agreement with Alternative Solutions. Reach out in Support anytime you want to adjust your tier or connect a custom domain.",
    cashPassOptionsTitle: "Prepaid Cash Pass Options",
    cashPassUpgradeNote:
      "Want a custom .com mid-pass? Upgrade anytime by covering the $10/mo difference for the remaining months on your pass. You always buy and own your domain.",
    graceNotice:
      "Renewal reminders go out 14 days before your paid-through date, with a 7-day grace window.",
    renewBtn: "Renew or Upgrade Pass",
    passOptions: [
      { months: 3, label: "3-Month Pass", tag: "Flexible", standardPrice: 15, proPrice: 45 },
      { months: 6, label: "6-Month Pass", tag: "Recommended", standardPrice: 30, proPrice: 90 },
      { months: 12, label: "12-Month Pass", tag: "Best Value", standardPrice: 60, proPrice: 180 },
    ],
  },
  support: {
    title: "Help & Support",
    subtitle: "Direct line to Courtney. Let's get things sorted.",
    ticketTitle: "How can I help?",
    ticketBody:
      "Whether you need a quick fix, spotted a weird glitch, or want to brainstorm a new feature, drop it here and it goes straight to my inbox.",
    categories: [
      { id: 'question', label: 'Just a Question', description: 'General inquiries, minor content updates, or "how-to" help.' },
      { id: 'broken', label: 'Something Broke', description: 'Glitches, display errors, or something is malfunctioning.' },
      { id: 'idea', label: 'Big New Idea', description: 'Scope out a custom upgrade, new page, or structural shift.' },
      { id: 'update', label: 'Business Update', description: 'Share a win, a milestone, or just tell me how things are going!' },
    ],
    topics: [
      'Live Storefront',
      'Client Portal',
      'Billing & Subscription',
      'Custom Domain',
      'Custom Upgrade / Expansion',
      'Other',
    ],
    btnSend: "Send Message",
    btnSending: "Sending...",
    btnSent: "Message Sent!",
    expectTitle: "What to Expect",
    expectBody:
      "I usually review and reply to general questions within 24 hours. If we're mapping out a big upgrade or a custom build, we'll hash out a clear timeline together before diving in.",
    emergencyTitle: "Real Emergencies",
    emergencyBody:
      "If your website goes completely offline or something is seriously broken, flag it as 'Something Broke'. This flags your message immediately so we can put out the fire fast.",
    historyTitle: "Message History",
    historyEmpty: "You haven't sent any messages yet.",
  },
  network: {
    title: "Share & Grow",
    subtitle: "QR Stickers & Referral Perks",
    qrStudio: {
      title: "The QR Studio",
      headline: "Your permanent digital sticker.",
      description:
        "This QR code links straight to your live website. Since I handle the routing under the hood, this code is yours forever—even if you change your web address later, it'll never break. Tweak the vibe below, download the high-res PNG, and slap it on business cards, flyers, or window decals.",
      liveRoute: "Live Route:",
      controls: {
        classic: "Classic",
        inverse: "Inverse",
        primary: "Primary",
        secondary: "Secondary",
        transparent: "Transp.",
        toggleLogo: "Logo",
        toggleName: "Name",
      },
      downloadBtn: "Download Print Asset",
      downloadingBtn: "Downloading...",
    },
    referral: {
      constructionTitle: "Building The Engine",
      constructionDesc:
        "Pardon the dust! We are actively wiring up this referral program so you can earn free hosting by bringing other builders into the community. Check back soon.",
      agreementTitle: "The Trade Agreement",
      agreementHeadline: "Share the love.",
      agreementHighlight: "Unlock free hosting.",
      agreementDesc:
        "Bring another business owner on board and I cover your hosting for a month. No points, no tiers, no hoops. One for one. Pass your code to a friend—they get their first month free, and your next month is on me.",
      uplinkTitle: "Your Referral Code",
      btnCopy: "Copy Code",
      btnCopied: "Copied to Clipboard",
      uplinkHint:
        "They can enter this code during checkout to get their first month completely free.",
      ledgerTitle: "Referral Tracker",
      activeNodes: "Active Referrals",
      activeNodesSub: "Cleared Invoices",
      pendingLinks: "Pending Referrals",
      pendingLinksSub: "Awaiting 30-Day Clear",
      totalEarned: "Total Free Months Earned:",
    },
  },
  businessTools: {
    title: "Business Tools",
    subtitle: "Your website is the starting line—this is where your toolkit grows.",
    bannerTitle: "The Innovation Lab",
    bannerBody:
      "We're building practical, plug-and-play tools designed specifically for local business owners. As we release new upgrades—from live traffic insights to booking flows and connected apps—they'll unlock right here inside your workspace without monthly software bloat.",
    bannerStatus: "The Innovation Lab",
    unlockedCounter: "1 Live Tool Unlocked",
    toolkitHeading: "Your Workspace Toolkit",
    toolkitHint: "Click any live tool to launch it",
    backToHub: "Back to Business Tools",
    comingSoonTag: "In Active Development",
    analytics: {
      badge: "Live Tool • Unlocked",
      title: "Traffic & Insights",
      subtitle:
        "Plain-English visitor activity, mobile share, busiest hours, and where people found your website.",
      cardDesc:
        "See who's visiting your site, where they came from (QR scans, Google, social), mobile vs. desktop split, and your busiest hours—with one-click printable snapshots.",
      openBtn: "Open Tool",
      printBtn: "Print Report",
      pulseSubtitle:
        "Hover anywhere along the curve to see exact visitor activity for each time window.",
      emptyTip:
        "No visits recorded in this window yet—try switching to 30D, or grab your scan-tracked QR code in Share & Grow to start tracking scans.",
    },
    cards: [
      {
        id: "modules",
        title: "Storefront Add-Ons",
        desc: "Plug-and-play capabilities you can switch on as your business grows—from menus and catalogs to custom intake flows.",
      },
      {
        id: "integrations",
        title: "Connected Apps",
        desc: "Clean bridges to the tools you already rely on like Toast, HoneyBook, Square, and calendars.",
      },
      {
        id: "early-access",
        title: "Early Access",
        desc: "Test-drive new business tools before public launch and help shape what gets built next.",
      },
    ],
  },
};