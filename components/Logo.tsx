/** The mark: one P made of two halves. The stem takes the ink, the bowl the accent. */
export default function Logo() {
  return (
    <svg className="logo" viewBox="0 0 76 88" aria-hidden="true">
      <path d="M0 0h25v88H0z" fill="currentColor" />
      <path className="logo-bowl" d="M32 0h15a29 29 0 0 1 0 58H32z" fill="var(--accent)" />
    </svg>
  )
}
