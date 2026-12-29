import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { PineconeStore } from "@langchain/pinecone";
import { embeddings, pineconeIndex, namespace } from "./pinecone.js";

// 1. Load pdf
const loader = new PDFLoader(
  "data/NovaByte_Technologies_Employee_Policy_Handbook_2026.pdf"
);
const docs = await loader.load();
console.log("1. PDF loaded:", docs.length, "page(s)");

// 2. Chunk them
const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 500,
  chunkOverlap: 100,
});
const chunks = await splitter.splitDocuments(docs);
console.log("2. Chunks created:", chunks.length);

// 3+4. Embeddings & store in vector db
console.log("3. Storing in Pinecone...");
await PineconeStore.fromDocuments(chunks, embeddings, {
  pineconeIndex,
  namespace,
});

console.log("all data stored in vector db");



// import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
// import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
// import { PineconeStore } from "@langchain/pinecone";

// // 1. Load pdf

// const loader = new PDFLoader("data/company-policy.pdf");
// const docs = await loader.load();
// console.log(docs);

// // 2. Chunks them

// const splitter = new RecursiveCharacterTextSplitter({
//   chunkSize: 500,
//   chunkOverlap: 100,
// });

// const chunks = await splitter.splitDocuments(docs);
// console.log("chunks created", chunks);


// // 3+4 embeddings _store in vector db

// await PineconeStore.fromDocuments(chunks, embeddings, {
//   pineconeIndex,
//   namespace,
// });

// console.log("all data stored in vector db");
