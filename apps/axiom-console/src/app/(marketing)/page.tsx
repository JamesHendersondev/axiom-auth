import { BackgroundLines } from '@/components/marketing/background-lines';
import { ControlPlane } from '@/components/marketing/ControlPlane';
import { Features } from '@/components/marketing/features';
import { Hero } from '@/components/marketing/hero';

export default function Home() {
  return (
    <main className="flex flex-col gap-20 md:gap-28 lg:gap-40 w-full ">
      <div className="relative">
        <BackgroundLines />
        <div className="flex flex-col gap-20 md:gap-28 lg:gap-40 ">
          <Hero />
          <Features />
        </div>
      </div>
      <ControlPlane />
    </main>
  );
}
