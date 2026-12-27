import { domAnimation, LazyMotion, MotionConfig } from 'framer-motion'
import { BrowserRouter, MemoryRouter } from 'react-router-dom'
import type { ReactNode } from 'react'
import Nav from './components/Nav'
import Footer from './components/Footer'
import CursorGlow from './components/CursorGlow'
import StarField from './components/StarField'
import ThemeSky from './components/ThemeSky'
import LeafField from './components/LeafField'
import { useTheme } from './lib/theme'
import { ResumeProvider } from './components/ResumeModal'
import PageTransition from './components/PageTransition'

// The hosted single-file preview runs inside a sandboxed frame, so it uses an in-memory router.
// The real deployment uses clean browser URLs (/about, /work/authcare, …).
const IS_PREVIEW = import.meta.env.MODE === 'preview'

function Router({ children }: { children: ReactNode }) {
  return IS_PREVIEW ? <MemoryRouter>{children}</MemoryRouter> : <BrowserRouter>{children}</BrowserRouter>
}

/** Night sky with falling stars in dark mode, drifting autumn leaves in light mode. */
function Backdrop() {
  const { theme } = useTheme()
  return theme === 'dark' ? <StarField /> : <LeafField />
}

export default function App() {
  return (
    <LazyMotion features={domAnimation} strict>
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
            <Backdrop />
            <Nav />
            <PageTransition />
            <Footer />
            <ThemeSky />
          </ResumeProvider>
        </Router>
      </MotionConfig>
    </LazyMotion>
  )
}
