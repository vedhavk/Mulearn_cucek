export const buddy = {
  name: "μLearn Buddy",
  open: "Ask μLearn Buddy",
  close: "Close Buddy",
  title: "How can I help?",
  welcome: "Hey, fellow learner! I can help you find your crew.",
  help: {
    home: { text: "New here? Get to know the chapter, then join the crew on μLearn.", route: "/about", label: "Meet the chapter" },
    about: { text: "Think of the Course as four jetties. Start by joining, then choose something you'd like to learn.", route: "/home#crews", label: "Explore Interest Groups" },
    events: { text: "Looking for your next session? Check the upcoming events, then open one for the details.", route: "/events", label: "Browse events" },
    team: { text: "Need a hand finding your place in the chapter? The core team can help.", route: "/contact", label: "Contact the chapter" },
    contact: { text: "Use the contact form for chapter questions. For onboarding, the Join button takes you to μLearn.", route: "/about", label: "Learn about the chapter" },
    play: { text: "Try the quiz for a change of pace and see what you know about Kuttanad.", route: "/play/quiz", label: "Try the quiz" },
    quiz: { text: "Fancy a paddle after the quiz? Try alternating strokes to the beat in the race.", route: "/play", label: "Try the boat race" },
    privacy: { text: "You can learn how the site handles messages and game progress here.", route: "/contact", label: "Ask the chapter" },
    other: { text: "Let's find our way back to the chapter homepage.", route: "/home", label: "Go home" },
  },
  events: "Upcoming events",
  contact: "Get in touch",
};

export function buddyContext(path: string) {
  const { help } = buddy;
  if (path === "/home") return help.home;
  if (path === "/play/quiz") return help.quiz;
  if (path === "/play") return help.play;
  if (path === "/events" || path.startsWith("/events/")) return help.events;
  if (path === "/about") return help.about;
  if (path === "/team") return help.team;
  if (path === "/contact") return help.contact;
  if (path === "/privacy") return help.privacy;
  return help.other;
}
