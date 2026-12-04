import { Section } from "./section";
import { Reveal } from "./reveal";
import { IconShield, IconBolt, IconCursor } from "./icons";

const PILLARS = [
  {
    icon: IconShield,
    title: "Private by design",
    body: "The speech model runs entirely on your own machine. No account, no cloud, and Koegaki never uploads your audio or text.",
  },
  {
    icon: IconBolt,
    title: "Instant",
    body: "A streaming on-device model and a warm microphone mean text appears the moment you speak. No spinner, no upload, no wait.",
  },
  {
    icon: IconCursor,
    title: "Effortless",
    body: "Hold a key, talk, release. Your words land wherever the cursor is: any app, any text field. Nothing to set up.",
  },
];

export function Pillars() {
  return (
    <Section id="why" eyebrow="Why Koegaki">
      <Reveal>
        <h2 className="max-w-2xl font-display text-3xl font-semibold leading-tight tracking-[-0.02em] sm:text-4xl">
          Dictation that feels built into the system.
        </h2>
      </Reveal>
      {/* Hairlines are borders ON the cells (not a light container showing through
          1px gaps): a cell hidden by the scroll reveal takes its lines with it, so
          fast scrolling can never expose a grey skeleton behind unrevealed cards. */}
      <div className="mt-14 grid overflow-hidden rounded-xl border border-hairline sm:grid-cols-3">
        {PILLARS.map(({ icon: Icon, title, body }, i) => (
          <Reveal
            key={title}
            delay={i * 90}
            className={i > 0 ? "border-t border-hairline sm:border-l sm:border-t-0" : ""}
          >
            <div className="h-full bg-surface/40 p-7">
              <Icon className="h-6 w-6 text-ember" />
              <h3 className="mt-5 font-display text-lg font-medium tracking-tight">{title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
