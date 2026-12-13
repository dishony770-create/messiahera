import { supabase } from "@/integrations/supabase/client";
export type QaItem = {
  analytics_topic?: string | null;
  analytics_format?: string | null;
  analytics_tone?: string | null;
  id: string;
  slug?: string | null;
  seo_title?: string | null;
  short_title?: string | null;
  meta_description?: string | null;
  og_image?: string | null;
  question: string;
  answer: string;
  source: string;
  source_path?: string | null;
  published?: boolean;
  search_count?: number;
};
export type QaComment = {
  id: string;
  item_id: string;
  parent_id: string | null;
  name: string;
  body: string;
  status: string;
  created_at: string;
};
export type QaSubmission = {
  id: string;
  question: string;
  name: string;
  email: string;
  answer: string | null;
  status: string;
  created_at: string;
};
export async function qaCall<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke("qa-service", {
    body,
  });
  if (error) {
    let message = "Could not complete the request. Please try again.";
    if ("context" in error && error.context instanceof Response) {
      try {
        const result = await error.context.json();
        message = result.error || message;
      } catch {
        /* safe fallback */
      }
    }
    throw new Error(message);
  }
  if (data?.error) throw new Error(data.error);
  return data;
}
export const starterQuestions = [
  "What are the Seven Noahide Laws and who are they for?",
  "Does a non-Jew need to convert to Judaism to be close to God?",
  "What is the connection between the Noahide Laws and the coming of Moshiach?",
];

export { qaPath, relatedQuestions } from "./qa-stats";
