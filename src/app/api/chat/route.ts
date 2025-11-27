import { NextResponse } from 'next/server';
import { agent } from '@/ai/agent';
import { HumanMessage } from '@langchain/core/messages';

export async function POST(req: Request) {
    try {
        const { message, embedding } = await req.json();

        const thread_id = "test-user";

        const response = await agent.invoke(
            {
                messages: [new HumanMessage(message)],
                context: embedding ? JSON.stringify(embedding) : "No context provided",
            },
            {
                configurable: { thread_id },
            }
        );

        const aiMessage = response.messages[response.messages.length - 1] as any;

        let content = aiMessage.content;
        if (typeof content !== 'string') {
            if (Array.isArray(content)) {
                // Handle array content (e.g. text + tool_use)
                content = content
                    .map((c: any) => c.text || '')
                    .join('');
            } else if (typeof content === 'object') {
                // Handle object content (unlikely for Gemini but good for safety)
                content = JSON.stringify(content);
            }
        }

        return NextResponse.json({
            response: content || "",
            tool_calls: aiMessage.tool_calls,
            saved: true
        });
    } catch (error: any) {
        console.error("API Error:", error);
        return NextResponse.json(
            { error: error.message || "Internal Server Error" },
            { status: 500 }
        );
    }
}
