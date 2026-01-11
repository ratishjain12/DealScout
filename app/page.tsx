import { SearchBar } from "@/components/SearchBar";
import { Sparkles } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 flex justify-center selection:bg-blue-500/20">
        {/* Mobile Container */}
        <div className="w-full max-w-md bg-white min-h-screen  border-x border-gray-200 flex flex-col relative overflow-hidden font-sans">
            
            {/* Header Area */}
            <div className="flex-1 flex flex-col justify-center px-6 relative z-10">
                
                {/* Brand Pill */}
                <div className="mx-auto mb-8 animate-fade-in-up">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-50 border border-gray-200 backdrop-blur-md">
                        <Sparkles className="w-3 h-3 text-blue-600" />
                        <span className="text-[10px] uppercase tracking-widest font-bold text-gray-600">AI Powered Shopping</span>
                    </div>
                </div>

                {/* Main Heading */}
                <div className="text-center space-y-4 mb-10 animate-fade-in-up delay-100">
                    <h1 className="text-5xl font-extrabold tracking-tight text-black">
                        <span className="bg-clip-text text-transparent bg-gradient-to-b from-black via-black to-black/60">Deal</span>
                        <span className="bg-clip-text text-transparent bg-gradient-to-br from-blue-600 to-indigo-600">Scout</span>
                    </h1>
                    <p className="text-gray-500 text-lg font-light leading-relaxed max-w-[280px] mx-auto">
                        Paste any product link. We'll find the lowest price across every store.
                    </p>
                </div>

                {/* Search Interaction */}
                <div className="animate-fade-in-up delay-200 relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-2xl opacity-10 group-hover:opacity-20 blur transition duration-500"></div>
                    <div className="relative bg-white/80 backdrop-blur-xl rounded-xl border border-gray-200 p-1">
                        <SearchBar />
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
}

