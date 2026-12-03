import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <main className="grade grid min-h-dvh place-items-center bg-tinta px-6">
      <div className="grid max-w-md gap-6">
        <p className="font-display text-7xl uppercase leading-none">Under7</p>
        <p className="text-off/70">Escola de Artes · Águas Claras, DF</p>
        <Link href="/premium" className="inline-flex min-h-14 items-center justify-between rounded-full bg-rosa pl-6 pr-2 text-lg font-extrabold text-tinta">
          Under Premium · mande sua foto
          <span className="grid size-10 place-items-center rounded-full bg-tinta text-rosa"><ArrowRight className="size-5" /></span>
        </Link>
      </div>
    </main>
  );
}
