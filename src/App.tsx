import { Routes, Route, useParams, Outlet } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { Column, Grid, Loading, Row } from '@umami/react-zen';
import { useEffect } from 'react';
import { MobileNav } from '@/app/(main)/MobileNav';
import { SideNav } from '@/app/(main)/SideNav';
import { useConfig, useLoginQuery, useNavigation } from '@/components/hooks';
import { LAST_TEAM_CONFIG } from '@/lib/constants';
import { removeItem, setItem } from '@/lib/storage';
import { UpdateNotice } from '@/app/(main)/UpdateNotice';
import { Providers } from './Providers';
import { LoginPage } from '@/app/login/LoginPage';
import { LogoutPage } from '@/app/logout/LogoutPage';
import NotFoundPage from '@/app/not-found';
import { WebsiteLayout } from '@/app/(main)/websites/[websiteId]/WebsiteLayout';
import { LinkRedirectPage } from '@/app/(main)/q/[slug]/LinkRedirectPage';
import { PixelTrackPage } from '@/app/(main)/p/[slug]/PixelTrackPage';

// 懒加载页面组件
const DashboardPage = lazy(() => import('@/app/(main)/dashboard/DashboardPage').then(m => ({ default: m.DashboardPage })));
const WebsitesPage = lazy(() => import('@/app/(main)/websites/WebsitesPage').then(m => ({ default: m.WebsitesPage })));
const WebsitePage = lazy(() => import('@/app/(main)/websites/[websiteId]/WebsitePage').then(m => ({ default: m.WebsitePage })));
const LinksPage = lazy(() => import('@/app/(main)/links/LinksPage').then(m => ({ default: m.LinksPage })));
const LinkPage = lazy(() => import('@/app/(main)/links/[linkId]/LinkPage').then(m => ({ default: m.LinkPage })));
const PixelsPage = lazy(() => import('@/app/(main)/pixels/PixelsPage').then(m => ({ default: m.PixelsPage })));
const PixelPage = lazy(() => import('@/app/(main)/pixels/[pixelId]/PixelPage').then(m => ({ default: m.PixelPage })));
const BoardsPage = lazy(() => import('@/app/(main)/boards/BoardsPage').then(m => ({ default: m.BoardsPage })));
const BoardPage = lazy(() => import('@/app/(main)/boards/[boardId]/Board').then(m => ({ default: m.Board })));
const TeamsPage = lazy(() => import('@/app/(main)/teams/TeamsPage').then(m => ({ default: m.TeamsPage })));

// Settings
const PreferencesPage = lazy(() => import('@/app/(main)/settings/preferences/PreferencesPage').then(m => ({ default: m.PreferencesPage })));
const ProfilePage = lazy(() => import('@/app/(main)/settings/profile/ProfilePage').then(m => ({ default: m.ProfilePage })));
const TeamsSettingsPage = lazy(() => import('@/app/(main)/settings/teams/TeamsSettingsPage').then(m => ({ default: m.TeamsSettingsPage })));
const TeamSettingsPage = lazy(() => import('@/app/(main)/settings/teams/[teamId]/TeamSettingsPage').then(m => ({ default: m.TeamSettingsPage })));
const WebsitesSettingsPage = lazy(() => import('@/app/(main)/settings/websites/WebsitesSettingsPage').then(m => ({ default: m.WebsitesSettingsPage })));
const WebsiteSettingsPage = lazy(() => import('@/app/(main)/settings/websites/[websiteId]/WebsiteSettingsPage').then(m => ({ default: m.WebsiteSettingsPage })));

// Admin
const AdminUsersPage = lazy(() => import('@/app/(main)/admin/users/UsersPage').then(m => ({ default: m.UsersPage })));
const AdminUserPage = lazy(() => import('@/app/(main)/admin/users/[userId]/UserPage').then(m => ({ default: m.UserPage })));
const AdminTeamsPage = lazy(() => import('@/app/(main)/admin/teams/AdminTeamsPage').then(m => ({ default: m.AdminTeamsPage })));
const AdminTeamPage = lazy(() => import('@/app/(main)/admin/teams/[teamId]/AdminTeamPage').then(m => ({ default: m.AdminTeamPage })));
const AdminWebsitesPage = lazy(() => import('@/app/(main)/admin/websites/AdminWebsitesPage').then(m => ({ default: m.AdminWebsitesPage })));
const AdminWebsitePage = lazy(() => import('@/app/(main)/admin/websites/[websiteId]/AdminWebsitePage').then(m => ({ default: m.AdminWebsitePage })));

