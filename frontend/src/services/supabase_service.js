// Supabase Service for DevPulse
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config/config';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';

// Initialize Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/**
 * Get today's date in YYYY-MM-DD format
 */
const getToday = () => format(new Date(), 'yyyy-MM-dd');

/**
 * Get today's trending repositories
 * @param {string} language - Optional language filter
 */
export async function getTodayTrending(language = null) {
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
    return { data: data || [], error: null };
  } catch (error) {
    console.error('Error fetching today trending:', error);
    return { data: [], error: error.message };
  }
}

/**
 * Get repositories by specific date
 * @param {string} date - Date in YYYY-MM-DD format
 * @param {string} language - Optional language filter
 */
export async function getReposByDate(date, language = null) {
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
    return { data: data || [], error: null };
  } catch (error) {
    console.error('Error fetching repos by date:', error);
    return { data: [], error: error.message };
  }
}

/**
 * Get best repo of a specific date
 * @param {string} date - Date in YYYY-MM-DD format
 */
export async function getBestRepoByDate(date) {
  try {
    const { data, error } = await supabase
      .from('repos')
      .select('*')
      .eq('date', date)
      .order('stars_today', { ascending: false })
      .limit(1)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching best repo by date:', error);
    return { data: null, error: error.message };
  }
}

/**
 * Get best repo of a specific month
 * @param {number} year 
 * @param {number} month - 0-indexed (0 = January)
 */
export async function getBestRepoByMonth(year, month) {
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
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching best repo by month:', error);
    return { data: null, error: error.message };
  }
}

/**
 * Get best repo in a date range (highest total stars_today)
 * @param {string} startDate - Start date YYYY-MM-DD
 * @param {string} endDate - End date YYYY-MM-DD
 */
export async function getBestRepoByDateRange(startDate, endDate) {
  try {
    // Get all repos in range
    const { data, error } = await supabase
      .from('repos')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate);
    
    if (error) throw error;
    if (!data || data.length === 0) return { data: null, error: null };
    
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
    
    return { data: bestRepo, error: null };
  } catch (error) {
    console.error('Error fetching best repo by date range:', error);
    return { data: null, error: error.message };
  }
}

/**
 * Get a random date's top repo
 */
export async function getRandomDateTopRepo() {
  try {
    // Get distinct dates
    const { data: dates, error: datesError } = await supabase
      .from('repos')
      .select('date')
      .order('date', { ascending: false });
    
    if (datesError) throw datesError;
    if (!dates || dates.length === 0) return { data: null, randomDate: null, error: null };
    
    // Get unique dates
    const uniqueDates = [...new Set(dates.map(d => d.date))];
    const randomDate = uniqueDates[Math.floor(Math.random() * uniqueDates.length)];
    
    // Get best repo for that date
    const { data, error } = await getBestRepoByDate(randomDate);
    
    return { data, randomDate, error };
  } catch (error) {
    console.error('Error fetching random date top repo:', error);
    return { data: null, randomDate: null, error: error.message };
  }
}

/**
 * Get star history for a specific repo (all records ordered by date)
 * @param {string} repoName - Repository name (e.g., "facebook/react")
 */
export async function getRepoStarHistory(repoName) {
  try {
    const { data, error } = await supabase
      .from('repos')
      .select('date, stars, stars_today')
      .eq('repo_name', repoName)
      .order('date', { ascending: true })
      .limit(30); // Last 30 days
    
    if (error) throw error;
    return { data: data || [], error: null };
  } catch (error) {
    console.error('Error fetching repo star history:', error);
    return { data: [], error: error.message };
  }
}

/**
 * Search repositories by name or description
 * @param {string} searchTerm - Search query
 * @param {string} language - Optional language filter
 */
export async function searchRepos(searchTerm, language = null) {
  try {
    if (!searchTerm || searchTerm.trim() === '') {
      return { data: [], error: null };
    }
    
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
    
    // Remove duplicates (keep latest entry per repo)
    const uniqueRepos = {};
    (data || []).forEach(repo => {
      if (!uniqueRepos[repo.repo_name] || repo.date > uniqueRepos[repo.repo_name].date) {
        uniqueRepos[repo.repo_name] = repo;
      }
    });
    
    return { data: Object.values(uniqueRepos), error: null };
  } catch (error) {
    console.error('Error searching repos:', error);
    return { data: [], error: error.message };
  }
}

/**
 * Get repo details by ID
 * @param {number} id - Repository ID
 */
export async function getRepoById(id) {
  try {
    const { data, error } = await supabase
      .from('repos')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching repo by id:', error);
    return { data: null, error: error.message };
  }
}

export default supabase;
