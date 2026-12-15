
# SmartDoc AI – AI-Powered Document Intelligence

**Live website:** [https://chat-bot-rag-frontend-lac.vercel.app](https://chat-bot-rag-frontend-lac.vercel.app)

SmartDoc AI is an AI-powered document question-answering application built using Retrieval-Augmented Generation (RAG).

It allows users to upload PDF and DOCX documents and ask questions using natural language. The application retrieves relevant information from the uploaded documents and generates answers grounded in the retrieved content, along with source references.

Each user has a private document workspace. Users can upload, replace, query, and delete their documents securely.

## Features

- User registration and login.
- JWT-based authentication.
- Secure password hashing using bcrypt.
- User-specific document access and isolation.
- PDF and DOCX document uploads.
- Text extraction from uploaded documents.
- Page-based text chunking with overlapping content.
- Semantic embeddings using Gemini.
- Vector similarity search using MongoDB Atlas Vector Search.
- Context-aware answers using Gemini.
- Source references with document name and page number.
- Document replacement with version management.
- Retrieval restricted to the active document version.
- Complete document deletion, including associated chunks and embeddings.
- Responses indicating when relevant information is unavailable in the document.

## Technology Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS

### Backend
- Node.js
- Express.js
- TypeScript
- Mongoose

### Database and AI
- MongoDB Atlas
- MongoDB Atlas Vector Search
- Google Gemini API
- Gemini Embedding Model (`gemini-embedding-001`)

### Authentication and Document Processing
- JSON Web Tokens (JWT)
- bcrypt
- PDF text extraction using `pdf-parse`
- DOCX text extraction using `mammoth`


## System Architecture

SmartDoc AI follows a frontend-backend architecture.

- The Next.js frontend provides the user interface for authentication, document uploads, document management, and chat.
- The Express.js backend handles authentication, document processing, vector search, and AI-generated responses.
- MongoDB Atlas stores user information, document metadata, and document chunks with their embeddings.
- Google Gemini generates document embeddings and answers user questions.

### High-Level Architecture

```text
                 USER
                  |
                  v
          Next.js Frontend
                  |
                  | REST API Requests
                  v
          Express.js Backend
                  |
          +-------+--------+
          |                |
          v                v
     Authentication   Document Processing
          |                |
          v                v
       MongoDB        PDF / DOCX Extraction
                           |
                           v
                       Chunking
                           |
                           v
                    Gemini Embeddings
                           |
                           v
                    MongoDB Atlas
                    Vector Search


          USER QUESTION
                |
                v
          Express.js Backend
                |
                v
          Query Embedding
                |
                v
        MongoDB Atlas Vector Search
                |
                v
        Relevant Document Chunks
                |
                v
          Gemini LLM
                |
                v
       Grounded Answer + Sources
                |
                v
          Next.js Frontend
```

## Retrieval-Augmented Generation (RAG) Workflow

SmartDoc AI uses Retrieval-Augmented Generation to answer questions based on uploaded documents.

### 1. Document Upload

The user uploads a PDF or DOCX file through the frontend.

The backend validates and processes the uploaded file.

### 2. Text Extraction

- PDF files are processed using `pdf-parse`.
- DOCX files are processed using `mammoth`.
- Extracted content is organized into pages.
- DOCX content uses a logical page reference because DOCX pagination is not fixed.

### 3. Text Chunking

Extracted text is divided into smaller chunks.

Current configuration:
- Chunk size: 1000 characters.
- Chunk overlap: 150 characters.

Chunk overlap helps preserve context between adjacent chunks.

### 4. Embedding Generation

Each text chunk is converted into a numerical vector using Google's Gemini embedding model:

`gemini-embedding-001`

The embedding dimension is 3072.

### 5. Vector Storage

Document chunks and their embeddings are stored in MongoDB Atlas.

MongoDB Atlas Vector Search is configured with:
- Vector field: `embedding`
- Dimensions: 3072
- Similarity: Cosine
- Index name: `document_vector_index`

### 6. Question Processing

When a user asks a question:

1. The question is converted into an embedding.
2. MongoDB Atlas Vector Search finds semantically relevant chunks.
3. Search is restricted to the selected document, authenticated user, and active document version.
4. Relevant chunks are passed to Gemini as context.

### 7. Answer Generation

Gemini generates an answer using the retrieved document content.

The response includes source references such as:
- Document filename
- Page number
- Relevant source content

If the retrieved information does not meet the relevance threshold, the application returns an appropriate message instead of generating an unsupported answer.


## Authentication and Security

SmartDoc AI uses JWT-based authentication to protect user accounts and documents.

### Authentication Flow

1. Users register with their name, email, and password.
2. Passwords are hashed using bcrypt before being stored.
3. During login, the backend validates the credentials.
4. A JWT is generated containing the user's unique ID.
5. The token is stored in the user's database record and returned to the frontend.
6. The frontend stores the token and sends it with protected API requests using the `x-auth-token` header.
7. Authentication middleware verifies the token and checks that it matches the currently stored token.

### Session Management

- Only one active token is maintained per user.
- A new login replaces the previously stored token.
- Logout clears the stored token.
- Previously issued tokens become invalid after logout or replacement by a new login.

### User Data Isolation

Every document and document chunk is associated with an `ownerId`.

The backend uses the authenticated user's ID when:
- Listing documents.
- Retrieving document metadata.
- Uploading and replacing documents.
- Searching document chunks.
- Deleting documents.

Vector search also filters results by:
- `ownerId`
- `documentId`
- `documentVersion`

This prevents users from accessing another user's documents through document APIs or vector search.

## Document Version Management

SmartDoc AI supports explicit document replacement.

Instead of automatically treating every upload with the same filename as a replacement, users can explicitly select the document they want to replace.

### Versioning Behaviour

- First upload creates version 1.
- Replacing a document creates the next version under the same `documentId`.
- Previous versions are retained in the database but marked inactive.
- Only the latest successfully processed version is active.
- Retrieval searches only the active version.
- If replacement processing fails, the previous active version remains available.

### Document Deletion

When a user deletes a document:
- All versions of its document metadata are deleted.
- All associated document chunks are deleted.
- All associated embeddings are deleted.

This ensures that deleted documents cannot continue to appear in future retrieval results.

## Important Technical Decisions

### Why RAG?

RAG allows the application to generate answers using information retrieved from uploaded documents rather than relying only on the model's pre-trained knowledge.

This improves answer relevance and allows users to verify responses through source references.

### Why MongoDB Atlas Vector Search?

MongoDB Atlas stores document metadata and embeddings in the same database.

Using Atlas Vector Search avoids introducing a separate vector database and supports semantic retrieval with metadata filters.

### Why Chunk Overlap?

A 150-character overlap is maintained between adjacent chunks to reduce the loss of context when relevant information crosses chunk boundaries.

### Why Explicit Document Replacement?

Matching documents only by filename could incorrectly replace unrelated files.

An explicit replacement action provides predictable version management and keeps independently uploaded documents separate.

### Why Keep Previous Versions?

Previous versions provide a record of document changes and allow the application to preserve the previous active version when replacement processing fails.



## Installation and Local Setup

### Prerequisites

Make sure the following are installed:

- Node.js (LTS version recommended)
- npm
- MongoDB Atlas account
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd SmartDoc AI
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file in the backend root directory.

Configure the following environment variables:

```env
PORT=8002
CLIENT_URL=http://localhost:3000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secure_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
GEMINI_CHAT_MODEL=gemini-2.5-flash
GEMINI_EMBEDDING_MODEL=gemini-embedding-001
```

Replace the example values with your actual configuration.

Start the backend development server:

```bash
npm run dev
```

The backend runs on:

`http://localhost:8002`

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Create a `.env.local` file in the frontend root directory.

Configure:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:8002
```

The value is the backend origin only. The frontend adds `/api/auth` and `/api/rag` for the corresponding requests. The checked-in [`frontend/.env.example`](frontend/.env.example) shows the variable format; copy it to `.env.local` for local development.

Start the frontend development server:

```bash
npm run dev
```

The frontend runs on:

`http://localhost:3000`

## Vercel Deployment

Deploy the `frontend` and `backend` directories as separate Vercel projects, setting each project's **Root Directory** to its respective directory.

### Frontend project environment

Set this variable in the frontend Vercel project's Environment Variables for each environment you deploy:

```env
NEXT_PUBLIC_BACKEND_URL=https://your-backend-domain.vercel.app
```

Use the backend deployment's origin only; do not append `/api/rag`. This public variable is embedded in the frontend during its build, so set it before deploying or redeploy after changing it. The frontend's `.env.local` is ignored by Git and is only for local development.

### Backend project environment

Set these variables in the backend Vercel project's Environment Variables:

```env
CLIENT_URL=https://chat-bot-rag-frontend-lac.vercel.app
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secure_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
GEMINI_CHAT_MODEL=gemini-2.5-flash
GEMINI_EMBEDDING_MODEL=gemini-embedding-001
```

Keep the MongoDB URI, JWT secret, and Gemini API key private. `PORT` is used for local development; Vercel manages the port for deployed functions.

The backend connects to MongoDB before handling API requests and reuses an active connection. In MongoDB Atlas, allow connections from the backend's Vercel egress IPs. Vercel's default egress IPs can change; use Vercel Static IPs where available and add those addresses to Atlas's IP Access List.

Check the deployed backend at `/api/health`.

### Uploaded files on Vercel

Uploaded PDFs and DOCX files are written to the function's temporary directory while being processed, then deleted. Extracted text, metadata, and embeddings are stored in MongoDB Atlas. Temporary files do not persist between function invocations; use object storage if users need to download the original files later.

### 4. MongoDB Atlas Vector Search Configuration

Create a MongoDB Atlas Vector Search index on the `documentchunks` collection.

Index name:

`document_vector_index`

Index definition:

```json
{
  "fields": [
    {
      "type": "vector",
      "path": "embedding",
      "numDimensions": 3072,
      "similarity": "cosine"
    },
    {
      "type": "filter",
      "path": "documentId"
    },
    {
      "type": "filter",
      "path": "documentVersion"
    },
    {
      "type": "filter",
      "path": "ownerId"
    }
  ]
}
```

Wait until the index status becomes READY before testing document retrieval.

### 5. Production Build

Backend:

```bash
cd backend
npm run build
npm start
```

Frontend:

```bash
cd frontend
npm run build
npm start
```

## Environment Variable Security

- Never commit `.env` or `.env.local` files.
- Never expose the Gemini API key or JWT secret in frontend code.
- Keep backend secrets in backend environment configuration and deployment platform settings.
- Configure the frontend's `NEXT_PUBLIC_BACKEND_URL` separately for local and production environments.


## Testing and Verification

The following application features have been tested:

| Feature | Verification |
|---|---|
| User registration | Successful |
| User login and logout | Successful |
| JWT authentication | Successful |
| Unauthorized API access | Rejected |
| Multi-user document isolation | Successful |
| PDF upload and extraction | Successful |
| DOCX upload and extraction | Successful |
| PDF table extraction | Successful |
| Document chunking | Successful |
| Gemini embedding generation | Successful |
| MongoDB Atlas Vector Search | Successful |
| Document-based question answering | Successful |
| Source and page references | Successful |
| Unsupported question handling | Successful |
| Document replacement and versioning | Successful |
| Active-version-only retrieval | Successful |
| Document deletion | Successful |
| Backend production build | Successful |
| Frontend production build | Successful |

## AI Tools Used

The following AI tools and services were used during development:

- **Google Gemini API:** Used for generating document embeddings and producing answers based on retrieved document context.
- **ChatGPT:** Used as a development assistant for implementation guidance, debugging, code review, and technical documentation.

AI-generated answers are grounded in retrieved document content rather than being treated as independent sources of truth.

## Challenges and Technical Decisions

### 1. Preventing Cross-User Data Access

**Challenge:** Multiple users must be able to upload documents without accessing one another's information.

**Decision:** Every document and chunk stores an `ownerId`. Authentication middleware identifies the user, and database queries and vector searches enforce ownership filters.

### 2. Handling Document Replacements

**Challenge:** Replacing a document should not expose outdated content or lose the previous version when processing fails.

**Decision:** Each replacement increments `documentVersion`. Previous versions are marked inactive, and retrieval is restricted to the active version. The previous version remains active if replacement processing fails.

### 3. Improving Retrieval Relevance

**Challenge:** Retrieving unrelated document chunks can produce inaccurate answers.

**Decision:** Semantic vector search uses cosine similarity, metadata filtering, and a minimum relevance threshold before passing context to Gemini.

### 4. Preventing Unsupported Answers

**Challenge:** Language models can generate answers even when the requested information is absent from a document.

**Decision:** The application checks retrieval relevance and instructs Gemini to answer using only the supplied context. When relevant information is unavailable, it returns an appropriate fallback response.

### 5. Handling Source References

**Challenge:** Users need to verify where an answer came from.

**Decision:** Each retrieved chunk retains its filename, page number, and chunk information. These details are returned with the generated answer.

## Current Limitations

- DOCX page references are logical references because DOCX pagination can vary depending on document rendering.
- Extraction quality depends on the structure and readability of the uploaded document.
- Scanned PDFs may require OCR support for extracting text from images.
- Retrieval quality depends on document content, chunking, embeddings, and the relevance threshold.
- Document processing currently runs synchronously during upload.

## Future Improvements

- OCR support for scanned PDFs.
- Improved table and complex-layout extraction.
- Support for additional document formats.
- Streaming AI responses.
- Advanced RAG evaluation metrics.
- Asynchronous document processing for large files.
- Document-level processing status and progress indicators.

## License

This project was developed as a technical assignment and is intended for demonstration and evaluation purposes.
