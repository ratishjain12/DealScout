# DealScout

DealScout is a smart tool that grabs product details (like Price, Title, and Image) from any online store link, such as Amazon, Flipkart, or Myntra.

## How It Works

Instead of just downloading the web page like a normal bot (which often gets blocked), DealScout uses a smart 3-step process:

1.  **Smart Search (Exa)**: First, it asks **Exa** (a search engine for AI) to read the page and give us a short, meaningful summary of the product context.
2.  **AI Analysis**: An **AI Agent** reads that summary and picks out the exact product details (Price, Name, Rating). This is very accurate because the AI "understands" the page.
3.  **Safety Net (Local Fallback)**: If the AI misses anything (or if Exa fails), the tool visits the page directly and looks for hidden code labels (like "JSON-LD" or Meta tags) that stores use to describe products to Google.

This combination makes sure we almost always get the correct data, even if the website tries to block bots.

## Getting Started

1.  **Clone the project**
    ```bash
    git clone https://github.com/ratishjain12/DealScout.git
    cd DealScout
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Set up API Keys**
    Create a `.env.local` file in the main folder and add your keys:
    ```env
    EXA_API_KEY=your_exa_key_here
    GROQ_API_KEY=your_groq_key_here
    ```

4.  **Run the App**
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000) to start scouting deals.

## Features

- **Mobile-First Design**: Looks great on your phone.
- **Universal Support**: Works on most major e-commerce sites.
- **Dark Mode**: Sleek, modern interface.
