import { GoogleGenAI, GenerateContentResponse, GroundingChunk } from "@google/genai";
import { Course, CourseConfig, Citation } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set. Please set it to use the Gemini API.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const generateId = () => `id_${Math.random().toString(36).substr(2, 9)}`;

function buildPrompt(config: CourseConfig): string {
    return `
    You are an expert instructional designer and course creation AI. Your task is to generate a complete online course based on the following specifications.
    The output MUST be a single, valid JSON object. Do not wrap it in markdown backticks.

    **Course Specifications:**
    - **Title Idea:** "${config.title || 'Generate a compelling title'}"
    - **Primary Goal:** A student who completes this course will be able to: ${config.goal}
    - **Target Audience:** ${config.audience.description} (${config.audience.level})
    - **Desired Length:** Approximately ${config.estimatedLength} or ${config.curriculum.lessonCount} lessons.
    - **Teaching Style:** ${config.tone.teachingStyle}
    - **Voice:** ${config.tone.voiceStyle}
    - **Mandatory Topics:** ${config.curriculum.mandatoryTopics || 'None'}
    - **Excluded Topics:** ${config.curriculum.excludedTopics || 'None'}
    - **Include Assessments:** ${config.curriculum.assessments ? 'Yes, create quizzes and a final project.' : 'No assessments needed.'}
    - **Include Downloadables:** ${config.curriculum.downloadables ? 'Yes, create handouts and cheat sheets.' : 'No downloadables needed.'}
    
    **JSON Output Structure:**
    Please generate the content following this exact JSON schema:
    {
      "overview": {
        "title": "string",
        "tagline": "string",
        "learningOutcomes": ["string"],
        "estimatedCompletionTime": "string"
      },
      "curriculum": [
        {
          "title": "Module Title",
          "lessons": [
            {
              "title": "Lesson Title",
              "learningObjectives": ["string"],
              "script": "Detailed, word-for-word script for a video presenter. Should be conversational and engaging.",
              "slideDeckOutline": [{"slide": "number", "text": "string"}],
              "visualPrompts": ["string for stock image/video search"],
              "thumbnailCopy": "string",
              "summary": "string",
              "quiz": [
                {
                  "question": "string",
                  "options": ["string"],
                  "correctAnswer": "string",
                  "explanation": "string"
                }
              ]
            }
          ]
        }
      ],
      "project": { // (optional, only if assessments are requested)
        "title": "string",
        "brief": "string",
        "deliverables": ["string"],
        "rubric": "string for grading"
      },
      "studentMaterials": {
        "handouts": [{"title": "string", "content": "string (markdown formatted)"}],
        "cheatSheets": [{"title": "string", "content": "string (markdown formatted)"}]
      },
      "videoProductionPack": {
        "shotList": ["string"],
        "bRollSuggestions": ["string"],
        "onScreenText": ["string"]
      },
      "salesAssets": {
        "salesPageCopy": "string (markdown formatted)",
        "promoScript": "30-second video script",
        "socialPosts": [{"platform": "Twitter", "content": "string"}, {"platform": "LinkedIn", "content": "string"}],
        "thumbnailImagePrompts": ["string"]
      }
    }

    Use Google Search to find relevant, up-to-date, and accurate information from public web pages, blogs, and YouTube transcripts to build the course content. Be thorough and create a high-quality, ready-to-sell course package.
    `;
}

export const generateCourse = async (config: CourseConfig): Promise<Course> => {
    try {
        const prompt = buildPrompt(config);
        
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: prompt,
            config: {
                tools: [{googleSearch: {}}],
            },
        });
        
        let jsonString = response.text;
        
        const jsonMatch = jsonString.match(/```json\s*([\s\S]*?)\s*```/);
        if (jsonMatch && jsonMatch[1]) {
            jsonString = jsonMatch[1];
        } else {
            const firstBrace = jsonString.indexOf('{');
            const lastBrace = jsonString.lastIndexOf('}');
            if (firstBrace !== -1 && lastBrace > firstBrace) {
                jsonString = jsonString.substring(firstBrace, lastBrace + 1);
            }
        }
        
        const courseData: Omit<Course, 'citations'> = JSON.parse(jsonString);

        // Inject unique IDs for editor functionality
        courseData.curriculum.forEach(module => {
            (module as any).id = generateId();
            module.lessons.forEach(lesson => {
                (lesson as any).id = generateId();
                lesson.slideDeckOutline.forEach(slide => (slide as any).id = generateId());
                lesson.quiz.forEach(q => (q as any).id = generateId());
            });
        });

        const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
        const citations: Citation[] = groundingMetadata?.groundingChunks
            ?.map((chunk: GroundingChunk) => ({
                uri: chunk.web?.uri || '',
                title: chunk.web?.title || 'Untitled Source',
            }))
            .filter(citation => citation.uri) || [];

        const fullCourse: Course = {
            ...courseData,
            citations,
        };

        return fullCourse;
    } catch (error) {
        console.error("Error generating course:", error);
        if (error instanceof SyntaxError) {
             throw new Error("Failed to parse the AI's response. The format was invalid.");
        }
        throw new Error("An unexpected error occurred while generating the course.");
    }
};