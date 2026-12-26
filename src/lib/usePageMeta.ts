import { useEffect } from 'react'

const NAME = 'Shivraj Konkipudi'
const HOME_TITLE = `${NAME} · Healthcare Product Engineer & Designer`

/** Gives each page its own browser title and description. With no title it uses the home page's. */
export function usePageMeta(title: string | undefined, description: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${NAME}` : HOME_TITLE
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description])
}
