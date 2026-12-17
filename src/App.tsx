import { AnimatePresence, MotionConfig } from 'framer-motion'
import { BrowserRouter, MemoryRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { lazy, Suspense, type ReactNode } from 'react'
import Nav from './components/Nav'
import Footer from './components/Footer'
import CursorGlow from './components/CursorGlow'
import StarField from './components/StarField'
import { ResumeProvider } from './components/ResumeModal'
import Home from './pages/Home'

// Home ships in the main bundle; the other pages load on demand so the first visit is lighter.
const About = lazy(() => import('./pages/About'))
const CaseStudyPage = lazy(() => import('./pages/CaseStudyPage'))

// The hosted single-file preview runs inside a sandboxed frame, so it uses an in-memory router.
// The real deployment uses clean browser URLs (/about, /work/authcare, …).
const IS_PREVIEW = import.meta.env.MODE === 'preview'

function Router({ children }: { children: ReactNode }) {
  return IS_PREVIEW ? <MemoryRouter>{children}</MemoryRouter> : <BrowserRouter>{children}</BrowserRouter>
}

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait" initial={false}>
      <Suspense key={location.pathname} fallback={<div className="min-h-screen" />}>
      <Routes location={location}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/work/:slug" element={<CaseStudyPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Router>
        <ResumeProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-canvas"
          >
            Skip to content
          </a>
          <CursorGlow />
          <StarField />
          <Nav />
          <AnimatedRoutes />
          <Footer />
        </ResumeProvider>
      </Router>
    </MotionConfig>
  )
}
