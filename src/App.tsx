import { Routes, Route, useParams, Outlet, Navigate } from "react-router-dom";
import { Suspense, lazy } from "react";
import { Column, Grid, Loading, Row } from "@umami/react-zen";
import { useEffect } from "react";
import { MobileNav } from "@/app/(main)/MobileNav";
import { SideNav } from "@/app/(main)/SideNav";
import { useConfig, useLoginQuery, useNavigation } from "@/components/hooks";
import { LAST_TEAM_CONFIG } from "@/lib/constants";
import { removeItem, setItem, getItem } from "@/lib/storage";
import { UpdateNotice } from "@/app/(main)/UpdateNotice";
import { Providers } from "./Providers";
import { NewLogin } from "@/app/login/comp/newLogin";
import { LogoutPage } from "@/app/logout/LogoutPage";
import { SSOPage } from "@/app/sso/SSOPage";
import NotFoundPage from "@/app/not-found";
import { WebsiteLayout } from "@/app/(main)/websites/[websiteId]/WebsiteLayout";
import { SettingsLayout } from "@/app/(main)/settings/SettingsLayout";
import { AdminLayout } from "@/app/(main)/admin/AdminLayout";
import { LinkRedirectPage } from "@/app/(main)/q/[slug]/LinkRedirectPage";
import { PixelTrackPage } from "@/app/(main)/p/[slug]/PixelTrackPage";
import faviconUrl from "@/assets/login/logo-small.png";

function FaviconInject() {
  useEffect(() => {
    const links = document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]');
    if (links.length > 0) {
      links.forEach((link) => {
        link.href = faviconUrl;
      });
    } else {
      const link = document.createElement("link");
      link.rel = "icon";
      link.href = faviconUrl;
      document.head.appendChild(link);
    }
  }, []);
  return null;
}

// 懒加载页面组件
const DashboardPage = lazy(() =>
  import("@/app/(main)/dashboard/DashboardPage").then((m) => ({
    default: m.DashboardPage,
  }))
);
const WebsitesPage = lazy(() =>
  import("@/app/(main)/websites/WebsitesPage").then((m) => ({
    default: m.WebsitesPage,
  }))
);
const WebsitePage = lazy(() =>
  import("@/app/(main)/websites/[websiteId]/WebsitePage").then((m) => ({
    default: m.WebsitePage,
  }))
);
const LinksPage = lazy(() =>
  import("@/app/(main)/links/LinksPage").then((m) => ({ default: m.LinksPage }))
);
const LinkPage = lazy(() =>
  import("@/app/(main)/links/[linkId]/LinkPage").then((m) => ({
    default: m.LinkPage,
  }))
);
const PixelsPage = lazy(() =>
  import("@/app/(main)/pixels/PixelsPage").then((m) => ({
    default: m.PixelsPage,
  }))
);
const PixelPage = lazy(() =>
  import("@/app/(main)/pixels/[pixelId]/PixelPage").then((m) => ({
    default: m.PixelPage,
  }))
);
const BoardsPage = lazy(() =>
  import("@/app/(main)/boards/BoardsPage").then((m) => ({
    default: m.BoardsPage,
  }))
);
const BoardPage = lazy(() =>
  import("@/app/(main)/boards/[boardId]/Board").then((m) => ({
    default: m.Board,
  }))
);
const TeamsPage = lazy(() =>
  import("@/app/(main)/teams/TeamsPage").then((m) => ({ default: m.TeamsPage }))
);