// Website sub-pages
const WebsiteSettingsSubPage = lazy(() => import('@/app/(main)/websites/[websiteId]/settings/SettingsPage').then(m => ({ default: m.SettingsPage })));
const WebsiteRealtimePage = lazy(() => import('@/app/(main)/websites/[websiteId]/realtime/RealtimePage').then(m => ({ default: m.RealtimePage })));
const WebsiteCohortsPage = lazy(() => import('@/app/(main)/websites/[websiteId]/cohorts/CohortsPage').then(m => ({ default: m.CohortsPage })));
const WebsiteSessionsPage = lazy(() => import('@/app/(main)/websites/[websiteId]/sessions/SessionsPage').then(m => ({ default: m.SessionsPage })));
const WebsiteComparePage = lazy(() => import('@/app/(main)/websites/[websiteId]/compare/ComparePage').then(m => ({ default: m.ComparePage })));
const WebsiteEventsPage = lazy(() => import('@/app/(main)/websites/[websiteId]/events/EventsPage').then(m => ({ default: m.EventsPage })));
const WebsiteSegmentsPage = lazy(() => import('@/app/(main)/websites/[websiteId]/segments/SegmentsPage').then(m => ({ default: m.SegmentsPage })));
const TestConsolePage = lazy(() => import('@/app/(main)/console/[websiteId]/TestConsolePage').then(m => ({ default: m.TestConsolePage })));

// Reports
const GoalsPage = lazy(() => import('@/app/(main)/websites/[websiteId]/(reports)/goals/GoalsPage').then(m => ({ default: m.GoalsPage })));
const RetentionPage = lazy(() => import('@/app/(main)/websites/[websiteId]/(reports)/retention/RetentionPage').then(m => ({ default: m.RetentionPage })));
const BreakdownPage = lazy(() => import('@/app/(main)/websites/[websiteId]/(reports)/breakdown/BreakdownPage').then(m => ({ default: m.BreakdownPage })));
const AttributionPage = lazy(() => import('@/app/(main)/websites/[websiteId]/(reports)/attribution/AttributionPage').then(m => ({ default: m.AttributionPage })));
const JourneysPage = lazy(() => import('@/app/(main)/websites/[websiteId]/(reports)/journeys/JourneysPage').then(m => ({ default: m.JourneysPage })));
const FunnelsPage = lazy(() => import('@/app/(main)/websites/[websiteId]/(reports)/funnels/FunnelsPage').then(m => ({ default: m.FunnelsPage })));
const RevenuePage = lazy(() => import('@/app/(main)/websites/[websiteId]/(reports)/revenue/RevenuePage').then(m => ({ default: m.RevenuePage })));
const UTMPage = lazy(() => import('@/app/(main)/websites/[websiteId]/(reports)/utm/UTMPage').then(m => ({ default: m.UTMPage })));

// Share
const SharePage = lazy(() => import('@/app/share/[...shareId]/SharePage').then(m => ({ default: m.SharePage })));

// Website Layout Wrapper - 为所有 website 相关路由提供布局
function WebsiteLayoutWrapper() {
  const { websiteId } = useParams();
  return <WebsiteLayout websiteId={websiteId!}><Outlet /></WebsiteLayout>;
}

// Wrapper components for dynamic routes
function WebsitePageWrapper() {
  const { websiteId } = useParams();
  return <WebsitePage websiteId={websiteId!} />;
}

function LinkPageWrapper() {
  const { linkId } = useParams();
  return <LinkPage linkId={linkId!} />;
}

function PixelPageWrapper() {
  const { pixelId } = useParams();
  return <PixelPage pixelId={pixelId!} />;
}

function BoardPageWrapper() {
  const { boardId } = useParams();
  return <BoardPage boardId={boardId!} />;
}

function TeamSettingsPageWrapper() {
  const { teamId } = useParams();
  return <TeamSettingsPage teamId={teamId!} />;
}

function WebsiteSettingsPageWrapper() {
  const { websiteId } = useParams();
  return <WebsiteSettingsPage websiteId={websiteId!} />;
}

function AdminUserPageWrapper() {
  const { userId } = useParams();
  return <AdminUserPage userId={userId!} />;
}

function AdminTeamPageWrapper() {
  const { teamId } = useParams();
  return <AdminTeamPage teamId={teamId!} />;
}

function AdminWebsitePageWrapper() {
  const { websiteId } = useParams();
  return <AdminWebsitePage websiteId={websiteId!} />;
}

function createWebsiteSubPageWrapper(Component: React.ComponentType<{ websiteId: string }>) {
  return function Wrapper() {
    const { websiteId } = useParams();
    return <Component websiteId={websiteId!} />;
  };
}

