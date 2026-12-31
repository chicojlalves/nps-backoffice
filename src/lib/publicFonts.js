import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google'

export const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: 'variable',
  variable: '--font-public-display',
})

export const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  weight: 'variable',
  variable: '--font-public-body',
})
