export default function MedicalMotion() {
  return (
    <div className="medical-motion" aria-hidden="true">
      <div className="motion-grid" />
      <div className="motion-orbit orbit-one">
        <span />
      </div>
      <div className="motion-orbit orbit-two">
        <span />
      </div>
      <div className="motion-pulse pulse-one" />
      <div className="motion-pulse pulse-two" />
      <svg className="motion-wave" viewBox="0 0 900 180" preserveAspectRatio="none">
        <path d="M0 95 H120 L150 95 L170 58 L200 128 L225 95 H380 L410 95 L432 72 L456 118 L482 95 H660 L690 95 L720 46 L760 142 L795 95 H900" />
      </svg>
    </div>
  );
}