// 创建所有网站子页面的包装器组件
const WebsiteSettingsSubPageWrapper = createWebsiteSubPageWrapper(WebsiteSettingsSubPage);
const WebsiteRealtimePageWrapper = createWebsiteSubPageWrapper(WebsiteRealtimePage);
const WebsiteCohortsPageWrapper = createWebsiteSubPageWrapper(WebsiteCohortsPage);
const WebsiteSessionsPageWrapper = createWebsiteSubPageWrapper(WebsiteSessionsPage);
const WebsiteComparePageWrapper = createWebsiteSubPageWrapper(WebsiteComparePage);
const WebsiteEventsPageWrapper = createWebsiteSubPageWrapper(WebsiteEventsPage);
const WebsiteSegmentsPageWrapper = createWebsiteSubPageWrapper(WebsiteSegmentsPage);
const TestConsolePageWrapper = createWebsiteSubPageWrapper(TestConsolePage);
const GoalsPageWrapper = createWebsiteSubPageWrapper(GoalsPage);
const RetentionPageWrapper = createWebsiteSubPageWrapper(RetentionPage);
const BreakdownPageWrapper = createWebsiteSubPageWrapper(BreakdownPage);
const AttributionPageWrapper = createWebsiteSubPageWrapper(AttributionPage);
const JourneysPageWrapper = createWebsiteSubPageWrapper(JourneysPage);
const FunnelsPageWrapper = createWebsiteSubPageWrapper(FunnelsPage);
const RevenuePageWrapper = createWebsiteSubPageWrapper(RevenuePage);
const UTMPageWrapper = createWebsiteSubPageWrapper(UTMPage);

function SharePageWrapper() {
  const { '*': shareId } = useParams();
  const shareIdArray = Array.isArray(shareId) ? shareId : shareId?.split('/') || [];
  return <SharePage shareId={shareIdArray[0] || ''} />;
}

function MainLayout({ children }) {
  const { user, isLoading: loginLoading, error } = useLoginQuery();
  const config = useConfig();
  const { pathname, teamId } = useNavigation();

  useEffect(() => {
    if (teamId) {
      setItem(LAST_TEAM_CONFIG, teamId);
    } else {
      removeItem(LAST_TEAM_CONFIG);
    }
  }, [teamId]);

  // 如果正在加载登录信息或配置未加载完成，显示 loading
  if (loginLoading || !config) {
    return <Loading placement="absolute" />;
  }

  // 如果有错误，重定向到登录页
  if (error) {
    const loginUrl = config?.cloudMode
      ? `${import.meta.env.VITE_CLOUD_URL || ''}/login`
      : `${import.meta.env.VITE_BASE_PATH || ''}/login`;
    window.location.href = loginUrl;
    return null;
  }

  // 如果没有用户或配置，不渲染任何内容（可能是未登录状态）
  if (!user || !config) {
    return null;
  }

  return (
    <Grid
      columns={{ xs: '1fr', lg: 'auto 1fr' }}
      rows={{ xs: 'auto 1fr', lg: '1fr' }}
      height={{ xs: 'auto', lg: '100vh' }}
      width="100%"
    >
      <Row display={{ xs: 'flex', lg: 'none' }} alignItems="center" gap padding="3">
        <MobileNav />
      </Row>
      <Column display={{ xs: 'none', lg: 'flex' }}>
        <SideNav />
      </Column>
      <Column alignItems="center" overflowY="auto" overflowX="hidden" position="relative">
        <Suspense fallback={<Loading />}>{children}</Suspense>
      </Column>
      <UpdateNotice user={user} config={config} />
      {import.meta.env.PROD && !pathname.includes('/share/') && (
        <script src={`${import.meta.env.VITE_BASE_PATH || ''}/telemetry.js`} />
      )}
    </Grid>
  );
}

function RootRedirect() {
  const lastTeam = localStorage.getItem(LAST_TEAM_CONFIG);

  useEffect(() => {
    if (lastTeam) {
      window.location.href = `/teams/${lastTeam}/websites`;
    } else {
      window.location.href = '/websites';
    }
  }, []);

  return null;
}

