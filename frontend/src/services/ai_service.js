// AI Service for Repository Summaries
// Replace this with any AI API later (e.g., OpenRouter, OpenAI, etc.)

import AsyncStorage from '@react-native-async-storage/async-storage';

const AI_CACHE_PREFIX = 'ai_summary_';

/**
 * Get AI-generated summary for a repository
 * @param {string} repoName - Repository name (e.g., "facebook/react")
 * @param {string} description - Repository description
 * @returns {Promise<string>} - AI generated summary
 */
export async function getAISummary(repoName, description) {
  // Check cache first
  const cacheKey = AI_CACHE_PREFIX + repoName;
  try {
    const cached = await AsyncStorage.getItem(cacheKey);
    if (cached) {
      return cached;
    }
  } catch (error) {
    console.log('Cache read error:', error.message);
  }

  // Placeholder implementation - replace with actual AI API
  // Example: OpenRouter API call would go here
  /*
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer YOUR_API_KEY',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'mistralai/mistral-7b-instruct:free',
      messages: [{
        role: 'user',
        content: `In 2-3 sentences, explain what this GitHub repository does based on its name and description. Repo: ${repoName}. Description: ${description}`
      }]
    })
  });
  const data = await response.json();
  const summary = data.choices[0].message.content;
  */
  
  // Placeholder response
  const summary = "AI summary coming soon for " + repoName;

  // Cache the result
  try {
    await AsyncStorage.setItem(cacheKey, summary);
  } catch (error) {
    console.log('Cache write error:', error.message);
  }

  return summary;
}

/**
 * Clear cached AI summaries
 */
export async function clearAICache() {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const aiKeys = keys.filter(key => key.startsWith(AI_CACHE_PREFIX));
    await AsyncStorage.multiRemove(aiKeys);
  } catch (error) {
    console.log('Clear cache error:', error.message);
  }
}
