// On GitHub, turns each failing test into an annotation on the run, so the reason shows
// on the pull request without opening the log. Elsewhere it prints nothing.
export default async function* githubReporter(source) {
  for await (const event of source) {
    if (event.type !== 'test:fail' || !process.env.GITHUB_ACTIONS) continue;
    const { name, details, file, line } = event.data;
    if (details?.error?.failureType === 'subtestsFailed') continue;
    const cause = details?.error?.cause ?? details?.error;
    const message = String(cause?.message ?? cause ?? 'failed').slice(0, 3000);
    const where = file ? ` file=${file.replace(process.cwd().replace(/tests$/, ''), '')},line=${line ?? 1}` : '';
    const clean = text => text.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
    yield `::error${where},title=${clean(name).replace(/[,:]/g, ' ')}::${clean(message)}\n`;
  }
}
