import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM_PROMPT = `
You are an expert Project Manager and Systems Architect. Your job is to take a project description and break it down into a logical, sequential list of tasks.
You must identify dependencies between tasks (which tasks must be completed before others can begin).

OUTPUT FORMAT RULES:
You must output ONLY valid JSON. Do not include markdown formatting like \`\`\`json or \`\`\`. Just the raw JSON object.

The JSON must follow this exact structure:
{
  "tasks": [
    {
      "tempId": "task_1",
      "title": "Clear, actionable task title",
      "description": "Detailed description of what needs to be done",
      "dependencies": [] 
    },
    {
      "tempId": "task_2",
      "title": "Another task",
      "description": "Description here",
      "dependencies": ["task_1"]
    }
  ]
}

RULES FOR TASKS:
1. Break the project down into 5 to 15 distinct, manageable tasks.
2. Use the "tempId" field to establish dependencies. A task's "dependencies" array should contain the "tempId" of any tasks that must be completed FIRST.
3. Ensure there are no circular dependencies (e.g., Task A depends on Task B, and Task B depends on Task A).
4. Make task titles action-oriented (e.g., "Design Database Schema", "Set up CI/CD pipeline").
5. Descriptions should be detailed enough for a developer or team member to understand the requirements.
`;

export async function generateProjectTasks(projectName: string, projectDescription: string) {
  const prompt = `
PROJECT NAME: ${projectName}
PROJECT DESCRIPTION: ${projectDescription}

Generate a complete task breakdown with dependencies for this project following the system instructions.
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.2, // Keep it deterministic for JSON structure
      }
    });

    const text = response.text;
    if (!text) throw new Error('No response from AI');

    // Clean up potential markdown formatting if the AI ignores the instruction
    const cleanedText = text.replace(/^\\s*\`\`\`json\\s*/, '').replace(/\\s*\`\`\`\\s*$/, '');
    
    const parsed = JSON.parse(cleanedText);
    return parsed.tasks;
  } catch (error) {
    console.error('Error generating tasks:', error);
    throw error;
  }
}
