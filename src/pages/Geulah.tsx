import { TopicPage } from "@/components/TopicPage";
import hero from "@/assets/topic-geulah.jpg";

const Geulah = () => (
  <TopicPage
    eyebrow="The Redemption"
    title="The Geulah"
    subtitle="A Perfected World"
    heroImage={hero}
    intro="The Geulah — the final Redemption — is the era the prophets have foretold for thousands of years. A time when war ends, suffering ceases, and the world is filled with the knowledge of G-d as the waters cover the sea. It is not a distant dream, but the destination toward which all of history has been moving."
    articles={[
      {
        id: "vision",
        title: "The Prophetic Vision",
        excerpt: "Swords beaten into plowshares, the wolf dwelling with the lamb, the earth filled with knowledge.",
        body: "Isaiah, Jeremiah, and the other prophets paint a luminous picture of the world to come: an age of universal peace, where nations no longer learn war, where every person sits in safety beneath their vine and fig tree, and where the deepest mysteries of Torah are revealed to all. The Geulah is the unveiling of the world as it was always meant to be.",
        image: hero,
      },
      {
        id: "now",
        title: "The Time is Now",
        excerpt: "The Rebbe declared that we have entered the days of Moshiach — and the work of refinement is complete.",
        body: "On the 28th of Nissan 5751, the Rebbe stated clearly that the time of the Redemption has arrived, and that all that remains is to open our eyes and welcome it. The Rebbe called on every Jew, and every righteous person of the nations, to live with the awareness of the Geulah — to study its laws, to speak of it, and to act upon it.",
        image: hero,
      },
      {
        id: "live",
        title: "Living Geulah",
        excerpt: "How to bring the light of the Redemption into daily life.",
        body: "Living Geulah means greeting each day with hope, treating every person as a partner in revealing G-dliness, learning the deeper teachings of Chassidut, and acting with kindness even when the world feels dark. The light of Moshiach is not only in the future — it is already shining, waiting to be received.",
        image: hero,
      },
    ]}
  />
);

export default Geulah;
