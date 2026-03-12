// Supabase Service for DevPulse
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config/config';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';

// Mock data for testing when Supabase is not configured
const MOCK_REPOS = [
  {
    id: 1,
    repo_name: 'facebook/react',
    owner: 'facebook',
    title: 'react',
    description: 'A declarative, efficient, and flexible JavaScript library for building user interfaces.',
    language: 'JavaScript',
    stars: 225000,
    stars_today: 156,
    url: 'https://github.com/facebook/react',
    date: format(new Date(), 'yyyy-MM-dd'),
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    repo_name: 'microsoft/vscode',
    owner: 'microsoft',
    title: 'vscode',
    description: 'Visual Studio Code - Open Source ("Code - OSS"). A code editor redefined.',
    language: 'TypeScript',
    stars: 162000,
    stars_today: 98,
    url: 'https://github.com/microsoft/vscode',
    date: format(new Date(), 'yyyy-MM-dd'),
    created_at: new Date().toISOString(),
  },
  {
    id: 3,
    repo_name: 'denoland/deno',
    owner: 'denoland',
    title: 'deno',
    description: 'A modern runtime for JavaScript and TypeScript built with Rust.',
    language: 'Rust',
    stars: 93500,
    stars_today: 234,
    url: 'https://github.com/denoland/deno',
    date: format(new Date(), 'yyyy-MM-dd'),
    created_at: new Date().toISOString(),
  },
  {
    id: 4,
    repo_name: 'python/cpython',
    owner: 'python',
    title: 'cpython',
    description: 'The Python programming language official repository.',
    language: 'Python',
    stars: 62000,
    stars_today: 87,
    url: 'https://github.com/python/cpython',
    date: format(new Date(), 'yyyy-MM-dd'),
    created_at: new Date().toISOString(),
  },
  {
    id: 5,
    repo_name: 'golang/go',
    owner: 'golang',
    title: 'go',
    description: 'The Go programming language. Fast, reliable, and efficient.',
    language: 'Go',
    stars: 122000,
    stars_today: 145,
    url: 'https://github.com/golang/go',
    date: format(new Date(), 'yyyy-MM-dd'),
    created_at: new Date().toISOString(),
  },
];

// Check if Supabase is configured with real credentials
const isSupabaseConfigured = () => {
  return (
    SUPABASE_URL && 
    SUPABASE_ANON_KEY && 
    !SUPABASE_URL.includes('placeholder') &&
    !SUPABASE_URL.includes('YOUR_') &&
    SUPABASE_URL.startsWith('https://') &&
    !SUPABASE_ANON_KEY.includes('placeholder')
  );
};

