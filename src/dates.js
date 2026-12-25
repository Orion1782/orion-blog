const locale = document.documentElement.lang

for (const time of document.querySelectorAll('time[data-published]')) {
  const value = time.dateTime
  if (!value.includes('T')) continue
  time.textContent = new Intl.DateTimeFormat(locale, {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(value))
}
