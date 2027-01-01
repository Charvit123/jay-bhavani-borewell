const paths = {
  arrow: 'M4 12h15M13 6l6 6-6 6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  phone: 'M6.5 3.5h3l1.6 4.2-2 1.5a12 12 0 0 0 5.700 5.700l1.5-2 4.200 1.600v3a2 2 0 0 1-2.200 2A17 17 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200Z',
  mail: 'M3.500 6h17v12h-17zM4 6.500l8 6.500 8-6.500',
  plus: 'M12 5v14M5 12h14',
}

export function Icon({ name, size = 22 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg className={`icon icon-${name}`} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}
