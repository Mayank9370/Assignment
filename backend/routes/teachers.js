import express from 'express';
import { supabase } from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all teachers with user data (protected route)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { data: teachers, error } = await supabase
      .from('teachers')
      .select(`
        *,
        auth_user:user_id (
          id,
          email,
          first_name,
          last_name,
          created_at
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching teachers:', error);
      return res.status(500).json({ error: 'Failed to fetch teachers' });
    }

    res.json({ teachers });
  } catch (error) {
    console.error('Teachers route error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get teacher by user ID (protected route)
router.get('/by-user/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    const { data: teacher, error } = await supabase
      .from('teachers')
      .select(`
        *,
        auth_user:user_id (
          id,
          email,
          first_name,
          last_name,
          created_at
        )
      `)
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching teacher:', error);
      return res.status(500).json({ error: 'Failed to fetch teacher' });
    }

    if (!teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    res.json({ teacher });
  } catch (error) {
    console.error('Teacher by user route error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;