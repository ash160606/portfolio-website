import { site } from "@portfolio/content";
import { buttonVariants } from "@portfolio/ui/button";

/**
 * Email, GitHub, LinkedIn and resume, in content order, just under the hero.
 * Real <a> elements styled as buttons (Base UI's Button would announce them as
 * buttons). Off-site links and the resume PDF open in a new tab.
 */
export function SocialLinks() {
  return (
    <nav
      aria-label={site.sections.social.label}
      className="mx-auto w-full max-w-7xl px-4 pt-6 md:px-8"
    >
      <ul className="flex flex-wrap items-center justify-center gap-3">
        {site.links.map((link) => {
          const newTab = link.href.startsWith("https://") || link.kind === "resume";
          return (
            <li key={link.kind}>
              <a
                href={link.href}
                className={buttonVariants({ variant: "secondary" })}
                {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {link.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
