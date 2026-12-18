export default function Hero({ headline, badge, ctaText, ctaHref }) {
  return (
    <div className="w-full md:w-3/5 pt-10 md:pt-32">
      <h4 className="text-lg md:text-4xl font-medium pb-2">{headline}</h4>
      {badge && <p className="text-xs md:text-base pb-8">{badge}</p>}
      {ctaText && ctaHref && (
        <a
          href={ctaHref}
          className="text-sm w-fit font-semibold bg-neutral-700 hover:bg-black rounded-3xl text-white px-8 py-2 inline-block"
        >
          {ctaText}
        </a>
      )}
    </div>
  );
}
