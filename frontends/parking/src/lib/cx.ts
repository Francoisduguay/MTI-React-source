/** Concatène des noms de classes CSS en ignorant les valeurs fausses : cx('btn', small && 'btn--small'). */
export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}