// Settings
const PreferencesPage = lazy(() =>
  import("@/app/(main)/settings/preferences/PreferencesPage").then((m) => ({
    default: m.PreferencesPage,
  }))
);
const ProfilePage = lazy(() =>
  import("@/app/(main)/settings/profile/ProfilePage").then((m) => ({
    default: m.ProfilePage,
  }))
);
const TeamsSettingsPage = lazy(() =>
  import("@/app/(main)/settings/teams/TeamsSettingsPage").then((m) => ({
    default: m.TeamsSettingsPage,
  }))
);
const TeamSettingsPage = lazy(() =>
  import("@/app/(main)/settings/teams/[teamId]/TeamSettingsPage").then((m) => ({
    default: m.TeamSettingsPage,
  }))
);
const WebsitesSettingsPage = lazy(() =>
  import("@/app/(main)/settings/websites/WebsitesSettingsPage").then((m) => ({
    default: m.WebsitesSettingsPage,
  }))
);
const WebsiteSettingsPage = lazy(() =>
  import("@/app/(main)/settings/websites/[websiteId]/WebsiteSettingsPage").then(
    (m) => ({ default: m.WebsiteSettingsPage })
  )
);

// Admin
const AdminUsersPage = lazy(() =>
  import("@/app/(main)/admin/users/UsersPage").then((m) => ({
    default: m.UsersPage,
  }))
);
const AdminUserPage = lazy(() =>
  import("@/app/(main)/admin/users/[userId]/UserPage").then((m) => ({
    default: m.UserPage,
  }))
);
const AdminTeamsPage = lazy(() =>
  import("@/app/(main)/admin/teams/AdminTeamsPage").then((m) => ({
    default: m.AdminTeamsPage,
  }))
);
const AdminTeamPage = lazy(() =>
  import("@/app/(main)/admin/teams/[teamId]/AdminTeamPage").then((m) => ({
    default: m.AdminTeamPage,
  }))
);
const AdminWebsitesPage = lazy(() =>
  import("@/app/(main)/admin/websites/AdminWebsitesPage").then((m) => ({
    default: m.AdminWebsitesPage,
  }))
);
const AdminWebsitePage = lazy(() =>
  import("@/app/(main)/admin/websites/[websiteId]/AdminWebsitePage").then(
    (m) => ({ default: m.AdminWebsitePage })
  )
);

// Website sub-pages
const WebsiteSettingsSubPage = lazy(() =>
  import("@/app/(main)/websites/[websiteId]/settings/SettingsPage").then(
    (m) => ({ default: m.SettingsPage })
  )
);
const WebsiteRealtimePage = lazy(() =>
  import("@/app/(main)/websites/[websiteId]/realtime/RealtimePage").then(
    (m) => ({ default: m.RealtimePage })
  )
);
const WebsiteCohortsPage = lazy(() =>
  import("@/app/(main)/websites/[websiteId]/cohorts/CohortsPage").then((m) => ({
    default: m.CohortsPage,
  }))
);
const WebsiteSessionsPage = lazy(() =>
  import("@/app/(main)/websites/[websiteId]/sessions/SessionsPage").then(
    (m) => ({ default: m.SessionsPage })
  )
);
const WebsiteComparePage = lazy(() =>
  import("@/app/(main)/websites/[websiteId]/compare/ComparePage").then((m) => ({
    default: m.ComparePage,
  }))
);
const WebsiteEventsPage = lazy(() =>
  import("@/app/(main)/websites/[websiteId]/events/EventsPage").then((m) => ({
    default: m.EventsPage,
  }))
);
const WebsiteSegmentsPage = lazy(() =>
  import("@/app/(main)/websites/[websiteId]/segments/SegmentsPage").then(
    (m) => ({ default: m.SegmentsPage })
  )
);
const TestConsolePage = lazy(() =>
  import("@/app/(main)/console/[websiteId]/TestConsolePage").then((m) => ({
    default: m.TestConsolePage,
  }))
);

