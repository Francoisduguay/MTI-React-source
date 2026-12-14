const pad = (x: number) => String(x).padStart(2, '0')

/** Date locale (fuseau du navigateur) au format AAAA-MM-JJ ; toISOString() donnerait la date UTC (fausse après minuit). */
function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Date du jour, AAAA-MM-JJ. */
export const today = () => toIsoDate(new Date())

/** Mois en cours, AAAA-MM. */
export const currentMonth = () => today().slice(0, 7)

export function nextWorkingDays(n: number, from = new Date()): string[] {
  const out: string[] = []
  const d = new Date(from)
  d.setHours(12, 0, 0, 0)
  while (out.length < n) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() !== 0 && d.getDay() !== 6) out.push(toIsoDate(d))
  }
  return out
}

const parseDay = (isoDate: string) => new Date(`${isoDate}T12:00:00`)

export const formatDayShort = (isoDate: string) =>
  parseDay(isoDate).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })

export const formatDayLong = (isoDate: string) =>
  parseDay(isoDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
