import { site } from "@portfolio/content";
import { BearSprite } from "../bear";

/** The error and not-found page: the bear hammering away, and one line. */
export function ErrorView() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <BearSprite animation="hammer" scale={2} />
      <h1 className="font-display text-2xl md:text-3xl">{site.error.message}</h1>
    </div>
  );
}
