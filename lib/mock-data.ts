export type PulseType = "good" | "tired" | "quiet" | "need_support";

export const currentUser = {
  id: "ana",
  name: "Ana",
};

export const todayPulse = {
  type: "good" as PulseType,
  emoji: "💚",
  submittedAt: "8:14 AM",
  note: "Steady enough to check in and keep space open for anyone who needs company later.",
};

export const dailyPrompt = {
  title: "One honest line is enough.",
  prompt:
    "What feeling has been quiet all week but keeps asking for your attention today?",
};

export const members = [
  {
    id: "ana",
    name: "Ana",
    initials: "AN",
    pulseType: "good" as PulseType,
    emoji: "💚",
    message: "Ready to listen tonight if anyone needs a quiet chat.",
    lastSeen: "now",
  },
  {
    id: "ben",
    name: "Ben",
    initials: "BE",
    pulseType: "need_support" as PulseType,
    emoji: "❤️",
    message: "Rough morning. Trying not to disappear today.",
    lastSeen: "5m ago",
  },
  {
    id: "mika",
    name: "Mika",
    initials: "MI",
    pulseType: "quiet" as PulseType,
    emoji: "🤍",
    message: "Keeping things low-volume, but I am around.",
    lastSeen: "18m ago",
  },
  {
    id: "jo",
    name: "Jo",
    initials: "JO",
    pulseType: "tired" as PulseType,
    emoji: "💛",
    message: "Battery is low. I can reply later tonight.",
    lastSeen: "34m ago",
  },
];

export const conversations = [
  {
    id: "m1",
    senderId: "ben",
    content: "Thanks for checking in. I do not need fixing right now, just company.",
    time: "7:42 PM",
    reactions: [{ emoji: "🤍", count: 1 }],
  },
  {
    id: "m2",
    senderId: "ana",
    content: "That works. I can stay here and keep things simple with you.",
    time: "7:44 PM",
    reactions: [{ emoji: "🤗", count: 1 }],
  },
  {
    id: "m3",
    senderId: "ben",
    content: "Simple is good. Today already feels too loud.",
    time: "7:46 PM",
    reactions: [
      { emoji: "🫶", count: 1 },
      { emoji: "💛", count: 1 },
    ],
  },
];
