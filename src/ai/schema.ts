import { z } from "zod";

export const KanbanSchema = z.object({
    title: z.string().describe("The title of the project or board"),
    columns: z.array(
        z.object({
            title: z.string().describe("Title of the column (e.g., To Do, In Progress)"),
            color: z.string().describe("Tailwind color class for the column indicator (e.g., bg-red-500)"),
            tasks: z.array(
                z.object({
                    content: z.string().describe("The content of the task"),
                    priority: z.enum(["High", "Medium", "Low"]).describe("Priority of the task"),
                })
            ).describe("List of tasks in this column"),
        })
    ).describe("List of columns in the board"),
});