export default function App() {
  return (
    <Providers>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/logout" element={<LogoutPage />} />
        <Route path="/q/:slug" element={<LinkRedirectPage />} />
        <Route path="/p/:slug" element={<PixelTrackPage />} />
        <Route path="/share/*" element={<SharePageWrapper />} />
        <Route path="/" element={<RootRedirect />} />
        <Route
          path="/*"
          element={
            <MainLayout>
              <Routes>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/websites" element={<WebsitesPage />} />
                <Route path="/links" element={<LinksPage />} />
                <Route path="/links/:linkId" element={<LinkPageWrapper />} />
                <Route path="/pixels" element={<PixelsPage />} />
                <Route path="/pixels/:pixelId" element={<PixelPageWrapper />} />
                <Route path="/boards" element={<BoardsPage />} />
                <Route path="/boards/:boardId" element={<BoardPageWrapper />} />
                <Route path="/teams" element={<TeamsPage />} />
                
                {/* Settings */}
                <Route path="/settings/preferences" element={<PreferencesPage />} />
                <Route path="/settings/profile" element={<ProfilePage />} />
                <Route path="/settings/teams" element={<TeamsSettingsPage />} />
                <Route path="/settings/teams/:teamId" element={<TeamSettingsPageWrapper />} />
                <Route path="/settings/websites" element={<WebsitesSettingsPage />} />
                <Route path="/settings/websites/:websiteId" element={<WebsiteSettingsPageWrapper />} />
                
                {/* Admin */}
                <Route path="/admin/users" element={<AdminUsersPage />} />
                <Route path="/admin/users/:userId" element={<AdminUserPageWrapper />} />
                <Route path="/admin/teams" element={<AdminTeamsPage />} />
                <Route path="/admin/teams/:teamId" element={<AdminTeamPageWrapper />} />
                <Route path="/admin/websites" element={<AdminWebsitesPage />} />
                <Route path="/admin/websites/:websiteId" element={<AdminWebsitePageWrapper />} />
                
                {/* Website routes with layout - 所有 website 相关路由都使用 WebsiteLayout */}
                <Route path="/websites/:websiteId" element={<WebsiteLayoutWrapper />}>
                  <Route index element={<WebsitePageWrapper />} />
                  <Route path="settings" element={<WebsiteSettingsSubPageWrapper />} />
                  <Route path="realtime" element={<WebsiteRealtimePageWrapper />} />
                  <Route path="cohorts" element={<WebsiteCohortsPageWrapper />} />
                  <Route path="sessions" element={<WebsiteSessionsPageWrapper />} />
                  <Route path="compare" element={<WebsiteComparePageWrapper />} />
                  <Route path="events" element={<WebsiteEventsPageWrapper />} />
                  <Route path="segments" element={<WebsiteSegmentsPageWrapper />} />
                  <Route path="goals" element={<GoalsPageWrapper />} />
                  <Route path="retention" element={<RetentionPageWrapper />} />
                  <Route path="breakdown" element={<BreakdownPageWrapper />} />
                  <Route path="attribution" element={<AttributionPageWrapper />} />
                  <Route path="journeys" element={<JourneysPageWrapper />} />
                  <Route path="funnels" element={<FunnelsPageWrapper />} />
                  <Route path="revenue" element={<RevenuePageWrapper />} />
                  <Route path="utm" element={<UTMPageWrapper />} />
                </Route>
                
                <Route path="/console/:websiteId" element={<TestConsolePageWrapper />} />
                
                {/* Teams routes */}
                <Route path="/teams/:teamId/websites" element={<WebsitesPage />} />
                <Route path="/teams/:teamId/websites/:websiteId" element={<WebsiteLayoutWrapper />}>
                  <Route index element={<WebsitePageWrapper />} />
                  <Route path="settings" element={<WebsiteSettingsSubPageWrapper />} />
                  <Route path="realtime" element={<WebsiteRealtimePageWrapper />} />
                  <Route path="cohorts" element={<WebsiteCohortsPageWrapper />} />
                  <Route path="sessions" element={<WebsiteSessionsPageWrapper />} />
                  <Route path="compare" element={<WebsiteComparePageWrapper />} />
                  <Route path="events" element={<WebsiteEventsPageWrapper />} />
                  <Route path="segments" element={<WebsiteSegmentsPageWrapper />} />
                  <Route path="goals" element={<GoalsPageWrapper />} />
                  <Route path="retention" element={<RetentionPageWrapper />} />
                  <Route path="breakdown" element={<BreakdownPageWrapper />} />
                  <Route path="attribution" element={<AttributionPageWrapper />} />
                  <Route path="journeys" element={<JourneysPageWrapper />} />
                  <Route path="funnels" element={<FunnelsPageWrapper />} />
                  <Route path="revenue" element={<RevenuePageWrapper />} />
                  <Route path="utm" element={<UTMPageWrapper />} />
                </Route>
                
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </MainLayout>
          }
        />
      </Routes>
    </Providers>
  );
}
