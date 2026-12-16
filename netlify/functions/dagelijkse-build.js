// Dagelijkse build om 22:00 Nederlandse tijd.
// Netlify roept deze functie elk uur aan (cron in UTC). De functie kijkt welk uur het in
// Amsterdam is en start alleen om 22:00 de build-hook. Zo klopt de tijd ook bij zomer- en wintertijd.
//
// Vereiste omgevingsvariabele (zelfde als "Direct online"):
//   NETLIFY_BUILD_HOOK

exports.config = {
  schedule: '0 * * * *'
};

exports.handler = async function () {
  const uurNL = Number(
    new Intl.DateTimeFormat('nl-NL', { hour: 'numeric', hour12: false, timeZone: 'Europe/Amsterdam' })
      .format(new Date())
  );

  if (uurNL !== 22) {
    return { statusCode: 200, body: `Geen build: het is ${uurNL}:00 in Nederland` };
  }

  const hook = process.env.NETLIFY_BUILD_HOOK;
  if (!hook) {
    console.error('NETLIFY_BUILD_HOOK is niet ingesteld');
    return { statusCode: 500, body: 'NETLIFY_BUILD_HOOK is niet ingesteld' };
  }

  const res = await fetch(hook, { method: 'POST', body: '{}' });
  if (!res.ok) {
    console.error(`Build hook gaf ${res.status}`);
    return { statusCode: 502, body: `Build hook gaf ${res.status}` };
  }

  console.log('Dagelijkse build van 22:00 gestart');
  return { statusCode: 200, body: 'Build gestart' };
};
