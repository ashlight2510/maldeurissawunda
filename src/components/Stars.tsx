export function Stars({ count, big = false }: { count: number; big?: boolean }) {
  return (
    <span className={big ? 'stars stars--big' : 'stars'} role="img" aria-label={`${count}/3`}>
      {[1, 2, 3].map((n) => (
        <svg key={n} viewBox="0 0 24 24" className={n <= count ? 'on' : ''}>
          <path d="M12 2l3 6.600 7 .7-5.300 4.800 1.600 7L12 17.400 5.700 21.100l1.600-7L2 9.300l7-.7z" />
        </svg>
      ))}
    </span>
  )
}
