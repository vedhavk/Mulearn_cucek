export type CampusCrew = {
  name: string;
  description?: string;
  memberCount?: number;
  icon?: string;
  lead?: string;
  mentor?: string;
};

// Public-facing group information verified in CUCEK's IG Chapters tab.
export const crewSnapshotDate = "14 December 2026";
export const crewSnapshot: CampusCrew[] = [
  {
    name: "Devops", memberCount: 2,
    description: "A community focused on modern software development and deployment practices. Explore Git, CI/CD, Docker, cloud platforms, automation, monitoring, and deployment while learning how development and operations work together.",
  },
  {
    name: "Entrepreneurship", memberCount: 1,
    description: "A community for students interested in entrepreneurship, startups, innovation, and business. Explore idea generation, problem-solving, business models, marketing, leadership, funding, and startup development while turning ideas into real-world solutions through collaboration and hands-on activities.",
  },
  {
    name: "Cyber Security", memberCount: 2,
    description: "A learning community for students interested in protecting systems, networks, applications, and data. Explore ethical hacking, network security, web security, cryptography, digital forensics, and cybersecurity fundamentals through practical learning.",
  },
  {
    name: "Mobile Development", memberCount: 0,
    description: "A space for students interested in developing mobile applications for Android and iOS. Learn mobile development frameworks, UI design, APIs, databases, and best practices while building real-world applications.",
  },
  {
    name: "AI", memberCount: 2,
    description: "An Interest Group for exploring Artificial Intelligence concepts and applications. Learn machine learning, deep learning, generative AI, computer vision, NLP, and AI-powered solutions through practical projects.",
  },
  {
    name: "Data Structures and Algorithm", memberCount: 5,
    description: "A community dedicated to strengthening problem-solving skills through Data Structures and Algorithms. Practice fundamental data structures, algorithms, complexity analysis, competitive programming, and coding interview problems together.",
  },
  { name: "Web Development", memberCount: 2 },
  {
    name: "Internet Of Things (IOT) And Robotics", memberCount: 2,
    description: "A space for exploring the Internet of Things and connected systems. Learn about sensors, microcontrollers, embedded systems, communication protocols, automation, and IoT applications through hands-on projects.",
  },
];
