import { ifLinux, LINUX_RELEASE, SITE } from "@/lib/site";
import { Section } from "./section";
import { Reveal } from "./reveal";

export const FAQS = [
  {
    q: "Is my voice really private?",
    a: "Yes. The speech model runs entirely on your own machine. Koegaki never uploads your audio or text. There is no account and no server.",
  },
  {
    q: "What do I need to run it?",
    a: ifLinux(
      `Mac: ${SITE.requirements}; on Apple Silicon Macs the model runs on the Apple Neural Engine. Windows: ${SITE.windowsRequirements}. Linux: ${SITE.linuxRequirements}. One license covers all three.`,
      `Mac: ${SITE.requirements}; on Apple Silicon Macs the model runs on the Apple Neural Engine. Windows: ${SITE.windowsRequirements}. One license covers both.`,
    ),
  },
  {
    q: "Does it need the internet?",
    a: `Barely. Speech recognition itself never touches the network. The app goes online for the speech model download on first launch and the cleanup model download that follows it (on a Mac, only when the app runs natively on Apple Silicon), activating or deactivating a license key and a quiet daily license check, a check for a new app version, a daily check for newer models, app updates, model updates, and any model you choose to download. After an app update, the app can download a new version of its speech model in the background, while the current one keeps working. ${ifLinux(
      "That background download waits while your computer is on a connection it treats as costly, such as an iPhone's Personal Hotspot on a Mac, a network you have set as metered in Windows, or one NetworkManager treats as metered on Linux.",
      "That background download waits while your computer is on a connection it treats as costly, such as an iPhone's Personal Hotspot on a Mac or a network you have set as metered in Windows.",
    )} The cleanup model download waits the same way. On a Mac, neither download starts while the Mac is on battery below 20 percent, and each goes ahead once the Mac is plugged in. Being offline never locks you out, and none of these requests carry dictated audio or transcripts.`,
  },
  {
    q: "Can I add my own words?",
    a: "Yes. Add names, products and jargon under Custom words on the Vocabulary page, spelled the way you want them. When Koegaki hears one split, hyphenated or with a different apostrophe, it writes your spelling, so “post hog” becomes PostHog, though a lone lowercase letter, as in “x code”, usually stays a word of its own. This works for terms in Latin, Greek or Cyrillic letters. With the English speech model, the default, custom words also help Koegaki hear your names and terms, not just spell them: words on your list are recognised more often, and they still never leave your computer. For a word Koegaki still hears as something else, add a replacement on the same page.",
  },
  {
    q: "How does the free trial work?",
    a: `You get every feature free for ${SITE.trialDays} days. After that, a one-time $${SITE.priceUSD} license keeps it running. No subscription.`,
  },
  {
    q: "Do I get updates?",
    a: "Yes. Every update is included with your license, for life. Buy once and the app keeps getting better.",
  },
  ...ifLinux(
    [
      {
        q: "Is there a Windows or Linux version?",
        a: "Yes. Koegaki runs on Mac, Windows and Linux, and one license covers all three. The Windows and Linux builds do the same thing the same way: your voice is transcribed on your own machine and never sent anywhere.",
      },
      {
        q: "How do I install it on Linux?",
        a: `Download the deb package, then run sudo apt install ./Koegaki-${LINUX_RELEASE?.version}-amd64.deb in the folder you saved it to. It needs Debian 12 or Ubuntu 22.04 or newer, on x86_64. The Koegaki for Linux page explains the two permissions it asks for, and how to remove it.`,
      },
    ],
    [
      {
        q: "Is there a Windows version?",
        a: "Yes. Koegaki runs on Mac and Windows, and one license covers both. The Windows build does the same thing the same way: your voice is transcribed on your own machine and never sent anywhere.",
      },
    ],
  ),
  {
    q: "Windows says it protected my PC. Is that a problem?",
    a: "No, and you should expect it. The Windows installer is not yet signed with a certificate, so Windows warns the first time you run it. Usually you choose More info, then Run anyway. On a PC with Smart App Control switched on there is no Run anyway, and the installer is refused outright; that setting can only be turned off by resetting it in Windows Security, so if you would rather not, write to us and wait for the signed build. The warning is about the missing certificate, not about anything found in the app. Signing is on the list.",
  },
];

export type FaqItem = { q: string; a: string };

/**
 * The visible FAQ. The home page renders the shared FAQS; a secondary page passes
 * its own items, and whichever list renders here is the same list that feeds the
 * FAQPage structured data for that page, so the two can never disagree.
 */
export function Faq({
  items = FAQS,
  title = "Questions, answered.",
}: {
  items?: readonly FaqItem[];
  title?: string;
}) {
  return (
    <Section id="faq" eyebrow="FAQ">
      <Reveal>
        <h2 className="max-w-2xl font-display text-3xl font-semibold leading-tight tracking-[-0.02em] sm:text-4xl">
          {title}
        </h2>
      </Reveal>
      <Reveal delay={100} className="mt-12">
        <div className="mx-auto max-w-2xl">
          {items.map(({ q, a }) => (
            <details key={q} className="group border-b border-hairline py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-medium tracking-tight">
                {q}
                <span className="shrink-0 text-xl leading-none text-ember transition-transform duration-200 group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{a}</p>
            </details>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}
