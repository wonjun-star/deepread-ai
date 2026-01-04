import Parser from 'rss-parser';

const parser = new Parser();

export async function fetchLatestTechCrunchArticle() {
  try {
    const feed = await parser.parseURL('https://techcrunch.com/feed/');
    if (!feed.items || feed.items.length === 0) {
      throw new Error("No items found in RSS feed");
    }
    // Return the first item
    const item = feed.items[0];
    
    // TechCrunch content is usually in content:encoded or standard content
    // We want enough text for the AI to summarize
    const content = item['content:encoded'] || item.content || item.contentSnippet || item.summary || "";
    
    return {
      title: item.title,
      content: content,
      link: item.link
    };
  } catch (error) {
    console.error("RSS Fetch Error:", error);
    throw new Error("Failed to fetch RSS feed");
  }
}
