import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ExternalLink, ShoppingCart } from "lucide-react";
import { ProductImage } from "@/components/ProductImage";

import { UniversalScraper } from "@/lib/scrapers/universal";
import { SearchService } from "@/lib/search/service";

type Params = Promise<{ slug: string[] }>;

export default async function ProductPage(props: { params: Params }) {
  const params = await props.params;
  const domain = params.slug[0];
  const path = params.slug.slice(1).join('/');
  const fullUrl = `https://${domain}/${path}`;

  // 1. Initialize Universal Scraper (AI Powered)
  const scraper = new UniversalScraper(); 

  // Fetch product using AI
  const product = await scraper.extractProduct(fullUrl);

  if (!product) {
     return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white">
            <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
            <p className="text-slate-400 mb-8">We couldn't extract product details from this URL.</p>
            <Link href="/" className="px-6 py-2 bg-blue-600 rounded-lg">Go Back</Link>
        </div>
    )
  }

  // Dynamic Universal Search (Extract from URL as requested)
  // We use the scraper's agent instance or create a new one. 
  // Since scraper is instantiated above, we can access its agent if public, or just create a new agent instance here.
  // Ideally UniversalScraper should expose this or we instantiate AIAgent directly.
  // Accessing private scraper agent is not robust. Let's make a new AIAgent or expose it.
  // Actually, let's just use the scraper instance if we modify UniversalScraper to expose helper, 
  // OR just instantiate AIAgent here. Instantiating AIAgent is cleaner for now.
  const { AIAgent } = await import("@/lib/ai/agent");
  const agent = new AIAgent();
  const urlSearchTerm = await agent.extractSearchTermFromUrl(fullUrl);
  
  const searchTitle = urlSearchTerm || product.title || domain;
  console.log(`Using URL-extracted term for search: "${searchTitle}"`);

  const searchService = new SearchService();
  const comparisons = await searchService.findDeals(searchTitle, product.price);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex justify-center font-sans">
      <div className="w-full max-w-md bg-white min-h-screen shadow-xl relative flex flex-col pb-24">
        
        {/* Modern Header */}
        <header className="fixed top-0 w-full max-w-md z-50 px-4 py-3 flex items-center justify-between bg-white/90 backdrop-blur-xl border-b border-gray-100">
           <Link href="/" className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
           </Link>
           <span className="text-xs font-semibold tracking-wide text-gray-500 uppercase">{domain}</span>
           <button className="p-2 -mr-2 rounded-full hover:bg-gray-100 transition-colors">
              <ExternalLink className="w-5 h-5 text-gray-600" />
           </button>
        </header>

        {/* Hero Image Section */}
        <div className="mt-[60px] relative w-full aspect-[4/3] bg-gray-50 flex items-center justify-center p-8 overflow-hidden">
             <ProductImage src={product.imageUrl || ''} alt={product.title || 'Product Image'} />
        </div>

        {/* Product Info */}
        <div className="px-5 -mt-6 relative z-10">
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-lg">
                 <h1 className="text-lg font-bold leading-snug text-gray-900 mb-3">
                    {product.title || 'Product Title Unavailable'}
                 </h1>
                 
                 <div className="flex items-center justify-between mb-2">
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-gray-900">₹{product.price.toLocaleString()}</span>
                        {product.originalPrice && product.originalPrice > product.price && (
                            <span className="text-sm text-gray-400 line-through">₹{product.originalPrice.toLocaleString()}</span>
                        )}
                    </div>
                    {product.availability === false && (
                         <span className="px-2.5 py-1 bg-red-50 text-red-600 text-[10px] font-bold uppercase tracking-wider rounded-full border border-red-100">
                            Out of Stock
                         </span>
                     )}
                     {product.rating && (
                         <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-full border border-yellow-200">
                             <span className="text-xs font-bold text-yellow-600">★ {product.rating}</span>
                         </div>
                     )}
                 </div>
            </div>
        </div>

        {/* Comparison Section */}
        <div className="px-5 mt-8 space-y-4">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" />
                Best Deals
            </h2>

            <div className="space-y-3">
                {comparisons.length === 0 ? (
                    <div className="p-6 rounded-2xl bg-gray-50 border border-gray-100 text-center">
                        <p className="text-sm text-gray-500">No other deals found for this item.</p>
                    </div>
                ) : (
                    comparisons.map((res, idx) => (
                        <a 
                           key={idx}
                           href={res.url} 
                           target="_blank" 
                           rel="noreferrer"
                           className="group block p-4 bg-white rounded-xl border border-gray-100 hover:border-blue-500 active:scale-[0.98] transition-all shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-xs shadow-sm ${
                                        res.marketplace === 'Amazon' ? 'bg-[#FF9900] text-black' :
                                        res.marketplace === 'Flipkart' ? 'bg-[#2874F0]' :
                                        'bg-gray-800'
                                    }`}>
                                        {res.marketplace?.[0]}
                                    </div>
                                    <div>
                                        <div className="font-medium text-gray-900">{res.marketplace}</div>
                                        <div className="text-xs text-gray-500">In stock</div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className={`font-bold font-mono ${res.price < product.price ? 'text-green-600' : 'text-gray-900'}`}>
                                        ₹{res.price.toLocaleString()}
                                    </div>
                                    <div className="text-[10px] font-medium text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-wide">
                                        View Deal →
                                    </div>
                                </div>
                            </div>
                        </a>
                    ))
                )}
            </div>
        </div>

        {/* Bottom Floating Action Bar */}
        <div className="fixed bottom-0 left-0 w-full flex justify-center p-4 z-50 pointer-events-none">
             <div className="w-full max-w-md pointer-events-auto shadow-2xl">
                <a 
                    href={product.url} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center justify-center w-full py-4 bg-black text-white font-bold text-sm rounded-xl active:scale-[0.98] transition-transform shadow-lg hover:bg-gray-900"
                >
                    View on {domain} <ExternalLink className="w-4 h-4 ml-2 opacity-60"/>
                </a>
             </div>
        </div>
      </div>
    </div>
  );
}
