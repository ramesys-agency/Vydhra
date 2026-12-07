// Single source of truth for the "Beyond ChatGPT: Become an AI Power User" workshop page.
// Event details, pricing, inclusions and FAQ copy all live here. Update this file, not page.tsx.
//
// ⚠️ Values marked PROVISIONAL must be confirmed by the organisers before promotion.

export const WORKSHOP = {
  title: "Beyond ChatGPT: Become an AI Power User",
  shortTitle: "AI Power User Workshop",
  tagline: "Stop Just Chatting. Start Getting Things Done.",
  supportingTagline: "Better Prompts. Smarter Tools. Real AI Workflows.",

  // Confirmed by Vydhra (2026-12-07): 14 Feb 2027, ₹99 inclusive of taxes.
  // The time slot was carried over from the previous date and has not been re-confirmed.
  dateLabel: "Sunday, 14 February 2027",
  dateShort: "14 Feb",
  dateShortWithYear: "14 Feb 2027",
  startsAt: "2027-02-14T11:00:00+05:30",
  endsAt: "2027-02-14T13:00:00+05:30",
  timeLabel: "11:00 AM – 1:00 PM IST",
  timezone: "IST",
  durationLabel: "2 Hours",
  format: "Live Online",

  // Display price in INR, inclusive of GST. The amount actually charged is computed by the backend
  // from the workshop course's pricing in the AdminDashboard (base ₹83.90 + 18% GST = ₹99.00).
  price: 99,
  priceNote: "incl. all taxes",

  // The workshop is sold through the same checkout as courses: a hidden course in the AdminDashboard
  // with this slug, and one batch for this date (its WhatsApp group link goes in the confirmation email).
  courseSlug: "ai-power-user-workshop",

  // e.g. "Zoom" or "Google Meet". null = show only "Live Online".
  meetingPlatform: null as string | null,

  // Allows search indexing. Date and price are confirmed.
  confirmed: true,

  whatsappNumber: "919477912256",
  supportEmail: "support@vydhra.com",

  // ── Conditional content: leave null until confirmed. null = not shown anywhere on the page. ──
  // e.g. "All registered attendees get access to the recording for 7 days after the session."
  recording: null as string | null,
  // e.g. "Attendees who join the live session receive a digital certificate of participation by email."
  certificate: null as string | null,
  // Official refund terms. null hides the refund FAQ.
  refundPolicyUrl: "/terms" as string | null,
  privacyPolicyUrl: "/privacy",
};

export const hasFee = WORKSHOP.price > 0;
export const payLabel = hasFee ? `Pay ₹${WORKSHOP.price} & Reserve My Seat` : "Reserve My Seat";

// Presenters as named by Vydhra. Only add designation/experience/photo once Vydhra supplies verified details.
export const PRESENTERS: { name: string; role?: string; photo?: string }[] = [
  { name: "Arshad" },
  { name: "Chirag" },
];

export const HERO_POINTS = [
  "Create clearer emails, reports and presentations",
  "Analyse information and work with data more efficiently",
  "Build reusable AI workflows for tasks you repeat",
];

export const BEFORE_AFTER = [
  {
    before: "Ask AI to write an email.",
    after: "Draft, critique, refine, and verify the message using a structured prompt loop.",
  },
  {
    before: "Keep using one long AI conversation for everything.",
    after: "Manage context, identify outdated instructions, and create structured handoffs.",
  },
  {
    before: "Generate an image again whenever something needs changing.",
    after: "Use AI with an editable design workflow to make targeted changes.",
  },
];

// `plain` is the plain-language explanation shown first; `title` stays as the technical label.
export const SKILLS = [
  {
    icon: "tune",
    title: "Advanced Prompt Engineering",
    plain: "Give AI clearer instructions, examples and feedback to improve the result.",
    text: "Use context, examples, structured instructions and iterative prompt loops instead of accepting the first answer.",
  },
  {
    icon: "layers",
    title: "Context Engineering",
    plain: "Give AI the right background and information so it can help with ongoing work.",
    text: "Learn why a longer chat isn't always better, and how to organise the information that matters for the task.",
  },
  {
    icon: "fact_check",
    title: "AI Reliability & Evaluation",
    plain: "Check AI outputs, verify important information and spot unsupported answers.",
    text: "Test prompts, question answers and check sources. AI is a helper: human review still matters.",
  },
  {
    icon: "assistant",
    title: "Reusable AI Assistants",
    plain: "Create repeatable instructions for tasks you perform regularly.",
    text: "For example, a set-up you reuse every week to prepare a recurring email or report, instead of re-typing the same prompt.",
  },
  {
    icon: "hub",
    title: "The AI Ecosystem",
    plain: "Understand which AI tool is useful for which kind of task.",
    text: "An overview of tools for writing, research, images, editable designs and coding. Tools and paid plans are not included.",
  },
  {
    icon: "smart_toy",
    title: "AI Agents",
    plain: "See how an AI system can use approved tools to complete steps, with human oversight.",
    text: "A prepared demonstration of how agents work. This is not a session on building a production agent.",
  },
];

