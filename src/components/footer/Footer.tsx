import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-100">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-3">
              <Image src="/logo.svg" alt="SmashPDF logo" width={40} height={40} className="h-10 w-10 rounded-full object-contain" />
              <div>
                <div className="text-lg font-semibold">SmashPDF</div>
                <div className="text-sm text-slate-300">Free PDF tools with clear file-handling labels</div>
              </div>
            </div>

            <p className="mt-4 text-sm text-slate-300">
              Each tool labels whether it runs in your browser or uploads a file to SmashPDF. See the <Link href="/privacy-policy" className="underline">Privacy Policy</Link> for the shared-file cleanup details.
            </p>
            <p className="mt-3 text-sm text-slate-300">Free forever; advertising helps fund hosting and development.</p>
          </div>

          <div>
            <h4 className="text-sm font-semibold">Product</h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li><Link href="/image-to-pdf">Image to PDF</Link></li>
              <li><Link href="/merge-pdf">Merge PDF</Link></li>
              <li><Link href="/split-pdf">Split PDF</Link></li>
              <li><Link href="/compress-pdf">Compress PDF</Link></li>
              <li><Link href="/pdf-to-image">PDF to Image</Link></li>
              <li><Link href="/pdf-to-word">PDF to Word</Link></li>
              <li><Link href="/sign-pdf">Sign PDF</Link></li>
              <li><Link href="/rotate-pdf">Rotate PDF</Link></li>
              <li><Link href="/protect-pdf">Protect PDF</Link></li>
              <li><Link href="/unlock-pdf">Unlock PDF</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold">Resources</h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li><Link href="/blog">Blog</Link></li>
              <li><Link href="/faq">FAQ</Link></li>
              <li><Link href="/about">About</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold">Legal</h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li><Link href="/privacy-policy">Privacy policy</Link></li>
              <li><Link href="/terms-of-service">Terms &amp; conditions</Link></li>
              <li><Link href="/cookie-policy">Cookie policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-sm text-slate-400">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>© {new Date().getFullYear()} SmashPDF. All rights reserved.</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
