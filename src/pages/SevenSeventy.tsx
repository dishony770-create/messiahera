import { TopicPage } from "@/components/TopicPage";
import hero from "@/assets/topic-770.jpg";

const SevenSeventy = () => (
  <TopicPage
    eyebrow="Beit Chayeinu"
    title="770"
    subtitle="The Rebbe's House"
    heroImage={hero}
    intro="770 Eastern Parkway in Brooklyn, New York — known simply as '770' — is the world headquarters of the Chabad-Lubavitch movement and the home of the Rebbe. Its three triangular gables have become an iconic symbol, replicated in Chabad Houses across the globe as a reflection of the Rebbe's living presence."
    articles={[
      {
        id: "history",
        title: "The House of the Rebbe",
        excerpt: "From a quiet Brooklyn street to the spiritual capital of world Jewry.",
        body: "Acquired in 1940 for the Sixth Lubavitcher Rebbe, Rabbi Yosef Yitzchak Schneersohn, 770 became the headquarters of Chabad after his arrival in America. Under the leadership of the Rebbe, Rabbi Menachem Mendel Schneerson, it grew into a beacon of Torah study, prayer, and outreach that touches every corner of the world.",
        image: hero,
      },
      {
        id: "architecture",
        title: "Three Gables, One Vision",
        excerpt: "The distinctive Tudor facade has become the most recognizable Jewish building in the world.",
        body: "770's red brick facade with its three triangular gables is replicated faithfully in dozens of Chabad institutions on every continent — from Melbourne to Milan, from Sao Paulo to Jerusalem. Each replica is a declaration: wherever you go in the world, the Rebbe's house — and his message — is with you.",
        image: hero,
      },
      {
        id: "today",
        title: "770 Today",
        excerpt: "A living center of prayer, learning, and the anticipation of Moshiach.",
        body: "Day and night, 770 hums with Torah study, with prayer, and with farbrengens. Visitors come from around the world to stand in the place where the Rebbe taught, to pray in his synagogue, and to draw inspiration for their own mission of bringing light to their corner of the world.",
        image: hero,
      },
    ]}
  />
);

export default SevenSeventy;
