import Image from "next/image";

/**
 * Reusable three-photo editorial paper collage backed by Academic_Research_bg.png
 * and gold paperclip, shared between Home ActivitiesSection and Activities OutcomesSection.
 */
export function ActivitiesCollage() {
  return (
    <div className="relative mx-auto aspect-[3/2] w-full max-w-[690px] lg:max-w-none">
      {/* Torn Kraft & Lined Paper Backing with Gold Paperclip */}
      <div
        data-activities-paper
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        <Image
          src="/images/others/Academic_Research_bg.png"
          alt=""
          fill
          sizes="(min-width: 1024px) 52vw, 100vw"
          className="object-contain object-center drop-shadow-[0_12px_28px_rgba(8,36,61,0.1)]"
        />
      </div>

      {/* Photo 1: Top-Center/Right Auditorium Keynote */}
      <div
        data-activities-card
        className="group absolute right-[14.5%] top-[3%] z-10 w-[62%] rotate-[1.8deg] transition-all duration-300 hover:z-40 hover:rotate-0 hover:scale-[1.03]"
      >
        <div className="bg-white p-1.5 shadow-[0_18px_38px_-14px_rgba(8,36,61,0.24)] ring-1 ring-soft-grey/80 sm:p-2.5">
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-navy-dark">
            <Image
              src="/images/others/academic01.png"
              alt="Speaker delivering an academic keynote presentation at a SARIF seminar"
              fill
              sizes="(min-width: 1024px) 38vw, 62vw"
              className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>
      </div>

      {/* Photo 2: Bottom-Left Lab Researcher (Overlapping Front) */}
      <div
        data-activities-float-a
        className="absolute bottom-[4%] left-[7%] z-20 w-[51%]"
      >
        <div
          data-activities-card
          className="group -rotate-[1.6deg] transition-all duration-300 hover:z-40 hover:rotate-0 hover:scale-[1.03]"
        >
          <div className="bg-white p-1.5 shadow-[0_20px_42px_-14px_rgba(8,36,61,0.28)] ring-1 ring-soft-grey/80 sm:p-2.5">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-navy-dark">
              <Image
                src="/images/others/academic02.png"
                alt="Researcher examining laboratory samples through a microscope"
                fill
                sizes="(min-width: 1024px) 30vw, 50vw"
                className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Photo 3: Bottom-Right Virtual Collaboration */}
      <div
        data-activities-float-b
        className="absolute bottom-[3%] right-[3%] z-20 w-[47%]"
      >
        <div
          data-activities-card
          className="group rotate-[2.6deg] transition-all duration-300 hover:z-40 hover:rotate-0 hover:scale-[1.03]"
        >
          <div className="bg-white p-1.5 shadow-[0_20px_42px_-14px_rgba(8,36,61,0.26)] ring-1 ring-soft-grey/80 sm:p-2.5">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-navy-dark">
              <Image
                src="/images/others/academic03.png"
                alt="Online SARIF research collaboration video conference on a laptop"
                fill
                sizes="(min-width: 1024px) 28vw, 48vw"
                className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
