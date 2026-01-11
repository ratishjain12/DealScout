import { BaseScraper } from "./base";
import { ProductDetails } from "./types";
import { AIAgent } from "../ai/agent";
import Exa from "exa-js";

export class UniversalScraper extends BaseScraper {
  private agent = new AIAgent();
  private exa: Exa;

  constructor() {
    super();
    this.exa = new Exa(process.env.EXA_API_KEY as string);
  }

  async extractProduct(url: string): Promise<ProductDetails | null> {
    // 1. EXA CONTEXT + AI EXTRACTION
    console.log("Starting Exa Search + AI Extraction...");
    let aiProduct: ProductDetails | null = null;
    let exaContext = '';

    // Standardize URL
    if (!url.startsWith('http')) {
        url = `https://${url}`;
    }

    if (this.exa) {
        try {
            console.log("Calling Exa searchAndContents...");
            const searchResult = await this.exa.searchAndContents(
                url, // Search for the URL itself to get context
                {
                    type: "auto",
                    useAutoprompt: false,
                    limit: 1,
                    text: true,
                    // @ts-ignore
                    context: true, 
                    userLocation: 'IN'
                }
            );

            if (searchResult.results && searchResult.results.length > 0) {
                 const firstResult = searchResult.results[0] as any;
                 exaContext = firstResult.context || firstResult.text || '';
                 console.log("Exa Context Retrieved. Length:", exaContext.length);
                 
                 // CALL AI AGENT
                 if (exaContext) {
                    const aiData = await this.agent.extractProduct(exaContext, url);
                    if (aiData) {
                        aiProduct = {
                            title: aiData.title || '',
                            price: aiData.price || 0,
                            currency: aiData.currency || 'INR',
                            imageUrl: aiData.imageUrl || null,
                            url: url,
                            availability: aiData.availability,
                            rating: aiData.rating ?? undefined,
                            reviewCount: aiData.reviewCount ?? undefined,
                        };
                        console.log("AI Extraction Successful.");
                    }
                 }
            } else {
                console.log("Exa returned no results.");
            }
        } catch (ex) {
            console.error("Exa/AI Extraction failed:", ex);
        }
    }

    // Check if AI result is good enough (Has Title AND Price)
    if (aiProduct && aiProduct.title && aiProduct.price > 0) {
        console.log("AI Result is sufficient. Returning...");
        return aiProduct;
    }

    // 2. LOCAL FALLBACK (Axios + Cheerio)
    console.log("AI Extraction insufficient/failed. Falling back to Local Fetch...");
    let html = '';
    
    try {
        html = await this.fetchHtml(url);
    } catch (e: any) {
        console.error("Local fetch failed:", e.message);
    }

    if (!html) {
        console.error("All extraction methods failed for:", url);
        return aiProduct; // Return whatever partial AI data we might have, or null
    }

    let extractedTitle = '';
    let extractedImage = '';
    let extractedPrice = 0;

    try {
        console.log("Attempting Local Extraction (Cheerio)...");
        const cheerio = await import('cheerio');
        const $ = cheerio.load(html);

        // JSON-LD Extraction
        try {
            const jsonLdScripts = $('script[type="application/ld+json"]');
            jsonLdScripts.each((_, element) => {
                try {
                    const rawJson = $(element).html();
                    if (!rawJson) return;
                    const data = JSON.parse(rawJson);
                    const items = Array.isArray(data) ? data : [data];
                    
                    for (const item of items) {
                        if (['Product', 'http://schema.org/Product'].includes(item['@type'])) {
                            if (!extractedTitle && item.name) extractedTitle = item.name;
                            if (!extractedImage && item.image) {
                                extractedImage = Array.isArray(item.image) ? item.image[0] : item.image;
                            }
                            if (item.offers) {
                                const offers = Array.isArray(item.offers) ? item.offers : [item.offers];
                                const offer = offers.find((o: any) => o.price || o.highPrice);
                                if (offer) {
                                    extractedPrice = parseFloat(offer.price || offer.highPrice);
                                }
                            }
                        }
                    }
                } catch (e) {}
            });
        } catch (e) {}

        // CSS Fallbacks
        if (!extractedTitle) {
            extractedTitle = $('meta[property="og:title"]').attr('content') || 
                             $('h1').first().text().trim() || 
                             $('title').text().trim() || '';
        }
        if (!extractedImage) {
            extractedImage = $('meta[property="og:image"]').attr('content') || 
                             $('meta[name="twitter:image"]').attr('content') ||
                             $('link[rel="image_src"]').attr('href') ||
                             $('#landingImage').attr('src') || 
                             $('#imgTagWrapperId img').attr('src') ||
                             $('.a-dynamic-image').attr('src') ||
                             $('.a-button-text img').attr('src') || // Sometimes in variant buttons
                             $('.product-image-container img').attr('src') ||
                             '';
        }
        if (!extractedPrice) {
             const priceText = $('.a-price-whole').first().text() || 
                               $('#priceblock_ourprice').text() || 
                               $('.price').first().text() || 
                               $('meta[property="product:price:amount"]').attr('content');
             if (priceText) {
                extractedPrice = parseFloat(priceText.replace(/[^\d.]/g, '')) || 0;
             }
        }
    } catch (e) {
        console.error("Local extraction error:", e);
    }

    // Merge logic: valid AI fields take precedence, otherwise local
    const finalProduct = {
        title: (aiProduct?.title && aiProduct.title !== 'Product') ? aiProduct.title : extractedTitle || 'Product',
        price: (aiProduct?.price && aiProduct.price > 0) ? aiProduct.price : extractedPrice,
        currency: aiProduct?.currency || 'INR',
        imageUrl: aiProduct?.imageUrl || extractedImage || null,
        url: url,
        availability: aiProduct?.availability ?? true,
        rating: aiProduct?.rating,
        reviewCount: aiProduct?.reviewCount
    };

    // Generic Title Fix from URL
    if (finalProduct.title === 'Product' || finalProduct.title.includes('Amazon.in')) {
         const urlTitle = await this.agent.extractSearchTermFromUrl(url);
         if (urlTitle) finalProduct.title = urlTitle;
    }

    console.log("Final Merged Product:", JSON.stringify(finalProduct, null, 2));
    
    // If we have literally nothing, return null
    if (!finalProduct.title && finalProduct.price === 0) return null;
    
    return finalProduct;
  }
}
