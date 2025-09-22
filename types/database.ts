export interface Database {
  public: {
    Tables: {
      chat_messages: {
        Row: {
          id: string;
          match_id: string;
          sender_id: string;
          message: string;
          sent_at: string;
          read_at: string | null;
        };
        Insert: {
          id?: string;
          match_id: string;
          sender_id: string;
          message: string;
          sent_at?: string;
          read_at?: string | null;
        };
        Update: {
          id?: string;
          match_id?: string;
          sender_id?: string;
          message?: string;
          sent_at?: string;
          read_at?: string | null;
        };
      };
      profiles: {
        Row: {
        };
      };
    };
  };
}