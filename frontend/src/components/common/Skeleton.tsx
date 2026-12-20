function Skeleton({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`relative block overflow-hidden rounded-full bg-gray-200 opacity-0 animate-show-skeleton before:absolute before:inset-0 before:animate-skeleton-shimmer before:bg-linear-to-r before:from-transparent before:via-gray-100 before:to-transparent ${className}`}
    />
  );
}

export default Skeleton;
