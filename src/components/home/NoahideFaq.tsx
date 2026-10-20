import { useTranslation } from "react-i18next";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

type QA = { q: string; a: string };
type FaqSet = { eyebrow: string; title: string; items: QA[] };

export const noahideFaq: Record<"en" | "he" | "fr", FaqSet> = {
  en: {
    eyebrow: "Questions & Answers",
    title: "Frequently Asked Questions about the Noahide Laws",
    items: [
      { q: "What are the Seven Noahide Laws and who are they for?", a: "The Seven Noahide Laws are the universal covenant God gave to Noah and all his descendants — all of humanity. They prohibit idolatry, blasphemy, murder, sexual immorality, theft and eating flesh torn from a living animal, and require establishing courts of justice." },
      { q: "Does a non-Jew need to convert to Judaism to be close to God?", a: "No. According to the Torah, every person has a unique role. A non-Jew who accepts and keeps the Seven Laws because God commanded them in the Torah is called one of the 'Righteous of the Nations' and has a share in the World to Come." },
      { q: "How do I keep the Seven Noahide Laws in daily life?", a: "By living a moral, honest life: believing in One God, respecting human life and family, being honest in business, preventing cruelty to animals and supporting justice in society. Many Noahides also pray daily, give charity and study Torah topics relevant to them." },
      { q: "What is the connection between the Noahide Laws and the coming of Moshiach?", a: "The Lubavitcher Rebbe taught that the Messianic Era is a world filled with the knowledge of God, peace and unity among all nations. Spreading the Seven Laws prepares all of humanity for that era of peace and perfection." },
      { q: "How can I join the Noahide community and receive a certificate?", a: "On this site you can sign a personal commitment to the Seven Noahide Laws, receive an official certificate and connect with a growing worldwide community." },
    ],
  },
  he: {
    eyebrow: "שאלות ותשובות",
    title: "שאלות נפוצות על שבע מצוות בני נח",
    items: [
      { q: "מהן שבע מצוות בני נח ולמי הן מיועדות?", a: "שבע מצוות בני נח הן הברית האוניברסלית שנתן הקב\"ה לנח ולכל צאצאיו — האנושות כולה. הן כוללות איסור עבודה זרה, ברכת השם, שפיכות דמים, גילוי עריות, גזל ואבר מן החי, וחובה להקים בתי משפט." },
      { q: "האם אדם שאינו יהודי צריך להתגייר כדי להיות קרוב לה'?", a: "לא. לפי התורה לכל אדם יש תפקיד ייחודי. אדם שאינו יהודי שמקבל על עצמו את שבע המצוות ומקיימן מפני שציווה אותן ה' בתורה נקרא \"חסיד אומות העולם\" ויש לו חלק לעולם הבא." },
      { q: "איך מקיימים את שבע המצוות בחיי היומיום?", a: "בחיים מוסריים וישרים: אמונה בא-ל אחד, שמירה על קדושת החיים והמשפחה, יושר במסחר, מניעת צער בעלי חיים ותמיכה בצדק ומשפט בחברה. בני נח רבים גם מתפללים מדי יום, נותנים צדקה ולומדים תורה בנושאים השייכים אליהם." },
      { q: "מה הקשר בין שבע מצוות בני נח לביאת המשיח?", a: "הרבי מליובאוויטש לימד שימות המשיח הם עולם מלא דעה את ה', שלום ואחדות בין כל העמים. הפצת שבע המצוות מכינה את האנושות כולה לתקופה של שלום ושלמות." },
      { q: "איך מצטרפים לקהילת בני נח ומקבלים תעודה?", a: "באתר ניתן לחתום על התחייבות אישית לשבע מצוות בני נח, לקבל תעודה רשמית ולהתחבר לקהילה עולמית הולכת וגדלה." },
    ],
  },
  fr: {
    eyebrow: "Questions & Réponses",
    title: "Questions fréquentes sur les lois noahides",
    items: [
      { q: "Que sont les sept lois noahides et à qui s'adressent-elles ?", a: "Les sept lois noahides sont l'alliance universelle donnée par Dieu à Noé et à tous ses descendants — toute l'humanité. Elles interdisent l'idolâtrie, le blasphème, le meurtre, l'immoralité sexuelle, le vol et la consommation d'un membre d'un animal vivant, et demandent d'établir des tribunaux de justice." },
      { q: "Un non-Juif doit-il se convertir pour être proche de Dieu ?", a: "Non. Selon la Torah, chaque personne a un rôle unique. Un non-Juif qui accepte et observe les sept lois parce que Dieu les a ordonnées dans la Torah est appelé « Juste parmi les nations » et a une part dans le Monde futur." },
      { q: "Comment observer les sept lois noahides au quotidien ?", a: "En menant une vie morale et honnête : croire en un Dieu unique, respecter la vie et la famille, être honnête dans les affaires, éviter la cruauté envers les animaux et soutenir la justice. Beaucoup de Noahides prient aussi chaque jour, donnent la tsedaka et étudient la Torah qui les concerne." },
      { q: "Quel est le lien entre les lois noahides et la venue du Machia'h ?", a: "Le Rabbi de Loubavitch a enseigné que l'ère messianique est un monde rempli de la connaissance de Dieu, de paix et d'unité entre les nations. Diffuser les sept lois prépare l'humanité à cette ère de paix et de perfection." },
      { q: "Comment rejoindre la communauté noahide et recevoir un certificat ?", a: "Sur ce site, vous pouvez signer un engagement personnel envers les sept lois noahides, recevoir un certificat officiel et rejoindre une communauté mondiale grandissante." },
    ],
  },
};

export function getNoahideFaq(lang: string): FaqSet {
  const key = lang?.slice(0, 2) as "en" | "he" | "fr";
  return noahideFaq[key] ?? noahideFaq.en;
}

export function NoahideFaq() {
  const { i18n } = useTranslation();
  const faq = getNoahideFaq(i18n.language);
  return (
    <section aria-labelledby="noahide-faq-title" className="bg-gradient-parchment pb-14 md:pb-20">
      <div className="container">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">{faq.eyebrow}</p>
          <h2 id="noahide-faq-title" className="mt-2 font-serif text-2xl md:text-3xl">{faq.title}</h2>
          <div className="gold-divider mx-auto mt-4 w-20" />
        </div>
        <Accordion type="single" collapsible className="mx-auto mt-6 max-w-3xl rounded-md border border-[hsl(var(--gold-rich)/0.3)] bg-card px-4 shadow-soft md:mt-8 md:px-6">
          {faq.items.map((item, i) => (
            <AccordionItem
              key={i}
              value={`faq-${i}`}
              className="border-b border-[hsl(var(--gold-rich)/0.2)] shadow-[0_1px_0_hsl(var(--gold-rich)/0.08)] last:border-b-0 last:shadow-none"
            >
              <AccordionTrigger className="py-3 text-start font-serif text-base text-primary hover:no-underline data-[state=open]:text-accent md:py-4 md:text-lg">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="pb-4 font-sans text-sm leading-relaxed text-muted-foreground md:text-base">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
