import { ifLinux } from "@/lib/site";
import { Section } from "./section";
import { Reveal } from "./reveal";
import { KeyCap } from "./keycap";

const STEPS = [
  {
    n: "01",
    title: "Hold your shortcut",
    body: "A shortcut you choose. It works system wide, wherever you can type.",
  },
  {
    n: "02",
    title: "Speak",
    body: "An ember meter shows it is listening. Talk naturally; pauses are fine.",
  },
  {
    n: "03",
    title: "Release",
    body: "Your words are transcribed on-device and inserted right where you were typing.",
  },
];

export function HowItWorks() {
  return (
    <Section id="how" eyebrow="How it works">
      <Reveal>
        <h2 className="max-w-2xl font-display text-3xl font-semibold leading-tight tracking-[-0.02em] sm:text-4xl">
          Three keystrokes from voice to text.
        </h2>
      </Reveal>
      <div className="mt-14 grid gap-10 sm:grid-cols-3 sm:gap-8">
        {STEPS.map(({ n, title, body }, i) => (
          <Reveal key={n} delay={i * 90}>
            <div className="relative">
              <span className="font-mono text-sm text-ember">{n}</span>
              <div className="mt-3 h-px w-full bg-hairline" />
              <h3 className="mt-5 font-display text-xl font-medium tracking-tight">{title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{body}</p>
              {/*
                Each platform's real default: Globe or a modifier chord on Mac,
                Ctrl+Alt+D on Windows, and Ctrl+Alt+K on Linux once it ships
                (Ubuntu's GNOME session binds Ctrl+Alt+D to show desktop, so
                the Linux app defaults to K: Koegaki spec
                2026-10-13-linux-default-chord). Showing Mac glyphs to a
                Windows or Linux visitor would name keys their keyboard does
                not have. Without a Linux release the Windows keycaps are
                today's element, so the page stays today's to the byte.
              */}
              {i === 0 && (
                <>
                  <div className="os-mac mt-4 flex flex-wrap items-center gap-1.5">
                    <KeyCap>Globe</KeyCap>
                    <span className="text-faint">or</span>
                    {/* The chord is one group, so a narrow row wraps between the two shortcuts, never inside the chord. */}
                    <span className="inline-flex shrink-0 items-center gap-1.5">
                      <KeyCap>⌃</KeyCap>
                      <KeyCap>⌥</KeyCap>
                      <KeyCap>⌘</KeyCap>
                      <KeyCap>D</KeyCap>
                    </span>
                  </div>
                  {ifLinux(
                    <>
                      <div className="os-win mt-4 flex items-center gap-1.5">
                        <KeyCap>Ctrl</KeyCap>
                        <KeyCap>Alt</KeyCap>
                        <KeyCap>D</KeyCap>
                      </div>
                      <div className="os-linux mt-4 flex items-center gap-1.5">
                        <KeyCap>Ctrl</KeyCap>
                        <KeyCap>Alt</KeyCap>
                        <KeyCap>K</KeyCap>
                      </div>
                    </>,
                    <div className="os-win mt-4 flex items-center gap-1.5">
                      <KeyCap>Ctrl</KeyCap>
                      <KeyCap>Alt</KeyCap>
                      <KeyCap>D</KeyCap>
                    </div>,
                  )}
                </>
              )}
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
