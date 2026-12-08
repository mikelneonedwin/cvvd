'use client'

import Link from 'next/link'
import { ArrowRight, FileText, Printer, Terminal } from 'lucide-react'
import { CvvdLogo, GitHubIcon } from '../components/CvvdIcons'
import { RepoStarControl } from '../components/RepoStarControl'
import { REPO_URL } from '../lib/githubRepo.shared'
import cvPreview from '../assets/cv-preview.png'

const LOCAL_COMMANDS = `git clone ${REPO_URL}.git
cd cvvd
bun install
bunx playwright install chromium
bun dev`

export function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--backgroundColor)] text-[var(--grey1)] selection:bg-[var(--grey2)] selection:text-[var(--backgroundColor)]">
      <header className="sticky top-0 z-40 w-full border-b border-[var(--secondaryBorderColor)] bg-[var(--backgroundColor)]/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="text-[var(--grey1)] transition-transform group-hover:scale-105">
              <CvvdLogo className="w-7 h-7" />
            </div>
            <span className="font-semibold text-lg tracking-tight text-[var(--grey1)]">
              Cvvd
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <RepoStarControl />
            <Link
              href="/studio"
              className="px-3.5 py-2 rounded-xl border border-[var(--secondaryBorderColor)] text-xs font-medium text-[var(--grey2)] hover:text-[var(--grey1)] hover:bg-[var(--grey5)] transition-colors shrink-0"
            >
              Try in browser
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="pt-16 pb-14 sm:pt-24 sm:pb-20 px-4 sm:px-6 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-10 lg:gap-14 items-start">
            <div className="max-w-2xl">
              <p className="text-xs font-mono uppercase tracking-wider text-[var(--grey3)] mb-4">
                Local-first CV studio
              </p>
              <h1 className="text-3xl sm:text-5xl font-normal tracking-tight text-[var(--grey1)] leading-[1.18]">
                A CV you can keep as a file.
              </h1>
              <p className="mt-5 text-sm sm:text-base text-[var(--grey2)] max-w-2xl leading-relaxed">
                Cvvd is a small studio for building a readable CV. You edit your
                profile, preview the result, and export a PDF. The local version
                keeps your CV in{' '}
                <span className="font-mono text-[var(--grey1)]">
                  data/profile.yaml
                </span>{' '}
                and renders PDFs with headless Chromium. The web version is here
                when you just want to try it in a browser.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <a
                  href="#run-locally"
                  className="btn-primary inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium hover:opacity-90 transition-opacity shadow-2xs"
                >
                  <span>Run locally</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <Link
                  href="/studio"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[var(--secondaryBorderColor)] text-sm text-[var(--grey2)] hover:text-[var(--grey1)] hover:bg-[var(--grey5)] transition-colors"
                >
                  <span>Try in browser</span>
                </Link>
                <a
                  href="/cv.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-2 py-3 text-sm text-[var(--grey3)] hover:text-[var(--grey1)] transition-colors"
                >
                  <span>Download sample PDF</span>
                </a>
              </div>

              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[var(--secondaryBorderColor)] bg-[var(--inputBackgroundColor)]/30 p-5">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--grey3)]">
                    Local, recommended
                  </p>
                  <p className="mt-3 text-sm text-[var(--grey2)] leading-relaxed">
                    Your CV lives in{' '}
                    <span className="font-mono text-[var(--grey1)]">
                      data/profile.yaml
                    </span>
                    . You can edit it in the studio or by hand, keep it in git,
                    and generate a consistent PDF through the local Playwright
                    flow.
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--secondaryBorderColor)] p-5">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--grey3)]">
                    Web, for trying
                  </p>
                  <p className="mt-3 text-sm text-[var(--grey2)] leading-relaxed">
                    The browser studio saves to this browser’s local storage on
                    this device. Nothing is written to a server file. When you
                    need a PDF here, Cvvd opens your browser print dialog.
                  </p>
                </div>
              </div>
            </div>

            <a
              href="/cv.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="group block rounded-2xl border border-[var(--secondaryBorderColor)] bg-[var(--inputBackgroundColor)]/20 p-3 sm:p-4 shadow-xs hover:border-[var(--grey3)] transition-colors"
            >
              <div className="flex items-center justify-between gap-3 px-1 pb-3">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--grey3)]">
                  Sample output
                </span>
                <span className="text-xs text-[var(--grey3)] group-hover:text-[var(--grey1)] transition-colors">
                  Open PDF
                </span>
              </div>
              <img
                src={cvPreview.src}
                alt="Sample CV generated with Cvvd"
                className="w-full h-auto rounded-lg border border-[var(--secondaryBorderColor)] bg-white"
              />
            </a>
          </div>
        </section>

        <section className="py-12 px-4 sm:px-6 max-w-4xl mx-auto border-t border-[var(--secondaryBorderColor)]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--grey3)] uppercase tracking-wider">
                <FileText className="w-3.5 h-3.5" />
                <span>Edit</span>
              </div>
              <h2 className="text-lg font-normal text-[var(--grey1)]">
                Edit the details that matter.
              </h2>
              <p className="text-sm text-[var(--grey2)] leading-relaxed">
                Work through basics, experience, projects, writing, education,
                and skills in one place. The preview stays close, so you can see
                what the CV will actually say.
              </p>
            </div>

            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--grey3)] uppercase tracking-wider">
                <Printer className="w-3.5 h-3.5" />
                <span>Export</span>
              </div>
              <h2 className="text-lg font-normal text-[var(--grey1)]">
                Print without guessing.
              </h2>
              <p className="text-sm text-[var(--grey2)] leading-relaxed">
                Preview the layout before you share it. Locally, Cvvd renders
                the PDF with headless Chromium. In the browser, it uses your
                browser’s print dialog so you can still save a copy.
              </p>
            </div>

            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--grey3)] uppercase tracking-wider">
                <Terminal className="w-3.5 h-3.5" />
                <span>Own</span>
              </div>
              <h2 className="text-lg font-normal text-[var(--grey1)]">
                Keep the source.
              </h2>
              <p className="text-sm text-[var(--grey2)] leading-relaxed">
                The local workflow stores your CV as YAML, not as an account.
                That makes it easy to back up, diff, and keep around after the
                browser tab is gone.
              </p>
            </div>
          </div>
        </section>

        <section
          id="run-locally"
          className="py-14 px-4 sm:px-6 max-w-4xl mx-auto border-t border-[var(--secondaryBorderColor)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-8 items-start">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-[var(--grey3)] mb-3">
                Run locally
              </p>
              <h2 className="text-2xl font-normal text-[var(--grey1)]">
                The full workflow, on your machine.
              </h2>
              <p className="mt-3 text-sm text-[var(--grey2)] leading-relaxed max-w-xl">
                Clone the repo, start the studio, and edit{' '}
                <span className="font-mono text-[var(--grey1)]">
                  data/profile.yaml
                </span>
                . The local app gives you the file-backed workflow and the
                server-rendered PDF path.
              </p>
              <div className="mt-5 flex items-center gap-4">
                <a
                  href={`${REPO_URL}#readme`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-[var(--grey2)] hover:text-[var(--grey1)] transition-colors"
                >
                  <GitHubIcon className="w-4 h-4" />
                  <span>View README</span>
                </a>
                <Link
                  href="/studio"
                  className="inline-flex items-center gap-2 text-sm text-[var(--grey3)] hover:text-[var(--grey1)] transition-colors"
                >
                  <span>Or try the browser studio</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--secondaryBorderColor)] bg-[var(--inputBackgroundColor)]/40 overflow-hidden">
              <div className="px-4 py-3 border-b border-[var(--secondaryBorderColor)] text-[11px] font-mono text-[var(--grey3)]">
                Terminal
              </div>
              <pre className="p-4 overflow-x-auto text-[13px] leading-relaxed text-[var(--grey2)] font-mono">
                <code>{LOCAL_COMMANDS}</code>
              </pre>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
