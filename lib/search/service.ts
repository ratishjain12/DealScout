import axios from 'axios';
import * as cheerio from 'cheerio';
import { SearchResult } from '../scrapers/types';
import Exa from 'exa-js';

export class SearchService {
  private exa: Exa | null = null;

  constructor() {
      const apiKey = process.env.EXA_API_KEY;
      if (apiKey) {
          this.exa = new Exa(apiKey);
      }
  }

  async findDeals(query: string, referencePrice?: number): Promise<SearchResult[]> {
    if (this.exa) {
      return this.searchExaMultiple(query, referencePrice);
    } 
    // Fallback if no key (though user provided one)
    return [];
  }

  private async searchExaMultiple(query: string, referencePrice?: number): Promise<SearchResult[]> {
    try {
        // 1. Search to get URLs (using Exa as index only)
        const searchResult = await this.exa!.search(
            `buy ${query} price india online`, 
            {
                type: "neural",
                useAutoprompt: true,
                numResults: 10, // Fetch more to allow for filtering
            }
        );

        if (!searchResult.results || searchResult.results.length === 0) {
            return [];
        }

        console.log(`Found ${searchResult.results.length} candidates. Fetching live prices locally...`);

        // 2. Fetch Live Prices in Parallel (Cheerio/JSON-LD)
        const pricePromises = searchResult.results.map(async (r: any) => {
            try {
                // Skip if not a product URL (basic heuristic)
                if (!r.url.includes('/dp/') && !r.url.includes('/p/') && !r.url.includes('product') && !r.url.includes('buy')) {
                     // looser heuristic
                }

                const response = await axios.get(r.url, {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
                        'Accept-Language': 'en-US,en;q=0.5',
                        'Cache-Control': 'no-cache', 
                    },
                    timeout: 5000 // Short timeout to keep search fast
                });
                
                const $ = cheerio.load(response.data);
                let price = 0;
                let title = r.title || ''; 
                
                // A. Try JSON-LD first
                try {
                     const jsonLd = $('script[type="application/ld+json"]');
                     jsonLd.each((_, el) => {
                         const rawKey = $(el).html();
                         if (!rawKey) return;
                         const data = JSON.parse(rawKey);
                         const items = Array.isArray(data) ? data : [data];
                         for (const item of items) {
                            if (item['@type'] === 'Product' || item['@type'] === 'http://schema.org/Product') {
                                if (item.name && !title) title = item.name;
                                const offer = Array.isArray(item.offers) ? item.offers.find((o:any) => o.price) : item.offers;
                                if (offer && offer.price) {
                                    price = parseFloat(offer.price);
                                }
                            }
                         }
                     });
                } catch(e) {}

                // B. Try CSS Selectors if JSON-LD failed
                if (price === 0) {
                     const priceText = $('.a-price-whole').first().text() || 
                                       $('#priceblock_ourprice').text() || 
                                       $('.force-price').text() || // Generic
                                       $('meta[property="product:price:amount"]').attr('content') ||
                                       $('.a-price .a-offscreen').first().text();
                                       
                     if (priceText) {
                         const clean = priceText.replace(/[^\d.]/g, '');
                         price = parseFloat(clean);
                     }
                }
                
                if (price > 0) {
                     // Infer marketplace
                     const domain = new URL(r.url).hostname.replace('www.', '');
                     let marketplace = domain.split('.')[0]; 
                     if (domain.includes('amazon')) marketplace = 'Amazon';
                     else if (domain.includes('flipkart')) marketplace = 'Flipkart';
                     else if (domain.includes('croma')) marketplace = 'Croma';
                     else if (domain.includes('reliance')) marketplace = 'Reliance Digital';
                     else if (domain.includes('vijay')) marketplace = 'Vijay Sales';
                     else marketplace = marketplace.charAt(0).toUpperCase() + marketplace.slice(1);

                     return {
                        title: title || r.title || query,
                        price: price,
                        url: r.url,
                        imageUrl: '', 
                        marketplace: marketplace
                     };
                }
            } catch (e) {
                // console.error(`Failed to fetch ${r.url}`);
            }
            return null; // Failed or blocked
        });

        const rawResults = (await Promise.all(pricePromises)).filter(r => r !== null) as SearchResult[]; 

        // SMART FILTERING
        const uniqueMap = new Map<string, SearchResult>();

        for (const r of rawResults) {
            // 1. Price Validation (if reference exists)
            // Filter out prices that are < 30% or > 200% of reference (removes accessories/bulk)
            if (referencePrice) {
                if (r.price < referencePrice * 0.3 || r.price > referencePrice * 2.5) {
                    continue; 
                }
            }

            // 2. Marketplace Deduplication (Keep the lowest valid price per marketplace)
            if (!uniqueMap.has(r.marketplace)) {
                uniqueMap.set(r.marketplace, r);
            } else {
                const existing = uniqueMap.get(r.marketplace)!;
                // If this one is cheaper (but still valid per rule 1), take it
                if (r.price < existing.price) {
                    uniqueMap.set(r.marketplace, r);
                }
            }
        }

        return Array.from(uniqueMap.values());

    } catch (e) {
        console.error('Exa Multi-Search Error:', e);
        return [];
    }
  }
}
