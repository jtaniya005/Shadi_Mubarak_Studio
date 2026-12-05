

const Card = ({ title, aside, children, className = "", style }) => (
  <section className={`card ${className}`} style={style}>{(title || aside) && <header><h3>{title}</h3>{aside}</header>}{children}</section>
);

export default Card;
