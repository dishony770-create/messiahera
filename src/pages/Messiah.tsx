import { TopicPage } from "@/components/TopicPage";
import { topics } from "@/data/topics";

const Messiah = () => (
  <TopicPage topicSlug={topics.moshiach.slug} heroImage={topics.moshiach.heroImage} />
);

export default Messiah;
