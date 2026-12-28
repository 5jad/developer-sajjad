/** Isolates Latin terms inside Arabic text so direction and pronunciation stay correct. */
export function Rich({ children }: { children: string }) {
  if (!/[\u0600-\u06ff]/.test(children)) return children;
  return children.split(/([A-Za-z](?:[\w ./+-]*[A-Za-z0-9])?)/).map((part, i) =>
    i % 2 ? <bdi key={i} lang="en">{part}</bdi> : part,
  );
}
