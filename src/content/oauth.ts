/** What an OAuth app can ask for (serika-dev-backend, utils/oauthUtils.js). */
export const OAUTH_SCOPES = [
  { id: "profile", label: "Profile", description: "Username, avatar and public profile. Needed for userinfo" },
  { id: "email", label: "Email address", description: "Email address, and whether it's confirmed" },
  { id: "user", label: "Profile details", description: "Bio, location, preferences and a few statistics" },
  { id: "characters", label: "Characters", description: "Read characters, their private ones included" },
  { id: "generations", label: "Text and images", description: "Write text and make images with their plan's usage" },
  { id: "usage", label: "Usage", description: "How many messages and images they've made" },
  { id: "premium", label: "Plan", description: "Whether they have Serika+ and until when" },
];
