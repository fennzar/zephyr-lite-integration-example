import type { HeroButtonBaseProps } from "./heroButtonTypes";

export type TestButtonProps = Pick<HeroButtonBaseProps, "size"> & {
  label?: string;
  secondaryLabel?: string;
  onClick?: () => void;
};

export function TestButton({ size = "tall", label = "Primary", secondaryLabel, onClick }: TestButtonProps) {
  const classes = ["test-button", size === "compact" ? "test-button--compact" : null]
    .filter(Boolean)
    .join(" ");

  return (
    <button type="button" className={classes} onClick={onClick}>
      <span className="test-button__main">
        <span className="test-button__title">{label}</span>
        {secondaryLabel && <span className="test-button__subtitle">{secondaryLabel}</span>}
      </span>
      <span className="test-button__indicator" aria-hidden>
        <span className="test-button__indicator-dot" />
      </span>
    </button>
  );
}

export default TestButton;