export type DemoTool = "chatgpt" | "claude" | "gemini" | "canva" | "copilot";

export const DEMOS = [
  {
    icon: "mail",
    title: "Create a clearer professional email",
    text: "Watch an ordinary email go through drafting, critique, refinement and a final check before sending.",
    technique: "Prompt Loops",
    tools: [] as DemoTool[],
  },
  {
    icon: "forum",
    title: "Get better results from long AI conversations",
    text: "See how to organise context and continue the work without carrying confusing or outdated instructions forward.",
    technique: "Context Engineering",
    tools: [] as DemoTool[],
  },
  {
    icon: "inventory_2",
    title: "Build a reusable assistant for repeat tasks",
    text: "See how reusable instructions or an assistant can cut down on repeating the same prompts every time.",
    technique: "Reusable Assistants",
    tools: [] as DemoTool[],
  },
  {
    icon: "palette",
    title: "Create and edit a design with AI",
    text: "See a ChatGPT + Canva workflow create a poster, and which parts stay editable so you can change them without starting over.",
    technique: "AI Integrations",
    tools: ["chatgpt", "canva"] as DemoTool[],
  },
  {
    icon: "alt_route",
    title: "Choose the right AI tool for the job",
    text: "Practical differences between selected tools, explained using one real task as the example.",
    technique: "AI Tool Selection",
    tools: ["claude", "gemini", "copilot"] as DemoTool[],
  },
  {
    icon: "support_agent",
    title: "See an AI agent complete a multi-step task",
    text: "A controlled demonstration: an agent uses approved tools to look into a fictional customer issue, with a human approving each step.",
    technique: "AI Agents & Tool Use",
    tools: [] as DemoTool[],
  },
];

export const SYLLABUS = [
  {
    title: "Beyond Basic ChatGPT",
    minutes: 6,
    text: "Move beyond basic questions and use AI for meaningful everyday work.",
    detailLabel: "Includes",
    detail: "AI capabilities, choosing useful outcomes, and the workshop roadmap.",
  },
  {
    title: "Advanced Prompt Engineering",
    minutes: 18,
    text: "Prompt structure, context, examples, XML-style organisation, and iterative prompting.",
    detailLabel: "Featured example",
    detail: "Professional email prompt loop.",
  },
  {
    title: "Context Windows & Context Engineering",
    minutes: 10,
    text: "Context limits, long-chat challenges, conflicting instructions, and structured context handoffs.",
    detailLabel: "Featured example",
    detail: "Continuing a complex project in a fresh conversation.",
  },
  {
    title: "AI Reliability & Evaluation",
    minutes: 9,
    text: "Why AI makes mistakes, how to test prompts, verify important claims, and improve consistency.",
    detailLabel: "Featured example",
    detail: "Testing a reusable prompt across several situations.",
  },
  {
    title: "Projects, Skills & Reusable AI Assistants",
    minutes: 15,
    text: "Reusable instructions, organised project context, and task-specific AI capabilities.",
    detailLabel: "Featured example",
    detail: "Turning a repeated email-writing process into a reusable assistant workflow.",
  },
  {
    title: "Choosing the Right AI Tools",
    minutes: 12,
    text: "The strengths and appropriate uses of different AI tools. An ecosystem overview, not a full training course on every tool.",
    topics: [
      "ChatGPT and Claude for general AI assistance",
      "Gemini for multimodal and image-related capabilities",
      "Canva for editable design",
      "Research-enabled AI tools for evidence gathering",
      "VS Code, GitHub and GitHub Copilot for developer workflows",
    ],
  },
  {
    title: "AI Integrations & Smart Workflows",
    minutes: 13,
    text: "How AI becomes more useful when connected to the tools where you actually work, and the difference between a one-off prompt and a repeatable process.",
    detailLabel: "Featured example",
    detail: "ChatGPT and Canva editable design workflow.",
  },
  {
    title: "AI Agents",
    minutes: 12,
    text: "The difference between chatbots, workflows, and agents, including permissions, approval, and safety considerations.",
    detailLabel: "Featured example",
    detail: "A prepared tool-using agent investigating a fictional customer issue.",
  },
  {
    title: "Key Takeaways",
    minutes: 5,
    text: "Review the most useful skills and leave with a practical starting plan.",
  },
] as {
  title: string;
  minutes: number;
  text: string;
  detailLabel?: string;
  detail?: string;
  topics?: string[];
}[];

