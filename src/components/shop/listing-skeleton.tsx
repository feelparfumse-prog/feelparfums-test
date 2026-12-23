export default function ListingSkeleton() {
  return <div className="wrap pt-24 pb-24" aria-hidden="true"><div className="shimmer mb-16 h-16 w-2/3 max-w-xl" /><div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:pl-76 lg:gap-x-6">{Array.from({ length: 6 }, (_, i) => <div key={i}><div className="shimmer aspect-[4/5]" /><div className="shimmer mt-4 h-3 w-1/3" /><div className="shimmer mt-2 h-6 w-2/3" /></div>)}</div></div>;
}
