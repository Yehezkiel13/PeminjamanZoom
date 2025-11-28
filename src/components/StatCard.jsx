function StatCard({ title, count, color }) {
  return (
    <div className={`p-4 rounded-lg shadow ${color}`}>
      <div className="text-sm font-medium">{title}</div>
      <div className="text-2xl font-bold">{count}</div>
    </div>
  );
}

export default StatCard;