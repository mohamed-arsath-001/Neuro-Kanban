import { BaseCheckpointSaver, Checkpoint, SerializerProtocol, CheckpointTuple } from "@langchain/langgraph-checkpoint";
import { RunnableConfig } from "@langchain/core/runnables";
import { Redis } from "@upstash/redis";

export class UpstashRedisSaver extends BaseCheckpointSaver {
    client: Redis;

    constructor(client: Redis, serde?: SerializerProtocol) {
        super(serde);
        this.client = client;
    }

    async getTuple(config: RunnableConfig): Promise<CheckpointTuple | undefined> {
        const { thread_id } = config.configurable || {};
        if (!thread_id) {
            return undefined;
        }

        const key = `checkpoint:${thread_id}`;
        const value = await this.client.get(key);

        if (!value) {
            return undefined;
        }

        let checkpoint: Checkpoint;
        if (typeof value === 'string') {
            try {
                checkpoint = JSON.parse(value);
            } catch (e) {
                console.error("Failed to parse checkpoint", e);
                return undefined;
            }
        } else {
            checkpoint = value as Checkpoint;
        }

        return {
            config,
            checkpoint,
            metadata: {
                source: "update",
                step: -1,
                writes: null,
                parents: {},
            } as any,
        };
    }

    async put(config: RunnableConfig, checkpoint: Checkpoint, metadata: any): Promise<RunnableConfig> {
        const { thread_id } = config.configurable || {};
        if (!thread_id) {
            throw new Error("Thread ID is required for saving checkpoint");
        }

        const key = `checkpoint:${thread_id}`;
        await this.client.set(key, JSON.stringify(checkpoint));

        return {
            configurable: {
                thread_id,
                checkpoint_id: checkpoint.id,
            }
        };
    }

    async *list(config: RunnableConfig, options?: any): AsyncGenerator<CheckpointTuple> {
        // Yield nothing for now
    }

    async putWrites(config: RunnableConfig, writes: any[], taskId: string): Promise<void> {
        // No-op
    }

    async deleteThread(threadId: string): Promise<void> {
        // No-op
    }
}
