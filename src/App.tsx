import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import OpsWizardPage from "./pages/OpsWizardPage";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";
import { TourProvider } from "@/components/tour/TourProvider";
import TripsPage from "./pages/TripsPage";
import TripDetailPage from "./pages/TripDetailPage";
import LeadsFilesPage from "./pages/LeadsFilesPage";
import LeadDetailPage from "./pages/LeadDetailPage";
import PaymentsPage from "./pages/PaymentsPage";
import LoginPage from "./pages/LoginPage";
import SetupAccountPage from "./pages/SetupAccountPage";
import SignupPage from "./pages/SignupPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import AuthCallbackPage from "./pages/AuthCallbackPage";
import OAuthConsentPage from "./pages/OAuthConsentPage";
import ItineraryPreviewPage from "./pages/ItineraryPreviewPage";
import PublicProposalPage from "./pages/PublicProposalPage";
import ProposalDetailPage from "./pages/ProposalDetailPage";
import AgentControlPage from "./pages/AgentControlPage";
import QualificationAgentPage from "./pages/agents/QualificationAgentPage";
import ItineraryAgentPage from "./pages/agents/ItineraryAgentPage";
import FollowupAgentPage from "./pages/agents/FollowupAgentPage";
import SupplierAgentPage from "./pages/agents/SupplierAgentPage";
import OpsReviewAgentPage from "./pages/agents/OpsReviewAgentPage";
import MobilePage from "./pages/MobilePage";
import NotFound from "./pages/NotFound";
import Dashboard from "./pages/Dashboard";
import AIWorkOfficePage from "./pages/AIWorkOfficePage";
import ApprovalsPage from "./pages/ApprovalsPage";
import TasksPage from "./pages/TasksPage";
import CRMPage from "./pages/CRMPage";
import CRMRecordDetailPage from "./pages/CRMRecordDetailPage";
import ProposalListPage from "./pages/ProposalListPage";
import ProposalBuilderPage from "./pages/ProposalBuilderPage";
import PartnersPage from "./pages/PartnersPage";
import PartnerDetailPage from "./pages/PartnerDetailPage";
import FSEDatabasePage from "./pages/FSEDatabasePage";
import YTBrainPage from './pages/YTBrainPage';
import AdminSuppliersPage from "./pages/AdminSuppliersPage";
import AdminSupplierDetailPage from "./pages/AdminSupplierDetailPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import AdminPermissionsPage from "./pages/AdminPermissionsPage";
import AdminSettingsPage from "./pages/AdminSettingsPage";
import AdminIntegrationsPage from "./pages/AdminIntegrationsPage";
import AdminSyncPage from "./pages/AdminSyncPage";
import AdminActivityLogsPage from "./pages/AdminActivityLogsPage";
import AdminRegionsPage from "./pages/AdminRegionsPage";
import AdminAiUsagePage from "./pages/AdminAiUsagePage";
import JarvisLiveMapPage from "./pages/JarvisLiveMapPage";
import JarvisPage from "./pages/JarvisPage";
import WorkbenchPage from "./pages/WorkbenchPage";
import AiApprovalsPage from "./pages/AiApprovalsPage";
import ProfilePage from "./pages/ProfilePage";
import GuidePortalPage from "./pages/GuidePortalPage";
import GuidesAdminPage from "./pages/GuidesAdminPage";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import MapasPage from "./pages/MapasPage";
import MyFeedbackPage from "./pages/MyFeedbackPage";
import ReportsPage from "./pages/ReportsPage";
import AdminFeedbackPage from "./pages/AdminFeedbackPage";
import { FeedbackHintProvider } from "@/components/feedback/FeedbackProvider";
import { BoldShortcutProvider } from "@/lib/richText";

const queryClient = new QueryClient();

