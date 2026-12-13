import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Index from "./pages/Index.tsx";
import { ScrollToTop } from "./components/ScrollToTop";
import { HtmlLangSync } from "./components/HtmlLangSync";
import { PageViewTracker } from "./components/PageViewTracker";
import { NewsletterPopup } from "./components/NewsletterPopup";

const TheRebbe = lazy(() => import("./pages/TheRebbe.tsx"));
const SevenLaws = lazy(() => import("./pages/SevenLaws.tsx"));
const NoahideLawsExpanded = lazy(() => import("./pages/NoahideLawsExpanded.tsx"));
const NoahideLessonPage = lazy(() => import("./pages/NoahideLessonPage.tsx"));
const Articles = lazy(() => import("./pages/Articles.tsx"));
const About = lazy(() => import("./pages/About.tsx"));
const Messiah = lazy(() => import("./pages/Messiah.tsx"));
const SevenSeventy = lazy(() => import("./pages/SevenSeventy.tsx"));
const IgrotKodesh = lazy(() => import("./pages/IgrotKodesh.tsx"));
const ArticleView = lazy(() => import("./pages/ArticleView.tsx"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));
const Auth = lazy(() => import("./pages/Auth.tsx"));
const AdminLayout = lazy(() => import("./components/admin/AdminLayout.tsx"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard.tsx"));
const AdminAnalytics = lazy(() => import("./pages/AdminAnalytics.tsx"));
const AdminViews = lazy(() => import("./pages/AdminViews.tsx"));
const AdminDonations = lazy(() => import("./pages/AdminDonations.tsx"));
const AdminContacts = lazy(() => import("./pages/AdminContacts.tsx"));
const AdminArticles = lazy(() => import("./pages/AdminArticles.tsx"));
const AdminArticleEdit = lazy(() => import("./pages/AdminArticleEdit.tsx"));
const Contact = lazy(() => import("./pages/Contact.tsx"));
const ContactThankYou = lazy(() => import("./pages/ContactThankYou.tsx"));
const ResetPassword = lazy(() => import("./pages/ResetPassword.tsx"));
const AdminNewsletter = lazy(() => import("./pages/AdminNewsletter.tsx"));
const CommunityJoin = lazy(() => import("./pages/CommunityJoin.tsx"));
const CampaignLanding = lazy(() => import("./pages/CampaignLanding.tsx"));
const AdminCommunity = lazy(() => import("./pages/AdminCommunity.tsx"));
const AdminWhatsApp = lazy(() => import("./pages/AdminWhatsApp.tsx"));
const AdminInbox = lazy(() => import("./pages/AdminInbox.tsx"));
const AdminUsers = lazy(() => import("./pages/AdminUsers.tsx"));
const AdminCron = lazy(() => import("./pages/AdminCron.tsx"));
const AdminAuditLog = lazy(() => import("./pages/AdminAuditLog.tsx"));
const AdminGmail = lazy(() => import("./pages/AdminGmail.tsx"));
const Qa = lazy(() => import("./pages/Qa.tsx"));
const AdminPagesSeo = lazy(() => import("./pages/AdminPagesSeo.tsx"));
const AdminQa = lazy(() => import("./pages/AdminQa.tsx"));

const RouteFallback = () => (
  <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">
    Loading…
  </div>
);

/** Just the route tree + chrome — no Router wrapper, so it can be embedded in either BrowserRouter (client) or StaticRouter (SSR). */
export const AppRoutes = () => (
  <>
    <HtmlLangSync />
    <ScrollToTop />
    <PageViewTracker />
    <NewsletterPopup />
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/the-rebbe" element={<TheRebbe />} />
        <Route path="/moshiach" element={<Messiah />} />
        <Route path="/geulah" element={<Navigate to="/moshiach" replace />} />
        <Route path="/770" element={<SevenSeventy />} />
        <Route path="/igrot-kodesh" element={<IgrotKodesh />} />
        <Route path="/seven-laws" element={<SevenLaws />} />
        <Route path="/seven-laws/expanded" element={<NoahideLawsExpanded />} />
        <Route path="/seven-laws/:slug" element={<NoahideLessonPage />} />
        <Route path="/articles" element={<Articles />} />
        <Route path="/qa" element={<Qa />} />
        <Route path="/qa/:slug" element={<Qa />} />
        <Route path="/articles/:id" element={<ArticleView />} />
        <Route path="/articles/:topic/:id" element={<Navigate to="/articles" replace />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/contact/thank-you" element={<ContactThankYou />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="views" element={<AdminViews />} />
          <Route path="donations" element={<AdminDonations />} />
          <Route path="contacts" element={<AdminContacts />} />
          <Route path="articles" element={<AdminArticles />} />
          <Route path="articles/new" element={<AdminArticleEdit />} />
          <Route path="articles/:id/edit" element={<AdminArticleEdit />} />
          <Route path="newsletter" element={<AdminNewsletter />} />
          <Route path="community" element={<AdminCommunity />} />
          <Route path="inbox" element={<AdminInbox />} />
          <Route path="gmail" element={<AdminGmail />} />
          <Route path="pages-seo" element={<AdminPagesSeo />} />
          <Route path="qa" element={<AdminQa />} />
          <Route path="whatsapp" element={<AdminWhatsApp />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="cron" element={<AdminCron />} />
          <Route path="audit-log" element={<AdminAuditLog />} />
        </Route>
        <Route path="/community/join" element={<CommunityJoin />} />
        <Route path="/join" element={<CampaignLanding />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  </>
);
