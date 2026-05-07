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
    articles={t.articles}
  />
);

export default SevenSeventy;
