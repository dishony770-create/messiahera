import lawBelief from "@/assets/law-1-belief.jpg";
import topicMoshiach from "@/assets/topic-moshiach.jpg";
import sourceOfHappiness from "@/assets/article-source-of-happiness.jpg";
import sourceOfHappinessDelivery from "@/assets/article-source-of-happiness-delivery.jpg";
import scienceVsTorah from "@/assets/article-science-vs-torah.jpg";
import scienceAndMoshiach from "@/assets/article-science-moshiach.jpg";
import scienceMoshiachLaptop from "@/assets/article-science-moshiach-laptop.jpg";
import oneNameOne from "@/assets/article-one-name-one.jpg";
import evolvingUniverse from "@/assets/article-evolving-universe.jpg";
import sevenSeventyHouse from "@/assets/770-house.jpg";
import happinessFamily from "@/assets/article-happiness-family.jpg";
import happinessCrypto from "@/assets/article-happiness-crypto.jpg";
import happinessLandfill from "@/assets/article-happiness-landfill.jpg";
import happinessScreens from "@/assets/article-happiness-screens.jpg";

export type TopicSlug = "770" | "moshiach" | "seven-laws";

export type Article = {
  id: string;
  category: string;
  title: string;
  excerpt: string;
  body: string[];
  image: string;
  date: string;
  /** ISO date the article was published — used for "new this week" sorting. */
  publishedAt: string;
  /** Lifetime view count — used to surface most-viewed articles. */
  views: number;
  /** Optional topic page this article also appears on. */
  topicSlug?: TopicSlug;
  /** Optional inline-image lookup. Body entries of the form `![alt](key)` resolve here. */
  images?: Record<string, string>;
};

