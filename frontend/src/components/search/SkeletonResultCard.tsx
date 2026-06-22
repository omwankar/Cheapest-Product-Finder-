export default function SkeletonResultCard() {
  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 flex gap-4 animate-fade-in">
      <div className="w-32 h-32 rounded-lg shimmer flex-shrink-0" />
      <div className="flex-1 space-y-3">
        <div className="h-5 shimmer rounded w-3/4" />
        <div className="h-4 shimmer rounded w-1/4" />
        <div className="h-8 shimmer rounded w-1/3" />
        <div className="h-4 shimmer rounded w-1/2" />
        <div className="flex gap-2">
          <div className="h-10 shimmer rounded flex-1" />
          <div className="h-10 w-10 shimmer rounded" />
        </div>
      </div>
    </div>
  );
}
