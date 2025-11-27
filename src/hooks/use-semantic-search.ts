import { useState, useEffect, useRef, useCallback } from 'react';

export function useSemanticSearch() {
    const workerRef = useRef<Worker | null>(null);
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        // Initialize the worker
        workerRef.current = new Worker(new URL('../workers/embedding.worker.ts', import.meta.url));

        workerRef.current.onmessage = (event) => {
            // Handle worker initialization or status updates if needed
            console.log('Worker message:', event.data);
        };

        setIsReady(true);

        return () => {
            workerRef.current?.terminate();
        };
    }, []);

    const generateEmbedding = useCallback((text: string): Promise<number[]> => {
        return new Promise((resolve, reject) => {
            if (!workerRef.current) {
                reject(new Error('Worker not initialized'));
                return;
            }

            const handleMessage = (event: MessageEvent) => {
                const { status, embedding, error } = event.data;
                if (status === 'complete') {
                    workerRef.current?.removeEventListener('message', handleMessage);
                    resolve(embedding);
                } else if (status === 'error') {
                    workerRef.current?.removeEventListener('message', handleMessage);
                    reject(new Error(error));
                }
            };

            workerRef.current.addEventListener('message', handleMessage);
            workerRef.current.postMessage({ text });
        });
    }, []);

    return { generateEmbedding, isReady };
}
