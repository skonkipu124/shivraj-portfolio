import react from '@vitejs/plugin-react'
import { defineConfig, type HtmlTagDescriptor, type Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

/** The files each page needs on top of the main one, by the source file it starts from. */
const PAGE_ENTRIES: Record<string, string[]> = {
  '/about': ['src/pages/About.tsx'],
  '/work/authcare': ['src/pages/CaseStudyPage.tsx', 'src/components/authcare/AuthcareBody.tsx'],
  '/work/pharmacy-automation': ['src/pages/CaseStudyPage.tsx', 'src/components/automation/AutomationBody.tsx'],
  '/work/enlighten-me': ['src/pages/CaseStudyPage.tsx', 'src/components/enlighten/EnlightenBody.tsx'],
}

/**
 * Lets the browser fetch the main fonts, the portrait, and the code of the page being opened, along with the main script
 * instead of finding out about them only after that script has run.
 */
function earlyHints(): Plugin {
  return {
    name: 'early-hints',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, { bundle }) {
        const files = Object.values(bundle ?? {})
        const chunks = files.flatMap((f) => (f.type === 'chunk' ? [f] : []))
        const main = chunks.find((c) => c.isEntry)
        const withImports = (name: string, seen = new Set<string>()): Set<string> => {
          const chunk = chunks.find((c) => c.fileName === name)
          if (!chunk || chunk === main || seen.has(name)) return seen
          seen.add(name)
          chunk.imports.forEach((i) => withImports(i, seen))
          return seen
        }
        const pages = Object.fromEntries(
          Object.entries(PAGE_ENTRIES).map(([path, entries]) => {
            const names = entries.map((entry) => {
              const chunk = chunks.find((c) => c.facadeModuleId?.endsWith(entry))
              if (!chunk) throw new Error(`early-hints: no file was built for ${entry}`)
              return chunk.fileName
            })
            return [path, [...names.reduce((seen, n) => withImports(n, seen), new Set<string>())].map((n) => `/${n}`)]
          }),
        )
        // Shiv's photo is on the first screen of these pages, and the opening screen waits for it
        const portrait = files.find((f) => /shivraj-portrait.*\.webp$/.test(f.fileName))
        if (!portrait) throw new Error('early-hints: the portrait was not built')
        const fonts = files.filter((f) => /(inter|plus-jakarta-sans|jetbrains-mono)-latin-wght.*\.woff2$/.test(f.fileName))
        return [
          ...fonts.map(
            (f): HtmlTagDescriptor => ({
              tag: 'link',
              attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${f.fileName}`, crossorigin: true },
              injectTo: 'head',
            }),
          ),
          {
            tag: 'script',
            children: `var p=location.pathname.replace(/\\/+$/,'');if(p===''||p==='/about'){var i=document.createElement('link');i.rel='preload';i.as='image';i.href='/${portrait.fileName}';document.head.appendChild(i)}(${JSON.stringify(pages)}[p]||[]).forEach(function(h){var l=document.createElement('link');l.rel='modulepreload';l.href=h;document.head.appendChild(l)})`,
            injectTo: 'head',
          },
        ]
      },
    },
  }
}

// `npm run build`         → standard multi-file production build (deploy to Vercel/Netlify/etc.)
// `npm run build:preview` → single self-contained index.html (used for the hosted preview)
export default defineConfig(({ mode }) => ({
  plugins: mode === 'preview' ? [react(), viteSingleFile()] : [react(), earlyHints()],
  build: mode === 'preview' ? { outDir: 'dist-preview' } : {},
}))
