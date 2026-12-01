import { LanguageSwitch } from '../ui/Misc'
import MockModeBar from './MockModeBar'

/**
 * Welcome / Register / Login screens.
 * variant "plain": white page like the donor Figma screens.
 * variant "card":  centered white card on a gray background (staff login).
 * `after`: extra content shown under the card (outside it), so the card itself matches Figma.
 */
export default function AuthLayout({ children, variant = 'plain', after = null }) {
  const isCard = variant === 'card'
  return (
    <div className={`relative flex min-h-screen flex-col ${isCard ? 'bg-surface' : 'bg-white'}`}>
      <header className="mx-auto flex w-full max-w-md items-center justify-end px-4 pt-4">
        <LanguageSwitch />
      </header>
      <main className={`flex flex-1 flex-col items-center px-5 pb-8 pt-2 ${isCard ? 'justify-center' : 'justify-start sm:justify-center'}`}>
        <div
          className={`page-enter w-full ${
            isCard ? 'max-w-[26rem] rounded-3xl bg-white px-8 py-9 shadow-[0_10px_30px_-12px_rgba(16,24,40,0.18)]' : 'max-w-sm'
          }`}
        >
          {children}
        </div>
        {after && <div className={`w-full ${isCard ? 'max-w-[26rem]' : 'max-w-sm'}`}>{after}</div>}
      </main>
      <MockModeBar />
    </div>
  )
}
