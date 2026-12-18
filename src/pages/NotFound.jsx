import { Link } from 'react-router'
import { person, sender, themeQuotes } from '../data/siteData'

const NotFound = () => {
  return (
    <main
      className="min-h-dvh w-full flex items-center justify-center px-4 pt-20 pb-10"
      style={{ backgroundColor: 'var(--color-parchment-base)' }}
    >
      <section
        className="w-full max-w-md rounded-xl p-8 text-center shadow-2xl border"
        style={{
          backgroundColor: 'var(--color-espresso-ink)',
          borderColor: 'var(--color-gold-foil)',
          boxShadow: 'var(--shadow-vinyl)',
        }}
        aria-labelledby="not-found-title"
      >
        <p
          className="ldr-track-stamp text-xs mb-3"
          style={{ color: 'var(--color-gilded-champagne)' }}
        >
          SIDE B · TRACK UNLISTED
        </p>

        <div
          className="mx-auto mb-5 w-16 h-16 rounded-full flex items-center justify-center border"
          style={{
            borderColor: 'var(--color-gold-foil)',
            background: 'radial-gradient(circle, #8B1E2D 0%, #6E1422 42%, #2B1E1A 44%, #1A110E 100%)',
          }}
          aria-hidden="true"
        >
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: 'var(--color-parchment-base)' }}
          />
        </div>

        <h1
          id="not-found-title"
          className="text-3xl sm:text-4xl font-semibold mb-4"
          style={{
            fontFamily: 'var(--font-display)',
            color: 'var(--color-cream-white)',
          }}
        >
          404 · Side B Missing
        </h1>

        <blockquote className="mb-6">
          <p
            className="text-xl italic leading-relaxed mb-1.5"
            style={{
              fontFamily: 'var(--font-serif)',
              color: 'var(--color-champagne-light)',
            }}
          >
            “{themeQuotes.notFound.lyric}”
          </p>
          <cite
            className="ldr-track-stamp text-[11px] not-italic"
            style={{ color: 'var(--color-gilded-champagne)' }}
          >
            — {themeQuotes.notFound.song}
          </cite>
        </blockquote>

        <p
          className="text-sm mb-7 leading-relaxed"
          style={{ color: 'rgba(255, 253, 249, 0.8)' }}
        >
          Looks like this groove wandered off the record. Let&apos;s head back to {person.name}&apos;s birthday sleeve.
        </p>

        <Link
          to="/"
          className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-full font-medium text-sm transition-colors"
          style={{
            backgroundColor: 'var(--color-cherry-crimson)',
            color: 'var(--color-cream-white)',
            border: '1px solid var(--color-gilded-champagne)',
          }}
        >
          ← Back to Side A
        </Link>

        <p
          className="mt-6 text-xs"
          style={{ color: 'rgba(247, 231, 200, 0.65)' }}
        >
          Pressed by {sender.name} · {person.birthday}
        </p>
      </section>
    </main>
  )
}

export default NotFound
