/** The Arena product experience is an independent Vite HTML entry. Its
 *  document scope isolates its scroll, styles and WebGL lifecycle from Wedding.
 */
export default function Landing() {
  return (
    <main className="h-dvh w-full overflow-hidden bg-[#0a0b10]">
      <iframe
        title="AIME — Découvrez et composez votre capsule"
        src={typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('studio') ? "/living-product.html?studio=1" : "/living-product.html"}
        className="block h-full w-full border-0"
        allow="fullscreen"
      />
      <noscript><a href="/application">Ouvrir mon mariage</a></noscript>
    </main>
  );
}
