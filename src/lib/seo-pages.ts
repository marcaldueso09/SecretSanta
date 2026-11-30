import { FREE_PARTICIPANT_LIMIT, UNLOCK_PRICE_USD } from "./entitlements";

export type SeoPage = {
  slug: string;
  title: string; // <title>
  h1: string;
  description: string;
  intro: string;
  steps: [string, string][];
  sections: { heading: string; body: string[] }[];
  faq: [string, string][];
  related: string[]; // slugs
};

const free = FREE_PARTICIPANT_LIMIT;
const price = UNLOCK_PRICE_USD;

const commonFaq: [string, string][] = [
  ["Do my friends need to sign up?", "No. Each person gets a private link and taps it to see who they drew. Only you, the organizer, enter an email, so we can send your dashboard link."],
  ["Is it free?", `Groups of up to ${free} people are free. A one-time $${price} unlock removes the limit and adds exclusions and wishlists with gift links for all your groups. No subscription.`],
  ["Can anyone, including me, see who drew whom?", "No. The organizer dashboard shows who has opened their link, not who drew whom. Everyone sees only their own match."],
];

export const SEO_PAGES: SeoPage[] = [
  {
    slug: "secret-santa-generator",
    title: "Secret Santa Generator: No Signup for Your Friends",
    h1: "Secret Santa generator, no signup for your friends",
    description: `Add names, draw, and send private links. Free for up to ${free} people. Nobody gets themselves, and nobody but you needs an email.`,
    intro: `Type in the names, tap draw, and everyone gets a private link that shows only their own match. It takes about a minute, and your friends never create an account.`,
    steps: [
      ["Add the names", "One row per person. Add an email if you want us to send their link."],
      ["Draw", "Everyone is matched at random and nobody draws themselves."],
      ["Share the links", "You see your own match right away. Everyone else taps their own private link."],
    ],
    sections: [
      { heading: "What you get for free", body: [`Up to ${free} people per group, a private reveal page for each person, an organizer dashboard that shows who has opened their link, and the option to add a late person after the draw without redoing everyone else.`] },
      { heading: "When you need more", body: [`Bigger groups, exclusions (so partners do not draw each other) and wishlists with gift links come with a one-time $${price} unlock. It covers every group you organize.`] },
    ],
    faq: [...commonFaq, ["What if someone joins late?", "Add them from the dashboard. They are slotted into the existing draw and only two people's matches change."]],
    related: ["secret-santa-generator-with-exclusions", "secret-santa-wishlist", "secret-santa-for-work"],
  },
  {
    slug: "secret-santa-generator-with-exclusions",
    title: "Secret Santa Generator With Exclusions (Keep Couples Apart)",
    h1: "Secret Santa generator with exclusions",
    description: "Stop partners, siblings or last year's match from drawing each other. Set who cannot draw whom, then draw once.",
    intro: "Exclusions let you say who cannot be matched with whom: couples, roommates, or the person someone had last year. The draw respects every rule, and tells you if the rules leave no valid draw.",
    steps: [
      ["Add everyone", "Create the group and add all names."],
      ["Set exclusions", "For each person, tick the people they cannot draw."],
      ["Draw", "We find a valid draw if one exists. If the rules make it impossible, you are told so and can loosen them."],
    ],
    sections: [
      { heading: "How the draw stays fair", body: ["Matches are random among the valid options, nobody draws themselves, and every person is drawn exactly once. No reshuffling until it works, so a draw with tight rules is still found when one exists."] },
      { heading: "Pricing, plainly", body: [`Exclusions are part of the $${price} one-time unlock. The free tier (up to ${free} people) does not include them. The unlock covers all your groups and is not a subscription.`] },
    ],
    faq: [
      ["Can I exclude more than one person per giver?", "Yes. Tick as many people as you need for each giver."],
      ["What if my exclusions make a draw impossible?", "You get a clear message instead of a broken draw. Remove a rule and try again."],
      ...commonFaq.slice(0, 2),
    ],
    related: ["secret-santa-generator", "secret-santa-for-work", "secret-santa-wishlist"],
  },
  {
    slug: "secret-santa-wishlist",
    title: "Secret Santa Wishlist Maker With Gift Links",
    h1: "Secret Santa wishlist, with gift links",
    description: "Everyone adds what they would like, with links and notes. Their Secret Santa sees the list and can mark an item as taken, hidden from the owner.",
    intro: "Wishlists end the worst Secret Santa gift: the one nobody wanted. Each person adds a few ideas with links, and only their Secret Santa sees them.",
    steps: [
      ["Add your list", "Open your private link and add items with an optional link and note."],
      ["Your Santa sees it", "The person who drew you can read your list from their own link."],
      ["Mark it taken", "They tap \"I'll get this\" so two gifts are not bought. You never see which item was taken."],
    ],
    sections: [
      { heading: "Private by design", body: ["Wishlists live behind each person's private link. There are no public profiles and no accounts."] },
      { heading: "Part of the unlock", body: [`Wishlists with gift links come with the $${price} one-time unlock, for all your groups.`] },
    ],
    faq: [
      ["Can the person who drew me see who reserved what?", "The owner of a wishlist never sees reservations, only the people buying."],
      ...commonFaq.slice(0, 2),
    ],
    related: ["secret-santa-generator", "secret-santa-rules-and-budget", "secret-santa-for-work"],
  },
  {
    slug: "secret-santa-generator-no-signup",
    title: "Secret Santa Generator With No Signup or Email for Participants",
    h1: "Secret Santa with no signup for participants",
    description: "Your friends and coworkers open a private link, tap to reveal, done. No accounts, no passwords, no emails required from them.",
    intro: "Most people will not make an account for a gift swap. Here, participants never do: they get a link. The organizer enters one email, only to receive the dashboard link.",
    steps: [
      ["Organizer creates the group", "Group name, optional date and budget, and the names."],
      ["Links go out", "Copy each person's link, or add their email and we send one invite."],
      ["Tap to reveal", "No login. Their private link shows their match."],
    ],
    sections: [
      { heading: "What we do and do not collect", body: ["Participants give a first name, and optionally an email if the organizer wants us to send their link. We send one invite, no marketing to participants, and you can ask us to delete your entry any time."] },
      { heading: "Keep your link private", body: ["Anyone with a link can see that person's match, so send each link only to its owner."] },
    ],
    faq: commonFaq,
    related: ["secret-santa-generator", "secret-santa-for-work", "secret-santa-rules-and-budget"],
  },
  {
    slug: "secret-santa-for-work",
    title: "Office Secret Santa Generator and Checklist",
    h1: "Run an office Secret Santa without the drama",
    description: "A calm way to organize Secret Santa at work: private links, a budget on every card, and no accounts for coworkers.",
    intro: "Office exchanges go wrong when the organizer chases people for accounts and budgets. Set the budget once, share private links, and keep your own match a surprise too.",
    steps: [
      ["Agree the basics", "Pick a date and a budget before you draw."],
      ["Draw once", "Add everyone and draw. Late joiners can be slotted in later."],
      ["Send links", "Each coworker taps their own link. The dashboard shows who has not opened theirs yet."],
    ],
    sections: [
      { heading: "A short checklist", body: ["1. Set one budget everyone agrees on.", "2. Choose the exchange date and a rain date.", "3. Decide how remote teammates will get their gift.", "4. Draw at least a week before the party.", "5. Remind people who have not opened their link."] },
      { heading: "Bigger teams", body: [`Teams larger than ${free} people, and keeping managers or partners from drawing each other, use the $${price} one-time unlock.`] },
    ],
    faq: [...commonFaq, ["Does it work for remote teams?", "Yes. Everything happens through links, so it works wherever your team is."]],
    related: ["secret-santa-generator-with-exclusions", "secret-santa-rules-and-budget", "secret-santa-generator"],
  },
  {
    slug: "secret-santa-rules-and-budget",
    title: "Secret Santa Rules and Budget: A Simple Guide",
    h1: "Secret Santa rules and budget ideas",
    description: "The simple rules most groups use, how to pick a budget, and what to do about late joiners and partners.",
    intro: "Secret Santa works best with a few clear rules agreed before the draw.",
    steps: [
      ["Pick a budget", "Choose a number everyone is comfortable with and write it on the group."],
      ["Draw and keep it secret", "Nobody tells who they drew until the exchange."],
      ["Exchange gifts", "Meet on the date, or send gifts in time for it."],
    ],
    sections: [
      { heading: "Rules most groups use", body: ["Nobody draws themselves.", "One gift, within the budget.", "Keep your match secret until the exchange.", "Wishlists help, but a thoughtful surprise is fine."] },
      { heading: "Choosing a budget", body: ["Pick a number the least-comfortable person is happy with. Smaller budgets plus a thoughtful note usually beat big spends. Adding the budget to the group means it shows on every reveal page."] },
      { heading: "Partners and late joiners", body: ["Use exclusions so partners do not draw each other. For late joiners, add them after the draw and only two matches change."] },
    ],
    faq: commonFaq.slice(0, 2),
    related: ["secret-santa-generator", "secret-santa-wishlist", "secret-santa-for-work"],
  },
  {
    slug: "kris-kringle-generator",
    title: "Kris Kringle Generator: Draw Names Online",
    h1: "Kris Kringle generator",
    description: "Kris Kringle is Secret Santa by another name. Draw names online, send private links, no signup for your family or team.",
    intro: "Call it Kris Kringle or Secret Santa, the idea is the same: everyone gives one gift to one other person. Add the names, draw, and send private links.",
    steps: [
      ["Add the names", "Family, friends or colleagues, one per row."],
      ["Draw", "Random matches and nobody draws themselves."],
      ["Share the links", "Each person taps their own link to see their match."],
    ],
    sections: [{ heading: "Free to start", body: [`Up to ${free} people are free. Bigger groups, exclusions and wishlists use the one-time $${price} unlock.`] }],
    faq: commonFaq,
    related: ["secret-santa-generator", "secret-santa-rules-and-budget"],
  },
  {
    slug: "monito-monita-generator",
    title: "Monito Monita Generator: Draw Names Online",
    h1: "Monito Monita generator",
    description: "Monito Monita (Secret Santa) made easy: add the barkada or office, draw names, and send private links. No signup for participants.",
    intro: "Organizing Monito Monita for the barkada, family or office? Add the names, draw, and everyone gets a private link to see their Monito or Monita. No accounts needed.",
    steps: [
      ["Add the names", "One row per person."],
      ["Draw", "Random matches, and nobody draws themselves."],
      ["Share the links", "Each person opens their own private link."],
    ],
    sections: [{ heading: "Free to start", body: [`Up to ${free} people are free. For bigger groups, exclusions or wishlists, the one-time unlock is $${price}.`] }],
    faq: commonFaq,
    related: ["secret-santa-generator", "secret-santa-for-work"],
  },
];

export const getSeoPage = (slug: string) => SEO_PAGES.find((p) => p.slug === slug);
