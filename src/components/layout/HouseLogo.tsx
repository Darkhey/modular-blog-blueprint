/** Hausmarke; erwartet einen `group`-Vorfahren für die kleine Dachbewegung. */
const HouseLogo = ({ className, wall = 'fill-primary' }: { className?: string; wall?: string }) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
    <path d="M4 19 20 5l16 14v16H4z" className={wall} />
    <path
      d="M2 20 20 4l18 16"
      className="fill-none stroke-terra transition-transform duration-300 ease-out group-hover:-translate-y-0.5"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M16 35V24h8v11z" className="fill-sun" />
  </svg>
);

export default HouseLogo;