export const TIMING = {
  teaching: SYLLABUS.reduce((s, m) => s + m.minutes, 0), // 100
  flexibility: 5,
  qa: 15,
};

export const AUDIENCE = [
  {
    icon: "school",
    title: "Students & Freshers",
    text: "Use AI to improve learning, research, career preparation, project planning, and problem-solving.",
  },
  {
    icon: "work",
    title: "Working Professionals",
    text: "Improve communication, documentation, planning, analysis, and everyday productivity.",
  },
  {
    icon: "brush",
    title: "Freelancers & Creators",
    text: "Create content, refine designs, manage client communication, and reuse successful workflows.",
  },
  {
    icon: "storefront",
    title: "Entrepreneurs & Business Owners",
    text: "See how AI can support customer communication, business decisions, research, and operational efficiency.",
  },
];

export const INCLUSIONS = [
  { icon: "live_tv", text: "Live online workshop" },
  { icon: "slideshow", text: "Practical AI demonstrations" },
  { icon: "tune", text: "Advanced prompting techniques" },
  { icon: "layers", text: "Context engineering and reliability concepts" },
  { icon: "hub", text: "AI tool ecosystem overview" },
  { icon: "smart_toy", text: "Introduction to reusable assistants and AI agents" },
  { icon: "question_answer", text: "Audience questions and discussion" },
];

// Set confirmed: true only once the resource is prepared and will actually be delivered.
export const OPTIONAL_RESOURCES = [
  { icon: "description", text: "Reusable prompt templates", confirmed: false },
  { icon: "swap_horiz", text: "Context handoff template", confirmed: false },
  { icon: "checklist", text: "AI Power User checklist", confirmed: false },
  { icon: "rule", text: "Prompt testing checklist", confirmed: false },
  { icon: "replay", text: "Workshop recording", confirmed: WORKSHOP.recording !== null },
  { icon: "workspace_premium", text: "Certificate of participation", confirmed: WORKSHOP.certificate !== null },
];

export type Faq = { q: string; a: string; link?: { href: string; label: string } };

export const FAQS: Faq[] = [
  {
    q: "Do I need coding knowledge?",
    a: "No. This workshop is designed for students, professionals, freelancers, and business owners. No programming knowledge is required.",
  },
  {
    q: "Do I need previous AI experience?",
    a: "Basic familiarity with ChatGPT, Gemini, or another AI assistant is helpful. The session introduces advanced techniques using understandable examples.",
  },
  {
    q: "Is this a hands-on workshop?",
    a: "It is a live, presentation-led workshop featuring practical demonstrations and opportunities for audience interaction. You can try the techniques afterward.",
  },
  {
    q: "Which AI tools will be covered?",
    a: "We will discuss ChatGPT, Claude, Gemini, Canva, GitHub Copilot, and other relevant tools. Selected workflows will be demonstrated, but this is not a full training course for every product.",
  },
  {
    q: "Will we build an AI agent?",
    a: "You will learn how agents work and see a prepared demonstration. Building a production-grade agent is not part of this introductory two-hour session.",
  },
  {
    q: "Do I need paid AI subscriptions?",
    a: "No paid subscription is required to understand the workshop concepts. Some demonstrated features may depend on the presenter's account, tool availability, or paid access.",
  },
  {
    q: "Can I ask questions during the session?",
    a: "Yes. There will be opportunities for brief questions and a dedicated discussion period toward the end.",
  },
  {
    q: "How will I receive the joining details?",
    a: "As soon as your payment is confirmed, we email you a confirmation with a link to the workshop WhatsApp group. The session joining details are shared in that group.",
  },
  {
    q: "Is the ₹99 fee inclusive of taxes?",
    a: "Yes. ₹99 is the total you pay, including GST. You'll receive a receipt by email after payment.",
  },
  ...(WORKSHOP.recording ? [{ q: "Will a recording be available?", a: WORKSHOP.recording }] : []),
  ...(WORKSHOP.certificate ? [{ q: "Will I receive a certificate?", a: WORKSHOP.certificate }] : []),
  ...(WORKSHOP.refundPolicyUrl
    ? [
        {
          q: "What is the refund policy?",
          a: "Refunds are handled under the Refund & Cancellation Policy in our Terms & Conditions.",
          link: { href: WORKSHOP.refundPolicyUrl, label: "Read the refund policy" },
        },
      ]
    : []),
];
