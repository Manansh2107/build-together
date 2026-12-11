import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SignUp } from './SignUp';
import { AppContext } from '../../context/AppContext';

jest.mock('../../utils/googleAuth', () => ({
  signInWithRealGoogle: jest.fn(),
  getConfiguredGoogleClientId: () => '',
}));

const renderSignUp = (contextOverrides = {}) => {
  const defaultContext = {
    currentUser: null,
    signupUser: jest.fn(() => ({ success: true })),
    loginWithProvider: jest.fn(),
    users: [],
    ...contextOverrides,
  };

  return {
    ...render(
      <MemoryRouter>
        <AppContext.Provider value={defaultContext}>
          <SignUp />
        </AppContext.Provider>
      </MemoryRouter>
    ),
    context: defaultContext,
  };
};

describe('SignUp multi-step registration form', () => {
  it('validates Indian 10-digit mobile number before advancing to step 2', () => {
    renderSignUp();

    fireEvent.change(screen.getByPlaceholderText('e.g. Manansh Goyal'), {
      target: { value: 'Rohan Sharma' },
    });
    fireEvent.change(screen.getByPlaceholderText('student@university.edu'), {
      target: { value: 'rohan@university.edu' },
    });
    fireEvent.change(screen.getByPlaceholderText('e.g. 9876543210'), {
      target: { value: '1234567890' },
    });
    fireEvent.change(screen.getByPlaceholderText('At least 6 characters'), {
      target: { value: 'secret123' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Next: Profile Details/i }));
    expect(
      screen.getByText(/valid 10-digit Indian mobile number starting with 6, 7, 8, or 9/i)
    ).toBeInTheDocument();
  });

  it('advances across all 3 steps and calls signupUser on submit', () => {
    const { context } = renderSignUp();

    fireEvent.change(screen.getByPlaceholderText('e.g. Manansh Goyal'), {
      target: { value: 'Rohan Sharma' },
    });
    fireEvent.change(screen.getByPlaceholderText('student@university.edu'), {
      target: { value: 'rohan@university.edu' },
    });
    fireEvent.change(screen.getByPlaceholderText('e.g. 9876543210'), {
      target: { value: '9876543210' },
    });
    fireEvent.change(screen.getByPlaceholderText('At least 6 characters'), {
      target: { value: 'secret123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Next: Profile Details/i }));

    expect(screen.getByText(/Step 2: Academic Profile/i)).toBeInTheDocument();
    fireEvent.change(
      screen.getByPlaceholderText(/Tell classmates a bit about your project goals and interests/i),
      {
        target: { value: 'Building React and Node.js tools for campus.' },
      }
    );
    fireEvent.click(screen.getByRole('button', { name: /Next: Skills/i }));

    expect(screen.getByText(/Step 3: Skills & Interests/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    expect(context.signupUser).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Rohan Sharma',
        email: 'rohan@university.edu',
        phone: '9876543210',
      })
    );
  });
});
