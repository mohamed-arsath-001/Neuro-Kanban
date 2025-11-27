import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { StateGraph, START, END } from "@langchain/langgraph";
import { AgentState } from "./state";
import { UpstashRedisSaver } from "../lib/langgraph/upstash-saver";
import { redis } from "../lib/redis";
import { SystemMessage } from "@langchain/core/messages";

import { KanbanSchema } from "./schema";

// Initialize the model
const model = new ChatGoogleGenerativeAI({
    model: "gemini-flash-latest",
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
});

const tools = [
    {
        name: "generate_kanban",
        description: "Create a kanban board",
        schema: KanbanSchema,
    }
];

const modelWithTools = model.bindTools(tools);

// Define the reasoner node
const reasoner = async (state: typeof AgentState.State) => {
    const { messages, context } = state;

    const combinedSystemMessage = new SystemMessage(
        `You are a helpful Project Manager. Use the provided context to answer questions.\n\nContext: ${context || "No context provided."}`
    );

    const response = await modelWithTools.invoke([combinedSystemMessage, ...messages]);

    return { messages: [response] };
};

// Initialize the checkpointer
const checkpointer = new UpstashRedisSaver(redis);

// Create the graph
const workflow = new StateGraph(AgentState)
    .addNode("reasoner", reasoner)
    .addEdge(START, "reasoner")
    .addEdge("reasoner", END);

// Compile the graph
export const agent = workflow.compile({ checkpointer });
