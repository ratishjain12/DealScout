export default function Loading() {
  return (
    <div className="min-h-screen bg-gray-50 flex justify-center selection:bg-blue-500/20">
      {/* Mobile Container */}
      <div className="w-full max-w-md bg-white min-h-screen shadow-2xl border-x border-gray-200 flex flex-col relative overflow-hidden font-sans">
        
        {/* Header Skeleton */}
        <div className="h-16 border-b border-gray-100 flex items-center px-4 justify-between">
           <div className="w-8 h-8 rounded-full bg-gray-100 animate-pulse"></div>
           <div className="w-24 h-5 rounded-full bg-gray-100 animate-pulse"></div>
           <div className="w-8 h-8 rounded-full bg-gray-100 animate-pulse"></div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 p-4 space-y-6 overflow-hidden">
            
            {/* Image Placeholder */}
            <div className="w-full aspect-square rounded-2xl bg-gray-100 relative overflow-hidden animate-pulse">
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/50 to-transparent skew-x-12 animate-shimmer"></div>
            </div>

            {/* Title & Badge */}
            <div className="space-y-3">
                <div className="h-6 w-3/4 bg-gray-100 rounded-lg animate-pulse"></div>
                <div className="h-6 w-1/2 bg-gray-100 rounded-lg animate-pulse"></div>
            </div>

            {/* Price Block Skeleton */}
            <div className="p-5 bg-white rounded-2xl border border-gray-100 space-y-4 shadow-sm">
                 <div className="flex justify-between items-center">
                    <div className="h-8 w-32 bg-gray-100 rounded-lg animate-pulse"></div>
                    <div className="h-6 w-20 bg-green-500/10 rounded-full animate-pulse"></div>
                 </div>
                 <div className="space-y-2">
                     <div className="h-4 w-full bg-gray-100 rounded animate-pulse"></div>
                     <div className="h-4 w-5/6 bg-gray-100 rounded animate-pulse"></div>
                 </div>
            </div>
            
             {/* Specs / Details Skeleton */}
             <div className="space-y-3 pt-4">
                 {[1, 2, 3].map((i) => (
                     <div key={i} className="flex justify-between">
                         <div className="h-4 w-20 bg-gray-100 rounded animate-pulse"></div>
                         <div className="h-4 w-32 bg-gray-100 rounded animate-pulse"></div>
                     </div>
                 ))}
             </div>
        </div>

        {/* Bottom Action Bar Skeleton */}
        <div className="p-4 border-t border-gray-100 bg-white/80 backdrop-blur-md">
            <div className="w-full h-12 bg-gray-200 rounded-xl animate-pulse"></div>
        </div>

      </div>
    </div>
  );
}
