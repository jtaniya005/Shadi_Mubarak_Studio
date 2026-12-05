import Icon from "./Icons";

const Stars = ({ r }) => {
  const rating = Number.isFinite(Number(r)) ? Number(r) : 0;
  const rounded = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <span className="stars" aria-label={`${rating} out of 5`} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
      {[...Array(rounded)].map((_, i) => (
        <Icon key={i} name="star" size={13} color="var(--gold-rich)" />
      ))}
      <small style={{ marginLeft: 4, fontWeight: 700, color: "var(--plum-deep)" }}>{rating.toFixed(1)}</small>
    </span>
  );
};

export default Stars;
