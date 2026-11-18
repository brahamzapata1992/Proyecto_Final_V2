const ProductCardSkeleton = () => (
  <div className="overflow-hidden rounded-2xl bg-white shadow-card" aria-hidden="true">
    <div className="skeleton aspect-square rounded-none" />
    <div className="space-y-2 p-4">
      <div className="skeleton h-3 w-1/3" />
      <div className="skeleton h-4 w-4/5" />
      <div className="skeleton mt-4 h-5 w-2/5" />
    </div>
  </div>
);

export default ProductCardSkeleton;