// Initialize Supabase client only if configured
let supabase = null;
try {
  if (isSupabaseConfigured()) {
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
} catch (error) {
  console.log('Supabase initialization error:', error.message);
}

/**
 * Get today's date in YYYY-MM-DD format
 */
const getToday = () => format(new Date(), 'yyyy-MM-dd');

/**
 * Filter mock repos by language
 */
const filterMockByLanguage = (repos, language) => {
  if (!language || language === 'All') return repos;
  return repos.filter(r => r.language === language);
};

/**
 * Get today's trending repositories
 * @param {string} language - Optional language filter
 */
export async function getTodayTrending(language = null) {
  // Return mock data if Supabase not configured
  if (!supabase) {
    console.log('Using mock data - Supabase not configured');
    return { data: filterMockByLanguage(MOCK_REPOS, language), error: null, isMock: true };
  }
  
  try {
    let query = supabase
      .from('repos')
      .select('*')
      .eq('date', getToday())
      .order('stars_today', { ascending: false });
    
    if (language && language !== 'All') {
      query = query.eq('language', language);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    // Return mock data if no results
    if (!data || data.length === 0) {
      return { data: filterMockByLanguage(MOCK_REPOS, language), error: null, isMock: true };
    }
    
    return { data, error: null, isMock: false };
  } catch (error) {
    console.log('Error fetching today trending:', error.message);
    return { data: filterMockByLanguage(MOCK_REPOS, language), error: null, isMock: true };
  }
}

/**
 * Get repositories by specific date
 * @param {string} date - Date in YYYY-MM-DD format
 * @param {string} language - Optional language filter
 */
export async function getReposByDate(date, language = null) {
  if (!supabase) {
    return { data: filterMockByLanguage(MOCK_REPOS, language), error: null, isMock: true };
  }
  
  try {
    let query = supabase
      .from('repos')
      .select('*')
      .eq('date', date)
      .order('stars_today', { ascending: false });
    
    if (language && language !== 'All') {
      query = query.eq('language', language);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    if (!data || data.length === 0) {
      return { data: filterMockByLanguage(MOCK_REPOS, language), error: null, isMock: true };
    }
    return { data, error: null, isMock: false };
  } catch (error) {
    console.log('Error fetching repos by date:', error.message);
    return { data: filterMockByLanguage(MOCK_REPOS, language), error: null, isMock: true };
  }
}

/**
 * Get best repo of a specific date
 * @param {string} date - Date in YYYY-MM-DD format
 */
export async function getBestRepoByDate(date) {
  if (!supabase) {
    return { data: MOCK_REPOS[0], error: null, isMock: true };
  }
  
  try {
    const { data, error } = await supabase
      .from('repos')
      .select('*')
      .eq('date', date)
      .order('stars_today', { ascending: false })
      .limit(1)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    if (!data) {
      return { data: MOCK_REPOS[0], error: null, isMock: true };
    }
    return { data, error: null, isMock: false };
  } catch (error) {
    console.log('Error fetching best repo by date:', error.message);
    return { data: MOCK_REPOS[0], error: null, isMock: true };
  }
}

/**
 * Get best repo of a specific month
 * @param {number} year 
 * @param {number} month - 0-indexed (0 = January)
 */
export async function getBestRepoByMonth(year, month) {
  if (!supabase) {
    return { data: MOCK_REPOS[2], error: null, isMock: true };
  }
  
  try {
    const startDate = format(startOfMonth(new Date(year, month)), 'yyyy-MM-dd');
    const endDate = format(endOfMonth(new Date(year, month)), 'yyyy-MM-dd');
    
    const { data, error } = await supabase
      .from('repos')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate)
      .order('stars_today', { ascending: false })
      .limit(1)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    if (!data) {
      return { data: MOCK_REPOS[2], error: null, isMock: true };
    }
    return { data, error: null, isMock: false };
  } catch (error) {
    console.log('Error fetching best repo by month:', error.message);
    return { data: MOCK_REPOS[2], error: null, isMock: true };
  }
}

/**
 * Get best repo in a date range (highest total stars_today)
 * @param {string} startDate - Start date YYYY-MM-DD
 * @param {string} endDate - End date YYYY-MM-DD
 */
export async function getBestRepoByDateRange(startDate, endDate) {
  if (!supabase) {
    return { data: { ...MOCK_REPOS[0], total_stars_gained: 450 }, error: null, isMock: true };
  }
  
  try {
    const { data, error } = await supabase
      .from('repos')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate);
    
    if (error) throw error;
    if (!data || data.length === 0) {
      return { data: { ...MOCK_REPOS[0], total_stars_gained: 450 }, error: null, isMock: true };
    }
    
    // Group by repo_name and sum stars_today
    const repoStars = {};
    const repoDetails = {};
    
    data.forEach(repo => {
      if (!repoStars[repo.repo_name]) {
        repoStars[repo.repo_name] = 0;
        repoDetails[repo.repo_name] = repo;
      }
      repoStars[repo.repo_name] += repo.stars_today || 0;
    });
    
    // Find repo with most star growth
    let bestRepo = null;
    let maxStars = 0;
    
    Object.keys(repoStars).forEach(repoName => {
      if (repoStars[repoName] > maxStars) {
        maxStars = repoStars[repoName];
        bestRepo = { ...repoDetails[repoName], total_stars_gained: maxStars };
      }
    });
    
    if (!bestRepo) {
      return { data: { ...MOCK_REPOS[0], total_stars_gained: 450 }, error: null, isMock: true };
    }
    return { data: bestRepo, error: null, isMock: false };
  } catch (error) {
    console.log('Error fetching best repo by date range:', error.message);
    return { data: { ...MOCK_REPOS[0], total_stars_gained: 450 }, error: null, isMock: true };
  }
}

/**
 * Get a random date's top repo
 */
export async function getRandomDateTopRepo() {
  if (!supabase) {
    const randomIndex = Math.floor(Math.random() * MOCK_REPOS.length);
    return { data: MOCK_REPOS[randomIndex], randomDate: getToday(), error: null, isMock: true };
  }
  
  try {
    // Get distinct dates
    const { data: dates, error: datesError } = await supabase
      .from('repos')
      .select('date')
      .order('date', { ascending: false });
    
    if (datesError) throw datesError;
    if (!dates || dates.length === 0) {
      const randomIndex = Math.floor(Math.random() * MOCK_REPOS.length);
      return { data: MOCK_REPOS[randomIndex], randomDate: getToday(), error: null, isMock: true };
    }
    
    // Get unique dates
    const uniqueDates = [...new Set(dates.map(d => d.date))];
    const randomDate = uniqueDates[Math.floor(Math.random() * uniqueDates.length)];
    
    // Get best repo for that date
    const { data, error } = await getBestRepoByDate(randomDate);
    
    return { data, randomDate, error, isMock: false };
  } catch (error) {
    console.log('Error fetching random date top repo:', error.message);
    const randomIndex = Math.floor(Math.random() * MOCK_REPOS.length);
    return { data: MOCK_REPOS[randomIndex], randomDate: getToday(), error: null, isMock: true };
  }
}

/**
 * Get star history for a specific repo (all records ordered by date)
 * @param {string} repoName - Repository name (e.g., "facebook/react")
 */
export async function getRepoStarHistory(repoName) {
  if (!supabase) {
    // Generate mock history data
    const mockHistory = Array.from({ length: 14 }, (_, i) => ({
      date: format(subDays(new Date(), 13 - i), 'yyyy-MM-dd'),
      stars: 220000 + (i * 500) + Math.floor(Math.random() * 200),
      stars_today: 100 + Math.floor(Math.random() * 100),
    }));
    return { data: mockHistory, error: null, isMock: true };
  }
  
  try {
    const { data, error } = await supabase
      .from('repos')
      .select('date, stars, stars_today')
      .eq('repo_name', repoName)
      .order('date', { ascending: true })
      .limit(30);
    
    if (error) throw error;
    if (!data || data.length === 0) {
      const mockHistory = Array.from({ length: 14 }, (_, i) => ({
        date: format(subDays(new Date(), 13 - i), 'yyyy-MM-dd'),
        stars: 220000 + (i * 500) + Math.floor(Math.random() * 200),
        stars_today: 100 + Math.floor(Math.random() * 100),
      }));
      return { data: mockHistory, error: null, isMock: true };
    }
    return { data, error: null, isMock: false };
  } catch (error) {
    console.log('Error fetching repo star history:', error.message);
    const mockHistory = Array.from({ length: 14 }, (_, i) => ({
      date: format(subDays(new Date(), 13 - i), 'yyyy-MM-dd'),
      stars: 220000 + (i * 500) + Math.floor(Math.random() * 200),
      stars_today: 100 + Math.floor(Math.random() * 100),
    }));
    return { data: mockHistory, error: null, isMock: true };
  }
}

/**
 * Search repositories by name or description
 * @param {string} searchTerm - Search query
 * @param {string} language - Optional language filter
 */
export async function searchRepos(searchTerm, language = null) {
  if (!searchTerm || searchTerm.trim() === '') {
    return { data: [], error: null };
  }
  
  if (!supabase) {
    // Search mock data
    const searchLower = searchTerm.toLowerCase();
    const results = MOCK_REPOS.filter(r => 
      r.repo_name.toLowerCase().includes(searchLower) ||
      r.description.toLowerCase().includes(searchLower)
    );
    return { data: filterMockByLanguage(results, language), error: null, isMock: true };
  }
  
  try {
    let query = supabase
      .from('repos')
      .select('*')
      .or(`repo_name.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`)
      .order('stars_today', { ascending: false })
      .limit(50);
    
    if (language && language !== 'All') {
      query = query.eq('language', language);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    if (!data || data.length === 0) {
      const searchLower = searchTerm.toLowerCase();
      const results = MOCK_REPOS.filter(r => 
        r.repo_name.toLowerCase().includes(searchLower) ||
        r.description.toLowerCase().includes(searchLower)
      );
      return { data: filterMockByLanguage(results, language), error: null, isMock: true };
    }
    
    // Remove duplicates (keep latest entry per repo)
    const uniqueRepos = {};
    data.forEach(repo => {
      if (!uniqueRepos[repo.repo_name] || repo.date > uniqueRepos[repo.repo_name].date) {
        uniqueRepos[repo.repo_name] = repo;
      }
    });
    
    return { data: Object.values(uniqueRepos), error: null, isMock: false };
  } catch (error) {
    console.log('Error searching repos:', error.message);
    const searchLower = searchTerm.toLowerCase();
    const results = MOCK_REPOS.filter(r => 
      r.repo_name.toLowerCase().includes(searchLower) ||
      r.description.toLowerCase().includes(searchLower)
    );
    return { data: filterMockByLanguage(results, language), error: null, isMock: true };
  }
}

/**
 * Get repo details by ID
 * @param {number} id - Repository ID
 */
export async function getRepoById(id) {
  if (!supabase) {
    const repo = MOCK_REPOS.find(r => r.id === id) || MOCK_REPOS[0];
    return { data: repo, error: null, isMock: true };
  }
  
  try {
    const { data, error } = await supabase
      .from('repos')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    if (!data) {
      const repo = MOCK_REPOS.find(r => r.id === id) || MOCK_REPOS[0];
      return { data: repo, error: null, isMock: true };
    }
    return { data, error: null, isMock: false };
  } catch (error) {
    console.log('Error fetching repo by id:', error.message);
    const repo = MOCK_REPOS.find(r => r.id === id) || MOCK_REPOS[0];
    return { data: repo, error: null, isMock: true };
  }
}

export default supabase;
