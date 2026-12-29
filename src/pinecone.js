import dotenv from 'dotenv'
dotenv.config();
import { Pinecone } from "@pinecone-database/pinecone";
import { PineconeEmbeddings, PineconeStore } from "@langchain/pinecone";

export const embeddings = new PineconeEmbeddings({
  model: "multilingual-e5-large",
});

const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
}); // reads PINECONE_API_KEY
export const pineconeIndex = pc.Index("rag-ai-model");

export const namespace = "novabyte-policy";


export const getVectorStore = () => {
  return PineconeStore.fromExistingIndex(embeddings, { pineconeIndex, namespace });
};












// await pc.indexes.create({
//   name: 'rag-ai-model',
//   schema: {
//     fields: {
//       chunk_text: { type: 'string', fullTextSearch: { language: 'en' }, embed: {} },
//     },
//   },
//   waitUntilReady: true,
//   suppressConflicts: true,
// });

// const index = pc.index({ name: 'rag-ai-model', namespace: '__default__' });