/**
 * Everything the sport pages say and show. Edit this file to make the template yours: the name the
 * wordmark spells, the copy, the people in the phone screens and the brand-system panels.
 * Photos without a src show a soft gradient, so the template works before you add any.
 */
export const sportConfig = {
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
    headline: "The sports app that tells the story.",
    text: "HeiGin organises your group's sessions, keeps every score and turns each session into a short, funny story to share. Any sport, from five friends on a Thursday to the regulars at your padel club.",
    features: [
      { icon: "user", label: "Profile", text: "Your wins, your streaks and your form, from every group you play in." },
      { icon: "users", label: "Groups", text: "Five-a-side on Thursday, padel on Sunday. Every group in one place." },
      { icon: "calendar", label: "Organise", text: "Set up the next session, see who's in, who's out, and pick the teams." },
      { icon: "trophy", label: "Leaderboards", text: "Up against your group, not the world. See who's climbing the table." },
      { icon: "share", label: "Share", text: "A video starring whoever showed up. Missed it? You're not in it." },
    ],
  },
  profile: {
    name: "Noor",
    photo: "",
    meta: "4 groups · 46 sessions",
    groups: ["Night Shift FC", "Sunday Smash", "Early Birds"],
    stats: [
      { label: "Points", value: "19" },
      { label: "Wins", value: "5" },
      { label: "Turned up", value: "13", of: "14" },
    ],
    form: ["D", "L", "W", "W", "W"],
    streak: "3 wins in a row",
    table: { title: "Place in the table", note: "Up 4 since GW 8", points: [9, 8, 9, 7, 8, 6, 7, 5, 6, 4, 5, 3, 2, 2] },
  },
  group: {
    name: "Night Shift FC",
    next: { label: "Next game", date: "Thursday, 10 December", meta: "20:30 · Gameweek 15", going: 9, spots: 10 },
    cta: "I'm in",
    people: [
      { name: "Emma Fletcher", photo: "", status: "In" },
      { name: "Bea", photo: "", status: "In" },
      { name: "Jack", photo: "", status: "In" },
      { name: "Ryan", photo: "", status: "In" },
      { name: "Pete Mason", photo: "", status: "In" },
      { name: "Harry", photo: "", status: "Can't make it" },
    ],
  },
  splits: [
    {
      id: "organise",
      icon: "calendar",
      title: ["Get the", "group together."],
      text: "Set up the next session, see who's in and pick the teams, whether it's five-a-side with friends or the weekly games at your club.",
      screen: "group" as const,
      photo: "",
    },
    {
      id: "scores",
      icon: "trophy",
      title: ["Every score, kept."],
      text: "Results, streaks, personal bests and the table, in every sport you play. Clubs and boxes swap the chalkboard for HeiGin.",
      screen: "table" as const,
      /** A photo behind the phone: the chalkboard, the pitch, the club. */
      photo: "",
    },
  ],
  closing: {
    headline: ["The game ends.", "The story continues."],
    text: "Playing together every week keeps us fit and keeps us friends. HeiGin is here to keep those groups going.",
    cta: { label: "Get the app", href: "#download" },
    /** Faces on the stick figures, left to right. Empty ones show a coloured disc. */
    players: ["", "", "", "", "", ""],
  },
  brandSystem: {
    title: "The brand system",
    logo: { title: "A generative logo.", hint: "Drag to warp" },
    /** back: a photo of the phone's back (the sticker sits on top). Without one it shows a plain orange back. */
    flip: { title: ["Flip the phone,", "find the sticker."], hint: "Drag to turn", back: "" },
    icons: { title: ["From 2D icons", "to 3D gizmos."], set: ["trophy", "calendar", "users", "chart", "timer", "flag", "medal", "search", "share", "dumbbell"] },
    motion: {
      title: ["Composable animation,", "by hand or by AI."],
      /** One track per player: what they do, from and to (0 to 1 of the loop). */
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

export type SportConfig = typeof sportConfig;