// Reports
const GoalsPage = lazy(() =>
  import("@/app/(main)/websites/[websiteId]/(reports)/goals/GoalsPage").then(
    (m) => ({ default: m.GoalsPage })
  )
);
const RetentionPage = lazy(() =>
  import(
    "@/app/(main)/websites/[websiteId]/(reports)/retention/RetentionPage"
  ).then((m) => ({ default: m.RetentionPage }))
);
const BreakdownPage = lazy(() =>
  import(
    "@/app/(main)/websites/[websiteId]/(reports)/breakdown/BreakdownPage"
  ).then((m) => ({ default: m.BreakdownPage }))
);
const AttributionPage = lazy(() =>
  import(
    "@/app/(main)/websites/[websiteId]/(reports)/attribution/AttributionPage"
  ).then((m) => ({ default: m.AttributionPage }))
);
const JourneysPage = lazy(() =>
  import(
    "@/app/(main)/websites/[websiteId]/(reports)/journeys/JourneysPage"
  ).then((m) => ({ default: m.JourneysPage }))
);
const FunnelsPage = lazy(() =>
  import(
    "@/app/(main)/websites/[websiteId]/(reports)/funnels/FunnelsPage"
  ).then((m) => ({ default: m.FunnelsPage }))
);
const RevenuePage = lazy(() =>
  import(
    "@/app/(main)/websites/[websiteId]/(reports)/revenue/RevenuePage"
  ).then((m) => ({ default: m.RevenuePage }))
);
const UTMPage = lazy(() =>
  import("@/app/(main)/websites/[websiteId]/(reports)/utm/UTMPage").then(
    (m) => ({ default: m.UTMPage })
  )
);
const AIAnalysisPage = lazy(() =>
  import("@/app/(main)/websites/[websiteId]/ai-analysis/AIAnalysisPage").then(
    (m) => ({ default: m.AIAnalysisPage })
  )
);

// Share
const SharePage = lazy(() =>
  import("@/app/share/[...shareId]/SharePage").then((m) => ({
    default: m.SharePage,
  }))
);

