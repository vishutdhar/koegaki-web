import type { Metadata } from "next";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { ifLinux, SITE } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  path: "/privacy",
  title: `Privacy · ${SITE.name}`,
  description: `How ${SITE.name} handles your data: speech is transcribed on your computer, and ${SITE.name} never uploads your audio or transcripts.`,
});

export default function PrivacyPage() {
  return (
    <>
      <Nav />
      <main className="flex-1">
        <article className="mx-auto w-full max-w-2xl px-6 py-24 sm:py-28">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-ember">Privacy</p>
          <h1 className="mt-5 font-display text-4xl font-semibold tracking-[-0.02em]">
            Your voice never leaves your computer.
          </h1>
          {/*
            Each space that follows {SITE.name} in the JSX below is written as {" "}: the
            compiler drops the leading space of a text that follows an
            expression or an element when the text holds an entity such as
            &apos; and a line break (a short text is enough: the line break
            before the closing tag counts), and the page then showed
            "Koegakiis built". The site tests read every page for words run
            together.
          */}
          <p className="mt-4 text-muted">
            {SITE.name}{" "}is built so that privacy isn&apos;t a policy you have to trust. It&apos;s
            how the app works.
          </p>

          {/*
            What every copy of Koegaki does comes first, then the website
            download, then the Mac App Store edition, so each sentence is true
            of every copy its section names; the site tests hold every sentence
            word for word. What the website download's first launch does is held
            to the record of the Mac download the site offers, after every build
            (scripts/check-first-launch-record.mjs).
          */}
          <div className="mt-12 space-y-10">
            <section>
              <h2 className="font-display text-lg font-medium tracking-tight">
                Your audio and transcripts
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                Speech recognition runs entirely on your device. {SITE.name}{" "}never uploads your audio
                or your transcripts, never stores them on a server, and never sends them to us or anyone
                else. There is no account to create. Your text can go to the system clipboard so you can
                paste it. If Universal Clipboard is on, macOS can share the clipboard with your other
                devices, and Windows can sync text left on the clipboard when you turn on clipboard sync.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-medium tracking-tight">
                When it uses the network
              </h2>
              {/*
                Written out twice, with Linux and without, here and in the next
                section: one sentence spliced in as an expression would add
                React's text separators, and the page without a Linux release
                must stay byte for byte the page the pin holds
                (docs/specs/2026-10-13-linux-site.md rule 8).
              */}
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                {ifLinux(
                  <>
                    Dictation itself needs no internet connection at all. Every model file comes from our
                    model mirror or, if that fails, from our releases on GitHub, except the Multilingual
                    speech model on Windows and Linux, which comes from the releases of the open source
                    sherpa-onnx project on GitHub. A model download is a plain request for the model files
                    and carries nothing about you or your dictations. Each app also fetches the model index
                    from koegaki.com at launch and every 24 hours while it runs. It can offer an update to
                    a cleanup model you have installed, and that update downloads only when you choose it.
                    When an app update brings a new version of the speech model you use, the app downloads
                    it by itself. None of this ever includes audio or transcripts.
                  </>,
                  <>
                    Dictation itself needs no internet connection at all. Every model file comes from our
                    model mirror or, if that fails, from our releases on GitHub, except the Multilingual
                    speech model on Windows, which comes from the releases of the open source sherpa-onnx
                    project on GitHub. A model download is a plain request for the model files and carries
                    nothing about you or your dictations. Each app also fetches the model index from
                    koegaki.com at launch and every 24 hours while it runs. It can offer an update to a
                    cleanup model you have installed, and that update downloads only when you choose it.
                    When an app update brings a new version of the speech model you use, the app downloads
                    it by itself. None of this ever includes audio or transcripts.
                  </>,
                )}
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-medium tracking-tight">
                The website download
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                {ifLinux(
                  <>
                    {SITE.name}{" "}from koegaki.com, for Mac, Windows and Linux, uses the network for a few
                    more things. On first launch, {SITE.name}{" "}downloads its speech model so dictation can
                    then run offline. Once that is done, the cleanup model downloads on its own when your
                    computer has the power, connection and disk space for it (on a Mac, only when the app
                    runs natively on Apple Silicon), and cleanup stays off until you turn it on. The app
                    verifies your license key with our licensing provider, Lemon Squeezy: at activation it
                    sends the key and your computer&apos;s name, and while a key is stored it checks the key
                    again, with the ID that activation was given, at launch and every 24 hours while the app
                    runs. It checks koegaki.com for new versions and downloads updates from our releases on
                    GitHub. None of this ever includes audio or transcripts.
                  </>,
                  <>
                    {SITE.name}{" "}from koegaki.com, for Mac and Windows, uses the network for a few more
                    things. On first launch, {SITE.name}{" "}downloads its speech model so dictation can then
                    run offline. Once that is done, the cleanup model downloads on its own when your
                    computer has the power, connection and disk space for it (on a Mac, only when the app
                    runs natively on Apple Silicon), and cleanup stays off until you turn it on. The app
                    verifies your license key with our licensing provider, Lemon Squeezy: at activation it
                    sends the key and your computer&apos;s name, and while a key is stored it checks the key
                    again, with the ID that activation was given, at launch and every 24 hours while the app
                    runs. It checks koegaki.com for new versions and downloads updates from our releases on
                    GitHub. None of this ever includes audio or transcripts.
                  </>,
                )}
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-medium tracking-tight">
                The Mac App Store edition
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                What this page says about your audio and transcripts, and about when {SITE.name}{" "}uses
                the network, applies to this edition too. You buy and restore it through Apple, as an
                in-app purchase, so we never see your Apple Account or your payment details. To show the
                price and whether you have bought it, the app asks Apple through the App Store. There is
                no license key, so the app makes no license check. Its updates come from the Mac App
                Store, so it never checks koegaki.com for new versions and never downloads an app package.
                On a new install it requests no speech model file until you choose Download on the Home
                screen or pick a speech model in Settings, and it downloads the cleanup model only when
                you choose it in Settings. Beyond the requests this page names, the app sends nothing: no
                audio, text, identifier, usage data or diagnostics. Its App Store privacy label reads Data
                Not Collected.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-medium tracking-tight">This website</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                koegaki.com uses privacy-friendly, cookieless analytics to count visits. It does
                not track you across sites or build a profile. Purchases are handled by our
                payment provider, which processes your payment details. We never see your card.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-medium tracking-tight">Questions</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                Email{" "}
                <a className="text-ink underline underline-offset-4" href={`mailto:${SITE.contactEmail}`}>
                  support
                </a>{" "}
                any time.
              </p>
            </section>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
