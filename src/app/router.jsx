import { lazy, Suspense } from "react"
import { createBrowserRouter, Link, RouterProvider } from "react-router"
import { ProtectedRoute } from "@/app/ProtectedRoute"
import { PublicOnlyRoute } from "@/app/PublicOnlyRoute"
import { AppShell } from "@/components/layout/AppShell"
import { EmptyState } from "@/components/shared/EmptyState"
import { Logo } from "@/components/shared/Logo"
import { buttonVariants } from "@/components/ui/buttonVariants"

const LoginPage = lazy(() => import("@/features/auth/pages/LoginPage"))
const RegisterPage = lazy(() => import("@/features/auth/pages/RegisterPage"))
const HomePage = lazy(() => import("@/features/feed/pages/HomePage"))
const ExplorePage = lazy(() => import("@/features/feed/pages/ExplorePage"))
const CreatePage = lazy(() => import("@/features/post/pages/CreatePage"))
const PostDetailPage = lazy(() => import("@/features/post/pages/PostDetailPage"))
const ProfilePage = lazy(() => import("@/features/profile/pages/ProfilePage"))

function RouteFallback() {
  return (
    <main
      aria-busy="true"
      className="flex min-h-svh flex-col items-center justify-center gap-4 bg-background p-4"
    >
      <Logo />
      <p className="text-sm text-muted-foreground">Memuat halaman...</p>
    </main>
  )
}

function withSuspense(element) {
  return <Suspense fallback={<RouteFallback />}>{element}</Suspense>
}

function FoundationPage({ title, description, actionTo, actionLabel }) {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold tracking-tight text-foreground">
        {title}
      </h1>
      <EmptyState
        title={description}
        action={
          actionTo ? (
            <Link to={actionTo} className={buttonVariants()}>
              {actionLabel}
            </Link>
          ) : null
        }
      />
    </div>
  )
}

const router = createBrowserRouter([
  {
    element: <PublicOnlyRoute />,
    children: [
      { path: "/login", element: withSuspense(<LoginPage />) },
      { path: "/register", element: withSuspense(<RegisterPage />) },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: "/", element: withSuspense(<HomePage />) },
          { path: "/explore", element: withSuspense(<ExplorePage />) },
          { path: "/create", element: withSuspense(<CreatePage />) },
          { path: "/post/:postId", element: withSuspense(<PostDetailPage />) },
          { path: "/profile", element: withSuspense(<ProfilePage />) },
          {
            path: "/profile/edit",
            element: (
              <FoundationPage
                title="Edit profil"
                description="Formulir edit profil akan dibuat pada Fase 6."
                actionTo="/profile"
                actionLabel="Kembali ke Profil"
              />
            ),
          },
          {
            path: "/users/:userId",
            element: (
              <FoundationPage
                title="Profil pengguna"
                description="Halaman profil pengguna lain akan dibuat pada Fase 6."
              />
            ),
          },
          {
            path: "/users/:userId/followers",
            element: (
              <FoundationPage
                title="Followers"
                description="Daftar followers akan dibuat pada Fase 6."
              />
            ),
          },
          {
            path: "/users/:userId/following",
            element: (
              <FoundationPage
                title="Following"
                description="Daftar following akan dibuat pada Fase 6."
              />
            ),
          },
          {
            path: "/stories/:storyId",
            element: (
              <FoundationPage
                title="Story"
                description="Story viewer akan dibuat pada Fase 7."
                actionTo="/"
                actionLabel="Kembali ke Home"
              />
            ),
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: (
      <main className="flex min-h-svh items-center justify-center bg-background p-4">
        <div className="w-full max-w-md">
          <EmptyState
            title="Konten tidak ditemukan."
            action={
              <Link to="/" className={buttonVariants()}>
                Kembali ke Home
              </Link>
            }
          />
        </div>
      </main>
    ),
  },
])

export function AppRouter() {
  return <RouterProvider router={router} />
}
