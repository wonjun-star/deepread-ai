import Parser from "rss-parser";

// 봇 차단을 뚫기 위한 설정
const parser = new Parser({
  headers: {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
  },
});

const RSS_FEEDS = {
  technology: [
    { name: "TechCrunch", url: "https://techcrunch.com/feed/" },
    { name: "The Verge", url: "https://www.theverge.com/rss/index.xml" },
    { name: "Wired", url: "https://www.wired.com/feed/rss" },
    { name: "Engadget", url: "https://www.engadget.com/rss.xml" },
  ],
  economy: [
    {
      name: "CNBC",
      url: "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=10000664",
    },
    { name: "Fortune", url: "https://fortune.com/feed" },
    {
      name: "Wall Street Journal",
      url: "https://feeds.a.dj.com/rss/RSSMarketsMain.xml",
    },
  ],
  science: [
    {
      name: "Science Daily",
      url: "https://www.sciencedaily.com/rss/top/science.xml",
    },
    { name: "NASA", url: "https://www.nasa.gov/rss/dyn/breaking_news.rss" },
    { name: "Phys.org", url: "https://phys.org/rss-feed/" },
  ],
  society: [
    { name: "BBC World", url: "https://feeds.bbci.co.uk/news/world/rss.xml" },
    { name: "CNN", url: "http://rss.cnn.com/rss/edition.rss" },
    {
      name: "NY Times",
      url: "https://rss.nytimes.com/services/xml/rss/nyt/World.xml",
    },
  ],
};

export async function fetchHeadlines(category: string = "technology") {
  const feeds =
    RSS_FEEDS[category as keyof typeof RSS_FEEDS] || RSS_FEEDS.technology;

  for (const feedSource of feeds) {
    try {
      console.log(`Trying to fetch news from: ${feedSource.name}...`);
      const feed = await parser.parseURL(feedSource.url);

      const articles = feed.items
        .filter((item) => item.content || item.contentSnippet)
        .slice(0, 5)
        .map((item) => ({
          title: item.title?.trim() || "No Title",
          content: (item.content || item.contentSnippet || "").substring(
            0,
            5000,
          ),
          link: item.link || "",
          sourceName: feedSource.name,
          pubDate: item.pubDate || new Date().toISOString(),
        }));

      if (articles.length > 0) {
        return articles;
      }
    } catch (error) {
      console.warn(`Failed to fetch from ${feedSource.name}, trying next...`);
    }
  }

  // 모든 소스 실패 시 비상용 데이터 반환
  console.error("All feeds failed. Using backup data.");
  return Array(5)
    .fill(null)
    .map((_, i) => ({
      title: `[System] Real-time news connection failed (${i + 1})`,
      content:
        "We couldn't fetch live news at the moment. This is a placeholder to ensure you can still practice reading comprehension.",
      link: "https://google.com",
      sourceName: "Backup System",
      pubDate: new Date().toISOString(),
    }));
}
