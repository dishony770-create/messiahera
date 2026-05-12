import { TopicPage } from "@/components/TopicPage";
import { topics } from "@/data/topics";

const t = topics["770"];

const SevenSeventy = () => (
  <TopicPage
    topicSlug={t.slug}
    eyebrow={t.eyebrow}
    title={t.title}
    subtitle={t.subtitle}
    heroImage={t.heroImage}
    intro={t.intro}
  />
);

export default SevenSeventy;
