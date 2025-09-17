# NewsBuddy - AI-Powered News Assistant

NewsBuddy is an intelligent news assistant that uses advanced AI and RAG (Retrieval-Augmented Generation) technology to help users interact with news articles in a more meaningful way. It can understand and answer questions about news articles using a combination of vector search and large language models.

## Features

- **News Article Processing**: Automatically scrapes and processes news articles using Cheerio
- **Vector Search**: Uses Pinecone for efficient similarity search of news content
- **Intelligent Response Generation**: Powered by Google's Gemini AI model
- **Caching**: Redis integration for improved performance
- **RESTful API**: Express.js based API endpoints
- **Cross-Origin Support**: Built-in CORS support for frontend integration

## Technology Stack

- **Backend Framework**: Node.js + Express.js
- **Vector Database**: Pinecone
- **Caching**: Redis
- **AI/ML**:
  - Google Gemini AI for natural language generation
  - Vector embeddings for semantic search
- **Web Scraping**: Cheerio
- **Development**: Nodemon for hot reloading

## Architecture

The application follows a RAG (Retrieval-Augmented Generation) architecture:

1. **Data Ingestion Pipeline**:

   - Scrapes news articles using Cheerio
   - Processes and chunks article content
   - Generates embeddings for text chunks
   - Stores vectors in Pinecone

2. **Query Processing Pipeline**:
   - Embeds user queries
   - Retrieves relevant context from Pinecone
   - Generates responses using Gemini AI
   - Caches results using Redis

## API Endpoints

### Base URL

```
http://localhost:[APP_PORT]
```

### Endpoints

#### Health Check

```
GET /
Response: "Server is up and running"
```

#### Chat Endpoint

```
POST /api/chat
Body: {
  "sessionId": "string",
  "query": "string"
}
```

## Getting Started

### Prerequisites

- Node.js (Latest LTS version)
- Redis server
- Pinecone account
- Google Gemini AI API key

### Installation

1. Clone the repository:

```bash
git clone https://github.com/majjikishore007/NewsBuddy-Backend.git
cd NewsBuddy-Backend
```

2. Install dependencies:

```bash
npm install
```

3. Configure environment variables:
   Create a `.env` file with:

```env
APP_PORT=<your_port>
GOOGLE_GENAI_API_KEY=<your_gemini_api_key>
PINECONE_API_KEY=<your_pinecone_api_key>
REDIS_URL=<your_redis_url>
```

4. Start the development server:

```bash
npm run dev
```

### Production Deployment

```bash
npm start
```

## Project Structure

```
server/
├── config/
│   ├── credentials.js    # Environment variables and API keys
│   └── redis.js         # Redis configuration
├── routes/
│   └── chat.js          # Chat endpoint handlers
├── utils/
│   ├── llm.js           # Gemini AI integration
│   └── pinecone.js      # Vector database operations
├── extract.js           # News article extraction logic
├── load.js             # Data loading and embedding
├── index.js            # Application entry point
└── package.json        # Project dependencies
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the ISC License.

## Author

**Majji Kishore**

## Acknowledgments

- Google Gemini AI for providing the language model
- Pinecone for vector search capabilities
- The Express.js community for the excellent framework
