const axios = require('axios');
const config = require('../config/env');

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

const normalizeTag = (tag) => {
  return tag.trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 20);
};

const generateTags = async (bugTitle, bugDescription) => {
  const prompt = `Given the following bug report, generate 3-5 concise, relevant tags that categorize the issue.

Title: ${bugTitle}
Description: ${bugDescription}

Return only a JSON array of strings. Each tag should be 1-3 words, lowercase, and relevant to the bug type, component, or category. Examples: ["ui-bug", "performance", "authentication", "database", "frontend"].

Tags:`;

  try {
    let response;

    if (config.GROQ_API_KEY) {
      response = await axios.post(GROQ_API_URL, {
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 100
      }, {
        headers: {
          'Authorization': `Bearer ${config.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });
    } else if (config.OPENAI_API_KEY) {
      response = await axios.post(OPENAI_API_URL, {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 100
      }, {
        headers: {
          'Authorization': `Bearer ${config.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });
    } else {
      console.warn('No AI API key configured');
      return [];
    }

    const content = response.data.choices[0]?.message?.content?.trim();

    if (!content) {
      console.warn('Empty AI response');
      return [];
    }

    let tags;
    try {
      tags = JSON.parse(content);
    } catch (parseError) {
      const match = content.match(/\[(.*?)\]/);
      if (match) {
        const tagString = match[1];
        tags = tagString.split(',').map(tag =>
          tag.replace(/['"]/g, '').trim()
        );
      } else {
        console.warn('Failed to parse AI response as JSON:', content);
        return [];
      }
    }

    if (!Array.isArray(tags)) {
      console.warn('AI response is not an array:', tags);
      return [];
    }

    const normalizedTags = tags
      .map(normalizeTag)
      .filter(tag => tag.length > 0)
      .slice(0, 5);

    const uniqueTags = [...new Set(normalizedTags)];

    return uniqueTags.map(tag => ({
      value: tag,
      source: 'AI'
    }));

  } catch (error) {
    console.error('AI tag generation failed:', error.response?.data || error.message);
    return [];
  }
};

module.exports = {
  generateTags
};