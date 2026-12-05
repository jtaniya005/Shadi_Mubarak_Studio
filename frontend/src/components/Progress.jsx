

const Progress = ({ v }) => {
  const pct = Math.min(100, Math.max(0, Math.round(Number(v) || 0)));
  return <div className="prog"><i style={{ width: `${pct}%` }} /></div>;
};

export default Progress;
