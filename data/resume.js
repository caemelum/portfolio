/*
 * Edit this file to update the resume. The presentation and all rendered text
 * live in index.html, css/, and js/app.js.
 */
window.resumeData = {
  basics: {
    name: "Carmelo Marc D. Balsarza",
    role: "Fourth-Year Computer Engineering Student",
    summary:
      "Fourth-year Computer Engineering student and academic scholar with training in computer systems, networking, cybersecurity, and web development. Seeking an on-the-job training opportunity beginning January 2027 to apply technical knowledge and contribute to organizational operations.",
    availability: "Seeking on-the-job training beginning January 2027",
    location: "Legazpi City, Albay",
    email: "carmelo.balsarza@gmail.com",
    profiles: [],
    canonicalUrl: "https://caemelum.github.io/portfolio/",
    pdfAvailable: true
  },
  sectionLabels: {
    experience: "Experience & Leadership",
    projects: "Projects",
    skills: "Skills",
    education: "Education",
    eligibility: "Eligibility",
    training: "Selected Training & Certificates"
  },
  experience: [
    {
      id: "research-assistant",
      title: "Part-Time Research Assistant",
      date: "Aug – Sep 2025",
      organization: "Marilou D. Balsarza (BPO Agent)"
    },
    {
      id: "icpep-vice-president",
      title: "Internal Vice President",
      date: "AY 2025 – 2026",
      organization:
        "Institute of Computer Engineers of the Philippines Student Edition (ICpEP-SE) | UST–Legazpi"
    }
  ],
  projects: [
    {
      "id": "passwordchecker",
      "title": "Pass Checker",
      "subtitle": "Password Security Analysis Tool",
      "technologies": [
        "Python",
        "Tkinter",
        "Streamlit",
        "REST API",
        "Cybersecurity"
      ],
      "description": "Built a password analyzer with strength checks and a generator, using the Have I Been Pwned API (k-anonymity) to detect breached passwords."
    },
    {
      "id": "file-autosorter",
      "title": "AutoSort",
      "subtitle": "Automated File Organization System",
      "technologies": [
        "Python",
        "CustomTkinter",
        "Multithreading",
        "SHA-256",
        "System Automation"
      ],
      "description": "Built a desktop app that automatically sorts downloaded files, with backups, integrity checks, and batch undo, packaged as a Windows executable."
    },
    {
      "id": "neonindex",
      "title": "NeonIndex",
      "subtitle": "Cyberpunk Project Tracker and File Organizer",
      "technologies": [
        "Node.js",
        "Express",
        "JavaScript",
        "File System Automation"
      ],
      "description": "Built a localhost-only app that tracks projects and organizes files safely, with preview-before-apply, duplicate detection, and undo."
    },
    {
      "id": "sumward",
      "title": "Sumward",
      "subtitle": "Pixel-Art Educational Math Platformer",
      "technologies": [
        "JavaScript",
        "HTML5 Canvas",
        "Web Audio API"
      ],
      "description": "Built a pixel-art platformer that teaches arithmetic, with adaptive difficulty based on player accuracy."
    },
    {
      "id": "resume-website",
      "title": "Personal Portfolio Website",
      "subtitle": "Interactive résumé and portfolio",
      "technologies": [
        "HTML5",
        "CSS3",
        "JavaScript",
        "GitHub Pages"
      ],
      "description": "Built a responsive, data-driven portfolio with light and dark themes and interactive features, deployed on GitHub Pages."
    }
  ],
  skills: [
    {
      id: "programming-web",
      name: "Programming & Web",
      items: ["Basic C++, Java, Python", "HTML and CSS"]
    },
    {
      id: "it-productivity",
      name: "IT & Productivity",
      items: ["Network configuration and setup", "Microsoft Office and Excel"]
    },
    {
      id: "documentation-ai",
      name: "Documentation & AI",
      items: [
        "Technical writing",
        "Generative AI tools for software development",
        "Prompt engineering"
      ]
    }
  ],
  education: [
    {
      id: "ust-legazpi",
      institution: "University of Santo Tomas – Legazpi",
      date: "2023 – Present",
      qualification: "Bachelor of Science in Computer Engineering | Fourth Year",
      distinction:
        "Academic Scholar: AY 2023–2024 (2nd semester), AY 2025–2026 (both semesters), and AY 2026–2027 (1st semester)."
    },
    {
      id: "legazpi-city-science-high-school",
      institution: "Legazpi City Science High School",
      date: "2021 – 2023",
      qualification: "Senior High School – STEM | Graduated with Honors"
    }
  ],
  eligibility: [
    {
      id: "career-service-professional",
      title: "Career Service Professional Eligibility",
      date: "Aug 2025",
      issuer: "Civil Service Examination",
      detail: "Rating: 88.27%"
    }
  ],
  training: [
    {
      id: "tesda-2026",
      provider: "TESDA",
      date: "2026",
      title:
        "Introduction to CSS; Installing and Configuring Computer Systems; Maintaining Computer Systems and Networks; Setting Up Computer Networks; Setting Up Computer Servers (60 hours total)"
    },
    {
      id: "cisco-network-defense",
      provider: "Cisco Networking Academy / DICT-ITU",
      date: "2025",
      title: "Network Defense and Endpoint Security (54 hours total)"
    },
    {
      id: "adobe-firefly",
      provider: "DICT",
      date: "2026",
      title: "Generative AI using Adobe Firefly (3 hours)"
    },
    {
      id: "bosh",
      provider: "Think Safe Training, Consultancy and Services Corp.",
      date: "2025",
      title: "Basic Occupational Safety and Health (BOSH) Training (40 hours)"
    }
  ]
};