export const articles: Article[] = [
  {
    id: "temple-in-exile",
    category: "Rebbe's Teachings",
    title: "Temple in Exile — The Master's House and the Third Temple",
    excerpt:
      "A written discourse from the Lubavitcher Rebbe, King Messiah שליט\"א, on the unique significance of 770 Eastern Parkway.",
    image: sevenSeventyHouse,
    date: "Discourse · 770",
    publishedAt: "2026-04-01",
    views: 0,
    topicSlug: "770",
    body: [
      'The Lubavitcher Rebbe, King Messiah שליט"א of Lubavitch, issued a written discourse addressed to the public, in which he explains the unique significance of his synagogue — 770 in Brooklyn.',
      "Presented below is a summary of that discourse.",
      "**TEMPLE IN EXILE**",
      'There is a remarkable teaching in the Talmud: *"Wherever they were exiled, the Divine Presence is with them."*',
      'Jerusalem was destroyed, our Temple was burned to the ground, and our people were sent into exile. But the Divine Presence continues to dwell among us — even in the darkest moments. And where the Divine Presence dwells, the Holy Temple stands. Indeed, just as in Jerusalem the Divine Presence had a home — a physical structure that housed it — so too, in exile, the Divine Presence has a home. In the words of Ezekiel, *"I have been for them a Small Temple in the lands where they arrived."*',
      'But the lands "where they arrived" are vast; where within them does this Divine abode, this Small Temple exist?',
      '*"Since the day the Holy Temple was destroyed,"* declares the Talmud, *"G-d has no [place] in His world but the four cubits [where] Torah law [is studied]."* In particular, this refers to *"the fixed place from which [Torah] instruction issues forth to the people of the city."*',
      "Some degree of Torah instruction issues forth from every synagogue and study hall; hence, the Divine Presence abides in all of them. There is, however, one unique place where the revelation of the Divine Presence surpasses all others, making it the primary divine abode in exile. This is the Master's House [Beit Rabbeinu], the holy sanctuary of the Nasi Hador — the foremost Torah sage and spiritual leader of the generation.",
      "**LINKING THE SANCTUARIES**",
      'We are taught that at the time of Redemption *"the revelation of the Divine Presence will return to Jerusalem; it will not remain in the places where the Children of Israel had been exiled."* Thus, the synagogues and study halls of exile, which house the Divine Presence, will relocate to Jerusalem, where *"they will be attached to the Holy Temple,"* and become an actual part of it. More specifically, special synagogues and study halls, such as the Master\'s House, will be closest to the Temple, actually touching its walls. Sanctuaries ranking just below the Master\'s House will be attached to the Master\'s House, and so on in an orderly progression leading from the Holy Temple to the very last synagogues and study halls. In a sense, then, the synagogues and study halls that exist today, and that have existed throughout the course of the exile, are part of the Holy Temple — the Third Holy Temple.',
      "**INITIAL REVELATION**",
      'It is popularly thought that the Third Temple will descend from the Heavens straight upon Mount Moriah in Jerusalem. In fact, however, the Third Temple will make its debut in the lands of the exile, at the Master\'s House, for at the moment of Redemption, the Divine Presence will be fully revealed at the Master\'s House, and it is from there that it will proceed to Jerusalem together with the Children of Israel. In the words of the Talmud, *"G-d will return from exile together with them."*',
      "**ON ACCOUNT OF THE JEWS**",
      '*"In every house of ten [Jews], the Divine Presence resides,"* says the Talmud. Commenting on this, Rabbi Shneur Zalman of Liadi says the following:',
      "*I heard from my masters that if there were an angel standing in the presence of a gathering of ten Jews, even if there are no words of Torah between them, an unlimited and infinite fear and awe would befall it from the Divine Presence that dwells over them, to the extent that it would become totally nullified.*",
      'In other words, the Divine Presence dwells in a given place primarily on account of the presence of Jews there — the more Jews, the greater the manifestation of the Divine Presence. In the Master\'s House then, which is the spiritual center of the Leader of the generation, the Divine Presence is surely revealed in its entirety — something akin to its revelation in the Holy Temple. For we are taught that the Leader of the generation includes within his soul the souls of all of Israel. Where the Leader is, there also the people of Israel are. The entire nation, then, is present in the Master\'s House. The Master\'s House is thus the place where the entire Jewish People *"come[s] to see the face of G-d, your L-rd."* Like the Holy Temple, then, the Master\'s House is the structure from which the Divine Presence issues forth to all the other synagogues and study halls.',
      "**LAND OF THE FREE**",
      "For thousands of years, we prepared the world for its elevation. Then the time came to carry out the elevation. But to raise an entire structure, the lowest part of the structure must be elevated. As such, the Divine Hand brought us — the final generation of exile and the first of Redemption — to America. Located in the Lower Hemisphere, America did not experience the revelation at Sinai, which is in the Upper Hemisphere, in an overt manner. Thus, by elevating America, we succeed in elevating the entire world and transforming it into the divine dwelling it was meant to be.",
      "**IT'S ALL IN THE NAME**",
      'It is no coincidence that "Seven Seventy," the name of the Master\'s House in America, alludes to the elevation of the entire world through the dissemination of the Chassidic wellsprings. 770 has the same numerical value as the word *\'paratzta\'* [burst forth], a word that alludes to both the Redeemer and to the sublimating light emanating from the Master\'s House to the entire world. Moreover, according to the Kabbalah, the number 770 represents the refined state of the number seven, a number alluding to the existence of the world and to the Redemption of the Jewish people from the seven primary lands of exile. To further underscore this, 770 also has the numerical value of *"Beit Messiah,"* [Messiah\'s House].',
      "**REMODELING**",
      'In order to accommodate the ever-growing numbers of Jews flocking to the Master\'s House of America, it is essential that 770 be enlarged and expanded. This should be done in a manner that bursts all limitation — *"paratzta."* Indeed, it should be renovated to the extent that it will appear as a new building. Moreover, since 770 is the place where the Holy Temple traveled and settled, and it is the place where the Third Temple will debut, every Jewish man and woman should consider it his/her honor and obligation to participate bodily and financially in its remaking.',
      'In the merit of our good resolutions regarding the remaking of 770, *"may the pleasantness of G-d, our L-rd, be upon us…and establish for us our handiwork,"* and may we merit the imminent arrival of the time when *"many people will go and say, \'Come let us go to the mountain of G-d, to the Temple of the G-d of Jacob, and He will teach us of His ways, and we will walk in His paths.\'"*',
      "*Translated by Rabbi Alexander Zushe Kohn. Special thanks to Adam Leventhal for inspiring this work.*",
    ],
  },
  {
    id: "does-science-contradict-the-torah",
    category: "Rebbe's Teachings",
    title: "Does Science Contradict the Torah?",
    excerpt:
      "Why the apparent conflicts between Torah and science dissolve under closer examination — and what the Rebbe taught about the true relationship between the two.",
    image: scienceVsTorah,
    date: "Essay · Rebbe's Teachings",
    publishedAt: "2026-05-11",
    views: 0,
    body: [
      'Most of the perceived "contradictions" between the Torah and science are analyzed and resolved within the Torah itself (see, for example, the book *Sha\'arei Emunah* by the Lubavitcher Rebbe, King Messiah). This analysis leads to the conclusion that the apparent contradictions between Torah and science are nothing more than imaginary conflicts.',
      "Modern science itself has already moved past the era in which it believed its conclusions to be absolute and beyond question. This becomes clear when discussing the topic with scientists — most of whom, as is well known, are not religious.",
      'The principle is simple: the less a person knows about both science and Torah, the more "contradictions" he perceives between them. In other words, anyone who sees a contradiction between the Torah and science simply does not understand the true nature of the relationship between the two.',
      'Someone who does not accept the Divine origin of the Torah may speak of a "contradiction" between Torah and science — just as one might discuss "contradictions" between science and a fictional fairy tale. But when one accepts the Torah as the wisdom of the Creator of the world, it becomes absurd to think that human scientific conclusions could cast doubt on what is written within it.',
      "The Torah reveals the laws of existence from the perspective of the Creator — the inner logic of reality itself. Science, by contrast, examines reality only from the outside. Therefore, by its very nature, science should never arrive at a contradiction with the Torah — were it not for the inherent limitations of the human mind and the tools available to man for understanding reality.",
      "In the Rebbe's talk on Purim 5711, it was stated: **Since the external sciences are only necessary insofar as they contribute to the service of G-d — there can be no contradiction between the Torah and any external knowledge that the Torah would not be able to resolve.**",
    ],
  },
  {
    id: "science-and-moshiach",
    category: "Messiah & Redemption",
    title: "Science and the Coming of Messiah",
    excerpt:
      "How the Zohar's prophecy of 'springs of wisdom from below' unfolds through modern science — three pathways by which technology prepares the world for the Messianic Era.",
    image: scienceAndMoshiach,
    date: "Essay · Messiah & Redemption",
    publishedAt: "2026-05-11",
    views: 0,
    topicSlug: "moshiach",
    images: { laptop: scienceMoshiachLaptop },
    body: [
      "G-d created the world 5,786 years ago. But the world was never meant to remain as it was at the moment of creation — forever unchanged.",
      'The **Zohar** — the foundational text of Jewish mysticism — writes that in the year 5,600 of the Jewish calendar (1840 CE), *"the gates of wisdom from above and the springs of wisdom from below will open,"* and the world will begin its preparation for the Seventh Millennium.',
      '*"Gates of wisdom from above"* refers to the revelation of **Chassidus** — a profound dimension of Torah wisdom that emerged in the 18th century, particularly through the teachings of Rabbi Schneur Zalman of Liadi, the founder of Chabad Chassidism.',
      '*"Springs of wisdom from below"* refers to the extraordinary scientific discoveries and theories that emerged during that same period — breakthroughs that transformed the world in ways no previous generation had ever witnessed.',
      'It is clear why Chassidus prepares the world for redemption: the ultimate purpose of the Messianic Era is that *"the earth shall be filled with the knowledge of G-d"* — meaning that G-d\'s presence will be felt throughout all of existence, at its fullest intensity. That is precisely what Chassidus teaches: how to perceive and experience the Divine in every aspect of life.',
      'And this is equally why the scientific *"springs of wisdom from below"* emerged in the same era — to gradually accustom the world to the transformation that the Messianic Age will bring.',
      "But what specific role does scientific progress play in preparing the world for Messiah?",
      "The Lubavitcher Rebbe, King Messiah, identifies three pathways:",
      "**First Pathway — Technology as a Vehicle for Spreading Divine Knowledge**",
'Modern technology makes it possible to spread awareness of G-d to every corner of the world. Radio waves and television signals penetrate everywhere — filling even empty, uninhabited spaces with content. When those same waves carry knowledge of G-d, they literally fulfill the prophetic vision: *"the earth shall be filled with the knowledge of G-d."*',
      "![](laptop)",
      'As the prophet Isaiah declared regarding the Messianic Era: *"And all flesh shall see together that the mouth of G-d has spoken"* — meaning the Divine presence itself will become visible to all.',
      "**Second Pathway — Technology as a Tool for Understanding Divine Concepts**",
      "Modern science helps us grasp spiritual concepts that might otherwise remain purely abstract.",
      'The Mishnah in **Pirkei Avot** (Ethics of the Fathers) states: *"Know what is above you — a seeing eye and a hearing ear."* In earlier generations, this was understood as metaphor alone. But today, when we can see how a camera and microphone transmit image and sound instantly to the other side of the world — it becomes far easier to grasp what it means for G-d to be present everywhere, at all times.',
      "**Third Pathway — Science Itself Reveals the Unity of the Creator**",
      "This is the deepest of the three.",
      "The world we perceive appears endlessly diverse: countless natural forces, different materials, objects and phenomena beyond number. Yet over the past 150 years, science has discovered that all forces of nature are expressions of just a handful of fundamental forces — and that all matter is built from a limited set of basic building blocks.",
      "In other words: from a scientific perspective, beneath the surface of infinite variety lies a profound and unified oneness.",
      "And this is precisely the highest knowledge that will be revealed in the Messianic Era — the absolute unity of the Creator, from which all of existence flows.",
    ],
  },
  {
    id: "source-of-happiness",
    category: "7 Noahide Laws",
    title: "The Source of Happiness",
    excerpt:
      "A real-life encounter with a delivery worker reveals where happiness truly begins — and how a single good deed can change a life forever.",
    image: sourceOfHappiness,
    date: "Story · Seven Noahide Laws",
    publishedAt: "2026-05-08",
    views: 1240,
    topicSlug: "seven-laws",
    body: [
      "A logical question arises: is happiness material or spiritual? Closer to human understanding, it is material. No one can deny the fact of feeling happiness when something pleasant is done for us. But if it is a feeling, then it is spiritual!",
      "And the most important part of these questions, as yet unanswered: where is the source of this feeling? How does one maintain spirituality within materiality? Is it possible to have it constantly and without limits?",
      'To come closer to resolving this dilemma, let us listen to a "miracle" of today.',
      "About two years ago, we were preparing to open a new business. This involved all the necessary expenditures of time and money, documentation, and the scrupulous selection of equipment and location. The ordered furniture and equipment began to arrive via FedEx and were temporarily stored in one of the rooms of our apartment, which was on the third floor and, by the way, without an elevator.",
      'During the second round of lifting heavy equipment, I noticed that the same young, slender, postal worker was engaged in this unenviable and low-paying "sport." Heartily sympathizing with his labor, I decided, as a gesture of gratitude, to give him a few dollars, a bar of kosher chocolate, and, of course, not missing the moment, a Messiah card with the Seven Laws of Noah. He was pleased and happy.',
      "![](delivery)",
      "After that incident, he appeared at our place one more time with an order. And… not again until today, with another order. But with a difference in time — about two years.",
      'Today, I was expecting a heavy package. I opened the door at the ring. I recognized him, but with difficulty. The same slender, "young" man of the same color. What had changed him? A beard — of a decent length. He greeted me joyfully and handed over my boxes. I signed and thanked him.',
      'And suddenly he said: *"This is my mitzvah for today."* Seeing my surprised face, he continued: *"I am studying."* And laughing, he added: *"I saw an angel in a dream who told me what I must do."*',
      'Not fully understanding the seriousness of such an unexpected transformation, I asked what his words meant. To which he replied with confidence and respect: *"You probably forgot how you once gave me a few dollars, chocolate, and a card of the Rebbe? By the way, it was him who told me what I should do. I am studying!"*',
      "**And this answers our questions.**",
      "Many years of searching for happiness often lead a person to its realization. It can be a rapid and short burst of emotions if they were born of material joys. It can take a long time and culminate in long-awaited and, at times, hard-earned feelings. But whatever their nature, they remain in the memory for a long time, if not forever — for a simple reason: we felt very good during that period.",
      "So how does one grasp happiness and hold on to it? It is not difficult at all. Just as everything in this world has its source, happiness also has its beginning. And that beginning is in the Almighty, Who teaches us how to be constantly happy.",
      "The lesson is absolutely simple and accessible to everyone — live in step with the times, concentrate on the present moment: here and now, there is work for us. And this work is holy, and no one will do it if we do not. The world needs us and is ready to accept this holiness.",
      "As we see in our story, when the opportunity to sanctify the Name of the Almighty arises at a certain moment, one simply must not miss it. And the result is a feeling of happiness — under one condition: caring for another person.",
      "And the unsurpassed advice for constant happiness: **one good deed, one good word, and even one good thought…** will ultimately tip the scales and lead to the full revelation of Messiah.",
    ],
    images: { delivery: sourceOfHappinessDelivery },
  },
  {
    id: "belief-one-name-one",
    category: "Rebbe's Teachings",
    title: 'The L-rd Shall Be One, and His Name One',
    excerpt:
      "On the future revelation of the Almighty's unity — and why it transforms not only what we know, but how we experience every moment of life.",
    image: oneNameOne,
    date: "Essay · Rebbe's Teachings",
    publishedAt: "2026-03-22",
    views: 3580,
    body: [
      '"...to call upon the Name of the L-rd," and it is said, "On that day the L-rd shall be One, and His Name One."',
      'At first glance, this prophecy is astonishing: can it be that only during the time of the Redemption "the L-rd shall be One, and His Name One"? After all, one of the foundations of our faith is the knowledge that the Creator is one and unique! The explanation is very simple: of course, even now the Almighty is One; the question is merely who believes in this!',
      "At present, the Jewish people carry the banner of faith. In the future, every created thing will attain this knowledge. Then, after the full revelation of the Almighty's presence, the nations of the world will also understand and feel this.",
      '**RASHI** reaches a similar conclusion to explain two different statements by our forefather Abraham (see Genesis 24:7). In one instance, Abraham calls the Almighty "the G-d of heaven," while in another, he calls Him "the G-d of heaven and the G-d of earth." Why is this so?',
      'The essence of what Abraham meant was this: "Now He is [recognized as] the G-d of heaven and the G-d of earth because I have made His Name familiar on the lips of men. But when He took me from my father\'s house, He was the G-d of heaven but not the G-d of earth, because people did not know Him, and His Name was not familiar [i.e., known] on earth." The same applies to our subject: during the Redemption, the glory of the Almighty and His authority throughout the world will be revealed; then it will be known to all that "the L-rd is One, and His Name One."',
      'The realization of this is more important than all levels of faith. The Lubavitcher Rebbe, King Messiah, explains that as long as there remains anything in creation that does not fully identify with the exclusivity of the Almighty, it means that this exclusivity is not yet perfect. For exclusivity to be complete, it must be tangibly perceptible and evident in all aspects of creation. Therefore, the fact that everyone will know that "the L-rd is One, and His Name One" is particularly emphasized.',
      'The Talmud speaks of another change in consciousness that will result from the revelation of the Almighty\'s unity. Today, we identify events happening to us as partly good and partly bad. According to Jewish law, regarding things that appear good to us, we recite the blessing "...Who is good and does good," while regarding things that appear bad to us, the blessing is "...the True Judge." Even though the Creator is the essence of good, we perceive some events as evil because we lack the capacity to endure the full intensity of the Divine good within them. But during the Redemption, we will be able to perceive all this benevolence; therefore, nothing will be considered negative by us, and we will always recite the blessing "...Who is good and does good."',
      "**Sources:** RAMBAM's *Book of Commandments*, Positive Commandment #2; Talmud, Tractate *Pesachim* 50a and commentaries of RASHI and MAHARSHA there; *Likkutei Torah*, Portion of *Devarim* 4b; *Likkutei Sichos* Vol. 4, p. 1171, note 22.",
    ],
  },
  {
    id: "our-evolving-universe",
    category: "Messiah & Redemption",
    title: "Our Evolving Universe",
    excerpt:
      "An ancient Jewish vision is unfolding right now. The signs of Messiah and the Redemption — through the lens of a rapidly changing world.",
    image: evolvingUniverse,
    date: "Essay · Messiah & Redemption",
    publishedAt: "2026-01-15",
    views: 5210,
    topicSlug: "moshiach",
    body: [
      "**THE WORLD IS CHANGING FAST.** Science and technology are evolving at mind boggling speed. In the world of ideas, the age of reason is giving way to new age spirituality, and the outlook of science is shifting from hard-nosed materialism to higher notions of reality that include the existence of G-d and the significance of man.",
      "In the past, earth as a global village was an eccentric's dream. Now it's an undisputed fact, as video, telecommunications and the Internet intimately connect people and communities across the world.",
      "Three decades ago, the delicate balance between two hostile superpowers had a generation concerned about the prospect of nuclear Armageddon. Now, fears of a world war between superpowers have been diminished along with the collapse of the most extreme aspects of Communism, nuclear disarmament in many parts of the world, and the channeling of military budgets into peacetime uses. Democratic policies have begun to take hold in many dictatorships and monarchies, while economic sanctions in a global marketplace can keep the peace better than military hardball.",
      "Of course, progress is not seen everywhere. Although human rights are flourishing in a great number of countries, some aspects of societies are failing. People are increasingly alienated from their neighbors, their families, and even themselves. Events can seem out of control, even senseless, with random acts of violence and terrorism permeating society to an unprecedented degree.",
      "The world has never changed so significantly with such speed, but where is it headed? And how do we fit in? Or do we?",
      "Most cultures have a view to the future, a concept of the destiny of humanity and the world. What's fascinating is the ancient Jewish vision is unfolding right now.",
      "For the Jew who studies the teachings of the written and oral Torah, which together comprise the tradition from Sinai, the vision of the far future has always been Messiah & Redemption. This is the Messianic Redemption of the Jewish people and the nations of the world in an everlasting era of material and spiritual well being, through a singular redeemer.",
      'Now that the predictions of this future vision have started to come into focus, many are having trouble reconciling this faith with reality. The modern, rational and "realistic" mind starts to question: Are we to take this utopian projection seriously? Even if true, are we to believe that it\'s happening now?',
      'But what if it really is happening now? For some this is a pretty big "if." Nonetheless even a skeptic would admit some possibility that optimism is the realistic outlook for today and tomorrow. After all, good and evil are two sides of one moral coin. If one man could start a world war to the detriment of mankind, might one man also be able to redeem mankind through championing world peace?',
      "New outlooks have arisen before in human history and they typically meet with resistance, especially at first. Before we consider the contours of things to come, let's remember the evolution of attitudes regarding the shape of the world we are standing on now.",
      "For centuries people were certain that the world was flat. What else could a sane person believe? When you look at the ground around you … behold! It is flat. Even the view from the top of a mountain confirmed a flat earth in all directions. Why should anyone think otherwise?",
      'Suddenly a new understanding about our planet arose. One person proposed that the earth is round like a ball. The reactions were predictably emotional: "Insane! Stupid! Foolish!"',
      "Gradually, however, people began to examine this new idea using their intellect instead of their emotions or ingrained personal beliefs. As the evidence steadily increased, the new idea became accepted as knowledge by most. There were still some people who remained with their certainty that the earth is flat. No amount of evidence could persuade them to let go of their mistaken belief.",
      "There are other examples of dogmatic resistance to new facts or ideas: Based on Newtonian Physics, 18th century scientists unanimously discounted the possibility of meteorites falling from the sky. But what happened when the French countryside got pummeled by hundreds of large meteorites? Scientists around the world rejected the evidence for months and even years. Of course now we know it is true.",
      "Similarly, for months following the Wright Brothers' successful airplane flights witnessed by hundreds of locals, there were no media reports at all and Scientific American magazine ran editorials ridiculing the idea of heavier-than-air flying machines. Even more recently, there are still people who deny that man has ever landed on the moon.",
      '*"The more I learn, the more I realize how little I know."* In general, a thirst for knowledge with a dose of humility is enough to prepare a person for new information and different views on life.',
      "Who among us can claim complete knowledge about such fundamental issues as the nature of G-d and man's purpose on this planet? Who might propose with certainty where the ultimate destiny of individuals and society may lie, who will take us there, and what to do while we wait?",
      "Yet all this and more are addressed in the universal teachings of Judaism regarding Messiah and Redemption, and will be discussed below and in subsequent articles.",
      "Ancient Jewish prophets and sages have foreseen our current era. Their predictions, as recorded in the Jewish Bible and the rabbinic writings of the Tradition from Sinai, have been unfolding over the most recent times. Now that the stage is set, based on these sources, it is realistic to expect that Messiah will soon enter the global arena.",
      'The Alter Rebbe, the first leader of the Chabad Lubavitch Chassidic dynasty, once explained to a group of his students, *"The Messiah you\'re waiting for will never come; And the Messiah that\'s coming, you don\'t want."*',
      "Once we know what we are looking for we can be in tune with Messiah's call, even before the Redemption is fully realized.",
      "Messiah comes for the atheist, and for the believer. He comes for the agnostic, the religious, and for all religions. Within the religions, he will address the fervent and the lax alike. All will experience the redemption in their level and in their way. It will be a common redemption but with different shades of meaning for each person.",
      "What does it mean for an atheist to be redeemed by G-d? Atheism has a kernel of religious truth. Very often the atheist's problem is that a Biblical G-d seems to have human dimensions and frailties, like anger, jealousy, and regret. Such qualities seem quite inconsistent with a transcendent, omnipotent and omniscient entity for which the whole universe is smaller than a tiny speck. A person with such beliefs is ready for the infinite aspect of G-d, and rejects any trivialization of Divinity.",
      'As one sage responded to an atheist, *"The G-d that you don\'t believe in, I don\'t believe in either."*',
      "Yet this sage did believe, both in G-d and in the promised redeemer. In fact the two are inextricably linked. Moses Maimonides codified 13 Principles of Faith that form the core and essence of Jewish belief. Without any of these, there is no Judaism. These principles include G-d's existence, infinity, non-corporeality, awareness, and concern for our actions. They include the permanence of G-d's will as expressed in the Torah, and the justice of his rewards and punishments. And it includes believing Messiah will come and that the dead will rise.",
      "The following is a brief outline of what Judaism teaches regarding Messiah and redemption: As the Messianic Redemption unfolds, the tradition from Sinai predicts peace, prosperity, health, and harmony within the individual, society, and the environment.",
      "The Jews will all be gathered to Israel, and their Holy Temple rebuilt in Jerusalem. The Torah will be observed in full. The dead of previous generations are to live again, souls in bodies, eternally.",
      "G-dliness will be revealed within this physical world and all humanity will pursue and attain the knowledge of their creator with great joy and delight.",
      "Messiah will not come to disrupt man's life or to create world upheaval. Everything that is good about life will remain and become enhanced as the era of the Redemption progresses. On the other hand the negativity, fear, hatred, pettiness, greed, violence and so on that is also part of our daily context will diminish and in fact disappear.",
      "The coming of Messiah is something to look forward to for everyone, except of course those people who are so committed to negativity that when it disappears there will be nothing left of their lives to reap in a world of good.",
      "**Footnote:** Maimonides, one of the greatest Jewish scholars of all time, was a generational leader and court physician to Sultans in the 13th Century. He is best known today for his authoritative magnum opus, *Mishnah Torah*, that was the first codification of Jewish Law.",
    ],
  },
  {
    id: "where-is-happiness-found",
    category: "Weekly Essays",
    title: "Where Is Happiness Found?",
    excerpt:
      "Two attempts left, $245 million locked away forever — and a quiet question behind every viral feed: where is real happiness actually found?",
    image: happinessFamily,
    date: "Essay · Weekly Essays",
    publishedAt: "2026-05-15",
    views: 0,
    images: {
      crypto: happinessCrypto,
      landfill: happinessLandfill,
      screens: happinessScreens,
      family: happinessFamily,
    },
    body: [
      "What would you do with $245 million? That's probably the question Stefan Thomas asks himself day and night. His fortune is right there — and yet further out of reach than ever before.",
      "![​](crypto)",
      "Two attempts left. That's all the German programmer, now living in San Francisco, has to crack the password to the digital vault holding his fortune. Hundreds of millions of dollars, locked away and untouchable.",
      "Eight out of ten attempts are gone. Thomas has been trying to unlock his digital wallet — home to Bitcoin worth $245 million — and each failed guess brings him closer to permanent lockout. He wrote the password on a piece of paper over a decade ago, lost the paper, and has since dedicated his life to solving a puzzle that keeps defeating him. The money is legally his. He can't touch a single cent of it.",
      "And he's not alone.",
      "![He can't touch a single cent of it](landfill)",
      "James Howells once offered the city of Newport roughly $65 million if they'd let him dig through the municipal landfill searching for a hard drive he accidentally threw out years ago. On that drive: the details of a digital wallet containing 7,500 Bitcoin, currently worth over $260 million. Gone in a moment of distraction. His life since has been one long, grinding frustration.",
      "**In the digital age, the gap between the happiness we're sold — through photos, videos, posts, and stories — and reality has never been wider.**",
      "![Screens pulling us further and further apart from one another](screens)",
      "Not long ago, a well-known celebrity couple made headlines. For years they broadcast a glowing, picture-perfect relationship: endless smiles, lavish vacations, exotic family getaways, an almost blinding display of abundance. And yet, behind the scenes, divorce papers were quietly taking shape. While they kept performing \"everything's great\" for their followers, their marriage was quietly collapsing, their home falling apart, and their young children being pulled between two worlds.",
      "So it turns out that great wealth, material possessions, and a picture-perfect relationship are, in the end, just an illusion — behind which lies real unhappiness, lasting frustration, loneliness, and heartbreak.",
      "Which raises the question: *Where is genuine happiness found?*",
      "**To find an answer in this fast-moving, hyper-connected, endlessly confusing era — you have to lift your eyes from the screen.**",
      "There is a real light that leads the way. Not the artificial glow of pixels and screens. There are timeless truths about what genuine happiness actually looks like — unfiltered, unedited, and beyond the reach of any retouching tool.",
      "Real happiness. The kind that warms and expands the heart. That brings simple joy and quiet satisfaction to the soul. That truly fulfills — body and spirit alike.",
      "![​](family)",
      "The Rebbe King Messiah teaches that authentic Jewish fulfillment is found in building a home and a family, in raising children rooted in faith in G-d and His commandments, in giving to others, and in cultivating a positive, supportive community. The modern world insists that happiness comes from chasing money, career, fame, and — now more than ever — gaining followers at any cost, forcing yourself into the spotlight with heavy filters and near-fictional versions of your own life.",
      "But the data tells a different story. Mental health statistics paint a troubling picture: rising rates of depression and anxiety, a growing dependence on medication to manage stress, and these trends hitting teenagers and young adults the hardest. Some countries have even appointed a dedicated Minister of Loneliness — because the crisis, while not new, has exploded in the digital age, with screens pulling us further and further apart from one another.",
      "**The remedy, though, is simple — or so the Rebbe King Messiah teaches.**",
      "Put down the crypto wallets, the follower counts, and the heavily curated feeds. Look inward. Invest in your family. Give your children a meaningful, quality education — one rooted in living waters, one that gives them real tools to navigate the madness of the world around them. Build something warm and real at home. Don't forget your aging parents. Don't forget the vulnerable around you. Ask yourself how much you can give — not just what you can get.",
      "*That* is where real happiness lives. A lasting happiness, not a one-time high. One that walks with you through every stage of life. Yes, it demands real effort, sacrifice, willpower, and more than a few tears along the way — but isn't that a far better investment than digging through all of Newport's landfill looking for a password you'll never find?",
      "*Republished with credit to HaGeula.com*",
    ],
  },
];

