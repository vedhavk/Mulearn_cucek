export type CampusCrew = {
  code: string;
  name: string;
  description?: string;
  memberCount?: number;
};

// Saved chapter names and descriptions for when the public API is unavailable.
export const crewSnapshot: CampusCrew[] = [
  {
    code: "DOP", name: "Devops",
    description: "A community focused on modern software development and deployment practices. Explore Git, CI/CD, Docker, cloud platforms, automation, monitoring, and deployment while learning how development and operations work together.",
  },
  {
    code: "ENT", name: "Entrepreneurship",
    description: "A community for students interested in entrepreneurship, startups, innovation, and business. Explore idea generation, problem-solving, business models, marketing, leadership, funding, and startup development while turning ideas into real-world solutions through collaboration and hands-on activities.",
  },
  {
    code: "CYB", name: "Cyber Security",
    description: "A learning community for students interested in protecting systems, networks, applications, and data. Explore ethical hacking, network security, web security, cryptography, digital forensics, and cybersecurity fundamentals through practical learning.",
  },
  {
    code: "MOB", name: "Mobile Development",
    description: "A space for students interested in developing mobile applications for Android and iOS. Learn mobile development frameworks, UI design, APIs, databases, and best practices while building real-world applications.",
  },
  {
    code: "AI", name: "AI",
    description: "An Interest Group for exploring Artificial Intelligence concepts and applications. Learn machine learning, deep learning, generative AI, computer vision, NLP, and AI-powered solutions through practical projects.",
  },
  {
    code: "DSA", name: "Data Structures and Algorithm",
    description: "A community dedicated to strengthening problem-solving skills through Data Structures and Algorithms. Practice fundamental data structures, algorithms, complexity analysis, competitive programming, and coding interview problems together.",
  },
  { code: "WEB", name: "Web Development" },
  {
    code: "IOT", name: "Internet Of Things (IOT) And Robotics",
    description: "A space for exploring the Internet of Things and connected systems. Learn about sensors, microcontrollers, embedded systems, communication protocols, automation, and IoT applications through hands-on projects.",
  },
];
