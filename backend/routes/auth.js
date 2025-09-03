import express from 'express';
import bcrypt from 'bcryptjs';
import { supabase } from '../config/database.js';
import { generateToken } from '../middleware/auth.js';

const router = express.Router();

// Register endpoint
router.post('/register', async (req, res) => {
  try {
    const { email, firstName, lastName, password, teacherData } = req.body;

    // Validate required fields
    if (!email || !firstName || !lastName || !password) {
      return res.status(400).json({ error: 'All user fields are required' });
    }

    // Check if user already exists
    const { data: existingUser } = await supabase
      .from('auth_user')
      .select('id')
      .eq('email', email)
      .single();

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Insert user data
    const { data: userData, error: userError } = await supabase
      .from('auth_user')
      .insert([{
        email,
        first_name: firstName,
        last_name: lastName,
        password_hash: passwordHash
      }])
      .select()
      .single();

    if (userError) {
      console.error('User creation error:', userError);
      return res.status(500).json({ error: 'Failed to create user' });
    }

    // If teacher data is provided, insert teacher record
    if (teacherData) {
      const { universityName, gender, yearJoined, subject, department } = teacherData;
      
      if (!universityName || !gender || !yearJoined || !subject || !department) {
        return res.status(400).json({ error: 'All teacher fields are required' });
      }

      const { error: teacherError } = await supabase
        .from('teachers')
        .insert([{
          user_id: userData.id,
          university_name: universityName,
          gender,
          year_joined: parseInt(yearJoined),
          subject,
          department
        }]);

      if (teacherError) {
        console.error('Teacher creation error:', teacherError);
        // Note: In production, you might want to implement a rollback strategy
        return res.status(500).json({ error: 'Failed to create teacher record' });
      }
    }

    // Generate JWT token
    const token = generateToken(userData.id);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: userData.id,
        email: userData.email,
        firstName: userData.first_name,
        lastName: userData.last_name
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Get user by email
    const { data: user, error } = await supabase
      .from('auth_user')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = generateToken(user.id);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;