export const categories = [
  "All",
  "Messiah & Redemption",
  "7 Noahide Laws",
  "Rebbe's Teachings",
  "Current Events",
  "Stories",
  "Weekly Essays",
];

// Renders **bold**, *italic*, and [^N] footnote references inline.
export const renderInline = (text: string): React.ReactNode[] => {
  const parts: React.ReactNode[] = [];
  const regex = /\*\*([^*]+)\*\*|\*([^*]+)\*|\[\^([^\]\s]+)\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[1])
      parts.push(
        <strong key={key++} className="font-semibold text-primary">
          {m[1]}
        </strong>,
      );
    else if (m[2]) parts.push(<em key={key++}>{m[2]}</em>);
    else if (m[3]) {
      const id = m[3];
      parts.push(
        <sup key={key++} id={`fnref-${id}`} className="footnote-ref">
          <a
            href={`#fn-${id}`}
            onClick={(e) => {
              e.preventDefault();
              const el = document.getElementById(`fn-${id}`);
              if (el) {
                el.scrollIntoView({ behavior: "smooth", block: "center" });
                el.classList.add("footnote-flash");
                setTimeout(() => el.classList.remove("footnote-flash"), 1600);
              }
            }}
            className="mx-0.5 inline-flex items-center justify-center rounded-sm bg-[hsl(var(--accent)/0.12)] px-1 text-[0.7em] font-semibold text-accent no-underline hover:bg-[hsl(var(--accent)/0.2)]"
            aria-label={`Footnote ${id}`}
          >
            {id}
          </a>
        </sup>,
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
};

/**
 * Returns articles sorted with this-week's posts first (newest first),
 * followed by the rest ordered by view count (most viewed first).
 */
export const getFeaturedArticles = (limit = 3, now: Date = new Date()): Article[] => {
  const weekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const fresh = articles
    .filter((a) => new Date(a.publishedAt).getTime() >= weekAgo)
    .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));
  const rest = articles
    .filter((a) => new Date(a.publishedAt).getTime() < weekAgo)
    .sort((a, b) => b.views - a.views);
  return [...fresh, ...rest].slice(0, limit);
};
