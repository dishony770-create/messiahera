import topic770 from "@/assets/topic-770.jpg";
import topicMoshiach from "@/assets/topic-moshiach.jpg";
import topicEra of Redemption from "@/assets/topic-geulah.jpg";
import lawHero from "@/assets/law-7-justice.jpg";
import type { TopicSlug } from "@/data/articles";

export type Topic = {
  slug: TopicSlug;
  eyebrow: string;
  title: string;
  subtitle?: string;
  intro: string;
  heroImage: string;
};

export const topics: Record<TopicSlug, Topic> = {
  "770": {
    slug: "770",
    eyebrow: "Beit Chayeinu",
    title: "770",
    subtitle: "The Rebbe's House",
    heroImage: topic770,
    intro:
      "770 Eastern Parkway in Brooklyn, New York — known simply as '770' — is the world headquarters of the Chabad-Lubavitch movement and the home of the Rebbe. Its three triangular gables have become an iconic symbol, replicated in Chabad Houses across the globe as a reflection of the Rebbe's living presence.",
  },
  moshiach: {
    slug: "moshiach",
    eyebrow: "The Anointed King & The Redemption",
    title: "Moshiach & Era of Redemption",
    subtitle: "The Redeemer and the Dawn of a Perfected World",
    heroImage: topicMoshiach,
    intro:
      "Moshiach is the righteous king from the House of David who ushers in the Era of Redemption — the final Redemption foretold by the prophets. An era of peace, wisdom, and the universal recognition of the One Creator, when 'the earth shall be filled with the knowledge of G-d as the waters cover the sea.' Belief in his coming, and in the perfected world he reveals, is one of the foundations of Jewish faith and a beacon of hope for all of humanity.",
  },
  "seven-laws": {
    slug: "seven-laws",
    eyebrow: "The Vision of the Rebbe",
    title: "The Seven Noahide Laws",
    subtitle: "A Divine Blueprint for All Mankind",
    heroImage: lawHero,
    intro:
      "In 1991, the Lubavitcher Rebbe, Rabbi Menachem M. Schneerson, King Messiah — the preeminent prophet and Jewish leader of our generation — proclaimed that we are entering the Messianic Era. He taught that every good deed done now will reveal infinite good and untold blessings. By observing these seven living principles, you participate in the creation of a new world; a world without war, injustice, or suffering — restoring the world to its original state of perfection.",
  },
};

export const getTopic = (slug: TopicSlug): Topic | undefined => topics[slug];

// Kept for backwards-compatibility with any imports — geulah redirects to moshiach.
export const geulahImage = topicEra of Redemption;
