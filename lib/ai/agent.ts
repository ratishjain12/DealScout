import OpenAI from "openai";
import { productDetailsSchema, AIProductDetails } from './schema';

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

export class AIAgent {

  private model = 'openai/gpt-oss-20b'; 
  async extractProduct(content: string, url: string): Promise<AIProductDetails | null> {
    try {
      console.log(`AI Agent received content. Length: ${content.length}`);

      // 2. Use OpenAI Responses API (Experimental/Custom Groq pattern)
      // We cast to 'any' because 'responses' is not in the standard OpenAI Node SDK types yet.
      const response = await (client as any).responses.create({
        model: this.model,
        instructions: `You are an expert e-commerce data extraction AI. 
        Extract accurate product details from the provided text/context. 
        Do not hallucinate prices or details. If a field is missing, strictly return null.`,
        input: `Extract product details from this page: ${url}\n\nContent:\n${content.substring(0, 25000)}`, // Limit to ~25k chars to be safe
        text: {
          format: {
            type: "json_schema",
            name: "product_details",
            schema: {
              type: "object",
              properties: {
                title: { type: ["string", "null"] },
                price: { type: ["number", "null"] },
                currency: { type: ["string", "null"], default: "INR" },
                imageUrl: { type: ["string", "null"] },
                availability: { type: ["boolean", "null"], default: true },
                rating: { type: ["number", "null"] },
                reviewCount: { type: ["number", "null"] }
              },
              required: ["title", "price", "currency", "imageUrl", "availability"],
              additionalProperties: false
            }
          }
        }
      });
      
      const responseContent = response.output_text;
      if (!responseContent) return null;

      const rawObject = JSON.parse(responseContent);
      
      // 3. Validate with Zod
      return productDetailsSchema.parse(rawObject);

    } catch (error) {
      console.error('AI Extraction Error (OpenAI/Groq Responses):', error);
      return null;
    }
  }

  async extractSearchTermFromUrl(url: string): Promise<string | null> {
    try {
        // Use OpenAI Responses API for URL analysis
        const response = await (client as any).responses.create({
            model: this.model,
            instructions: `You are a helper that extracts clean product search terms from URLs.
            Extract the product name/model from the URL path.
            Ignore 'amazon', 'flipkart', domain names, and IDs like 'dp/B0...'.
            Return ONLY the clean product name for search.`,
            input: `Extract search term from this URL: ${url}`,
            text: {
                format: {
                  type: "json_schema",
                  name: "search_term",
                  schema: {
                    type: "object",
                    properties: {
                      searchTerm: { type: "string" }
                    },
                    required: ["searchTerm"],
                    additionalProperties: false
                  }
                }
            }
        });

        const content = response.output_text;
        if (!content) return null;
        
        const json = JSON.parse(content);
        return json.searchTerm;
    } catch (error) {
        console.error('URL Search Term Extraction Error:', error);
        return null;
    }
  }
}
