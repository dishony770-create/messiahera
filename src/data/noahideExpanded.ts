// Expanded content for the Seven Noahide Laws.
// Source: user-provided Google Docs (Nov 2024).

export type NoahideLawSection = {
  heading: string;
  body: string;
};

export type NoahideLawExpanded = {
  num: string;
  slug: string; // anchor id
  title: string; // short title
  subtitle: string; // "Do not …" / "Pursue …"
  shortNav: string; // for the in-page TOC nav
  sections: NoahideLawSection[];
};

export const noahideLawsExpanded: NoahideLawExpanded[] = [
  {
    num: "1",
    slug: "belief-in-god",
    title: "Belief in G-d",
    subtitle: "Do Not Worship Idols",
    shortNav: "Belief in G-d",
    sections: [
      {
        heading: "The Core Principle",
        body:
          "One must believe in the existence of the one and only Creator of the world. He created the world and every human being, and He knows all our actions and thoughts. He observes and judges each person according to their deeds. He has decision in every action that happens on earth, from the biggest to the smallest, and watches over all His creations. He is the one and only G-d, to Whom we must worship and to Whom we must pray.",
      },
      {
        heading: "Practical Implementation",
        body:
          "There is a complete prohibition against bowing down to or worshiping idols of any kind, or believing in any other god or created entity or force.",
      },
      {
        heading: "A Slightly Deeper Look",
        body:
          "Man, the weakest of creatures, is surrounded by forces of life and death far greater than himself. Confronted with the vastness of these universal forces, man may be tempted to \"serve\" them in order to protect himself and improve his lot.\n\nThe essence of life, however, is to recognize the Supreme Being Who created the Universe — to believe in Him and accept His laws with awe and love. G-d is the First, the Last, and there is nothing besides Him. We must remember that He is aware of all our deeds, rewarding goodness and punishing evil. We are dependent on Him, and to Him alone do we owe our allegiance.\n\nTo imagine that any other power could protect us or provide for our needs is not only foolish, but a perversion of life's very purpose. As history has shown, such beliefs can unleash devastating forces of evil — both within ourselves and in the world at large.",
      },
    ],
  },
  {
    num: "2",
    slug: "respect-god",
    title: "Respect G-d and Praise Him",
    subtitle: "Do Not Blaspheme His Name",
    shortNav: "Respect G-d",
    sections: [
      {
        heading: "The Essence of the Commandment",
        body:
          "One must show deep respect to the Creator of the world, Who grants us life and the world in which we live. This law calls us to recognize our dependence on the Divine and to maintain a relationship of honor and gratitude.",
      },
      {
        heading: "Practical Implementation",
        body:
          "This commandment consists of an absolute prohibition against cursing G-d or using any derogatory or disrespectful language when referring to Him. Our speech should reflect the sanctity of our relationship with the Creator.",
      },
      {
        heading: "A Deeper Perspective",
        body:
          "When life feels challenging and things do not work out as we had hoped, it is a human tendency to look for someone to blame. In those moments, it can be easy to point an accusing finger at everyone and everything — even at G-d Himself.\n\nHowever, loyalty and trust are the foundations of a meaningful life. To disrespect the Creator is more than a failure of speech — it is an act of \"Divine treason.\" It undermines the very foundation of order and stability upon which a just and moral society must stand.",
      },
    ],
  },
  {
    num: "3",
    slug: "respect-life",
    title: "Respect Human Life",
    subtitle: "Do Not Murder",
    shortNav: "Respect Human Life",
    sections: [
      {
        heading: "The Core Principle",
        body:
          "Man is created in the \"image\" of G-d. Human life is a holy gift, which no one has the right to take away. One must respect and cherish the continuation of mankind. One who takes a single life is considered as though he has destroyed an entire world — and has harmed the Creator in whose image that person was made.",
      },
      {
        heading: "Practical Implementation",
        body:
          "There is a complete prohibition against killing any human being, including a fetus in its mother's womb.",
      },
      {
        heading: "A Slightly Deeper Look",
        body:
          "The record of man's inhumanity to man begins with the story of Cain and Abel. Man is indeed his brother's keeper.\n\nThe prohibition against murder — including abortion — exists to protect man from the bestial tendencies that lie within him. One who takes a life denies the sanctity of human existence, and in doing so, ultimately strikes against G-d Himself, Who created us all in His image.",
      },
    ],
  },
  {
    num: "4",
    slug: "respect-property",
    title: "Respect for Others' Rights and Property",
    subtitle: "Do Not Steal",
    shortNav: "Do Not Steal",
    sections: [
      {
        heading: "The Core Principle",
        body:
          "G-d has granted each person ownership over his money and possessions, and no one is permitted to take them away from him. This includes also the prohibition to withhold payment, and the prohibition to kidnap a person, young or old.",
      },
      {
        heading: "Practical Implementation",
        body:
          "A strict prohibition of stealing, robbing, or taking another person's possessions by force, fraud, or any other illegal way. Sensitivity to another person's money and property inspires us also to do acts of charity and kindness.",
      },
      {
        heading: "A Slightly Deeper Look",
        body:
          "Since our sustenance comes from G-d, we should seek to earn it honestly and with dignity, and not through false means. To violate the property of others through robbery or deceit is a fundamental attack on their humanity. This breeds anarchy and plunges mankind into the depths of selfishness and cruelty.\n\nIt was for this sin, above all, that the Flood was brought upon the world.",
      },
    ],
  },
  {
    num: "5",
    slug: "respect-family",
    title: "Respect Family",
    subtitle: "Do Not Commit Immoral Sexual Acts",
    shortNav: "Respect Family",
    sections: [
      {
        heading: "The Core Principle",
        body:
          "G-d created the man and the woman firstly as one unit, and then divided them into two separate entities, which are in need of each other in order to reach completeness. Married life and its laws are, therefore, the basis for the existence of mankind and for the completeness of the family and community. This comes into expression also through keeping the values of modesty and discreetness in matters of marital relationship.",
      },
      {
        heading: "Practical Implementation",
        body:
          "The prohibition of incest and adultery. This includes the prohibition of sexual relationships between relatives of first degree, between a married woman and another man, between two males, or with animals.",
      },
      {
        heading: "A Slightly Deeper Look",
        body:
          "The Bible states, \"It is not good for man to be alone,\" so G-d made a helpmate for Adam, and in marriage, \"He blessed them.\"\n\nIn a wholesome family, man's creativity finds meaningful expression. Wholesome families are the cornerstone of healthy communities, nations, and societies. Nations which have condoned immorality — adultery, homosexuality, sodomy, incest — have never lasted long. Sexual immorality is the sign of an inner decay which spawns a ruthless society and brings confusion into G-d's plan for life.",
      },
    ],
  },
  {
    num: "6",
    slug: "respect-creatures",
    title: "Respect All Creatures",
    subtitle: "Do Not Eat the Flesh of an Animal While It Is Still Alive",
    shortNav: "Respect All Creatures",
    sections: [
      {
        heading: "The Core Principle",
        body:
          "G-d created living creatures in the world, and we must respect their existence. As opposed to flora, which is renewed continuously, harm done to animals is irreversible. Although the Torah does not negate the eating of meat, it sets strict limits on a person's ability to use animals for his needs. This commandment, which obliges us not to be indifferent even to the suffering of an animal, also enhances our obligation to be aware of another person's sorrow, not to hurt him, and to help him come out of his stress.",
      },
      {
        heading: "Practical Implementation",
        body:
          "The prohibition to eat a limb or tear out a limb from an animal while it is still alive.",
      },
      {
        heading: "A Slightly Deeper Look",
        body:
          "G-d gives man \"dominion over the fish of the sea, the fowl of the heaven, over cattle, and over all of the earth.\"\n\nWe are caretakers of G-d's creation. Ultimately, our responsibility extends beyond our family, and even beyond society, to include the world of nature.\n\nEating meat so fresh that the animal is still alive may be healthy, but it is cruel, even barbaric, displaying a decadent insensitivity to the pain of others.\n\nThis law is the touchstone, if you will, that measures how well the other six laws are being observed.\n\nWhen man fulfills his potential, the whole of creation is nurtured and elevated to realize its goal. This transforms the world into a beautiful gem — a place where G-d can dwell.",
      },
    ],
  },
  {
    num: "7",
    slug: "judicial-system",
    title: "Creation of a Judicial System",
    subtitle: "Pursue Justice",
    shortNav: "Pursue Justice",
    sections: [
      {
        heading: "The Core Principle",
        body:
          "In order that all the above laws will be properly observed, courts of justice must be established in every city (or zone), with judges who will make decisions regarding these commandments and have the authority to punish those who transgress them. Every person who has an argument will be able to go to these appointed judges and obey their judgment.",
      },
      {
        heading: "A Slightly Deeper Look",
        body:
          "A robust and healthy legal system, administering justice fairly, creates a society worthy of G-d's blessings.\n\nEstablishing a system of judges, courts, and officials to maintain and enforce the law is a far-reaching responsibility.\n\nThis precept translates the ideals of our personal life into a formal order for society at large. It is the extension and guarantee of all the preceding laws.",
      },
    ],
  },
];