/** Mantém o ?q= / ?search= de links externos (ex.: badges YT do Jarvis) ao redirecionar para a lista. */
const RootRedirect = () => {
  const { search } = useLocation();
  return <Navigate to={`/leads${search}`} replace />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BoldShortcutProvider />
        <BrowserRouter>
          <TourProvider>
          <FeedbackHintProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            {/* onboarding */}
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/auth/callback" element={<AuthCallbackPage />} />
            <Route path="/.lovable/oauth/consent" element={<OAuthConsentPage />} />
            <Route path="/preview/:id" element={<ItineraryPreviewPage />} />
            <Route path="/proposal/:token" element={<PublicProposalPage />} />

            <Route path="/guia" element={<GuidePortalPage />} />
            <Route path="/guias" element={<ProtectedRoute><GuidesAdminPage /></ProtectedRoute>} />
            <Route path="/setup-account" element={<ProtectedRoute><SetupAccountPage /></ProtectedRoute>} />
            <Route path="/welcome" element={<Navigate to="/setup-account" replace />} />

            <Route path="/" element={<RootRedirect />} />
            <Route path="/leads" element={<ProtectedRoute><LeadsFilesPage /></ProtectedRoute>} />
            <Route path="/cockpit" element={<ProtectedRoute><WorkbenchPage /></ProtectedRoute>} />
            <Route path="/workbench" element={<Navigate to="/cockpit" replace />} />
            <Route path="/leads/:id" element={<ProtectedRoute><LeadDetailPage /></ProtectedRoute>} />
            <Route path="/ops" element={<ProtectedRoute><OpsWizardPage /></ProtectedRoute>} />
            <Route path="/trips" element={<ProtectedRoute><TripsPage /></ProtectedRoute>} />
            <Route path="/trips/:id" element={<ProtectedRoute><TripDetailPage /></ProtectedRoute>} />
            <Route path="/bookings/:id" element={<ProtectedRoute><LeadDetailPage mode="booking" /></ProtectedRoute>} />
            <Route path="/payments" element={<ProtectedRoute><PaymentsPage /></ProtectedRoute>} />
            <Route path="/proposals/:id" element={<ProtectedRoute><ProposalDetailPage /></ProtectedRoute>} />
            <Route path="/agents" element={<ProtectedRoute><JarvisPage /></ProtectedRoute>} />
            <Route path="/agents/live-map" element={<ProtectedRoute><JarvisLiveMapPage /></ProtectedRoute>} />
            <Route path="/agents/qualification" element={<ProtectedRoute><QualificationAgentPage /></ProtectedRoute>} />
            <Route path="/agents/itinerary" element={<ProtectedRoute><ItineraryAgentPage /></ProtectedRoute>} />
            <Route path="/agents/followup" element={<ProtectedRoute><FollowupAgentPage /></ProtectedRoute>} />
            <Route path="/agents/supplier" element={<ProtectedRoute><SupplierAgentPage /></ProtectedRoute>} />
            <Route path="/agents/ops-review" element={<ProtectedRoute><OpsReviewAgentPage /></ProtectedRoute>} />
            <Route path="/mobile" element={<ProtectedRoute><MobilePage /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/ai-office" element={<ProtectedRoute><AIWorkOfficePage /></ProtectedRoute>} />
            <Route path="/agents/dashboard" element={<Navigate to="/agents" replace />} />
            <Route path="/agents/spark-legacy" element={<ProtectedRoute><AgentControlPage /></ProtectedRoute>} />
            <Route path="/agents/approvals" element={<Navigate to="/agents" replace />} />
            <Route path="/approvals/ai" element={<ProtectedRoute><AiApprovalsPage /></ProtectedRoute>} />
            <Route path="/approvals" element={<ProtectedRoute><ApprovalsPage /></ProtectedRoute>} />
            <Route path="/tasks" element={<ProtectedRoute><TasksPage /></ProtectedRoute>} />
            <Route path="/crm" element={<ProtectedRoute><CRMPage /></ProtectedRoute>} />
            <Route path="/crm/:folderId/:recordId" element={<ProtectedRoute><CRMRecordDetailPage /></ProtectedRoute>} />
            <Route path="/proposals" element={<ProtectedRoute><ProposalListPage /></ProtectedRoute>} />
            <Route path="/proposals/new" element={<ProtectedRoute><ProposalBuilderPage /></ProtectedRoute>} />
            <Route path="/partners" element={<ProtectedRoute><PartnersPage /></ProtectedRoute>} />
            <Route path="/partners/:id" element={<ProtectedRoute><PartnerDetailPage /></ProtectedRoute>} />
            <Route path="/yt-brain" element={<ProtectedRoute><YTBrainPage /></ProtectedRoute>} />
            <Route path="/comercial/matriz" element={<ProtectedRoute><FSEDatabasePage /></ProtectedRoute>} />
            <Route path="/comercial/suppliers" element={<ProtectedRoute><AdminSuppliersPage /></ProtectedRoute>} />
            <Route path="/comercial/suppliers/:id" element={<ProtectedRoute><AdminSupplierDetailPage /></ProtectedRoute>} />
            <Route path="/catalog" element={<Navigate to="/products" replace />} />
            <Route path="/products" element={<ProtectedRoute><ProductsPage /></ProtectedRoute>} />
            <Route path="/products/:magpieId" element={<ProtectedRoute><ProductDetailPage /></ProtectedRoute>} />
            <Route path="/mapas" element={<ProtectedRoute><MapasPage /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />
            <Route path="/my-feedback" element={<ProtectedRoute><MyFeedbackPage /></ProtectedRoute>} />
            <Route path="/admin/feedback" element={<ProtectedRoute adminOnly><AdminFeedbackPage /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute><AdminUsersPage /></ProtectedRoute>} />
            <Route path="/admin/permissions" element={<ProtectedRoute><AdminPermissionsPage /></ProtectedRoute>} />
            <Route path="/admin/settings" element={<ProtectedRoute><AdminSettingsPage /></ProtectedRoute>} />
            <Route path="/admin/integrations" element={<ProtectedRoute><AdminIntegrationsPage /></ProtectedRoute>} />
            <Route path="/admin/sync" element={<ProtectedRoute><AdminSyncPage /></ProtectedRoute>} />
            <Route path="/admin/regions" element={<ProtectedRoute adminOnly><AdminRegionsPage /></ProtectedRoute>} />
            <Route path="/admin/consumo" element={<ProtectedRoute><AdminAiUsagePage /></ProtectedRoute>} />
            <Route path="/admin/logs" element={<ProtectedRoute><AdminActivityLogsPage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/profile/:userId" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />


            <Route path="*" element={<NotFound />} />
          </Routes>
          </FeedbackHintProvider>
          </TourProvider>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
