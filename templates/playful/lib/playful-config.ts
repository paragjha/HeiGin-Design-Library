/**
 * Everything the playful pages say and show: a landing page for a quirky team to-do app. Edit this file to make the template yours: the name the
 * wordmark spells, the copy, the people in the phone screens and the brand-system panels.
 * Photos without a src show a soft gradient, so the template works before you add any.
 */
export const playfulConfig = {
  brand: {
    /** The wordmark spells this, one warped letter each. Any length works; 4 to 8 letters reads best. */
    name: "HEIGIN",
    /** Changes the warp pattern. Pick the seed you like best on the generative-logo panel. */
    seed: 7,
    accent: "#ff3b0a",
  },
  nav: {
    secondary: { label: "Read the manifesto", href: "#manifesto" },
    primary: { label: "I have an account", href: "#sign-in" },
  },
  hero: {
    headline: "The to-do app that throws you a party.",
    text: "HeiGin plans your team's week, keeps score of everything you ship and turns every Friday into a short, silly recap video. Any team, from three founders at a kitchen table to the forty people in your studio.",
    features: [
      { icon: "user", label: "Profile", text: "Your ships, your streaks and your form, from every crew you're in." },
      { icon: "users", label: "Crews", text: "Design on Monday, growth on Thursday. Every crew in one place." },
      { icon: "calendar", label: "Plan", text: "Line up the week, see who's on what and split the work fairly." },
      { icon: "trophy", label: "Leaderboards", text: "Up against your crew, not the industry. See who's climbing the board." },
      { icon: "share", label: "Recap", text: "A Friday video starring whoever shipped. Didn't ship? You're not in it." },
    ],
  },
  profile: {
    name: "Ama",
    photo: "",
    meta: "3 crews · 46 weeks",
    groups: ["Tiny Rockets", "Growth Goblins", "Night Owls"],
    stats: [
      { label: "Points", value: "19" },
      { label: "Shipped", value: "57" },
      { label: "Showed up", value: "13", of: "14" },
    ],
    /** One letter per Friday, oldest first. "S" (shipped) is highlighted. */
    form: { label: "Last 5 Fridays", results: ["M", "S", "M", "S", "S"], win: "S" },
    streak: "2 Fridays shipped",
    table: { title: "Place on the board", note: "Up 4 since week 8", points: [9, 8, 9, 7, 8, 6, 7, 5, 6, 4, 5, 3, 2, 2] },
  },
  group: {
    name: "Tiny Rockets",
    next: { label: "Next demo day", date: "Friday, 11 December", meta: "16:00 · Week 15", going: 9, spots: 10 },
    cta: "I'm shipping",
    whoLabel: "Who's shipping",
    people: [
      { name: "Emma Fletcher", photo: "", status: "Shipping", in: true },
      { name: "Bea", photo: "", status: "Shipping", in: true },
      { name: "Jack", photo: "", status: "Shipping", in: true },
      { name: "Ryan", photo: "", status: "Shipping", in: true },
      { name: "Pete Mason", photo: "", status: "Shipping", in: true },
      { name: "Harry", photo: "", status: "Still debugging", in: false },
    ],
    /** The leaderboard screen: two headline numbers, then the column names. */
    board: {
      stats: [
        { label: "Quarter", value: "Q4" },
        { label: "Week", value: "14" },
      ],
      columns: { name: "Teammate", count: "Ships", points: "Pts" },
    },
  },
  splits: [
    {
      id: "plan",
      icon: "calendar",
      title: ["Get the", "crew in sync."],
      text: "Line up the week, see who's on what and split the work, whether it's three founders or a whole studio.",
      screen: "group" as const,
      photo: "",
    },
    {
      id: "board",
      icon: "trophy",
      title: ["Every ship, counted."],
      text: "Tasks shipped, streaks, personal bests and the board, across every crew you're in. Teams swap the sticky-note wall for HeiGin.",
      screen: "table" as const,
      /** A photo behind the phone: your team, your office, your wall of sticky notes. */
      photo: "",
    },
  ],
  closing: {
    headline: ["The sprint ends.", "The story continues."],
    text: "Shipping together every week keeps a team sharp and keeps it a team. HeiGin is here to keep the streak going.",
    cta: { label: "Get the app", href: "#download" },
    /** Faces on the stick figures, left to right. Empty ones show a coloured disc. */
    crew: ["", "", "", "", "", ""],
  },
  brandSystem: {
    title: "The brand system",
    logo: { title: "A generative logo.", hint: "Drag to warp" },
    /** back: a photo of the phone's back (the sticker sits on top). Without one it shows a plain orange back. */
    flip: { title: ["Flip the phone,", "find the sticker."], hint: "Drag to turn", back: "" },
    icons: { title: ["From 2D icons", "to 3D gizmos."], set: ["trophy", "calendar", "users", "chart", "timer", "flag", "medal", "search", "share", "rocket"] },
    motion: {
      title: ["Composable animation,", "by hand or by AI."],
      /** One track per figure: what they do, from and to (0 to 1 of the loop). */
      tracks: [
        { action: "run", from: 0.05, to: 0.55 },
        { action: "raise", from: 0.1, to: 0.7 },
        { action: "run", from: 0.0, to: 0.45 },
        { action: "run", from: 0.2, to: 0.6 },
        { action: "run", from: 0.15, to: 0.75 },
        { action: "trudge", from: 0.3, to: 1 },
      ],
      seconds: 6,
    },
  },
};

export type PlayfulConfig = typeof playfulConfig;
