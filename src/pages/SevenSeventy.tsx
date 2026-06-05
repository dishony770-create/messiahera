import { TopicPage } from "@/components/TopicPage";
import { topics } from "@/data/topics";

const SevenSeventy = () => (
  <TopicPage topicSlug={topics["770"].slug} heroImage={topics["770"].heroImage} />
);

export default SevenSeventy;
