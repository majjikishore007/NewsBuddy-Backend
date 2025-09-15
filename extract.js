import * as cheerio from 'cheerio';
import fs from 'fs';
import { getEmbeddings, prepareEmbeddings } from './load.js';

async function scrapeArticleText(url) {
  try {
    const res = await fetch(url);
    const data = await res.text();
    console.log(`Fetched article: ${url}`);

    const $ = cheerio.load(data);

    // Extract title
    const title =
      $('h1[data-testid="Heading"]').text().trim() ||
      $('h1').first().text().trim();

    // Extract byline/author
    const byline =
      $('div[data-testid="byline"] span, [data-testid="Author-Name"]')
        .text()
        .trim() || 'By Reuters';

    // Extract date
    const date = $('time').attr('datetime')
      ? new Date($('time').attr('datetime')).toDateString()
      : $('div[data-testid="date"]').text().trim() || '';

    // Extract main body paragraphs
    let articleText = '';
    $(
      'div[data-testid="article-body"] p, article p, .article-body__content p'
    ).each((_idx, el) => {
      const paragraph = $(el).text().trim();
      if (
        paragraph &&
        !paragraph.match(
          /^(Sign up|Reporting by|Our Standards|Access unmatched|All quotes delayed)/
        )
      ) {
        articleText += paragraph + '\n\n';
      }
    });

    // If no body found, fall back to all <p>
    if (!articleText.trim()) {
      $('p').each((_idx, el) => {
        const paragraph = $(el).text().trim();
        if (
          paragraph &&
          !paragraph.match(
            /^(Sign up|Reporting by|Our Standards|Access unmatched|All quotes delayed)/
          )
        ) {
          articleText += paragraph + '\n\n';
        }
      });
    }

    // Construct full text
    const fullText = `${title}\n${byline}\n${date}\n\n${articleText.trim()}`;

    console.log(`Successfully scraped: ${url}`);
    console.log('Extracted Text Preview:', fullText.substring(0, 200) + '...');

    // Optional: Generate a summary (you can use a simple heuristic or integrate an LLM later)
    // For now, use the first few paragraphs as summary
    const summary = articleText.split('\n\n').slice(0, 3).join('\n\n').trim(); // First 3 paragraphs as summary

    return { fullText, summary };
  } catch (error) {
    console.error(`Error scraping ${url}:`, error.message);
    return { fullText: null, summary: null };
  }
}

async function fetchArticleUrlsFromSitemap(sitemapIndexUrl, limit = 50) {
  try {
    console.log('Fetching sitemap index...');
    // 1. Fetch the main sitemap index
    let res = await fetch(sitemapIndexUrl);
    const sitemapIndexXml = await res.text();
    const $index = cheerio.load(sitemapIndexXml, { xmlMode: true });

    // 2. Get the URL of the first individual sitemap
    const firstSitemapUrl = $index('sitemap > loc').first().text();
    if (!firstSitemapUrl) {
      throw new Error('Could not find a sitemap URL in the index.');
    }
    console.log(`Fetching articles from: ${firstSitemapUrl}`);

    // 3. Fetch that individual sitemap
    res = await fetch(firstSitemapUrl);
    const sitemapXml = await res.text();
    const $sitemap = cheerio.load(sitemapXml, { xmlMode: true });

    // 4. Extract all article URLs from it
    const articleUrls = [];
    $sitemap('url > loc').each((_idx, el) => {
      articleUrls.push($sitemap(el).text());
    });

    console.log(`Found ${articleUrls.length} URLs. Limiting to ${limit}.`);
    return articleUrls.slice(0, limit); // Return the first 50 URLs
  } catch (error) {
    console.error('Failed to fetch article URLs from sitemap:', error.message);
    return [];
  }
}

export function chunkText(text, chunkSize = 5) {
  const paragraphs = text.split('\n').filter((p) => p.trim().length > 0);
  const chunks = [];
  for (let i = 0; i < paragraphs.length; i += chunkSize) {
    chunks.push(paragraphs.slice(i, i + chunkSize).join('\n'));
  }
  return chunks;
}

export async function extract_data(pc, index) {
  const sitemapIndexUrl =
    'https://www.reuters.com/arc/outboundfeeds/sitemap-index/?outputType=xml';

  const articleUrls = await fetchArticleUrlsFromSitemap(sitemapIndexUrl, 1);
  console.log('Article URLs:', articleUrls.length);
  for (const url of articleUrls) {
    const { fullText, summary } = await scrapeArticleText(url);
    if (!fullText) continue;
    fs.appendFileSync('articles.txt', `\n\nURL: ${url}\n\n${fullText}`);
    console.log(
      'Article Text:',
      fullText ? fullText.substring(0, 200) + '...' : 'No text found'
    );
    console.log(summary);

    // const chunks = chunkText(fullText, 5);
    // console.log('Text Chunks:', chunks.length);
    // chunks.forEach((chunk, idx) => {
    //   console.log(`--- Chunk ${idx + 1} ---\n${chunk}\n`);
    // });

    // const embedding = await getEmbeddings(chunks[0]);
    // console.log(embedding);

    // const record = await prepareEmbeddings(embedding, url, chunks[0]);
    // console.log('Prepared Record:', record);
    // await index.upsert([record]);
    // console.log('Upserted record into Pinecone index.');
  }
}

// store the embeddings in pinecone
