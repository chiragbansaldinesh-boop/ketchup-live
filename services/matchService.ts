import { supabase } from '@/utils/supabase';
import { Database } from '@/types/database';

export type Match = Database['public']['Tables']['matches']['Row'];
export type MatchInsert = Database['public']['Tables']['matches']['Insert'];

class MatchService {
  private static instance: MatchService;

  static getInstance(): MatchService {
    if (!MatchService.instance) {
      MatchService.instance = new MatchService();
    }
    return MatchService.instance;
  }

  /**
   * Get all matches for a user
   */
  async getUserMatches(userId: string): Promise<Match[]> {
    try {
      const { data, error } = await supabase
        .from('matches')
        .select('*')
        .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
        .eq('status', 'active')
        .order('matched_at', { ascending: false });

      if (error) {
        console.error('Error fetching matches:', error);
        throw new Error('Failed to fetch matches');
      }

      return data || [];
    } catch (error) {
      console.error('Error in getUserMatches:', error);
      throw error;
    }
  }

  /**
   * Create a new match between two users
   */
  async createMatch(user1Id: string, user2Id: string, venueId?: string): Promise<Match> {
    try {
      const matchData: MatchInsert = {
        user1_id: user1Id,
        user2_id: user2Id,
        venue_id: venueId,
      };

      const { data, error } = await supabase
        .from('matches')
        .insert(matchData)
        .select()
        .single();

      if (error) {
        console.error('Error creating match:', error);
        throw new Error('Failed to create match');
      }

      return data;
    } catch (error) {
      console.error('Error in createMatch:', error);
      throw error;
    }
  }

  /**
   * Update match status
   */
  async updateMatchStatus(matchId: string, status: 'active' | 'blocked' | 'unmatched'): Promise<void> {
    try {
      const { error } = await supabase
        .from('matches')
        .update({ status })
        .eq('id', matchId);

      if (error) {
        console.error('Error updating match status:', error);
        throw new Error('Failed to update match status');
      }
    } catch (error) {
      console.error('Error in updateMatchStatus:', error);
      throw error;
    }
  }

  /**
   * Check if two users have a match
   */
  async checkMatch(user1Id: string, user2Id: string): Promise<Match | null> {
    try {
      const { data, error } = await supabase
        .from('matches')
        .select('*')
        .or(`and(user1_id.eq.${user1Id},user2_id.eq.${user2Id}),and(user1_id.eq.${user2Id},user2_id.eq.${user1Id})`)
        .eq('status', 'active')
        .maybeSingle();

      if (error) {
        console.error('Error checking match:', error);
        throw new Error('Failed to check match');
      }

      return data;
    } catch (error) {
      console.error('Error in checkMatch:', error);
      throw error;
    }
  }
}

export const matchService = MatchService.getInstance();