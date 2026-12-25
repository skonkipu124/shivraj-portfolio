import { lazy, useState, type ComponentType } from 'react'
import type { StoryProps } from './pages/CaseStudyPage'
import type { Slug } from './data/cases'

/** A case study's own part: its section list and its story. */
type Story = { SECTIONS: StoryProps['sections']; default: StoryProps['Body'] }

/** Fetches the shared case study page and one story side by side. */
const caseStudy = (slug: Slug, story: () => Promise<Story>) =>
  once(async () => {
    const [page, { SECTIONS, default: Body }] = await Promise.all([import('./pages/CaseStudyPage'), story()])
    const CaseStudyPage = page.default
    return { default: () => <CaseStudyPage slug={slug} sections={SECTIONS} Body={Body} /> }
  })

type Load = () => Promise<{ default: ComponentType }>

/** Downloads a page once. A failed download can be tried again. */
const once = (load: Load): Load => {
  let page: ReturnType<Load> | undefined
  return () =>
    (page ??= load().catch((e) => {
      page = undefined
      throw e
    }))
}

/** Every page that loads on demand. Home ships in the main file, so the first visit is quick. */
const LOADERS: Record<string, Load> = {
  '/about': once(() => import('./pages/About')),
  '/work/authcare': caseStudy('authcare', () => import('./components/authcare/AuthcareBody')),
  '/work/pharmacy-automation': caseStudy('pharmacy-automation', () => import('./components/automation/AutomationBody')),
  '/work/enlighten-me': caseStudy('enlighten-me', () => import('./components/enlighten/EnlightenBody')),
}

/** Pages whose code has arrived. */
const ready = new Map<string, ComponentType>()

/**
 * Shows a page directly when its code is already here. React's lazy() always shows its loading state first, and
 * then holds the page back for about a third of a second.
 */
export const LAZY_PAGES = Object.entries(LOADERS).map(([path, load]) => {
  const Lazy = lazy(load)
  const Page = () => {
    const [Current] = useState<ComponentType>(() => ready.get(path) ?? Lazy)
    return <Current />
  }
  return { path, Page }
})

/** Downloads a page's code. Calling this again costs nothing. */
export async function preloadPage(path: string) {
  const key = path.replace(/\/+$/, '')
  const page = await LOADERS[key]?.()
  if (page) ready.set(key, page.default)
}

/** Downloads every page's code, for when the browser has nothing better to do. */
export const preloadAllPages = () => Object.keys(LOADERS).forEach((path) => preloadPage(path).catch(() => {}))
