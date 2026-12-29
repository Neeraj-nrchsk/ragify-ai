import llm from './src/llm.js'

let prompt = "what is the unused leavs of the novabyte company ";

let response = await llm(prompt);

console.log(response);
