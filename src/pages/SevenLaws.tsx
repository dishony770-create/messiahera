import { TopicPage } from "@/components/TopicPage";
import hero from "@/assets/law-7-justice.jpg";
import img1 from "@/assets/law-1-belief.jpg";
import img2 from "@/assets/law-2-blaspheme.jpg";
import img3 from "@/assets/law-3-murder.jpg";

const SevenLaws = () => (
  <TopicPage
    eyebrow="The Vision of the Rebbe"
    title="The Seven Noahide Laws"
    subtitle="A Divine Blueprint for All Mankind"
    heroImage={hero}
    intro="In 1991, the Lubavitcher Rebbe, Rabbi Menachem M. Schneerson, King Messiah — the preeminent prophet and Jewish leader of our generation — proclaimed that we are entering the Messianic Era. He taught that every good deed done now will reveal infinite good and untold blessings. By observing these seven living principles, you participate in the creation of a new world; a world without war, injustice, or suffering — restoring the world to its original state of perfection."
    articles={[
      {
        id: "blueprint",
        title: "A Blueprint for a Perfected World",
        excerpt: "How the Seven Laws form the moral foundation upon which the Messianic Era is built.",
        body: "The Seven Noahide Laws are not merely prohibitions — they are the architecture of a redeemed world. Given by G-d to Noah after the Flood and reaffirmed at Sinai through Moses, they constitute the universal Torah for all of humanity. The Rebbe taught that the spreading of these laws among the nations is one of the central tasks of our generation, preparing the world for the revelation of Moshiach.",
        image: img1,
      },
      {
        id: "rebbe-call",
        title: "The Rebbe's Global Call",
        excerpt: "From a small synagogue in Brooklyn, a message that reached presidents, kings, and millions of ordinary people.",
        body: "Beginning in the 1980s, the Rebbe launched an unprecedented international campaign urging Jews everywhere to teach the Seven Noahide Laws to the nations. He met with heads of state, encouraged ambassadors and educators, and inspired Chabad emissaries on every continent to make these universal principles known. Today, communities of Noahides — non-Jews who have embraced these laws — flourish across the world.",
        image: img2,
      },
      {
        id: "every-deed",
        title: "Every Deed Counts",
        excerpt: "A single mitzvah can tip the scales of the entire world toward Redemption.",
        body: "The Rambam writes that one should always view the world as evenly balanced between merit and the opposite — and that a single good deed can tip the scales for all of humanity. In the Rebbe's vision, every act of kindness, every word of truth, and every commitment to one of the Seven Laws is an actual brick in the building of a world ready for Moshiach.",
        image: img3,
      },
    ]}
  />
);

export default SevenLaws;
