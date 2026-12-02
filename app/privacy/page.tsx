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
            of every copy its section names. The words on the first model
            download are held to the Mac download the site offers, after every
            build (scripts/check-first-launch-copy.mjs).
          */}
          <div className="mt-12 space-y-10">
            <section>
              <h2 className="font-display text-lg font-medium tracking-tight">
                Your audio and transcripts
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                Speech recognition runs entirely on your device. {SITE.name}{" "}never uploads your audio
                or your transcripts, never stores them on a server, and never sends them to us or anyone
                else. There is no account to create. Your text goes to the system clipboard so you can
                paste it. If Universal Clipboard is on, macOS can share the clipboard with your other
                devices, and Windows can do the same when you turn on clipboard sync.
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
                    and carries nothing about you or your dictations. Each app also asks koegaki.com, at
                    launch and every 24 hours while the app runs, whether a newer speech or cleanup model
                    exists, a request that carries nothing but the request itself. A newer cleanup model is
                    offered on the Home screen, and nothing downloads until you choose to update it. A new
                    speech model arrives only with an app update. None of this ever includes audio or
                    transcripts.
                  </>,
                  <>
                    Dictation itself needs no internet connection at all. Every model file comes from our
                    model mirror or, if that fails, from our releases on GitHub, except the Multilingual
                    speech model on Windows, which comes from the releases of the open source sherpa-onnx
                    project on GitHub. A model download is a plain request for the model files and carries
                    nothing about you or your dictations. Each app also asks koegaki.com, at launch and
                    every 24 hours while the app runs, whether a newer speech or cleanup model exists, a
                    request that carries nothing but the request itself. A newer cleanup model is offered on
                    the Home screen, and nothing downloads until you choose to update it. A new speech model
                    arrives only with an app update. None of this ever includes audio or transcripts.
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
                    then run offline. Once that is done, the cleanup model downloads on its own (on a
                    Mac, only when the app runs natively on Apple Silicon), and cleanup stays off
                    until you turn it on. When an update brings a new version of the speech model you
                    use, the updated app downloads it automatically in the background, a download of
                    several hundred megabytes, and you keep dictating on your current model until the new
                    one is ready. That download is a plain request for the model files, carries nothing
                    about you or your dictations, and uses only the internet connection you already have.
                    That download, and the cleanup model download, waits while your computer is on a
                    connection it treats as costly, and starts by itself once you are back on an
                    ordinary connection. Costly
                    connections include an iPhone&apos;s Personal Hotspot and Low Data Mode on a Mac,
                    in Windows a cellular link and any network you marked as metered, which you can
                    do for a phone hotspot, and on Linux any connection NetworkManager treats as metered.
                    On a Mac, neither download starts while the Mac is on battery below 20 percent,
                    and each goes ahead once the Mac is plugged in.
                    A download you start yourself, and the first download after
                    you install, go ahead on any connection. The app verifies your license key with our
                    licensing provider, Lemon Squeezy: at activation it sends the key and your
                    computer&apos;s name, and while a key is stored it checks the key again, with the ID
                    that activation was given, at launch and every 24 hours while the app runs. It checks
                    koegaki.com for new versions, and when an update installs it downloads the new app
                    package from our releases on GitHub. The update checks carry only version metadata,
                    and the update download is the app itself. None of this ever includes audio or
                    transcripts.
                  </>,
                  <>
                    {SITE.name}{" "}from koegaki.com, for Mac and Windows, uses the network for a few more
                    things. On first launch, {SITE.name}{" "}downloads its speech model so dictation can then
                    run offline. Once that is done, the cleanup model downloads on its own (on a
                    Mac, only when the app runs natively on Apple Silicon), and cleanup stays off
                    until you turn it on. When an update brings a new version of the speech model you
                    use, the updated app downloads it automatically in the background, a download of
                    several hundred megabytes, and you keep dictating on your current model until the new
                    one is ready. That download is a plain request for the model files, carries nothing
                    about you or your dictations, and uses only the internet connection you already have.
                    That download, and the cleanup model download, waits while your computer is on a
                    connection it treats as costly, and starts by itself once you are back on an
                    ordinary connection. Costly
                    connections include an iPhone&apos;s Personal Hotspot and Low Data Mode on a Mac,
                    and in Windows a cellular link and any network you marked as metered, which you can
                    do for a phone hotspot. On a Mac, neither download starts while the Mac is on
                    battery below 20 percent, and each goes ahead once the Mac is plugged in. A download
                    you start yourself, and the first download after
                    you install, go ahead on any connection. The app verifies your license key with our
                    licensing provider, Lemon Squeezy: at activation it sends the key and your
                    computer&apos;s name, and while a key is stored it checks the key again, with the ID
                    that activation was given, at launch and every 24 hours while the app runs. It checks
                    koegaki.com for new versions, and when an update installs it downloads the new app
                    package from our releases on GitHub. The update checks carry only version metadata,
                    and the update download is the app itself. None of this ever includes audio or
                    transcripts.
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
                On a new install that does not have its speech model yet, it requests no model file until
                you choose Download on the Home screen, which shows the model&apos;s size, or pick a speech
                model in Settings. On such an install it downloads the cleanup model only when you choose
                it in Settings. When an update from the Mac App Store brings a new version of the speech
                model you use, the app downloads it by itself. Beyond the requests this page names, the
                app sends nothing: no audio, text, identifier, usage data or diagnostics. Its App Store
                privacy label reads Data Not Collected.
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
