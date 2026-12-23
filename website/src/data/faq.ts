export interface FAQItem {
  question: string;
  answer: string;
}

export const homepageFAQ: FAQItem[] = [
  {
    question: "What does Aletheia AI do?",
    answer:
      "We are an AI engineering studio. We build our own products — Inscrape, Nirvana and SwarmScope — and we build for clients. If you need an MVP shipped, an AI product built, a full-stack platform engineered, a security audit or a blockchain application — we can take it from idea to production.",
  },
  {
    question: "What kind of projects can you build?",
    answer:
      "Anything that needs strong engineering. AI-powered products, SaaS platforms, web and mobile applications, data pipelines, multi-agent systems, blockchain applications, developer tools — you name it. Our own shipped products are the proof of our engineering depth, and we bring the same quality to every client project.",
  },
  {
    question: "How big is your team?",
    answer:
      "We are a lean, focused studio. Small team, big output. Every engineer ships to production. We keep the team tight so quality stays high — and we scale with trusted collaborators when projects need it.",
  },
  {
    question: "How do you approach MVP development?",
    answer:
      "We scope tightly, build fast and ship clean. We start by understanding the core problem and the simplest product that validates it. Then we design a scalable architecture — not throwaway code — and deliver a working product you can put in front of real users. Most MVPs ship within weeks, not months.",
  },
  {
    question: "What technologies do you work with?",
    answer:
      "We are polyglot engineers. Python, TypeScript, React, Next.js, Node.js, Go, Rust, Solidity — we pick the right tool for the job. On the AI side: PyTorch, LangChain, RAG pipelines, multi-agent systems, LLM APIs. Infrastructure: Docker, Kubernetes, AWS, GCP, Vercel. Databases: PostgreSQL, Redis, Neo4j, Pinecone.",
  },
  {
    question: "Where are you based?",
    answer:
      "Headquartered in Pune, India. We work with clients globally and all collaboration is conducted remotely. Time zones have never been a problem — we ship fast regardless.",
  },
];

export const contactFAQ: FAQItem[] = [
  {
    question: "What is the best way to get in touch?",
    answer:
      "The fastest way is to fill out the contact form on this page. We will respond within 24 hours on business days. For urgent inquiries, email us directly at support@aletheiaai.tech.",
  },
  {
    question: "Can I schedule a demo or discuss a project?",
    answer:
      "Absolutely. Submit a contact form request and let us know what you are looking for — whether it is a product demo for Inscrape, Nirvana or SwarmScope, or a conversation about a custom build. We will set up a call.",
  },
  {
    question: "Do you offer free trials for your products?",
    answer:
      "Yes. All three products have free tiers — Inscrape (100 requests/month), Nirvana (1,000 alerts/month) and SwarmScope (3 simulations/month). No credit card required to get started.",
  },
  {
    question: "What information should I include in my inquiry?",
    answer:
      "The more context the better. It helps to include what you are building (or want built), your timeline, tech preferences (if any) and budget range. Even a rough idea is enough to start the conversation — we help refine scope as part of our process.",
  },
  {
    question: "Where are you located?",
    answer:
      "Aletheia AI is headquartered in Pune, India. We work with clients globally and all onboarding, collaboration and support is conducted remotely.",
  },
];
