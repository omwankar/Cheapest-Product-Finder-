export default function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="w-12 h-12 border-4 border-gray-700 border-t-blue-500 rounded-full animate-spin" />
      <p className="mt-4 text-gray-300 text-lg">Fetching live prices from Amazon &amp; Flipkart...</p>
      <p className="mt-2 text-gray-500 text-sm">This may take 10-30 seconds on first search</p>
    </div>
  );
}
