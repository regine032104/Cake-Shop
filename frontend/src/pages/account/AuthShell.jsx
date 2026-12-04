import { Img } from "../../components/ui";
import { Seal } from "../../components/brand/Brand";
import { BRAND_IMAGES } from "../../lib/content";

/** Split-screen frame shared by sign in, register and password pages. */
export default function AuthShell({ eyebrow, title, children, footer }) {
  return (
    <div className="container-page grid min-h-[70vh] items-center gap-12 py-10 md:py-16 grid-cols-1 lg:grid-cols-12">
      <div className="relative hidden lg:col-span-5 lg:block">
        <Img src={BRAND_IMAGES.baker.url} alt="" ratio="4 / 5" width={900} sizes="40vw" className="arch" />
        <div className="absolute -right-6 bottom-10 max-w-[16rem] rounded-xs bg-cream p-6 shadow-[0_30px_60px_-30px_rgb(73_51_44/.5)]">
          <Seal size={34} />
          <p className="mt-4 font-display text-xl leading-snug">Save designs, plan celebrations and track every order in one place.</p>
        </div>
      </div>
      <div className="mx-auto w-full max-w-md lg:col-span-5 lg:col-start-8">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="display-md mt-3">{title}</h1>
        <div className="mt-8">{children}</div>
        {footer && <div className="mt-8 border-t hairline pt-6 text-sm text-cocoa-soft">{footer}</div>}
      </div>
    </div>
  );
}
