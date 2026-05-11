import topic770 from "@/assets/topic-770.jpg";
import topicMoshiach from "@/assets/topic-moshiach.jpg";
import topicGeulah from "@/assets/topic-geulah.jpg";
import lawHero from "@/assets/law-7-justice.jpg";
import law1 from "@/assets/law-1-belief.jpg";
import law2 from "@/assets/law-2-blaspheme.jpg";
import law3 from "@/assets/law-3-murder.jpg";
import sevenSeventyHouse from "@/assets/770-house.jpg";
import article770_2 from "@/assets/article-770-temple-2.jpg";
import article770_3 from "@/assets/article-770-temple-3.jpg";

export type TopicArticle = {
  id: string;
  title: string;
  excerpt: string;
  body: string;
  image: string;
  date?: string;
};

export type Topic = {
  slug: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  intro: string;
  heroImage: string;
  articles: TopicArticle[];
};

export const topics: Record<string, Topic> = {
  "770": {
    slug: "770",
    eyebrow: "Beit Chayeinu",
    title: "770",
    subtitle: "The Rebbe's House",
    heroImage: topic770,
    intro:
      "770 Eastern Parkway in Brooklyn, New York — known simply as '770' — is the world headquarters of the Chabad-Lubavitch movement and the home of the Rebbe. Its three triangular gables have become an iconic symbol, replicated in Chabad Houses across the globe as a reflection of the Rebbe's living presence.",
    articles: [
      {
        id: "temple-in-exile",
        title: "Temple in Exile — The Master's House and the Third Temple",
        excerpt:
          "A written discourse from the Lubavitcher Rebbe, King Moshiach שליט\"א, on the unique significance of 770 Eastern Parkway.",
        image: sevenSeventyHouse,
        body: `The Lubavitcher Rebbe, King Moshiach שליט"א of Lubavitch, issued a written discourse addressed to the public, in which he explains the unique significance of his synagogue — 770 in Brooklyn.

Presented below is a summary of that discourse.

TEMPLE IN EXILE

There is a remarkable teaching in the Talmud: "Wherever they were exiled, the Divine Presence is with them."

Jerusalem was destroyed, our Temple was burned to the ground, and our people were sent into exile. But the Divine Presence continues to dwell among us — even in the darkest moments. And where the Divine Presence dwells, the Holy Temple stands. Indeed, just as in Jerusalem the Divine Presence had a home — a physical structure that housed it — so too, in exile, the Divine Presence has a home. In the words of Ezekiel, "I have been for them a Small Temple in the lands where they arrived."

But the lands "where they arrived" are vast; where within them does this Divine abode, this Small Temple exist?

"Since the day the Holy Temple was destroyed," declares the Talmud, "G-d has no [place] in His world but the four cubits [where] Torah law [is studied]." In particular, this refers to "the fixed place from which [Torah] instruction issues forth to the people of the city."

Some degree of Torah instruction issues forth from every synagogue and study hall; hence, the Divine Presence abides in all of them. There is, however, one unique place where the revelation of the Divine Presence surpasses all others, making it the primary divine abode in exile. This is the Master's House [Beit Rabbeinu], the holy sanctuary of the Nasi Hador — the foremost Torah sage and spiritual leader of the generation.

LINKING THE SANCTUARIES

We are taught that at the time of Redemption "the revelation of the Divine Presence will return to Jerusalem; it will not remain in the places where the Children of Israel had been exiled." Thus, the synagogues and study halls of exile, which house the Divine Presence, will relocate to Jerusalem, where "they will be attached to the Holy Temple," and become an actual part of it. More specifically, special synagogues and study halls, such as the Master's House, will be closest to the Temple, actually touching its walls. Sanctuaries ranking just below the Master's House will be attached to the Master's House, and so on in an orderly progression leading from the Holy Temple to the very last synagogues and study halls. In a sense, then, the synagogues and study halls that exist today, and that have existed throughout the course of the exile, are part of the Holy Temple — the Third Holy Temple.

INITIAL REVELATION

It is popularly thought that the Third Temple will descend from the Heavens straight upon Mount Moriah in Jerusalem. In fact, however, the Third Temple will make its debut in the lands of the exile, at the Master's House, for at the moment of Redemption, the Divine Presence will be fully revealed at the Master's House, and it is from there that it will proceed to Jerusalem together with the Children of Israel. In the words of the Talmud, "G-d will return from exile together with them."

ON ACCOUNT OF THE JEWS

"In every house of ten [Jews], the Divine Presence resides," says the Talmud. Commenting on this, Rabbi Shneur Zalman of Liadi says the following:

I heard from my masters that if there were an angel standing in the presence of a gathering of ten Jews, even if there are no words of Torah between them, an unlimited and infinite fear and awe would befall it from the Divine Presence that dwells over them, to the extent that it would become totally nullified.

In other words, the Divine Presence dwells in a given place primarily on account of the presence of Jews there — the more Jews, the greater the manifestation of the Divine Presence. In the Master's House then, which is the spiritual center of the Leader of the generation, the Divine Presence is surely revealed in its entirety — something akin to its revelation in the Holy Temple. For we are taught that the Leader of the generation includes within his soul the souls of all of Israel. Where the Leader is, there also the people of Israel are. The entire nation, then, is present in the Master's House. The Master's House is thus the place where the entire Jewish People "come[s] to see the face of G-d, your L-rd." Like the Holy Temple, then, the Master's House is the structure from which the Divine Presence issues forth to all the other synagogues and study halls.

LAND OF THE FREE

For thousands of years, we prepared the world for its elevation. Then the time came to carry out the elevation. But to raise an entire structure, the lowest part of the structure must be elevated. As such, the Divine Hand brought us — the final generation of exile and the first of Redemption — to America. Located in the Lower Hemisphere, America did not experience the revelation at Sinai, which is in the Upper Hemisphere, in an overt manner. Thus, by elevating America, we succeed in elevating the entire world and transforming it into the divine dwelling it was meant to be.

IT'S ALL IN THE NAME

It is no coincidence that "Seven Seventy," the name of the Master's House in America, alludes to the elevation of the entire world through the dissemination of the Chassidic wellsprings. 770 has the same numerical value as the word 'paratzta' [burst forth], a word that alludes to both the Redeemer and to the sublimating light emanating from the Master's House to the entire world. Moreover, according to the Kabbalah, the number 770 represents the refined state of the number seven, a number alluding to the existence of the world and to the Redemption of the Jewish people from the seven primary lands of exile. To further underscore this, 770 also has the numerical value of "Beit Moshiach," [Messiah's House].

REMODELING

In order to accommodate the ever-growing numbers of Jews flocking to the Master's House of America, it is essential that 770 be enlarged and expanded. This should be done in a manner that bursts all limitation — "paratzta." Indeed, it should be renovated to the extent that it will appear as a new building. Moreover, since 770 is the place where the Holy Temple traveled and settled, and it is the place where the Third Temple will debut, every Jewish man and woman should consider it his/her honor and obligation to participate bodily and financially in its remaking.

In the merit of our good resolutions regarding the remaking of 770, "may the pleasantness of G-d, our L-rd, be upon us…and establish for us our handiwork," and may we merit the imminent arrival of the time when "many people will go and say, 'Come let us go to the mountain of G-d, to the Temple of the G-d of Jacob, and He will teach us of His ways, and we will walk in His paths.'"

—

Translated by Rabbi Alexander Zushe Kohn. Special thanks to Adam Leventhal for inspiring this work.`,
      },
      {
        id: "history",
        title: "The House of the Rebbe",
        excerpt: "From a quiet Brooklyn street to the spiritual capital of world Jewry.",
        body: "Acquired in 1940 for the Sixth Lubavitcher Rebbe, Rabbi Yosef Yitzchak Schneersohn, 770 became the headquarters of Chabad after his arrival in America. Under the leadership of the Rebbe, Rabbi Menachem Mendel Schneerson, it grew into a beacon of Torah study, prayer, and outreach that touches every corner of the world.",
        image: article770_2,
      },
      {
        id: "architecture",
        title: "Three Gables, One Vision",
        excerpt: "The distinctive Tudor facade has become the most recognizable Jewish building in the world.",
        body: "770's red brick facade with its three triangular gables is replicated faithfully in dozens of Chabad institutions on every continent — from Melbourne to Milan, from Sao Paulo to Jerusalem. Each replica is a declaration: wherever you go in the world, the Rebbe's house — and his message — is with you.",
        image: article770_3,
      },
    ],
  },
  moshiach: {
    slug: "moshiach",
    eyebrow: "The Anointed King & The Redemption",
    title: "Moshiach & Geulah",
    subtitle: "The Redeemer and the Dawn of a Perfected World",
    heroImage: topicMoshiach,
    intro:
      "Moshiach is the righteous king from the House of David who ushers in the Geulah — the final Redemption foretold by the prophets. An era of peace, wisdom, and the universal recognition of the One Creator, when 'the earth shall be filled with the knowledge of G-d as the waters cover the sea.' Belief in his coming, and in the perfected world he reveals, is one of the foundations of Jewish faith and a beacon of hope for all of humanity.",
    articles: [
      {
        id: "science-and-moshiach",
        title: "Science and the Coming of Moshiach",
        excerpt:
          "How the Zohar's prophecy of 'springs of wisdom from below' unfolds through modern science — and three ways technology prepares the world for the Messianic Era.",
        date: "2026-05-11",
        image: topicMoshiach,
        body: `G-d created the world 5,786 years ago. But the world was never meant to remain as it was at the moment of creation — forever unchanged.

The Zohar — the foundational text of Jewish mysticism — writes that in the year 5,600 of the Jewish calendar (1840 CE), "the gates of wisdom from above and the springs of wisdom from below will open," and the world will begin its preparation for the Seventh Millennium.

"Gates of wisdom from above" refers to the revelation of Chassidus — a profound dimension of Torah wisdom that emerged in the 18th century, particularly through the teachings of Rabbi Schneur Zalman of Liadi, the founder of Chabad Chassidism.

"Springs of wisdom from below" refers to the extraordinary scientific discoveries and theories that emerged during that same period — breakthroughs that transformed the world in ways no previous generation had ever witnessed.

It is clear why Chassidus prepares the world for redemption: the ultimate purpose of the Messianic Era is that "the earth shall be filled with the knowledge of G-d" — meaning that G-d's presence will be felt throughout all of existence, at its fullest intensity. That is precisely what Chassidus teaches: how to perceive and experience the Divine in every aspect of life.

And this is equally why the scientific "springs of wisdom from below" emerged in the same era — to gradually accustom the world to the transformation that the Messianic Age will bring.

But what specific role does scientific progress play in preparing the world for Moshiach?

The Lubavitcher Rebbe, King Messiah, identifies three pathways:

First Pathway — Technology as a Vehicle for Spreading Divine Knowledge

Modern technology makes it possible to spread awareness of G-d to every corner of the world. Radio waves and television signals penetrate everywhere — filling even empty, uninhabited spaces with content. When those same waves carry knowledge of G-d, they literally fulfill the prophetic vision: "the earth shall be filled with the knowledge of G-d."

As the prophet Isaiah declared regarding the Messianic Era: "And all flesh shall see together that the mouth of G-d has spoken" — meaning the Divine presence itself will become visible to all.

Second Pathway — Technology as a Tool for Understanding Divine Concepts

Modern science helps us grasp spiritual concepts that might otherwise remain purely abstract.

The Mishnah in Pirkei Avot (Ethics of the Fathers) states: "Know what is above you — a seeing eye and a hearing ear." In earlier generations, this was understood as metaphor alone. But today, when we can see how a camera and microphone transmit image and sound instantly to the other side of the world — it becomes far easier to grasp what it means for G-d to be present everywhere, at all times.

Third Pathway — Science Itself Reveals the Unity of the Creator

This is the deepest of the three.

The world we perceive appears endlessly diverse: countless natural forces, different materials, objects and phenomena beyond number. Yet over the past 150 years, science has discovered that all forces of nature are expressions of just a handful of fundamental forces — and that all matter is built from a limited set of basic building blocks.

In other words: from a scientific perspective, beneath the surface of infinite variety lies a profound and unified oneness.

And this is precisely the highest knowledge that will be revealed in the Messianic Era — the absolute unity of the Creator, from which all of existence flows.

—

Notes on key terms:

Moshiach — the Messiah; the anointed leader who will usher in the Messianic Era

Zohar — the central text of Kabbalah (Jewish mysticism)

Chassidus — a school of Jewish thought and practice emphasizing the inner, spiritual dimensions of Torah

Chabad — a branch of Chassidism known for its intellectual approach to spirituality

The Seventh Millennium — in Jewish thought, history spans 7,000 years; the seventh is the era of ultimate perfection and redemption

Pirkei Avot — "Ethics of the Fathers," a tractate of the Mishnah containing moral and spiritual teachings`,
      },
      {
        id: "who",
        title: "Who is Moshiach?",
        excerpt: "A descendant of King David, anointed to lead the world to the perfection promised by the prophets.",
        body: "Moshiach (literally, 'the Anointed One') is a human leader, a descendant of King David through his son Solomon. He will be a master of Torah, a tzaddik, and a king who restores the Davidic dynasty. He will gather the Jewish people from exile, rebuild the Holy Temple in Jerusalem, and usher in an era when the entire world recognizes the One G-d.",
        image: topicMoshiach,
      },
      {
        id: "signs",
        title: "Signs of His Coming",
        excerpt: "The prophets describe a generation in which the world is ready for revelation.",
        body: "Our sages taught that in the generation of Moshiach's coming, the world will undergo profound change — both in spiritual longing and in material abundance. Knowledge will spread, technology will connect humanity, and a deep yearning for meaning will rise. The Rebbe taught that we are that generation, and that the work of Moshiach has already begun.",
        image: topicMoshiach,
      },
      {
        id: "role",
        title: "Our Role",
        excerpt: "Each good deed brings the Redemption closer.",
        body: "The Rambam writes that one should always view the world as evenly balanced — and that a single mitzvah can tip the scales for the entire world. Every act of kindness, every moment of Torah study, every encounter with another human being is an opportunity to reveal the inner light of creation and to hasten the complete and final Redemption.",
        image: topicMoshiach,
      },
    ],
  },
  geulah: {
    slug: "geulah",
    eyebrow: "The Redemption",
    title: "The Geulah",
    subtitle: "A Perfected World",
    heroImage: topicGeulah,
    intro:
      "The Geulah — the final Redemption — is the era the prophets have foretold for thousands of years. A time when war ends, suffering ceases, and the world is filled with the knowledge of G-d as the waters cover the sea. It is not a distant dream, but the destination toward which all of history has been moving.",
    articles: [
      {
        id: "vision",
        title: "The Prophetic Vision",
        excerpt: "Swords beaten into plowshares, the wolf dwelling with the lamb, the earth filled with knowledge.",
        body: "Isaiah, Jeremiah, and the other prophets paint a luminous picture of the world to come: an age of universal peace, where nations no longer learn war, where every person sits in safety beneath their vine and fig tree, and where the deepest mysteries of Torah are revealed to all. The Geulah is the unveiling of the world as it was always meant to be.",
        image: topicGeulah,
      },
      {
        id: "now",
        title: "The Time is Now",
        excerpt: "The Rebbe declared that we have entered the days of Moshiach — and the work of refinement is complete.",
        body: "On the 28th of Nissan 5751, the Rebbe stated clearly that the time of the Redemption has arrived, and that all that remains is to open our eyes and welcome it. The Rebbe called on every Jew, and every righteous person of the nations, to live with the awareness of the Geulah — to study its laws, to speak of it, and to act upon it.",
        image: topicGeulah,
      },
      {
        id: "live",
        title: "Living Geulah",
        excerpt: "How to bring the light of the Redemption into daily life.",
        body: "Living Geulah means greeting each day with hope, treating every person as a partner in revealing G-dliness, learning the deeper teachings of Chassidut, and acting with kindness even when the world feels dark. The light of Moshiach is not only in the future — it is already shining, waiting to be received.",
        image: topicGeulah,
      },
    ],
  },
  "seven-laws": {
    slug: "seven-laws",
    eyebrow: "The Vision of the Rebbe",
    title: "The Seven Noahide Laws",
    subtitle: "A Divine Blueprint for All Mankind",
    heroImage: lawHero,
    intro:
      "In 1991, the Lubavitcher Rebbe, Rabbi Menachem M. Schneerson, King Messiah — the preeminent prophet and Jewish leader of our generation — proclaimed that we are entering the Messianic Era. He taught that every good deed done now will reveal infinite good and untold blessings. By observing these seven living principles, you participate in the creation of a new world; a world without war, injustice, or suffering — restoring the world to its original state of perfection.",
    articles: [
      {
        id: "blueprint",
        title: "A Blueprint for a Perfected World",
        excerpt: "How the Seven Laws form the moral foundation upon which the Messianic Era is built.",
        body: "The Seven Noahide Laws are not merely prohibitions — they are the architecture of a redeemed world. Given by G-d to Noah after the Flood and reaffirmed at Sinai through Moses, they constitute the universal Torah for all of humanity. The Rebbe taught that the spreading of these laws among the nations is one of the central tasks of our generation, preparing the world for the revelation of Moshiach.",
        image: law1,
      },
      {
        id: "rebbe-call",
        title: "The Rebbe's Global Call",
        excerpt: "From a small synagogue in Brooklyn, a message that reached presidents, kings, and millions of ordinary people.",
        body: "Beginning in the 1980s, the Rebbe launched an unprecedented international campaign urging Jews everywhere to teach the Seven Noahide Laws to the nations. He met with heads of state, encouraged ambassadors and educators, and inspired Chabad emissaries on every continent to make these universal principles known. Today, communities of Noahides — non-Jews who have embraced these laws — flourish across the world.",
        image: law2,
      },
      {
        id: "every-deed",
        title: "Every Deed Counts",
        excerpt: "A single mitzvah can tip the scales of the entire world toward Redemption.",
        body: "The Rambam writes that one should always view the world as evenly balanced between merit and the opposite — and that a single good deed can tip the scales for all of humanity. In the Rebbe's vision, every act of kindness, every word of truth, and every commitment to one of the Seven Laws is an actual brick in the building of a world ready for Moshiach.",
        image: law3,
      },
    ],
  },
};

export const getTopic = (slug: string) => topics[slug];
export const getArticle = (topicSlug: string, articleId: string) => {
  const t = topics[topicSlug];
  if (!t) return null;
  const a = t.articles.find((x) => x.id === articleId);
  return a ? { topic: t, article: a } : null;
};
