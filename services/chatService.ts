import { supabase } from '@/utils/supabase';
import { Database } from '@/types/database';

export type ChatMessage = Database['public']['Tables']['chat_messages']['Row'];
export type ChatMessageInsert = Database['public']['Tables']['chat_messages']['Insert'];

class ChatService {
  private static instance: ChatService;

  static getInstance(): ChatService {
    if (!ChatService.instance) {
      ChatService.instance = new ChatService();
    }
    return ChatService.instance;
  }

  /**
   * Fetch all messages for a specific match
   */
  async fetchMessages(matchId: string): Promise<ChatMessage[]> {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('match_id', matchId)
        .order('sent_at', { ascending: true });

      if (error) {
        console.error('Error fetching messages:', error);
        throw new Error('Failed to fetch messages');
      }

      return data || [];
    } catch (error) {
      console.error('Error in fetchMessages:', error);
      throw error;
    }
  }

  /**
   * Send a new message
   */
  async sendMessage(matchId: string, senderId: string, message: string): Promise<ChatMessage> {
    try {
      const messageData: ChatMessageInsert = {
        match_id: matchId,
        sender_id: senderId,
        message: message.trim(),
      };

      const { data, error } = await supabase
        .from('chat_messages')
        .insert(messageData)
        .select()
        .single();

      if (error) {
        console.error('Error sending message:', error);
        throw new Error('Failed to send message');
      }

      return data;
    } catch (error) {
      console.error('Error in sendMessage:', error);
      throw error;
    }
  }

  /**
   * Subscribe to real-time message updates for a specific match
   */
  subscribeToMessages(
    matchId: string, 
    onNewMessage: (message: ChatMessage) => void
  ): () => void {
    const subscription = supabase
      .channel(`chat_messages:${matchId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `match_id=eq.${matchId}`,
        },
        (payload) => {
          console.log('New message received:', payload);
          onNewMessage(payload.new as ChatMessage);
        }
      )
      .subscribe();

    // Return unsubscribe function
    return () => {
      supabase.removeChannel(subscription);
    };
  }

  /**
   * Mark messages as read
   */
  async markMessagesAsRead(matchId: string, userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('chat_messages')
        .update({ read_at: new Date().toISOString() })
        .eq('match_id', matchId)
        .neq('sender_id', userId)
        .is('read_at', null);

      if (error) {
        console.error('Error marking messages as read:', error);
        throw new Error('Failed to mark messages as read');
      }
    } catch (error) {
      console.error('Error in markMessagesAsRead:', error);
      throw error;
    }
  }

  /**
   * Get unread message count for a match
   */
  async getUnreadCount(matchId: string, userId: string): Promise<number> {
    try {
      const { count, error } = await supabase
        .from('chat_messages')
        .select('*', { count: 'exact', head: true })
        .eq('match_id', matchId)
        .neq('sender_id', userId)
        .is('read_at', null);

      if (error) {
        console.error('Error getting unread count:', error);
        return 0;
      }

      return count || 0;
    } catch (error) {
      console.error('Error in getUnreadCount:', error);
      return 0;
    }
  }
}

export const chatService = ChatService.getInstance();