// Website Layout Wrapper - 为所有 website 相关路由提供布局
function WebsiteLayoutWrapper() {
  const { websiteId } = useParams();
  return (
    <WebsiteLayout websiteId={websiteId!}>
      <Outlet />
    </WebsiteLayout>
  );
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

function createWebsiteSubPageWrapper(
  Component: React.ComponentType<{ websiteId: string }>
) {
  return function Wrapper() {
    const { websiteId } = useParams();
    return <Component websiteId={websiteId!} />;
  };
}

// 创建所有网站子页面的包装器组件
const WebsiteSettingsSubPageWrapper = createWebsiteSubPageWrapper(
  WebsiteSettingsSubPage
);
const WebsiteRealtimePageWrapper =
  createWebsiteSubPageWrapper(WebsiteRealtimePage);
const WebsiteCohortsPageWrapper =
  createWebsiteSubPageWrapper(WebsiteCohortsPage);
const WebsiteSessionsPageWrapper =
  createWebsiteSubPageWrapper(WebsiteSessionsPage);
const WebsiteComparePageWrapper =
  createWebsiteSubPageWrapper(WebsiteComparePage);
const WebsiteEventsPageWrapper = createWebsiteSubPageWrapper(WebsiteEventsPage);
const WebsiteSegmentsPageWrapper =
  createWebsiteSubPageWrapper(WebsiteSegmentsPage);
const TestConsolePageWrapper = createWebsiteSubPageWrapper(TestConsolePage);
const GoalsPageWrapper = createWebsiteSubPageWrapper(GoalsPage);
const RetentionPageWrapper = createWebsiteSubPageWrapper(RetentionPage);
const BreakdownPageWrapper = createWebsiteSubPageWrapper(BreakdownPage);
const AttributionPageWrapper = createWebsiteSubPageWrapper(AttributionPage);
const JourneysPageWrapper = createWebsiteSubPageWrapper(JourneysPage);
const FunnelsPageWrapper = createWebsiteSubPageWrapper(FunnelsPage);
const RevenuePageWrapper = createWebsiteSubPageWrapper(RevenuePage);
const UTMPageWrapper = createWebsiteSubPageWrapper(UTMPage);
const AIAnalysisPageWrapper = createWebsiteSubPageWrapper(AIAnalysisPage);

function SharePageWrapper() {
  const { "*": shareId } = useParams();
  const shareIdArray = Array.isArray(shareId)
    ? shareId
    : shareId?.split("/") || [];
  return <SharePage shareId={shareIdArray[0] || ""} />;
}

// Settings Layout Wrapper - 为所有 settings 相关路由提供布局
function SettingsLayoutWrapper() {
  return (
    <SettingsLayout>
      <Outlet />
    </SettingsLayout>
  );
}

// Admin Layout Wrapper - 为所有 admin 相关路由提供布局
function AdminLayoutWrapper() {
  return (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  );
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

  // 如果有错误或没有用户，重定向到登录页
  if (error || !user) {
    const basePath = import.meta.env.VITE_BASE_PATH || "";
    const loginUrl = config?.cloudMode
      ? `${import.meta.env.VITE_CLOUD_URL || ""}/login`
      : `${basePath}/login`;
    // 使用 navigate 而不是 window.location.href，避免页面刷新
    window.location.href = loginUrl;
    return null;
  }

  return (
    <Grid
      columns={{ xs: "1fr", lg: "auto 1fr" }}
      rows={{ xs: "auto 1fr", lg: "1fr" }}
      height={{ xs: "auto", lg: "100vh" }}
      width="100%"
    >
      <Row
        display={{ xs: "flex", lg: "none" }}
        alignItems="center"
        gap
        padding="3"
      >
        <MobileNav />
      </Row>
      <Column display={{ xs: "none", lg: "flex" }}>
        <SideNav />
      </Column>
      <Column
        alignItems="center"
        overflowY="auto"
        overflowX="hidden"
        position="relative"
      >
        <Suspense fallback={<Loading />}>{children}</Suspense>
      </Column>
      <UpdateNotice user={user} config={config} />
      {import.meta.env.PROD && !pathname.includes("/share/") && (
        <script src={`${import.meta.env.VITE_BASE_PATH || ""}/telemetry.js`} />
      )}
    </Grid>
  );
}

function RootRedirect() {
  const lastTeam = getItem(LAST_TEAM_CONFIG);
  useEffect(() => {
    if (lastTeam) {
      window.location.href = `/teams/${lastTeam}/websites`;
    } else {
      window.location.href = "/websites";
    }
  }, []);

  return null;
}

function TeamRedirect() {
  const { teamId } = useParams();
  return <Navigate to={`/teams/${teamId}/websites`} replace />;
}

export default function App() {
  return (
    <Providers>
      <FaviconInject />
      <Routes>
        <Route path="/login" element={<NewLogin />} />
        <Route path="/sso" element={<SSOPage />} />
        {/* <Route path="/newlogin" element={<NewLogin />} /> */}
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

                {/* Settings - 使用 SettingsLayout 包装所有 settings 路由 */}
                <Route path="/settings" element={<SettingsLayoutWrapper />}>
                  <Route
                    index
                    element={<Navigate to="/settings/preferences" replace />}
                  />
                  <Route path="preferences" element={<PreferencesPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                  <Route path="teams" element={<TeamsSettingsPage />} />
                  <Route
                    path="teams/:teamId"
                    element={<TeamSettingsPageWrapper />}
                  />
                  <Route path="websites" element={<WebsitesSettingsPage />} />
                  <Route
                    path="websites/:websiteId"
                    element={<WebsiteSettingsPageWrapper />}
                  />
                </Route>

                {/* Admin - 使用 AdminLayout 包装所有 admin 路由 */}
                <Route path="/admin" element={<AdminLayoutWrapper />}>
                  <Route
                    index
                    element={<Navigate to="/admin/users" replace />}
                  />
                  <Route path="users" element={<AdminUsersPage />} />
                  <Route
                    path="users/:userId"
                    element={<AdminUserPageWrapper />}
                  />
                  <Route path="teams" element={<AdminTeamsPage />} />
                  <Route
                    path="teams/:teamId"
                    element={<AdminTeamPageWrapper />}
                  />
                  <Route path="websites" element={<AdminWebsitesPage />} />
                  <Route
                    path="websites/:websiteId"
                    element={<AdminWebsitePageWrapper />}
                  />
                </Route>

                {/* Website routes with layout - 所有 website 相关路由都使用 WebsiteLayout */}
                <Route
                  path="/websites/:websiteId"
                  element={<WebsiteLayoutWrapper />}
                >
                  <Route index element={<WebsitePageWrapper />} />
                  <Route
                    path="settings"
                    element={<WebsiteSettingsSubPageWrapper />}
                  />
                  <Route
                    path="realtime"
                    element={<WebsiteRealtimePageWrapper />}
                  />
                  <Route
                    path="cohorts"
                    element={<WebsiteCohortsPageWrapper />}
                  />
                  <Route
                    path="sessions"
                    element={<WebsiteSessionsPageWrapper />}
                  />
                  <Route
                    path="compare"
                    element={<WebsiteComparePageWrapper />}
                  />
                  <Route path="events" element={<WebsiteEventsPageWrapper />} />
                  <Route
                    path="segments"
                    element={<WebsiteSegmentsPageWrapper />}
                  />
                  <Route path="goals" element={<GoalsPageWrapper />} />
                  <Route path="retention" element={<RetentionPageWrapper />} />
                  <Route path="breakdown" element={<BreakdownPageWrapper />} />
                  <Route
                    path="attribution"
                    element={<AttributionPageWrapper />}
                  />
                  <Route path="journeys" element={<JourneysPageWrapper />} />
                  <Route path="funnels" element={<FunnelsPageWrapper />} />
                  <Route path="revenue" element={<RevenuePageWrapper />} />
                  <Route path="utm" element={<UTMPageWrapper />} />
                  <Route path="ai-analysis" element={<AIAnalysisPageWrapper />} />
                </Route>

                <Route
                  path="/console/:websiteId"
                  element={<TestConsolePageWrapper />}
                />

                {/* Teams routes */}
                <Route path="/teams/:teamId" element={<TeamRedirect />} />
                <Route
                  path="/teams/:teamId/websites"
                  element={<WebsitesPage />}
                />
                <Route path="/teams/:teamId/links" element={<LinksPage />} />
                <Route path="/teams/:teamId/pixels" element={<PixelsPage />} />
                <Route
                  path="/teams/:teamId/websites/:websiteId"
                  element={<WebsiteLayoutWrapper />}
                >
                  <Route index element={<WebsitePageWrapper />} />
                  <Route
                    path="settings"
                    element={<WebsiteSettingsSubPageWrapper />}
                  />
                  <Route
                    path="realtime"
                    element={<WebsiteRealtimePageWrapper />}
                  />
                  <Route
                    path="cohorts"
                    element={<WebsiteCohortsPageWrapper />}
                  />
                  <Route
                    path="sessions"
                    element={<WebsiteSessionsPageWrapper />}
                  />
                  <Route
                    path="compare"
                    element={<WebsiteComparePageWrapper />}
                  />
                  <Route path="events" element={<WebsiteEventsPageWrapper />} />
                  <Route
                    path="segments"
                    element={<WebsiteSegmentsPageWrapper />}
                  />
                  <Route path="goals" element={<GoalsPageWrapper />} />
                  <Route path="retention" element={<RetentionPageWrapper />} />
                  <Route path="breakdown" element={<BreakdownPageWrapper />} />
                  <Route
                    path="attribution"
                    element={<AttributionPageWrapper />}
                  />
                  <Route path="journeys" element={<JourneysPageWrapper />} />
                  <Route path="funnels" element={<FunnelsPageWrapper />} />
                  <Route path="revenue" element={<RevenuePageWrapper />} />
                  <Route path="utm" element={<UTMPageWrapper />} />
                  <Route path="ai-analysis" element={<AIAnalysisPageWrapper />} />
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
