import { userRegistrationSchema, type UserRegistrationInput } from '../validators/userValidators';
import { supabase } from '../db/supabase';

export const registerUser = async (data: UserRegistrationInput) => {
  console.log('Attempting to register user:', { ...data });
  
  try {
    // Validate input
    const validatedData = userRegistrationSchema.parse(data);
    console.log('Input validation passed');

    // Create user
    const { data: user, error } = await supabase
      .from('users')
      .insert([{
        first_name: validatedData.first_name,
        last_name: validatedData.last_name,
        phone_number: validatedData.phone_number,
        sessions_left: 0
      }])
      .select('id, first_name, last_name, phone_number, sessions_left, created_at')
      .single();

    if (error) {
      console.error('Error creating user:', error);
      if (error.code === '23505') { // Unique constraint violation
        return {
          status: 400,
          error: 'Phone number already registered'
        };
      }
      throw error;
    }
    
    console.log('User created successfully:', user);

    return {
      status: 201,
      data: {
        message: 'User registered successfully',
        user,
      },
    };
  } catch (error) {
    console.error('Error in registerUser:', error);
    
    if (error instanceof Error) {
      return {
        status: 400,
        error: error.message,
      };
    }
    return {
      status: 500,
      error: 'Internal server error',
    };
  }
};

export const getAllUsers = async () => {
  console.log('Fetching all users');
  
  try {
    // First, let's try a simple query and log everything
    const { data: users, error, status, statusText, count } = await supabase
      .from('users')
      .select('*', { count: 'exact' });

    console.log('Supabase Response:', {
      error,
      status,
      statusText,
      count,
      data: users
    });

    if (error) {
      console.error('Error fetching users:', error);
      throw error;
    }

    if (!users) {
      console.log('No users data returned');
      return {
        status: 200,
        data: [],
      };
    }

    console.log(`Found ${users.length} users:`, JSON.stringify(users, null, 2));
    
    return {
      status: 200,
      data: users,
    };
  } catch (error) {
    console.error('Error in getAllUsers:', error);
    return {
      status: 500,
      error: 'Internal server error',
    };
  }
}; 