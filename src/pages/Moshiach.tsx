import { TopicPage } from "@/components/TopicPage";
import hero from "@/assets/topic-moshiach.jpg";

const Moshiach = () => (
  <TopicPage
    eyebrow="The Anointed King"
    title="Moshiach"
    subtitle="The Redeemer of Israel and the Nations"
    heroImage={hero}
    intro="Moshiach is the righteous king from the House of David who will lead the world to its ultimate purpose — a time of peace, wisdom, and the universal recognition of the One Creator. Belief in his coming is one of the foundations of Jewish faith and a beacon of hope for all of humanity."
    articles={[
      {
        id: "who",
        title: "Who is Moshiach?",
        excerpt: "A descendant of King David, anointed to lead the world to the perfection promised by the prophets.",
        body: "Moshiach (literally, 'the Anointed One') is a human leader, a descendant of King David through his son Solomon. He will be a master of Torah, a tzaddik, and a king who restores the Davidic dynasty. He will gather the Jewish people from exile, rebuild the Holy Temple in Jerusalem, and usher in an era when the entire world recognizes the One G-d.",
        image: hero,
      },
      {
        id: "signs",
        title: "Signs of His Coming",
        excerpt: "The prophets describe a generation in which the world is ready for revelation.",
        body: "Our sages taught that in the generation of Moshiach's coming, the world will undergo profound change — both in spiritual longing and in material abundance. Knowledge will spread, technology will connect humanity, and a deep yearning for meaning will rise. The Rebbe taught that we are that generation, and that the work of Moshiach has already begun.",
        image: hero,
      },
      {
        id: "role",
        title: "Our Role",
        excerpt: "Each good deed brings the Redemption closer.",
        body: "The Rambam writes that one should always view the world as evenly balanced — and that a single mitzvah can tip the scales for the entire world. Every act of kindness, every moment of Torah study, every encounter with another human being is an opportunity to reveal the inner light of creation and to hasten the complete and final Redemption.",
        image: hero,
      },
    ]}
  />
);

export default Moshiach;
