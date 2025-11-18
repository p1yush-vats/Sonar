const LibraryTab = ({ history }) => (
  <div className="p-6">
    <h2 className="text-xl font-semibold mb-6 text-[#6bffcb]">History</h2>

    {history.length === 0 && (
      <p className="text-gray-500 text-center mt-20">
        No songs identified yet.
      </p>
    )}

    {history.map((item) => (
      <div
        key={item.id}
        className="flex items-center justify-between mb-4 border-b border-white/10 pb-3"
      >
        <div>
          <p className="font-semibold">{item.title}</p>
          <p className="text-sm text-gray-400">{item.artist}</p>
        </div>
        <span className="text-xs text-[#6bffcb]">
          {Math.round(item.confidence * 100)}%
        </span>
      </div>
    ))}
  </div>
);

export default LibraryTab;
