import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import TheRebbe from "./pages/TheRebbe.tsx";
import SevenLaws from "./pages/SevenLaws.tsx";
import NoahideLawsExpanded from "./pages/NoahideLawsExpanded.tsx";
import Articles from "./pages/Articles.tsx";
import Donate from "./pages/Donate.tsx";
import About from "./pages/About.tsx";
import Messiah from "./pages/Messiah.tsx";

import SevenSeventy from "./pages/SevenSeventy.tsx";
import IgrotKodesh from "./pages/IgrotKodesh.tsx";
import ArticleView from "./pages/ArticleView.tsx";
import NotFound from "./pages/NotFound.tsx";
import Auth from "./pages/Auth.tsx";
import Admin from "./pages/Admin.tsx";
import AdminDonations from "./pages/AdminDonations.tsx";
import AdminContacts from "./pages/AdminContacts.tsx";
import AdminArticles from "./pages/AdminArticles.tsx";
import AdminArticleEdit from "./pages/AdminArticleEdit.tsx";
import Contact from "./pages/Contact.tsx";
import ContactThankYou from "./pages/ContactThankYou.tsx";
import DonateThankYou from "./pages/DonateThankYou.tsx";
import DonateManage from "./pages/DonateManage.tsx";
import ResetPassword from "./pages/ResetPassword.tsx";
import Unsubscribe from "./pages/Unsubscribe.tsx";
import { ScrollToTop } from "./components/ScrollToTop";
import { PaymentTestModeBanner } from "./components/PaymentTestModeBanner";
import { NewsletterPopup } from "./components/NewsletterPopup";
import AdminNewsletter from "./pages/AdminNewsletter.tsx";
import CommunityJoin from "./pages/CommunityJoin.tsx";
import AdminCommunity from "./pages/AdminCommunity.tsx";
import AdminWhatsApp from "./pages/AdminWhatsApp.tsx";
import AdminInbox from "./pages/AdminInbox.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <PaymentTestModeBanner />
        <ScrollToTop />
        <NewsletterPopup />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/the-rebbe" element={<TheRebbe />} />
          <Route path="/moshiach" element={<Messiah />} />
          <Route path="/geulah" element={<Navigate to="/moshiach" replace />} />
          <Route path="/770" element={<SevenSeventy />} />
          <Route path="/igrot-kodesh" element={<IgrotKodesh />} />
          <Route path="/seven-laws" element={<SevenLaws />} />
          <Route path="/seven-laws/expanded" element={<NoahideLawsExpanded />} />
          <Route path="/articles" element={<Articles />} />
          <Route path="/articles/:id" element={<ArticleView />} />
          <Route path="/articles/:topic/:id" element={<Navigate to="/articles" replace />} />
          <Route path="/donate" element={<Donate />} />
          <Route path="/donate/thank-you" element={<DonateThankYou />} />
          <Route path="/donate/manage" element={<DonateManage />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/contact/thank-you" element={<ContactThankYou />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/unsubscribe" element={<Unsubscribe />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin/donations" element={<AdminDonations />} />
          <Route path="/admin/contacts" element={<AdminContacts />} />
          <Route path="/admin/articles" element={<AdminArticles />} />
          <Route path="/admin/articles/new" element={<AdminArticleEdit />} />
          <Route path="/admin/articles/:id/edit" element={<AdminArticleEdit />} />
          <Route path="/admin/newsletter" element={<AdminNewsletter />} />
          <Route path="/admin/community" element={<AdminCommunity />} />
          <Route path="/admin/inbox" element={<AdminInbox />} />
          <Route path="/admin/whatsapp" element={<AdminWhatsApp />} />
          <Route path="/community/join" element={<CommunityJoin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
